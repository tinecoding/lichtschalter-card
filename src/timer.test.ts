import { test } from "node:test";
import assert from "node:assert/strict";
import { parseTimer, buildAutomation, describeTimer } from "./timer.ts";

const simple = {
  id: "1700000000000",
  alias: "Flur morgens",
  description: "von Hand",
  mode: "single",
  triggers: [
    { trigger: "time", at: "06:30:00" },
    { trigger: "sun", event: "sunset", offset: "-00:30:00" },
  ],
  conditions: [{ condition: "time", weekday: ["mon", "tue", "wed", "thu", "fri"] }],
  actions: [{ action: "light.turn_on", metadata: {}, target: { entity_id: "light.flur" }, data: { brightness_pct: 40 } }],
};

test("einfache Automatisierung wird erkannt", () => {
  const t = parseTimer(simple)!;
  assert.deepEqual(t, {
    alias: "Flur morgens",
    triggers: [
      { kind: "time", at: "06:30" },
      { kind: "sun", event: "sunset", offsetMin: -30 },
    ],
    weekdays: ["mon", "tue", "wed", "thu", "fri"],
    turnOn: true,
    brightnessPct: 40,
    targets: ["light.flur"],
  });
  assert.equal(describeTimer(t), "An 40 % · 06:30, Sonnenuntergang −30 Min. · Mo–Fr");
});

test("Lesen und wieder Speichern verliert nichts", () => {
  const out = buildAutomation(parseTimer(simple)!, simple);
  assert.equal(out.id, simple.id);
  assert.equal(out.description, "von Hand");
  assert.deepEqual(parseTimer(out), parseTimer(simple));
});

test("alte Schreibweise (platform/service, Einzahl) wird erkannt und umgeschrieben", () => {
  const old = {
    alias: "alt",
    trigger: { platform: "time", at: "22:00" },
    action: { service: "switch.turn_off", entity_id: "switch.flur" },
  };
  const t = parseTimer(old)!;
  assert.deepEqual(t.targets, ["switch.flur"]);
  assert.equal(t.turnOn, false);
  const out = buildAutomation(t, old);
  assert.equal(out.trigger, undefined);
  assert.equal(out.action, undefined);
  assert.equal(out.actions[0].action, "switch.turn_off");
});

test("Sonnen-Automatisierung aus dem HA-Editor (Versatz als Objekt) wird erkannt", () => {
  const fromEditor = (offset: unknown) => ({
    alias: "Abends an",
    triggers: [{ trigger: "sun", event: "sunset", offset }],
    actions: [{ action: "light.turn_on", metadata: {}, data: {}, target: { entity_id: "light.flur" } }],
  });
  const offsetOf = (o: unknown) => (parseTimer(fromEditor(o))?.triggers[0] as any)?.offsetMin;
  assert.equal(offsetOf({ hours: 0, minutes: -30, seconds: 0 }), -30);
  assert.equal(offsetOf({ hours: 1, minutes: 15, seconds: 0 }), 75);
  assert.equal(offsetOf(0), 0);
  assert.equal(offsetOf("-0:45"), -45);
  assert.equal(offsetOf({ hours: 0, minutes: 10, seconds: 30 }), undefined); // Sekunden kann die Maske nicht
});

test("alles, was die Maske nicht kennt, wird abgelehnt", () => {
  const variants: Record<string, unknown> = {
    "Zusatzfeld oben": { ...simple, variables: { x: 1 } },
    "Trigger mit id": { ...simple, triggers: [{ trigger: "time", at: "06:30", id: "morgen" }] },
    "Uhrzeit aus Helfer": { ...simple, triggers: [{ trigger: "time", at: "input_datetime.wecker" }] },
    "Sekunden": { ...simple, triggers: [{ trigger: "time", at: "06:30:15" }] },
    "zweite Bedingung": { ...simple, conditions: [...simple.conditions, { condition: "state", entity_id: "x", state: "on" }] },
    "zwei Aktionen": { ...simple, actions: [...simple.actions, ...simple.actions] },
    "Farbe": { ...simple, actions: [{ action: "light.turn_on", target: { entity_id: "light.flur" }, data: { rgb_color: [1, 2, 3] } }] },
    "Bereich als Ziel": { ...simple, actions: [{ action: "light.turn_on", target: { area_id: "flur" } }] },
    "anderer Dienst": { ...simple, actions: [{ action: "light.toggle", target: { entity_id: "light.flur" } }] },
    "deaktivierter Trigger": { ...simple, triggers: [{ trigger: "time", at: "06:30", enabled: false }] },
  };
  for (const [name, cfg] of Object.entries(variants)) assert.equal(parseTimer(cfg), undefined, name);
});

test("gemischte Ziele schalten über homeassistant, Helligkeit nur bei reinen Lampen", () => {
  const t = { alias: "x", triggers: [{ kind: "time" as const, at: "07:00" }], weekdays: [], turnOn: true, brightnessPct: 50, targets: ["light.a", "switch.b"] };
  const out = buildAutomation(t);
  assert.equal(out.actions[0].action, "homeassistant.turn_on");
  assert.deepEqual(out.actions[0].data, {});
  assert.deepEqual(out.conditions, []);
});
