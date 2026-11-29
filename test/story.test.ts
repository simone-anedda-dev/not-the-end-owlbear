import assert from "node:assert/strict";

import { blankStory, briefText, hasAnswers, normaliseStory, storyAdvice, summariseStories, STORY_LIMITS } from "../src/story.ts";
import { ZERO_DATE } from "../src/sanitize.ts";

// normaliseStory: junk in, safe defaults out.
assert.deepEqual(normaliseStory(undefined), blankStory());
assert.deepEqual(normaliseStory("junk"), blankStory());
const tampered = normaliseStory({
  genres: ["noir", "<script>", "noir", 5, "fantasy"],
  scales: { tone: 9, pace: "2", agency: -4 },
  pillars: { mystery: 5, action: "x", __proto__: 3 },
  format: "forever",
  themes: "x".repeat(STORY_LIMITS.themes + 50),
  lines: 42,
  updatedAt: "not a date",
});
assert.deepEqual(tampered.genres, ["fantasy", "noir"]);
assert.deepEqual(tampered.scales, { tone: 5, pace: 2, agency: 0 });
assert.equal(tampered.pillars.mystery, 5);
assert.equal(tampered.pillars.action, 0);
assert.equal(tampered.format, "");
assert.equal(tampered.themes.length, STORY_LIMITS.themes);
assert.equal(tampered.lines, "");
assert.equal(tampered.updatedAt, ZERO_DATE);

// hasAnswers.
assert.ok(!hasAnswers(blankStory()));
assert.ok(!hasAnswers({ ...blankStory(), notes: "   " }));
assert.ok(hasAnswers({ ...blankStory(), format: "arc" }));
assert.ok(hasAnswers({ ...blankStory(), scales: { tone: 0, pace: 3, agency: 0 } }));

// summariseStories.
const a = normaliseStory({
  genres: ["noir", "horror"],
  scales: { tone: 5, pace: 1, agency: 4 },
  pillars: { mystery: 5, drama: 4, action: 1 },
  format: "campaign",
  lines: "Harm to children\nspiders",
  veils: "torture",
  heroArc: "Find my sister",
});
const b = normaliseStory({
  genres: ["noir"],
  scales: { tone: 4, pace: 5, agency: 4 },
  pillars: { mystery: 4, drama: 5, action: 2 },
  format: "campaign",
  lines: "Spiders; gore",
  themes: "Redemption",
});
const empty = blankStory();
const summary = summariseStories([
  { name: "Ada", story: a },
  { name: "Bo", story: b },
  { name: "Cy", story: empty },
]);
assert.equal(summary.respondents, 2);
assert.deepEqual(summary.genres, [
  { genre: "noir", count: 2 },
  { genre: "horror", count: 1 },
]);
const tone = summary.scales.find((s) => s.scale === "tone")!;
assert.deepEqual(tone, { scale: "tone", average: 4.5, count: 2, min: 4, max: 5, split: false });
assert.ok(summary.scales.find((s) => s.scale === "pace")!.split); // 1 vs 5
assert.deepEqual(
  summary.pillars.map((p) => p.pillar),
  ["mystery", "drama", "action"],
);
assert.deepEqual(summary.formats, [{ format: "campaign", count: 2 }]);
assert.deepEqual(summary.lines, ["Harm to children", "spiders", "gore"]); // case-insensitive dedupe
assert.deepEqual(summary.veils, ["torture"]);
assert.deepEqual(
  summary.ideas.map((i) => i.name),
  ["Ada", "Bo"],
);

// Nobody answered: no advice, empty brief sections.
const none = summariseStories([{ name: "Cy", story: empty }]);
assert.equal(none.respondents, 0);
assert.deepEqual(storyAdvice(none, "en"), []);

// Advice follows the answers; a split scale is not used for a one-sided suggestion.
const advice = storyAdvice(summary, "en");
assert.ok(advice.some((line) => line.includes("mystery and personal drama")));
assert.ok(advice.some((line) => line.includes("action and danger")));
assert.ok(advice.some((line) => line.startsWith("Prepare situations"))); // agency 4
assert.ok(advice.some((line) => line.includes("disagree on pace")));
assert.ok(!advice.some((line) => line.startsWith("Open sessions in the middle"))); // pace is split
assert.ok(advice.some((line) => line.startsWith("Plan a long campaign")));
assert.ok(storyAdvice(summary, "it").some((line) => line.includes("mistero e dramma personale")));

// Brief text: contains each section and never names who set a line or veil.
const text = briefText(summary, "en");
assert.ok(text.startsWith("# Story brief\n"));
assert.ok(text.includes("- Noir / Mystery (2)"));
assert.ok(text.includes("- Tone: Dark and grim (average 4.5 from 2)"));
assert.ok(text.includes("- Pace: Balanced (average 3 from 2) — players disagree"));
assert.ok(text.includes("## Lines — never include\n- Harm to children\n- spiders\n- gore"));
assert.ok(text.includes("### Ada\n- Your hero's story: Find my sister"));
const linesSection = text.slice(text.indexOf("## Lines"), text.indexOf("## Players' ideas"));
assert.ok(!linesSection.includes("Ada") && !linesSection.includes("Bo"));
assert.ok(briefText(none, "it").includes("Nessuno indicato."));

// Averages use the language's decimal separator.
assert.ok(briefText(summary, "it").includes("- Tono: Cupo e crudo (media 4,5 su 2)"));
