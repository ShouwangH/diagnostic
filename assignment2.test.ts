// puzzles/tests/assignment2.test.ts
import { describe, it, expect } from "vitest";
import { processLibraryCirculation } from "../puzzles/assignment2"

describe("assignment2 — Library Book Circulation", () => {
  it("handles empty catalog or actions", () => {
    const out = processLibraryCirculation({ catalog: {}, actions: [] } as any);
    expect(out).toEqual({ holdings: {}, availability: {} });
  });

  it("borrows and returns books respecting copy limits", () => {
    const input = {
      catalog: { "Dune": 2, "1984": 1 },
      actions: [
        ["borrow", "alice", "Dune"],
        ["borrow", "bob", "Dune"],
        ["borrow", "bob", "1984"],
        ["borrow", "charlie", "1984"], // ignored
        ["return", "bob", "Dune"],
        ["borrow", "charlie", "Dune"],
      ],
    };
    const out = processLibraryCirculation(input as any);
    expect(out).toEqual({
      holdings: { alice: ["Dune"], bob: ["1984"], charlie: ["Dune"] },
      availability: { Dune: 0, "1984": 0 },
    });
  });

  it("ignores invalid or malformed actions", () => {
    const input = {
      catalog: { "Dune": 1 },
      actions: [
        ["borrow", "", "Dune"], // invalid user
        ["borrow", "x", ""], // invalid title
        ["return", "x", "Unknown"], // invalid book
      ],
    };
    const out = processLibraryCirculation(input as any);
    expect(out).toEqual({
      holdings: {},
      availability: { Dune: 1 },
    });
  });

  it("prevents borrowing the same book twice", () => {
    const input = {
      catalog: { "Dune": 1 },
      actions: [
        ["borrow", "alice", "Dune"],
        ["borrow", "alice", "Dune"], // ignored
      ],
    };
    const out = processLibraryCirculation(input as any);
    expect(out).toEqual({
      holdings: { alice: ["Dune"] },
      availability: { Dune: 0 },
    });
  });

  it("ignores returns of unheld books", () => {
    const input = {
      catalog: { "Dune": 1 },
      actions: [
        ["return", "bob", "Dune"], // invalid
        ["borrow", "bob", "Dune"],
        ["return", "alice", "Dune"], // invalid
      ],
    };
    const out = processLibraryCirculation(input as any);
    expect(out).toEqual({
      holdings: { bob: ["Dune"] },
      availability: { Dune: 0 },
    });
  });

  it("restores availability after valid returns", () => {
    const input = {
      catalog: { "Dune": 1 },
      actions: [
        ["borrow", "alice", "Dune"],
        ["return", "alice", "Dune"],
        ["borrow", "bob", "Dune"],
      ],
    };
    const out = processLibraryCirculation(input as any);
    expect(out).toEqual({
      holdings: { bob: ["Dune"] },
      availability: { Dune: 0 },
    });
  });

  it("handles multiple users and mixed order actions", () => {
    const input = {
      catalog: { "Dune": 2, "Frankenstein": 1 },
      actions: [
        ["borrow", "u1", "Dune"],
        ["borrow", "u2", "Dune"],
        ["return", "u1", "Dune"],
        ["borrow", "u3", "Dune"], // uses u1's returned copy
        ["borrow", "u3", "Frankenstein"],
      ],
    };
    const out = processLibraryCirculation(input as any);
    expect(out).toEqual({
      holdings: { u2: ["Dune"], u3: ["Dune", "Frankenstein"] },
      availability: { Dune: 0, Frankenstein: 0 },
    });
  });
});
