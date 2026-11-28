import { LitElement, html, svg, css, nothing } from "lit";
import { parseTimer, buildAutomation, describeTimer, WEEKDAYS, type Timer, type Trigger } from "./timer.ts";

// Nur die Teile von `hass`, die diese Karte braucht.
interface HassEntity {
  entity_id: string;
  state: string;
  attributes: {
    friendly_name?: string;
    brightness?: number;
    icon?: string;
    id?: string;
    supported_color_modes?: string[];
  };
}
interface Hass {
  states: Record<string, HassEntity>;
  user?: { is_admin: boolean };
  // Entitäts- und Geräteregistrierung, so wie das Frontend sie jeder Karte mitgibt.
  entities?: Record<string, { area_id?: string | null; device_id?: string | null }>;
  devices?: Record<string, { area_id?: string | null }>;
  callApi<T>(method: "GET" | "POST" | "DELETE", path: string, data?: unknown): Promise<T>;
  callService(domain: string, service: string, data?: Record<string, unknown>): Promise<unknown>;
  callWS<T>(msg: Record<string, unknown>): Promise<T>;
}
interface Editing {
  autoId?: string; // undefined = neuer Timer
  original?: Record<string, any>;
  timer: Timer;
  error?: string;
  busy?: boolean;
}
interface CardConfig {
  type: string;
  entity: string;
  name?: string;
  icon?: string;
}

// HA-Helligkeit 0–255 in Prozent. Nie 0 %, solange die Lampe an ist.
const toPct = (b: number) => Math.max(1, Math.round((b / 255) * 100));

// Lampe ist vom Strom getrennt oder die Integration meldet nichts.
const isUnavailable = (s: HassEntity) => s.state === "unavailable" || s.state === "unknown";

class LichtschalterCard extends LitElement {
  static properties = {
    hass: { attribute: false },
    _config: { state: true },
    _automations: { state: true },
    _showList: { state: true },
    _dragPct: { state: true },
    _configs: { state: true },
    _editing: { state: true },
  };

  hass?: Hass;
  private _config?: CardConfig;
  // IDs der Automatisierungen, die diese Entität verwenden. undefined = noch nicht geladen.
  private _automations?: string[];
  private _loadedFor?: string;
  private _showList = false;
  // Helligkeit während des Ziehens am Ring, bevor HA den neuen Wert meldet.
  private _dragPct?: number;
  // Der echte Schalter hinter einer "Schalter als Lampe"-Entität.
  private _source?: string;
  // Gespeicherte Konfiguration je Automatisierungs-Entität; null = nicht über die API lesbar.
  private _configs: Record<string, { autoId: string; config: Record<string, any> } | null> = {};
  private _editing?: Editing;

  // Wird von HA mit der YAML-Konfiguration der Karte aufgerufen.
  setConfig(config: CardConfig) {
    if (!config.entity) throw new Error("Bitte eine 'entity' angeben");
    this._config = config;
  }

  // Vorschlag, wenn die Karte im Dashboard-Editor hinzugefügt wird.
  static getStubConfig(hass: Hass) {
    const light = Object.keys(hass.states).find((id) => id.startsWith("light."));
    return { entity: light ?? "light.example" };
  }

  getCardSize() {
    return this._dimmable() ? 4 : 1;
  }

  // Lampen melden in supported_color_modes, was sie können, auch wenn sie aus sind.
  // Nur "onoff" = nicht dimmbar. Schalter haben das Attribut gar nicht.
  private _dimmable() {
    const modes = this.hass?.states[this._config?.entity ?? ""]?.attributes.supported_color_modes;
    return !!modes?.some((m) => m !== "onoff");
  }

  private _pct(stateObj: HassEntity) {
    if (this._dragPct != null) return this._dragPct;
    const b = stateObj.attributes.brightness;
    return stateObj.state === "on" && b != null ? toPct(b) : 0;
  }

  // Ring: 270°-Bogen, beginnt unten links (135°) und läuft im Uhrzeigersinn.
  private _pctFromPointer(ev: PointerEvent) {
    const r = (ev.currentTarget as SVGElement).getBoundingClientRect();
    const deg = (Math.atan2(ev.clientY - r.top - r.height / 2, ev.clientX - r.left - r.width / 2) * 180) / Math.PI;
    let rel = (deg - 135 + 360) % 360;
    if (rel > 270) rel = rel > 315 ? 0 : 270; // Lücke unten: zum näheren Ende
    return Math.max(1, Math.round((rel / 270) * 100));
  }

