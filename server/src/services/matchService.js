/**
 * Vacancy-matching engine (FR5, Section 7 pseudo-code of the report):
 *
 *   matched = vacancy.requiredSkills ∩ seeker.skills
 *   score   = round(len(matched) / len(vacancy.requiredSkills) × 100)
 *   missing = vacancy.requiredSkills − seeker.skills
 *   suggest = Training.find({ skillTags: { $in: missing }, cost: 0 })
 */

/**
 * Turns a free-text skill name into a comparable key, so that the seeker's
 * "ReactJS" and the vacancy's "React.js" are treated as the same skill.
 */
function normalizeSkill(name) {
  // TODO(human): improve skill-name normalisation (see Learn-by-Doing note)
  return String(name || '').trim().toLowerCase();
}

/** Pure function — easy to unit-test (TC03). */
function computeMatch(requiredSkills = [], seekerSkills = []) {
  const required = requiredSkills.map((s) => (typeof s === 'string' ? s : s.name)).filter(Boolean);
  if (required.length === 0) return { score: 0, matched: [], missing: [] };

  const have = new Set(seekerSkills.map((s) => normalizeSkill(typeof s === 'string' ? s : s.name)));
  const matched = required.filter((r) => have.has(normalizeSkill(r)));
  const missing = required.filter((r) => !have.has(normalizeSkill(r)));
  const score = Math.round((matched.length / required.length) * 100);
  return { score, matched, missing };
}

/**
 * Finds free trainings whose skill tags cover the missing skills.
 * Uses a case-insensitive regex so "docker" matches the tag "Docker & Containers".
 */
async function suggestTrainings(Training, missing = [], limit = 6) {
  if (!missing.length) return [];
  const patterns = missing.map((m) => {
    const core = normalizeSkill(m).split(/[\s&/().,-]+/).filter((w) => w.length > 1)[0] || normalizeSkill(m);
    return new RegExp(core.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
  });
  return Training.find({ active: true, cost: 0, skillTags: { $in: patterns } })
    .select('-videos')
    .limit(limit)
    .lean({ virtuals: false })
    .then((rows) => rows.map(({ _id, __v, ...r }) => ({ id: String(_id), ...r })));
}

module.exports = { normalizeSkill, computeMatch, suggestTrainings };
