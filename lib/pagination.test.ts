import { describe, expect, it } from "vitest";

import { parsePage } from "./pagination";

describe("parsePage", () => {
  it.each([
    ["2", 2],
    ["1", 1],
    ["3", 3],
    ["99", 3],
    ["0", 1],
    ["-1", 1],
    ["1.5", 1],
    ["abc", 1],
    ["", 1],
    [undefined, 1],
    [["2", "3"], 1],
  ])("reads %j as page %i of 3", (value, expected) => {
    expect(parsePage(value, 3)).toBe(expected);
  });

  it("returns the first page when there are no prints", () => {
    expect(parsePage("2", 0)).toBe(1);
  });
});