  private _onPointerDown(ev: PointerEvent) {
    if (isUnavailable(this.hass!.states[this._config!.entity])) return;
    (ev.currentTarget as SVGElement).setPointerCapture(ev.pointerId);
    this._dragPct = this._pctFromPointer(ev);
  }

  private _onPointerMove(ev: PointerEvent) {
    if (this._dragPct != null) this._dragPct = this._pctFromPointer(ev);
  }

  private _onPointerUp() {
    if (this._dragPct == null) return;
    const pct = this._dragPct;
    this.hass!
      .callService("light", "turn_on", { entity_id: this._config!.entity, brightness_pct: pct })
      .finally(() => (this._dragPct = undefined));
  }

  // Fragt HA einmal pro Entität, welche Automatisierungen sie verwenden
  // (dieselbe Suche wie "Verwandt" im Infodialog). Nicht bei jedem hass-Update,
  // weil hass sich bei jeder Zustandsänderung im ganzen Haus ändert.
  // shortcut: Neu angelegte Automatisierungen erscheinen erst nach Neuladen der Seite.
  protected willUpdate() {
    const id = this._config?.entity;
    if (!this.hass || !id || this._loadedFor === id) return;
    this._loadedFor = id;
    this._automations = undefined;
    this._loadAutomations(id)
      .then((list) => {
        if (this._loadedFor !== id) return;
        this._automations = list;
        if (this._showList) this._loadConfigs();
      })
      .catch(() => {
        // z. B. Verbindung zu HA kurz weg: später erneut versuchen statt "keine" anzuzeigen
        setTimeout(() => {
          if (this._loadedFor !== id) return;
          this._loadedFor = undefined;
          this.requestUpdate();
        }, 30_000);
      });
  }

  private async _loadAutomations(id: string): Promise<string[]> {
    const ids = [id];
    // Ist die Lampe ein "Schalter als anderer Typ"-Helfer, steht der echte Schalter
    // in der Entitätsregistrierung. Dessen Automatisierungen gehören auch dazu.
    // shortcut: nur in diese Richtung; eine Karte auf dem Schalter zeigt die der Lampe nicht.
    const entry = await this.hass!
      .callWS<{ options?: { switch_as_x?: { entity_id?: string } } }>({ type: "config/entity_registry/get", entity_id: id })
      .catch(() => undefined);
    const source = entry?.options?.switch_as_x?.entity_id;
    this._source = source;
    if (source) ids.push(source);

    const results = await Promise.all(
      ids.map((e) =>
        this.hass!
          .callWS<{ automation?: string[] }>({ type: "search/related", item_type: "entity", item_id: e })
          .then((r) => r.automation ?? []),
      ),
    );
    return [...new Set(results.flat())];
  }

  private get _isAdmin() {
    return !!this.hass?.user?.is_admin;
  }

  private _renderAutomations() {
    const ids = this._automations;
    if (!ids || (!ids.length && !this._isAdmin)) return nothing;
    const active = ids.filter((a) => this.hass!.states[a]?.state === "on").length;
    return html`
      <button class="automations" title="Automatisierungen und Timer" @click=${this._automationsClicked}>
        ${ids.length
          ? html`<ha-icon icon="mdi:robot"></ha-icon> ${active}/${ids.length}`
          : html`<ha-icon icon="mdi:timer-plus-outline"></ha-icon>`}
      </button>
    `;
  }

  private _automationsClicked(ev: Event) {
    ev.stopPropagation(); // sonst schaltet der Klick auch das Licht
    this._editing = undefined;
    this._showList = !this._showList;
    if (this._showList) this._loadConfigs();
  }

  // Holt die gespeicherte Konfiguration jeder Automatisierung (nur Admins dürfen das).
  // Automatisierungen aus YAML ohne id oder aus Paketen liefert die API nicht: die bleiben null.
  private _loadConfigs() {
    if (!this._isAdmin) return;
    for (const a of this._automations ?? []) {
      const autoId = this.hass!.states[a]?.attributes.id;
      if (!autoId || a in this._configs) continue;
      this._configs = { ...this._configs, [a]: null };
      this.hass!
        .callApi<Record<string, any>>("GET", `config/automation/config/${encodeURIComponent(autoId)}`)
        .then((config) => (this._configs = { ...this._configs, [a]: { autoId, config } }))
        .catch(() => {});
    }
  }

