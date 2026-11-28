import { LitElement, html, svg, css, nothing } from "lit";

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
  callService(domain: string, service: string, data?: Record<string, unknown>): Promise<unknown>;
  callWS<T>(msg: Record<string, unknown>): Promise<T>;
}
interface CardConfig {
  type: string;
  entity: string;
  name?: string;
  icon?: string;
}

class LichtschalterCard extends LitElement {
  static properties = {
    hass: { attribute: false },
    _config: { state: true },
    _automations: { state: true },
    _showList: { state: true },
    _dragPct: { state: true },
  };

  hass?: Hass;
  private _config?: CardConfig;
  // IDs der Automatisierungen, die diese Entität verwenden. undefined = noch nicht geladen.
  private _automations?: string[];
  private _loadedFor?: string;
  private _showList = false;
  // Helligkeit während des Ziehens am Ring, bevor HA den neuen Wert meldet.
  private _dragPct?: number;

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
    return stateObj.state === "on" && b != null ? Math.round((b / 255) * 100) : 0;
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
    this._loadAutomations(id).then((list) => {
      if (this._loadedFor === id) this._automations = list;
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
    if (source) ids.push(source);

    const results = await Promise.all(
      ids.map((e) =>
        this.hass!
          .callWS<{ automation?: string[] }>({ type: "search/related", item_type: "entity", item_id: e })
          .then((r) => r.automation ?? [])
          .catch(() => [] as string[]),
      ),
    );
    return [...new Set(results.flat())];
  }

  private _renderAutomations() {
    const ids = this._automations;
    if (!ids?.length) return nothing;
    const active = ids.filter((a) => this.hass!.states[a]?.state === "on").length;
    return html`
      <button class="automations" title="Automatisierungen" @click=${this._automationsClicked}>
        <ha-icon icon="mdi:robot"></ha-icon>
        ${active}/${ids.length}
      </button>
    `;
  }

  private _automationsClicked(ev: Event) {
    ev.stopPropagation(); // sonst schaltet der Klick auch das Licht
    const ids = this._automations!;
    if (ids.length === 1 && this._editPath(ids[0])) {
      this._navigate(this._editPath(ids[0])!);
    } else {
      this._showList = !this._showList;
    }
  }

  // Der Editor braucht die interne ID der Automatisierung, nicht die entity_id.
  // Automatisierungen aus YAML ohne `id:` und Nicht-Admins können nicht bearbeiten.
  private _editPath(entityId: string) {
    const id = this.hass!.states[entityId]?.attributes.id;
    return id && this.hass!.user?.is_admin ? `/config/automation/edit/${encodeURIComponent(id)}` : undefined;
  }

  // So wechseln Custom Cards im HA-Frontend die Seite, ohne sie neu zu laden.
  private _navigate(path: string) {
    history.pushState(null, "", path);
    window.dispatchEvent(new CustomEvent("location-changed"));
  }

  private _renderList() {
    if (!this._showList || !this._automations?.length) return nothing;
    return html`
      <ul class="list">
        ${this._automations.map((a) => {
          const stateObj = this.hass!.states[a];
          const path = this._editPath(a);
          return html`
            <li>
              <button ?disabled=${!path} @click=${() => this._navigate(path!)}>
                <ha-icon icon=${stateObj?.state === "on" ? "mdi:robot" : "mdi:robot-off"}></ha-icon>
                <span>${stateObj?.attributes.friendly_name ?? a}</span>
                ${path ? html`<ha-icon icon="mdi:pencil"></ha-icon>` : nothing}
              </button>
            </li>
          `;
        })}
      </ul>
    `;
  }

  private _toggle() {
    const id = this._config!.entity;
    this.hass!.callService(id.split(".")[0], "toggle", { entity_id: id });
  }

  render() {
    if (!this.hass || !this._config) return nothing;
    const stateObj = this.hass.states[this._config.entity];
    if (!stateObj) {
      return html`<ha-card><div class="warning">Entität nicht gefunden: ${this._config.entity}</div></ha-card>`;
    }

    const on = stateObj.state === "on";
    const name = this._config.name ?? stateObj.attributes.friendly_name ?? stateObj.entity_id;
    if (this._dimmable()) return this._renderDimmable(stateObj, on, name);

    const brightness = stateObj.attributes.brightness;
    return html`
      <ha-card class=${on ? "on" : "off"}>
        <div class="row" @click=${this._toggle}>
          <ha-state-icon .hass=${this.hass} .stateObj=${stateObj} .icon=${this._config.icon}></ha-state-icon>
          <div class="info">
            <div class="name">${name}</div>
            <div class="state">
              ${on ? (brightness != null ? `An · ${Math.round((brightness / 255) * 100)} %` : "An") : "Aus"}
            </div>
          </div>
          ${this._renderAutomations()}
        </div>
        ${this._renderList()}
      </ha-card>
    `;
  }

  private _renderDimmable(stateObj: HassEntity, on: boolean, name: string) {
    const pct = this._pct(stateObj);
    // Kreis mit pathLength 400: 300 Einheiten = 270°-Bogen, 1 % = 3 Einheiten.
    const angle = ((135 + pct * 2.7) * Math.PI) / 180;
    const thumbX = 50 + 42 * Math.cos(angle);
    const thumbY = 50 + 42 * Math.sin(angle);
    const lit = on || this._dragPct != null;

    return html`
      <ha-card class=${lit ? "on" : "off"}>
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
              <span class="pct">${lit ? `${pct} %` : "Aus"}</span>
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
    .list span {
      flex: 1;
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
