import { describe, it, expect } from "vitest";
import { fillDaysMap } from "@/lib/utils/stats-utils";

describe("stats-utils fillDaysMap", () => {
  it("should generate empty map and merge database records", () => {
    const today = new Date().toISOString().slice(0, 10);
    const yesterdayDate = new Date();
    yesterdayDate.setDate(yesterdayDate.getDate() - 1);
    const yesterday = yesterdayDate.toISOString().slice(0, 10);

    const rawData = [
      { day: today, count: 5 },
      { day: yesterday, count: 12 },
    ];

    const res = fillDaysMap(3, rawData);
    expect(res.length).toBe(3);

    const todayRecord = res.find((r) => r.date === today);
    const yesterdayRecord = res.find((r) => r.date === yesterday);

    expect(todayRecord?.count).toBe(5);
    expect(yesterdayRecord?.count).toBe(12);

    // Third day (2 days ago) should be 0
    const twoDaysAgoDate = new Date();
    twoDaysAgoDate.setDate(twoDaysAgoDate.getDate() - 2);
    const twoDaysAgo = twoDaysAgoDate.toISOString().slice(0, 10);
    const twoDaysAgoRecord = res.find((r) => r.date === twoDaysAgo);
    expect(twoDaysAgoRecord?.count).toBe(0);
  });
});
