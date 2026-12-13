import { test } from "node:test";
import assert from "node:assert/strict";
import { createDemoStore } from "../src/lib/demo-store.ts";
import {
  standChannels,
  initialChannels,
  requestSwitch,
  totalWatts,
} from "../src/model.ts";

test("Стенд: отказ при 8,4 Вт, затем 4,2 → 2,4 → 6,6 Вт", () => {
  const state = { ...standChannels };
  assert.equal(totalWatts(state), 4.2);
  assert.deepEqual(requestSwitch(state, "CH2", "online"), {
    ok: false,
    reason: "limit",
  });
  const low = requestSwitch(state, "CH1", "online").next;
  assert.equal(totalWatts(low), 2.4);
  const high = requestSwitch(low, "CH2", "online").next;
  assert.equal(totalWatts(high), 6.6);
  assert.deepEqual(high, initialChannels);
  for (const value of [state, low, high]) assert.equal(value.CH3, true);
});

test("Запрет чтения и записи не сбрасывает состояние открытой вкладки", () => {
  const store = createDemoStore(() => {
    throw new Error("unavailable");
  });
  assert.equal(store.getItem("specwatt-consent"), null);
  assert.equal(store.setItem("specwatt-consent", "local"), false);
  assert.equal(store.getItem("specwatt-consent"), "local");
  assert.equal(store.getItem("specwatt-channels"), null);
});

test("После восстановления записи видны новые данные, а не старый кэш", () => {
  let value = "old";
  let blocked = true;
  const store = createDemoStore(() => ({
    getItem: () => value,
    setItem: (_, v) => {
      if (blocked) throw new Error("full");
      value = v;
    },
  }));
  assert.equal(store.setItem("specwatt-plans", "tab"), false);
  assert.equal(store.getItem("specwatt-plans"), "tab");
  blocked = false;
  assert.equal(store.setItem("specwatt-plans", "saved"), true);
  value = "edited elsewhere";
  assert.equal(store.getItem("specwatt-plans"), value);
});
