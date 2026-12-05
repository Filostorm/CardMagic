import type { CardDraft } from "@/types/card";

export function resolveRulesTextCardNameToken(rulesText: string, cardName?: string): string {
  const resolvedName = cardName?.trim();

  if (!resolvedName) {
    return rulesText;
  }

  return rulesText.replace(/\bNAME\b/g, resolvedName);
}

// An empty text box has nothing to edit in place, so selecting the rules section
// opens the rules sheet instead of the inline editors.
export function isCardTextBoxEmpty(card: Pick<CardDraft, "rulesText" | "flavorText">): boolean {
  return card.rulesText.trim().length === 0 && card.flavorText.trim().length === 0;
}

// The offset in raw rules text of a caret that follows `renderedBefore` in the text
// as rendered. Rendering only drops characters (a mana symbol token becomes an image,
// a line break becomes layout), so the rendered text is a subsequence of the raw
// text: match it in order, skipping what was not rendered.
export function getRawOffsetAfterRenderedText(rawText: string, renderedBefore: string): number {
  let offset = 0;

  for (const character of renderedBefore) {
    const index = rawText.indexOf(character, offset);

    if (index >= 0) {
      offset = index + character.length;
    }
  }

  return offset;
}

// The index in `text` of the `partIndex`-th of `parts`, which occur in it in that
// order with other text between them, or -1. Searching in order keeps a part apart
// from an identical earlier one.
export function indexOfOrderedPart(text: string, parts: string[], partIndex: number): number {
  let from = 0;

  for (const part of parts.slice(0, partIndex)) {
    const index = text.indexOf(part, from);

    if (index < 0) {
      return -1;
    }

    from = index + part.length;
  }

  return partIndex < parts.length ? text.indexOf(parts[partIndex], from) : -1;
}
