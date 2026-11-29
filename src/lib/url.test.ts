import { describe, expect, it } from "vitest";
import { joinBase } from "./url";

describe("joinBase", () => {
  it("links to the top of the site without a base", () => {
    expect(joinBase("/", "/")).toBe("/");
    expect(joinBase("/", "team/")).toBe("/team/");
    expect(joinBase("/", "/team/")).toBe("/team/");
  });

  it("puts a base path in front", () => {
    expect(joinBase("/webpage", "/")).toBe("/webpage/");
    expect(joinBase("/webpage/", "/team/")).toBe("/webpage/team/");
    expect(joinBase("/webpage", "research/")).toBe("/webpage/research/");
  });
});
