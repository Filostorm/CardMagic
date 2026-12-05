import { describe, expect, it } from "vitest";

import { isCardTextBoxEmpty } from "@/lib/rules-text";

describe("isCardTextBoxEmpty", () => {
  it("is empty when rules and flavor text are blank or whitespace", () => {
    expect(isCardTextBoxEmpty({ rulesText: "", flavorText: "" })).toBe(true);
    expect(isCardTextBoxEmpty({ rulesText: " \n", flavorText: "\t" })).toBe(true);
  });

  it("is not empty when either rules or flavor text has content", () => {
    expect(isCardTextBoxEmpty({ rulesText: "Trample", flavorText: "" })).toBe(false);
    expect(isCardTextBoxEmpty({ rulesText: "", flavorText: "It waits." })).toBe(false);
  });
});