  private _areaOf(entityId: string) {
    const e = this.hass!.entities?.[entityId];
    return e?.area_id ?? (e?.device_id ? this.hass!.devices?.[e.device_id]?.area_id : undefined) ?? undefined;
  }

  // Die einfache Maske greift nur, wenn der Timer ausschließlich diese Entität schaltet
  // (bzw. ihren Schalter dahinter) oder sonst nur Lampen aus demselben Bereich.
  private _targetsAllowed(targets: string[]) {
    const own = new Set([this._config!.entity, this._source]);
    if (targets.every((t) => own.has(t))) return true;
    const area = this._areaOf(this._config!.entity);
    return !!area && targets.every((t) => own.has(t) || (t.startsWith("light.") && this._areaOf(t) === area));
  }

  private _simpleTimer(automation: string) {
    const c = this._configs[automation];
    const timer = c && parseTimer(c.config);
    return timer && this._targetsAllowed(timer.targets) ? timer : undefined;
  }

  // Der HA-Editor braucht die interne ID der Automatisierung, nicht die entity_id.
  private _editPath(entityId: string) {
    const id = this.hass!.states[entityId]?.attributes.id;
    return id && this._isAdmin ? `/config/automation/edit/${encodeURIComponent(id)}` : undefined;
  }

  // So wechseln Custom Cards im HA-Frontend die Seite, ohne sie neu zu laden.
  private _navigate(path: string) {
    history.pushState(null, "", path);
    window.dispatchEvent(new CustomEvent("location-changed"));
  }

  private _renderList() {
    if (this._editing) return this._renderEditor(this._editing);
    if (!this._showList || !this._automations) return nothing;
    return html`
      <ul class="list">
        ${this._automations.map((a) => {
          const stateObj = this.hass!.states[a];
          const name = stateObj?.attributes.friendly_name ?? a;
          const enabled = stateObj?.state === "on";
          const timer = this._simpleTimer(a);
          if (timer) {
            return html`
              <li>
                <button @click=${() => this._openEditor(a, timer)}>
                  <ha-icon icon=${enabled ? "mdi:timer-outline" : "mdi:timer-off-outline"}></ha-icon>
                  <span class="label">${name}<small>${describeTimer(timer)}</small></span>
                  <ha-icon icon="mdi:pencil"></ha-icon>
                </button>
              </li>
            `;
          }
          const path = this._editPath(a);
          return html`
            <li>
              <button ?disabled=${!path} @click=${() => this._navigate(path!)}>
                <ha-icon icon=${enabled ? "mdi:robot" : "mdi:robot-off"}></ha-icon>
                <span class="label">${name}</span>
                ${path ? html`<ha-icon icon="mdi:open-in-new"></ha-icon>` : nothing}
              </button>
            </li>
          `;
        })}
        ${this._isAdmin
          ? html`
              <li>
                <button class="add" @click=${() => this._openEditor()}>
                  <ha-icon icon="mdi:timer-plus-outline"></ha-icon>
                  <span class="label">Timer hinzufügen</span>
                </button>
              </li>
            `
          : nothing}
      </ul>
    `;
  }

  private _openEditor(automation?: string, timer?: Timer) {
    const c = automation ? this._configs[automation] : undefined;
    this._editing = c && timer
      ? { autoId: c.autoId, original: c.config, timer }
      : {
          timer: {
            alias: "",
            triggers: [{ kind: "time", at: "07:00" }],
            weekdays: [],
            turnOn: true,
            targets: [this._config!.entity],
          },
        };
  }

  private _patch(p: Partial<Timer>) {
    this._editing = { ...this._editing!, error: undefined, timer: { ...this._editing!.timer, ...p } };
  }

  private _patchTrigger(i: number, t: Trigger) {
    const triggers = [...this._editing!.timer.triggers];
    triggers[i] = t;
    this._patch({ triggers });
  }

