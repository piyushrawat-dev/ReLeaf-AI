/**
 * Shared validation schema: PRD §19 scenarios 4 and 5, PRD §18 copy.
 */

import { describe, expect, it } from "vitest";
import { MAX_LOCATION_LENGTH, treeInputSchema } from "@/lib/validation/input-schema";
import { SCENARIO_2 } from "../fixtures";

function messagesFor(input: unknown, field: string) {
  const r = treeInputSchema.safeParse(input);
  if (r.success) return [];
  return r.error.issues.filter((i) => i.path[0] === field).map((i) => i.message);
}

describe("tree count (PRD §19 scenario 4)", () => {
  it.each([-50, 0, undefined, Number.NaN])("rejects %s with the PRD message", (treeCount) => {
    expect(messagesFor({ ...SCENARIO_2, treeCount }, "treeCount")).toEqual([
      "Please enter a positive number of trees.",
    ]);
  });
});

describe("missing tree characteristics (PRD §19 scenario 5)", () => {
  const MSG = "Additional tree information is required for a more meaningful estimate.";

  it("rejects missing age and diameter with the PRD §18 message", () => {
    const { averageAge: _a, averageDiameter: _d, ...rest } = SCENARIO_2;
    void _a;
    void _d;
    expect(messagesFor(rest, "averageAge")).toEqual([MSG]);
    expect(messagesFor(rest, "averageDiameter")).toEqual([MSG]);
  });

  it("treats NaN, null and empty strings as missing", () => {
    expect(messagesFor({ ...SCENARIO_2, averageAge: Number.NaN }, "averageAge")).toEqual([MSG]);
    expect(messagesFor({ ...SCENARIO_2, averageDiameter: null }, "averageDiameter")).toEqual([MSG]);
    expect(messagesFor({ ...SCENARIO_2, averageAge: "" }, "averageAge")).toEqual([MSG]);
  });

  it("keeps existing messages for other invalid values", () => {
    expect(messagesFor({ ...SCENARIO_2, averageAge: -1 }, "averageAge")).toEqual([
      "Age must be zero or greater.",
    ]);
    expect(messagesFor({ ...SCENARIO_2, averageDiameter: 0 }, "averageDiameter")).toEqual([
      "Diameter must be a positive number.",
    ]);
    expect(messagesFor({ ...SCENARIO_2, averageAge: "abc" }, "averageAge")).toEqual([
      "Please enter a valid tree age.",
    ]);
  });

  it("accepts age 0", () => {
    expect(treeInputSchema.safeParse({ ...SCENARIO_2, averageAge: 0 }).success).toBe(true);
  });
});

describe("location text fields", () => {
  it("rejects whitespace-only state and district", () => {
    expect(messagesFor({ ...SCENARIO_2, district: "   " }, "district")).toEqual([
      "Please enter a district or location.",
    ]);
    expect(messagesFor({ ...SCENARIO_2, state: " " }, "state")).toEqual(["Please select a state."]);
  });

  it("trims surrounding whitespace", () => {
    const r = treeInputSchema.parse({ ...SCENARIO_2, state: " Uttarakhand ", district: "  Dehradun " });
    expect(r.state).toBe("Uttarakhand");
    expect(r.district).toBe("Dehradun");
  });

  it("caps length at MAX_LOCATION_LENGTH characters", () => {
    expect(MAX_LOCATION_LENGTH).toBe(100);
    const ok = "a".repeat(MAX_LOCATION_LENGTH);
    expect(treeInputSchema.safeParse({ ...SCENARIO_2, district: ok }).success).toBe(true);
    expect(messagesFor({ ...SCENARIO_2, district: ok + "a" }, "district")).toEqual([
      "District must be at most 100 characters.",
    ]);
    expect(messagesFor({ ...SCENARIO_2, state: ok + "a" }, "state")).toEqual([
      "State must be at most 100 characters.",
    ]);
  });
});
