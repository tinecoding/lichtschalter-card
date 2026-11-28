// Einfache Timer <-> HA-Automatisierungen.
//
// Ein "einfacher Timer" ist eine Automatisierung mit
//   - einem oder mehreren Auslösern: Uhrzeit oder Sonnenauf-/-untergang (mit Versatz)
//   - optional einer Bedingung "nur an diesen Wochentagen"
//   - genau einer Aktion: ein- oder ausschalten (optional mit Helligkeit)
// parseTimer ist absichtlich streng: Jedes Feld, das die Maske nicht kennt, führt zu
// `undefined`. So kann Speichern über die Maske nie etwas aus einer Automatisierung löschen.

export type Trigger =
  | { kind: "time"; at: string } // "HH:MM"
  | { kind: "sun"; event: "sunrise" | "sunset"; offsetMin: number }; // negativ = vorher

export interface Timer {
  alias: string;
  triggers: Trigger[];
  weekdays: string[]; // leer = jeden Tag
  turnOn: boolean;
  brightnessPct?: number;
  targets: string[];
}

export const WEEKDAYS = ["mon", "tue", "wed", "thu", "fri", "sat", "sun"];
const DOMAINS = ["light", "switch", "homeassistant"];

type Obj = Record<string, any>;
const isObj = (v: unknown): v is Obj => typeof v === "object" && v !== null && !Array.isArray(v);
const toList = (v: unknown): unknown[] => (v == null ? [] : Array.isArray(v) ? v : [v]);
const onlyKeys = (o: Obj, allowed: string[]) => Object.keys(o).every((k) => allowed.includes(k));
// HA akzeptiert neue (triggers/trigger:) und alte (trigger/platform:) Schreibweise.
const pick = (o: Obj, neu: string, alt: string) => o[neu] ?? o[alt];

const TIME_RE = /^([01]\d|2[0-3]):([0-5]\d)(?::00)?$/;
const OFFSET_RE = /^([+-])?(\d{1,2}):([0-5]\d)(?::00)?$/;
const DURATION_SECONDS: Record<string, number> = { days: 86400, hours: 3600, minutes: 60, seconds: 1 };

function parseTrigger(t: unknown): Trigger | undefined {
  if (!isObj(t)) return;
  const kind = pick(t, "trigger", "platform");
  if (kind === "time" && onlyKeys(t, ["trigger", "platform", "at"])) {
    const m = typeof t.at === "string" && TIME_RE.exec(t.at);
    return m ? { kind: "time", at: `${m[1]}:${m[2]}` } : undefined;
  }
  if (kind === "sun" && onlyKeys(t, ["trigger", "platform", "event", "offset"])) {
    if (t.event !== "sunrise" && t.event !== "sunset") return;
    const offsetMin = parseOffset(t.offset);
    return offsetMin == null ? undefined : { kind: "sun", event: t.event, offsetMin };
  }
}

// Versatz in Minuten. HA kennt drei Formen: Sekunden als Zahl, "-HH:MM:SS" und, so speichert
// es der HA-Editor, ein Objekt wie {hours: 0, minutes: -30, seconds: 0} (vorher = negative Felder).
function parseOffset(o: unknown): number | undefined {
  if (o == null) return 0;
  if (isObj(o)) {
    if (!onlyKeys(o, [...Object.keys(DURATION_SECONDS), "milliseconds"]) || (o.milliseconds ?? 0) !== 0) return;
    if (!Object.values(o).every((v) => typeof v === "number")) return;
    o = Object.keys(DURATION_SECONDS).reduce((sum, k) => sum + ((o as Obj)[k] ?? 0) * DURATION_SECONDS[k], 0);
  }
  if (typeof o === "number") return o % 60 === 0 ? o / 60 : undefined; // Sekunden
  const m = typeof o === "string" && OFFSET_RE.exec(o);
  if (!m) return;
  const min = Number(m[2]) * 60 + Number(m[3]);
  return m[1] === "-" ? -min : min;
}

function parseWeekdays(conditions: unknown[]): string[] | undefined {
  if (conditions.length === 0) return [];
  const c = conditions[0];
  if (conditions.length > 1 || !isObj(c) || c.condition !== "time" || !onlyKeys(c, ["condition", "weekday"])) return;
  const days = toList(c.weekday);
  return days.length && days.every((d) => WEEKDAYS.includes(d as string)) ? (days as string[]) : undefined;
}