  // Nach Speichern/Löschen lädt HA die Automatisierungen neu; danach die Liste auffrischen.
  // shortcut: feste 1 s Wartezeit statt auf das Neuladen zu warten.
  private _refresh() {
    this._editing = undefined;
    setTimeout(() => {
      this._configs = {};
      this._loadedFor = undefined;
      this.requestUpdate();
    }, 1000);
  }

  private async _save() {
    const e = this._editing!;
    const name = this._config!.name ?? this.hass!.states[this._config!.entity]?.attributes.friendly_name ?? "";
    const timer = { ...e.timer, alias: e.timer.alias.trim() || `${name}: ${describeTimer(e.timer)}` };
    if (timer.triggers.some((t) => t.kind === "time" && !/^\d\d:\d\d$/.test(t.at))) {
      this._editing = { ...e, error: "Bitte bei jeder Uhrzeit einen Wert eintragen." };
      return;
    }
    this._editing = { ...e, busy: true, error: undefined };
    const autoId = e.autoId ?? String(Date.now()); // so vergibt auch der HA-Editor IDs
    try {
      await this.hass!.callApi("POST", `config/automation/config/${encodeURIComponent(autoId)}`, buildAutomation(timer, e.original));
      this._refresh();
    } catch (err: any) {
      this._editing = { ...e, busy: false, error: `Speichern fehlgeschlagen: ${err?.body?.message ?? err?.message ?? err}` };
    }
  }

  private async _delete() {
    const e = this._editing!;
    if (!e.autoId || !confirm(`Timer „${e.timer.alias || "ohne Namen"}“ löschen?`)) return;
    this._editing = { ...e, busy: true, error: undefined };
    try {
      await this.hass!.callApi("DELETE", `config/automation/config/${encodeURIComponent(e.autoId)}`);
      this._refresh();
    } catch (err: any) {
      this._editing = { ...e, busy: false, error: `Löschen fehlgeschlagen: ${err?.body?.message ?? err?.message ?? err}` };
    }
  }

