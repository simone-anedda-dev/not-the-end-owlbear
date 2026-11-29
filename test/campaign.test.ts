import assert from "node:assert/strict";

import {
  DEFAULT_CAMPAIGN,
  isAllowedOption,
  isThemeId,
  mergeCharacterOptions,
  normaliseCampaign,
  parseCharacterOptions,
} from "../src/campaign.ts";

// normaliseCampaign: junk in, safe defaults out.
assert.deepEqual(normaliseCampaign(undefined), DEFAULT_CAMPAIGN);
assert.deepEqual(normaliseCampaign("junk"), DEFAULT_CAMPAIGN);
const campaign = normaliseCampaign({
  theme: "horror",
  creationRules: {
    archetype: { mode: "restricted", options: [" Scout ", "scout", "", 5, "x".repeat(81), "Bard"] },
    quality: { mode: "nonsense", options: "not a list" },
  },
});
assert.equal(campaign.theme, "horror");
assert.deepEqual(campaign.creationRules.archetype, { mode: "restricted", options: ["Scout", "Bard"] });
assert.deepEqual(campaign.creationRules.quality, { mode: "open", options: [] });
assert.equal(normaliseCampaign({ theme: "<script>" }).theme, "classic");
assert.equal(
  normaliseCampaign({ creationRules: { trait: { mode: "suggestions", options: Array.from({ length: 30 }, (_, i) => `o${i}`) } } })
    .creationRules.trait.options.length,
  20,
);

// isThemeId / isAllowedOption.
assert.ok(isThemeId("sci-fi"));
assert.ok(!isThemeId("scifi"));
assert.ok(isAllowedOption({ mode: "open", options: [] }, "anything"));
assert.ok(isAllowedOption({ mode: "restricted", options: ["Scout"] }, "  scout "));
assert.ok(!isAllowedOption({ mode: "restricted", options: ["Scout"] }, "Bard"));

// parseCharacterOptions: BOM, CRLF, CSV quoting, case-insensitive dedupe.
assert.deepEqual(parseCharacterOptions('﻿Scout\r\n"Bard, the ""Loud"""\n\nscout\n  Rogue  '), [
  "Scout",
  'Bard, the "Loud"',
  "Rogue",
]);

// mergeCharacterOptions.
assert.deepEqual(mergeCharacterOptions("Scout", ""), { ok: false, reason: "empty" });
assert.deepEqual(mergeCharacterOptions("Scout", "scout\nBard"), { ok: true, options: ["Scout", "Bard"], added: 1 });
assert.deepEqual(
  mergeCharacterOptions(Array.from({ length: 20 }, (_, i) => `o${i}`).join("\n"), "new"),
  { ok: false, reason: "invalid" },
);
assert.deepEqual(mergeCharacterOptions("", "x".repeat(81)), { ok: false, reason: "invalid" });
