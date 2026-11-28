export const THEME_IDS = ["classic", "fantasy", "sci-fi", "horror", "noir"] as const;
export type ThemeId = (typeof THEME_IDS)[number];

export const CHARACTER_CATEGORIES = ["archetype", "quality", "ability", "trait"] as const;
export type CharacterCategory = (typeof CHARACTER_CATEGORIES)[number];
export type CharacterRuleMode = "open" | "suggestions" | "restricted";

export type CharacterRule = {
  mode: CharacterRuleMode;
  options: string[];
};

export type CampaignConfig = {
  theme: ThemeId;
  creationRules: Record<CharacterCategory, CharacterRule>;
};

const openRule = (): CharacterRule => ({ mode: "open", options: [] });

export const DEFAULT_CAMPAIGN: CampaignConfig = {
  theme: "classic",
  creationRules: {
    archetype: openRule(),
    quality: openRule(),
    ability: openRule(),
    trait: openRule(),
  },
};

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null && !Array.isArray(value);

export function isThemeId(value: unknown): value is ThemeId {
  return typeof value === "string" && THEME_IDS.some((theme) => theme === value);
}

export function normaliseCampaign(value: unknown): CampaignConfig {
  const source = isRecord(value) ? value : {};
  const rulesSource = isRecord(source.creationRules) ? source.creationRules : {};
  const creationRules = {} as CampaignConfig["creationRules"];

  for (const category of CHARACTER_CATEGORIES) {
    const rawRule = isRecord(rulesSource[category]) ? rulesSource[category] : {};
    const mode: CharacterRuleMode =
      rawRule.mode === "suggestions" || rawRule.mode === "restricted" ? rawRule.mode : "open";
    const options = Array.isArray(rawRule.options)
      ? rawRule.options
          .filter((option): option is string => typeof option === "string")
          .map((option) => option.trim())
          .filter((option) => option.length > 0 && option.length <= 80)
          .filter((option, index, list) => list.findIndex((entry) => entry.toLocaleLowerCase() === option.toLocaleLowerCase()) === index)
          .slice(0, 20)
      : [];
    creationRules[category] = { mode, options };
  }

  return {
    theme: isThemeId(source.theme) ? source.theme : DEFAULT_CAMPAIGN.theme,
    creationRules,
  };
}

export function isAllowedOption(rule: CharacterRule, value: string): boolean {
  return rule.mode !== "restricted" || rule.options.some((option) => option.toLocaleLowerCase() === value.trim().toLocaleLowerCase());
}

export function parseCharacterOptions(value: string): string[] {
  const seen = new Set<string>();

  return value
    .replace(/^\uFEFF/, "")
    .split(/\r\n?|\n/)
    .map((entry) => {
      const trimmed = entry.trim();
      return trimmed.startsWith('"') && trimmed.endsWith('"')
        ? trimmed.slice(1, -1).replace(/""/g, '"').trim()
        : trimmed;
    })
    .filter((option) => option.length > 0)
    .filter((option) => {
      const key = option.toLocaleLowerCase();
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    });
}

export type CharacterOptionMergeResult =
  | { ok: true; options: string[]; added: number }
  | { ok: false; reason: "empty" | "invalid" };

export function mergeCharacterOptions(currentValue: string, importedValue: string): CharacterOptionMergeResult {
  const imported = parseCharacterOptions(importedValue);
  if (!imported.length) return { ok: false, reason: "empty" };

  const current = parseCharacterOptions(currentValue);
  const options = parseCharacterOptions([...current, ...imported].join("\n"));
  if (options.length > 20 || options.some((option) => option.length > 80)) {
    return { ok: false, reason: "invalid" };
  }

  return { ok: true, options, added: options.length - current.length };
}
