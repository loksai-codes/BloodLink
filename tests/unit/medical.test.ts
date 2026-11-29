import { describe, expect, it } from "vitest";
import { BLOOD_GROUPS, CAN_DONATE_TO, compatibleDonorGroups, INTERVAL_DAYS } from "@/config/medical";
import { radiusForWave, RADIUS_STEPS_KM } from "@/config/outreach";

describe("red cell compatibility", () => {
  it("every group can donate to itself", () => {
    for (const g of BLOOD_GROUPS) expect(CAN_DONATE_TO[g]).toContain(g);
  });

  it("O- is the universal donor and AB+ the universal recipient", () => {
    expect([...CAN_DONATE_TO["O-"]].sort()).toEqual([...BLOOD_GROUPS].sort());
    expect(compatibleDonorGroups("AB+").sort()).toEqual([...BLOOD_GROUPS].sort());
  });

  it("matches requirements.md §6 for recipients", () => {
    expect(compatibleDonorGroups("B-").sort()).toEqual(["B-", "O-"]);
    expect(compatibleDonorGroups("O-")).toEqual(["O-"]);
    expect(compatibleDonorGroups("O+").sort()).toEqual(["O+", "O-"]);
    expect(compatibleDonorGroups("A+").sort()).toEqual(["A+", "A-", "O+", "O-"]);
    expect(compatibleDonorGroups("AB-").sort()).toEqual(["A-", "AB-", "B-", "O-"]);
  });

  it("uses the default donation intervals", () => {
    expect(INTERVAL_DAYS).toEqual({ M: 90, F: 120 });
  });
});

describe("radiusForWave", () => {
  it("follows the radius steps and caps at the largest", () => {
    expect([1, 2, 3, 4].map(radiusForWave)).toEqual([...RADIUS_STEPS_KM]);
    expect(radiusForWave(5)).toBe(40);
    expect(radiusForWave(6)).toBe(40);
  });
});