  private _renderEditor(e: Editing) {
    const t = e.timer;
    const canDim = t.turnOn && t.targets.every((x) => x.startsWith("light."));
    const value = (ev: Event) => (ev.target as HTMLInputElement | HTMLSelectElement).value;
    return html`
      <div class="editor">
        <label class="field">
          <span>Name</span>
          <input .value=${t.alias} placeholder="automatisch" @input=${(ev: Event) => this._patch({ alias: value(ev) })} />
        </label>

        <div class="field">
          <span>Aktion</span>
          <div class="segments">
            <button class=${t.turnOn ? "sel" : ""} @click=${() => this._patch({ turnOn: true })}>Einschalten</button>
            <button class=${t.turnOn ? "" : "sel"} @click=${() => this._patch({ turnOn: false, brightnessPct: undefined })}>
              Ausschalten
            </button>
          </div>
        </div>

        ${canDim
          ? html`
              <div class="field">
                <span>Helligkeit</span>
                <div class="inline">
                  <input
                    type="range"
                    min="1"
                    max="100"
                    .value=${String(t.brightnessPct ?? 100)}
                    ?disabled=${t.brightnessPct == null}
                    @input=${(ev: Event) => this._patch({ brightnessPct: Number(value(ev)) })}
                  />
                  <span class="num">${t.brightnessPct != null ? `${t.brightnessPct} %` : ""}</span>
                  <label class="check">
                    <input
                      type="checkbox"
                      .checked=${t.brightnessPct == null}
                      @change=${(ev: Event) =>
                        this._patch({ brightnessPct: (ev.target as HTMLInputElement).checked ? undefined : 100 })}
                    />
                    unverändert
                  </label>
                </div>
              </div>
            `
          : nothing}

        <div class="field">
          <span>Wann</span>
          ${t.triggers.map(
            (tr, i) => html`
              <div class="inline trigger">
                <select
                  @change=${(ev: Event) => {
                    const k = value(ev);
                    this._patchTrigger(i, k === "time" ? { kind: "time", at: "07:00" } : { kind: "sun", event: k as "sunrise" | "sunset", offsetMin: 0 });
                  }}
                >
                  <option value="time" ?selected=${tr.kind === "time"}>Uhrzeit</option>
                  <option value="sunrise" ?selected=${tr.kind === "sun" && tr.event === "sunrise"}>Sonnenaufgang</option>
                  <option value="sunset" ?selected=${tr.kind === "sun" && tr.event === "sunset"}>Sonnenuntergang</option>
                </select>
                ${tr.kind === "time"
                  ? html`<input type="time" .value=${tr.at} @input=${(ev: Event) => this._patchTrigger(i, { kind: "time", at: value(ev) })} />`
                  : html`
                      <input
                        type="number"
                        step="5"
                        .value=${String(tr.offsetMin)}
                        title="Minuten; negativ = vorher, positiv = danach"
                        @input=${(ev: Event) => this._patchTrigger(i, { ...tr, offsetMin: Math.round(Number(value(ev)) || 0) })}
                      />
                      <span class="num">Min.</span>
                    `}
                ${t.triggers.length > 1
                  ? html`<button class="icon" title="Entfernen" @click=${() => this._patch({ triggers: t.triggers.filter((_, j) => j !== i) })}>
                      <ha-icon icon="mdi:close"></ha-icon>
                    </button>`
                  : nothing}
              </div>
            `,
          )}
          <button class="link" @click=${() => this._patch({ triggers: [...t.triggers, { kind: "time", at: "07:00" }] })}>
            + weitere Zeit
          </button>
        </div>

        <div class="field">
          <span>Tage <small>(keiner gewählt = täglich)</small></span>
          <div class="days">
            ${WEEKDAYS.map(
              (d, i) => html`
                <button
                  class=${t.weekdays.includes(d) ? "sel" : ""}
                  @click=${() =>
                    this._patch({ weekdays: t.weekdays.includes(d) ? t.weekdays.filter((x) => x !== d) : [...t.weekdays, d] })}
                >
                  ${["Mo", "Di", "Mi", "Do", "Fr", "Sa", "So"][i]}
                </button>
              `,
            )}
          </div>
        </div>

        ${t.targets.length > 1 || t.targets[0] !== this._config!.entity
          ? html`<div class="hint">Schaltet: ${t.targets.map((x) => this.hass!.states[x]?.attributes.friendly_name ?? x).join(", ")}</div>`
          : nothing}
        ${e.error ? html`<div class="warning">${e.error}</div>` : nothing}

        <div class="actions">
          ${e.autoId
            ? html`
                <button class="link danger" ?disabled=${e.busy} @click=${this._delete}>Löschen</button>
                <button class="link" @click=${() => this._navigate(this._editPath(this._automationFor(e.autoId!)) ?? "/config/automation")}>
                  HA-Editor
                </button>
              `
            : nothing}
          <span class="spacer"></span>
          <button class="link" @click=${() => (this._editing = undefined)}>Abbrechen</button>
          <button class="primary" ?disabled=${e.busy} @click=${this._save}>Speichern</button>
        </div>
      </div>
    `;
  }

  private _automationFor(autoId: string) {
    return Object.keys(this._configs).find((a) => this._configs[a]?.autoId === autoId) ?? "";
  }

  private _toggle() {
    const id = this._config!.entity;
    if (isUnavailable(this.hass!.states[id])) return;
    this.hass!.callService(id.split(".")[0], "toggle", { entity_id: id });
  }

  render() {
    if (!this.hass || !this._config) return nothing;
    const stateObj = this.hass.states[this._config.entity];
    if (!stateObj) {
      return html`<ha-card><div class="warning">Entität nicht gefunden: ${this._config.entity}</div></ha-card>`;
    }

    const on = stateObj.state === "on";
    const unavailable = isUnavailable(stateObj);
    const name = this._config.name ?? stateObj.attributes.friendly_name ?? stateObj.entity_id;
    if (this._dimmable()) return this._renderDimmable(stateObj, on, unavailable, name);

    const brightness = stateObj.attributes.brightness;
    return html`
      <ha-card class=${unavailable ? "unavailable" : on ? "on" : "off"}>
        <div class="row" @click=${this._toggle}>
          <ha-state-icon .hass=${this.hass} .stateObj=${stateObj} .icon=${this._config.icon}></ha-state-icon>
          <div class="info">
            <div class="name">${name}</div>
            <div class="state">
              ${unavailable ? "Nicht erreichbar" : on ? (brightness != null ? `An · ${toPct(brightness)} %` : "An") : "Aus"}
            </div>
          </div>
          ${this._renderAutomations()}
        </div>
        ${this._renderList()}
      </ha-card>
    `;
  }

