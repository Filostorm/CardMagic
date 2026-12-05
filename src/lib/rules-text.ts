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
