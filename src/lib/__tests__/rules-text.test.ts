import { describe, expect, it } from "vitest";

import { getRawOffsetAfterRenderedText, indexOfOrderedPart, isCardTextBoxEmpty } from "@/lib/rules-text";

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

describe("getRawOffsetAfterRenderedText", () => {
  it("is the rendered length when everything is rendered", () => {
    expect(getRawOffsetAfterRenderedText("Draw a card.", "Draw a")).toBe(6);
    expect(getRawOffsetAfterRenderedText("Draw a card.", "")).toBe(0);
  });

  it("skips symbol tokens and line breaks that were not rendered as text", () => {
    const raw = "{T}, pay {2}: Draw a card.\nScry 1.";

    expect(getRawOffsetAfterRenderedText(raw, ", pay : Dr")).toBe(raw.indexOf("Dr") + 2);
    expect(getRawOffsetAfterRenderedText(raw, ", pay : Draw a card.Sc")).toBe(raw.indexOf("Sc") + 2);
  });

  it("ignores rendered characters the raw text does not have", () => {
    expect(getRawOffsetAfterRenderedText("Draw a card.", "Draw\u00a0a")).toBe(6);
  });
});

describe("indexOfOrderedPart", () => {
  const text = "I — Draw a card.\nII — Draw a card.\nIII — Scry 1.";
  const parts = ["Draw a card.", "Draw a card.", "Scry 1."];

  it("finds each part after the ones before it", () => {
    expect(indexOfOrderedPart(text, parts, 0)).toBe(4);
    expect(indexOfOrderedPart(text, parts, 1)).toBe(text.lastIndexOf("Draw a card."));
    expect(indexOfOrderedPart(text, parts, 2)).toBe(text.indexOf("Scry 1."));
  });

  it("is -1 when the part or one before it is missing", () => {
    expect(indexOfOrderedPart("I — Scry 1.", parts, 2)).toBe(-1);
    expect(indexOfOrderedPart(text, parts, 3)).toBe(-1);
  });
});