  private _renderDimmable(stateObj: HassEntity, on: boolean, unavailable: boolean, name: string) {
    const pct = this._pct(stateObj);
    // Kreis mit pathLength 400: 300 Einheiten = 270°-Bogen, 1 % = 3 Einheiten.
    const angle = ((135 + pct * 2.7) * Math.PI) / 180;
    const thumbX = 50 + 42 * Math.cos(angle);
    const thumbY = 50 + 42 * Math.sin(angle);
    const lit = on || this._dragPct != null;

    return html`
      <ha-card class=${unavailable ? "unavailable" : lit ? "on" : "off"}>
        <div class="big">
          <div class="corner">${this._renderAutomations()}</div>
          <div class="dial">
            <svg
              viewBox="0 0 100 100"
              @pointerdown=${this._onPointerDown}
              @pointermove=${this._onPointerMove}
              @pointerup=${this._onPointerUp}
              @pointercancel=${this._onPointerUp}
            >
              <circle class="track" cx="50" cy="50" r="42" pathLength="400" stroke-dasharray="300 400" />
              <circle class="value" cx="50" cy="50" r="42" pathLength="400" stroke-dasharray="${pct * 3} 400" />
              <circle class="hit" cx="50" cy="50" r="42" pathLength="400" stroke-dasharray="300 400" />
              ${pct > 0 ? svg`<circle class="thumb" cx=${thumbX} cy=${thumbY} r="5" />` : nothing}
            </svg>
            <button class="bulb" title=${on ? "Ausschalten" : "Einschalten"} @click=${this._toggle}>
              <ha-icon icon=${this._config!.icon ?? (lit ? "mdi:lightbulb" : "mdi:lightbulb-outline")}></ha-icon>
              <span class="pct">${unavailable ? "Nicht erreichbar" : lit ? `${pct} %` : "Aus"}</span>
            </button>
          </div>
          <div class="name">${name}</div>
        </div>
        ${this._renderList()}
      </ha-card>
    `;
  }

