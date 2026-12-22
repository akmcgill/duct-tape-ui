// n8n Code node — replaces the Step 1 hardcoded response.
// Place this between the existing Webhook node and the response.
// Implements the locked pillar/trigger math from tier1-scoring-and-brand-spec.md.
//
// v2 (2026-08-14): hardened against what Botpress's HTTP tool actually sends —
// confirmed via a real Preview run that `scores` arrives as a JSON-STRINGIFIED
// string (not a nested object), and each individual score arrives as a quoted
// string ("3") rather than a number (3). Both are now coerced defensively
// rather than assumed. Also: PUBLISH/ACTIVATE this workflow after pasting —
// the Production URL only serves the last saved+active version, not whatever
// you last ran via "Execute workflow" against the Test URL.

try {
  // n8n wraps the raw POST body under .body when the Webhook node uses default settings.
  const body = $input.first().json.body ?? $input.first().json;
  const { role, industry, email } = body;
  let rawScores = body.scores;

  const requiredQs = ['q1', 'q2', 'q3', 'q4', 'q5', 'q6', 'q7', 'q8'];

  if (!role || !industry || !rawScores) {
    throw new Error('missing required fields');
  }

  // Botpress has been observed sending `scores` as a JSON-stringified string
  // rather than a nested object — parse it if so.
  if (typeof rawScores === 'string') {
    try {
      rawScores = JSON.parse(rawScores);
    } catch (e) {
      throw new Error('scores field is not valid JSON');
    }
  }

  // Coerce every value to a number regardless of whether it arrived as
  // "3" (string) or 3 (number) — never trust the incoming type.
  const scores = {};
  for (const q of requiredQs) {
    const n = Number(rawScores[q]);
    if (![1, 3, 5].includes(n)) {
      throw new Error(`invalid score for ${q}`);
    }
    scores[q] = n;
  }

  // --- Band helpers ---
  function bandForScore(score) {
    // Raw dimension scores only ever take 1, 3, or 5.
    if (score === 1) return 'RED';
    if (score === 3) return 'YELLOW';
    return 'GREEN';
  }
  function bandForComposite(score) {
    if (score >= 4.2) return 'GREEN';
    if (score >= 2.8) return 'YELLOW';
    return 'RED';
  }

  // --- Per-dimension bands ---
  const dimensionBands = {};
  for (const q of requiredQs) dimensionBands[q] = bandForScore(scores[q]);

  // --- Pillar averages (40 / 35 / 25) ---
  const operationalCore = (scores.q1 + scores.q2 + scores.q3) / 3;               // Q1, Q2, Q3
  const humanAdoption = (scores.q4 + scores.q5 + scores.q8) / 3;                 // Q4, Q5, Q8
  const governanceData = (scores.q6 + scores.q7) / 2;                           // Q6, Q7

  const pillarAverages = {
    operationalCore: Math.round(operationalCore * 100) / 100,
    humanAdoption: Math.round(humanAdoption * 100) / 100,
    governanceData: Math.round(governanceData * 100) / 100,
  };

  const compositeScore = Math.round(
    ((operationalCore * 0.40) + (humanAdoption * 0.35) + (governanceData * 0.25)) * 100
  ) / 100;

  // --- Knockout triggers (score = 1 on these four dimensions) ---
  const KNOCKOUTS = [
    { q: 'q2', dimension: 'Legacy Knowledge Risk', name: 'Single-Point-of-Failure' },
    { q: 'q3', dimension: 'Operational Clarity', name: 'Branching SOP' },
    { q: 'q4', dimension: 'Human Adoption Readiness', name: 'Active Sabotage' },
    { q: 'q7', dimension: 'Data Reliability', name: 'Shadow Source' },
  ];
  const triggersFired = KNOCKOUTS
    .filter((k) => scores[k.q] === 1)
    .map((k) => ({ dimension: k.dimension, name: k.name, question: k.q }));

  // --- Composite band, with knockout override to RED ---
  let overallRiskBand = bandForComposite(compositeScore);
  if (triggersFired.length > 0) overallRiskBand = 'RED';

  return [{
    json: {
      ok: true,
      data: {
        role,
        industry,
        email: email || null, // pass-through only, per the Aug 13 resolution — never required, never blocks scoring
        scores,
        dimensionBands,
        pillarAverages,
        compositeScore,
        triggersFired,
        overallRiskBand,
      },
    },
  }];
} catch (err) {
  // Never return err.message/stack — Safety tab: don't expose internal error detail to the respondent.
  return [{ json: { ok: false, data: null } }];
}