export function parseTimer(config: unknown): Timer | undefined {
  if (!isObj(config)) return;
  const top = ["id", "alias", "description", "mode", "triggers", "trigger", "conditions", "condition", "actions", "action"];
  if (!onlyKeys(config, top)) return;

  const triggers = toList(pick(config, "triggers", "trigger")).map(parseTrigger);
  if (!triggers.length || triggers.some((t) => !t)) return;

  const weekdays = parseWeekdays(toList(pick(config, "conditions", "condition")));
  if (!weekdays) return;

  const actions = toList(pick(config, "actions", "action"));
  const a = actions[0];
  if (actions.length !== 1 || !isObj(a) || !onlyKeys(a, ["action", "service", "target", "data", "metadata", "entity_id"])) return;
  const [domain, service] = String(pick(a, "action", "service")).split(".");
  if (!DOMAINS.includes(domain) || (service !== "turn_on" && service !== "turn_off")) return;
  if (a.metadata != null && !(isObj(a.metadata) && Object.keys(a.metadata).length === 0)) return;
  if (a.target != null && !(isObj(a.target) && onlyKeys(a.target, ["entity_id"]))) return;

  const data: Obj = a.data ?? {};
  if (!isObj(data) || !onlyKeys(data, ["brightness_pct", "entity_id"])) return;
  const brightnessPct = data.brightness_pct;
  if (brightnessPct != null && (service !== "turn_on" || typeof brightnessPct !== "number")) return;

  const targets = [...toList(a.target?.entity_id), ...toList(a.entity_id), ...toList(data.entity_id)];
  if (!targets.length || !targets.every((e) => typeof e === "string" && e.includes("."))) return;

  return {
    alias: typeof config.alias === "string" ? config.alias : "",
    triggers: triggers as Trigger[],
    weekdays,
    turnOn: service === "turn_on",
    brightnessPct,
    targets: targets as string[],
  };
}

const pad = (n: number) => String(n).padStart(2, "0");

function buildTrigger(t: Trigger): Obj {
  if (t.kind === "time") return { trigger: "time", at: `${t.at}:00` };
  const out: Obj = { trigger: "sun", event: t.event };
  if (t.offsetMin) {
    const m = Math.abs(t.offsetMin);
    out.offset = `${t.offsetMin < 0 ? "-" : ""}${pad(Math.floor(m / 60))}:${pad(m % 60)}:00`;
  }
  return out;
}

// Baut die Automatisierung. Bei einer bestehenden bleiben id, description und mode erhalten.
export function buildAutomation(timer: Timer, original: Obj = {}): Obj {
  const domains = new Set(timer.targets.map((e) => e.split(".")[0]));
  const domain = domains.size === 1 && DOMAINS.includes([...domains][0]) ? [...domains][0] : "homeassistant";
  const data: Obj = {};
  if (timer.turnOn && timer.brightnessPct != null && domain === "light") data.brightness_pct = timer.brightnessPct;

  const { trigger, condition, action, triggers, conditions, actions, ...rest } = original;
  return {
    description: "Erstellt mit der Lichtschalter-Karte",
    mode: "single",
    ...rest,
    alias: timer.alias,
    triggers: timer.triggers.map(buildTrigger),
    conditions:
      timer.weekdays.length && timer.weekdays.length < 7 ? [{ condition: "time", weekday: timer.weekdays }] : [],
    actions: [{ action: `${domain}.turn_${timer.turnOn ? "on" : "off"}`, target: { entity_id: timer.targets }, data }],
  };
}

const DAY_LABELS: Record<string, string> = { mon: "Mo", tue: "Di", wed: "Mi", thu: "Do", fri: "Fr", sat: "Sa", sun: "So" };

// Kurzbeschreibung für die Liste, z. B. "An · 06:30 · Mo–Fr".
export function describeTimer(t: Timer): string {
  const when = t.triggers
    .map((tr) => {
      if (tr.kind === "time") return tr.at;
      const name = tr.event === "sunrise" ? "Sonnenaufgang" : "Sonnenuntergang";
      if (!tr.offsetMin) return name;
      return `${name} ${tr.offsetMin < 0 ? "−" : "+"}${Math.abs(tr.offsetMin)} Min.`;
    })
    .join(", ");
  const sorted = WEEKDAYS.filter((d) => t.weekdays.includes(d));
  const days =
    sorted.length === 0 || sorted.length === 7
      ? "täglich"
      : sorted.join() === "mon,tue,wed,thu,fri"
        ? "Mo–Fr"
        : sorted.join() === "sat,sun"
          ? "Sa–So"
          : sorted.map((d) => DAY_LABELS[d]).join(", ");
  const what = t.turnOn ? (t.brightnessPct != null ? `An ${t.brightnessPct} %` : "An") : "Aus";
  return `${what} · ${when} · ${days}`;
}
