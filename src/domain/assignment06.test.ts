import { describe, expect, it } from "vitest";
import { checkAvailability } from "./availability";
import { timeInputToMinutes, minutesToLabel } from "./time";
import { SAMPLE_BOOKINGS } from "../data/bookings";
import { SAMPLE_ROOMS } from "../data/rooms";

const room = SAMPLE_ROOMS[0];
const now = 540;

describe("Shared room-check cases", () => {
  it.each([
    ["T1 free interval", 840, 60, false, "available"],
    ["T2 overlap", 570, 30, false, "overlap"],
    ["T3 blocked", 840, 30, true, "blocked"],
    ["T4 zero duration", 630, 0, false, "order"],
    ["T5 over limit", 630, 121, false, "too_long"],
    ["T6 past", 480, 30, false, "past"],
    ["T7 adjacent", 630, 30, false, "available"],
  ] as const)("%s", (_name, start, duration, blocked, expected) => {
    const result = checkAvailability(start, start + duration, { ...room, blocked }, SAMPLE_BOOKINGS, now);
    expect(result.ok ? "available" : result.reason).toBe(expected);
  });

  it("T8 repeats the check without changing bookings", () => {
    const original = JSON.stringify(SAMPLE_BOOKINGS);
    for (let i = 0; i < 2; i++) {
      expect(checkAvailability(840, 870, room, SAMPLE_BOOKINGS, now).ok).toBe(true);
    }
    expect(JSON.stringify(SAMPLE_BOOKINGS)).toBe(original);
  });
});

describe("Input validation regressions", () => {
  it("rejects a non-finite reference time", () => {
    expect(checkAvailability(840, 900, room, SAMPLE_BOOKINGS, NaN)).toMatchObject({ ok: false, reason: "invalid" });
  });
  it("rejects fractional times", () => {
    expect(checkAvailability(840.5, 900, room, SAMPLE_BOOKINGS, now)).toMatchObject({ ok: false, reason: "invalid" });
  });
  it.each(["14:60", "14:", "14:00:30", "24:01", " 14:00"])("rejects malformed time %s", (value) => {
    expect(timeInputToMinutes(value)).toBeNaN();
  });
  it("shows a neutral label for missing time", () => {
    expect(minutesToLabel(NaN)).toBe("—");
  });
  it("preserves the same-day midnight boundary", () => {
    expect(timeInputToMinutes("24:00")).toBe(1440);
    expect(minutesToLabel(1440)).toBe("12:00 AM");
  });
});