  static styles = css`
    .row {
      display: flex;
      align-items: center;
      gap: 16px;
      padding: 16px;
      cursor: pointer;
      user-select: none;
    }
    button {
      font: inherit;
      color: inherit;
      background: none;
      border: none;
      cursor: pointer;
    }
    ha-state-icon {
      --mdc-icon-size: 32px;
      color: var(--state-inactive-color, var(--disabled-text-color));
    }
    .on ha-state-icon {
      color: var(--state-light-active-color, var(--amber-color, #ffc107));
    }
    .name {
      font-weight: 500;
    }
    .state {
      color: var(--secondary-text-color);
      font-size: 0.9em;
    }
    .automations {
      margin-left: auto;
      padding: 4px 8px;
      border-radius: 12px;
      display: flex;
      align-items: center;
      gap: 4px;
      color: var(--secondary-text-color);
      font-size: 0.85em;
      --mdc-icon-size: 18px;
    }
    .automations:hover {
      background: var(--secondary-background-color);
    }
    .list {
      list-style: none;
      margin: 0;
      padding: 0 8px 8px;
      border-top: 1px solid var(--divider-color);
    }
    .list button {
      display: flex;
      align-items: center;
      gap: 12px;
      width: 100%;
      padding: 8px;
      border-radius: 8px;
      text-align: left;
      --mdc-icon-size: 20px;
    }
    .list button:hover:not([disabled]) {
      background: var(--secondary-background-color);
    }
    .list button[disabled] {
      cursor: default;
      color: var(--secondary-text-color);
    }
    .list .label {
      flex: 1;
      display: flex;
      flex-direction: column;
    }
    .list small {
      color: var(--secondary-text-color);
      font-size: 0.85em;
    }
    .list .add {
      color: var(--primary-color);
    }
    .editor {
      display: flex;
      flex-direction: column;
      gap: 12px;
      padding: 12px 16px 16px;
      border-top: 1px solid var(--divider-color);
    }
    .field {
      display: flex;
      flex-direction: column;
      gap: 6px;
    }
    .field > span {
      font-size: 0.85em;
      color: var(--secondary-text-color);
    }
    .editor input:not([type="checkbox"]):not([type="range"]),
    .editor select {
      font: inherit;
      color: var(--primary-text-color);
      background: var(--secondary-background-color);
      border: 1px solid var(--divider-color);
      border-radius: 8px;
      padding: 6px 8px;
    }
    .editor input[type="number"] {
      width: 5em;
    }
    .inline {
      display: flex;
      align-items: center;
      gap: 8px;
      flex-wrap: wrap;
    }
    .inline input[type="range"] {
      flex: 1;
      accent-color: var(--state-light-active-color, var(--amber-color, #ffc107));
    }
    .num,
    .check {
      font-size: 0.85em;
      color: var(--secondary-text-color);
    }
    .segments,
    .days {
      display: flex;
      gap: 4px;
      flex-wrap: wrap;
    }
    .segments button,
    .days button {
      padding: 6px 12px;
      border-radius: 16px;
      border: 1px solid var(--divider-color);
    }
    .days button {
      min-width: 40px;
      padding: 6px 0;
    }
    .segments .sel,
    .days .sel {
      background: var(--primary-color);
      border-color: var(--primary-color);
      color: var(--text-primary-color, #fff);
    }
    .icon {
      --mdc-icon-size: 18px;
      padding: 4px;
      color: var(--secondary-text-color);
    }
    .link {
      padding: 6px 8px;
      color: var(--primary-color);
    }
    .danger {
      color: var(--error-color);
    }
    .hint {
      font-size: 0.85em;
      color: var(--secondary-text-color);
    }
    .actions {
      display: flex;
      align-items: center;
      gap: 4px;
    }
    .spacer {
      flex: 1;
    }
    .primary {
      padding: 8px 16px;
      border-radius: 18px;
      background: var(--primary-color);
      color: var(--text-primary-color, #fff);
    }
    button[disabled] {
      opacity: 0.5;
      cursor: default;
    }
    .big {
      position: relative;
      display: flex;
      flex-direction: column;
      align-items: center;
      padding: 16px;
      gap: 8px;
    }
    .corner {
      position: absolute;
      top: 8px;
      right: 8px;
    }
    .dial {
      position: relative;
      width: 180px;
      height: 180px;
    }
    .dial svg {
      width: 100%;
      height: 100%;
      touch-action: none; /* Ziehen am Ring scrollt nicht die Seite */
      pointer-events: none;
    }
    .dial circle {
      fill: none;
      transform: rotate(135deg);
      transform-origin: 50% 50%;
      stroke-linecap: round;
    }
    .track {
      stroke: var(--divider-color);
      stroke-width: 8;
    }
    .value {
      stroke: var(--state-light-active-color, var(--amber-color, #ffc107));
      stroke-width: 8;
    }
    .hit {
      stroke: transparent;
      stroke-width: 20;
      pointer-events: stroke;
      cursor: pointer;
    }
    .dial .thumb {
      transform: none;
      fill: var(--card-background-color, #fff);
      stroke: var(--state-light-active-color, var(--amber-color, #ffc107));
      stroke-width: 3;
    }
    .bulb {
      position: absolute;
      inset: 30px;
      border-radius: 50%;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      gap: 4px;
      --mdc-icon-size: 56px;
      color: var(--state-inactive-color, var(--disabled-text-color));
    }
    .on .bulb {
      color: var(--state-light-active-color, var(--amber-color, #ffc107));
    }
    .bulb:hover {
      background: var(--secondary-background-color);
    }
    .pct {
      font-size: 1.1em;
      font-weight: 500;
      color: var(--primary-text-color);
    }
    .big .name {
      font-size: 1.1em;
    }
    .unavailable ha-state-icon,
    .unavailable .info,
    .unavailable .dial {
      opacity: 0.5;
    }
    .unavailable .row {
      cursor: default;
    }
    .unavailable .dial {
      pointer-events: none;
    }
    .warning {
      padding: 16px;
      color: var(--error-color);
    }
  `;
}

customElements.define("lichtschalter-card", LichtschalterCard);

// Damit die Karte im "Karte hinzufügen"-Dialog auftaucht.
(window as any).customCards ??= [];
(window as any).customCards.push({
  type: "lichtschalter-card",
  name: "Lichtschalter",
  description: "Einfacher Lichtschalter mit Helligkeitsanzeige",
});
