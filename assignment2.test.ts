// puzzles/tests/assignment2.test.ts
import { describe, it, expect } from "vitest";
import { routeParcels } from "../puzzles/assignment2";

describe("assignment2 — Shipping Hub Parcel Routing System", () => {
  it("handles empty input gracefully", () => {
    const out = routeParcels({ trucks: [], parcels: [] } as any);
    expect(out).toEqual({ assignments: {}, unassigned: [] });
  });

  it("assigns parcels respecting region and capacity", () => {
    const input = {
      trucks: [
        { id: "T1", region: "north", capacity: 10 },
        { id: "T2", region: "north", capacity: 5 },
        { id: "T3", region: "south", capacity: 8 },
      ],
      parcels: [
        { id: "P1", region: "north", weight: 6 },
        { id: "P2", region: "south", weight: 5 },
        { id: "P3", region: "north", weight: 4 },
        { id: "P4", region: "north", weight: 7 },
      ],
    };
    const out = routeParcels(input as any);
    expect(out).toEqual({
      assignments: { T1: ["P1", "P3"], T2: [], T3: ["P2"] },
      unassigned: ["P4"],
    });
  });

  it("assigns to multiple trucks within same region", () => {
    const input = {
      trucks: [
        { id: "T1", region: "east", capacity: 5 },
        { id: "T2", region: "east", capacity: 5 },
      ],
      parcels: [
        { id: "P1", region: "east", weight: 5 },
        { id: "P2", region: "east", weight: 5 },
        { id: "P3", region: "east", weight: 1 }, // no room left
      ],
    };
    const out = routeParcels(input as any);
    expect(out).toEqual({
      assignments: { T1: ["P1"], T2: ["P2"] },
      unassigned: ["P3"],
    });
  });

  it("picks truck with smallest id when multiple fit", () => {
    const input = {
      trucks: [
        { id: "T9", region: "north", capacity: 10 },
        { id: "T3", region: "north", capacity: 10 },
      ],
      parcels: [{ id: "P1", region: "north", weight: 5 }],
    };
    const out = routeParcels(input as any);
    // lexicographically "T3" < "T9"
    expect(out.assignments).toEqual({ T3: ["P1"], T9: [] });
  });

  it("marks parcels with no matching region as unassigned", () => {
    const input = {
      trucks: [{ id: "T1", region: "west", capacity: 10 }],
      parcels: [{ id: "P1", region: "east", weight: 4 }],
    };
    const out = routeParcels(input as any);
    expect(out).toEqual({ assignments: { T1: [] }, unassigned: ["P1"] });
  });

  it("ignores malformed or invalid data", () => {
    const input = {
      trucks: [
        { id: "T1", region: "north", capacity: -10 }, // invalid
        { id: "T2", region: "", capacity: 5 }, // invalid
      ],
      parcels: [
        { id: "P1", region: "north", weight: 5 },
        { id: "P2", region: "north", weight: 0 }, // invalid
      ],
    };
    const out = routeParcels(input as any);
    expect(out).toEqual({ assignments: {}, unassigned: ["P1"] });
  });

  it("handles partial capacity over multiple parcels correctly", () => {
    const input = {
      trucks: [
        { id: "T1", region: "north", capacity: 8 },
        { id: "T2", region: "north", capacity: 6 },
      ],
      parcels: [
        { id: "A", region: "north", weight: 5 },
        { id: "B", region: "north", weight: 3 }, // fits in T1 (5+3=8)
        { id: "C", region: "north", weight: 4 }, // goes to T2 (cap6)
        { id: "D", region: "north", weight: 3 }, // T2 full after this
        { id: "E", region: "north", weight: 5 }, // unassigned
      ],
    };
    const out = routeParcels(input as any);
    expect(out).toEqual({
      assignments: { T1: ["A", "B"], T2: ["C", "D"] },
      unassigned: ["E"],
    });
  });

  it("ignores duplicates of same parcel id deterministically", () => {
    const input = {
      trucks: [{ id: "T1", region: "north", capacity: 10 }],
      parcels: [
        { id: "P1", region: "north", weight: 4 },
        { id: "P1", region: "north", weight: 3 }, // duplicate id
      ],
    };
    const out = routeParcels(input as any);
    expect(out.assignments.T1).toEqual(["P1"]);
  });
});
