const { Vacancy, Training } = require('../models');
const { HttpError, asyncHandler, isObjectId } = require('../utils/http');
const { computeMatch, suggestTrainings } = require('../services/matchService');
const { getVideosForTopic } = require('../services/youtubeService');
const { getOwnProfile } = require('./profileController');

/**
 * GET /api/match — UC5: verified + open vacancies ranked by match score, each
 * with its missing skills and suggested free trainings (FR5, US04, US05).
 */
const getMatches = asyncHandler(async (req, res) => {
  const profile = await getOwnProfile(req.user);
  const vacancies = await Vacancy.find({ verified: true, status: 'active' }).lean();

  const ranked = vacancies
    .map((v) => {
      const { score, matched, missing } = computeMatch(v.requiredSkills, profile.skills);
      const { _id, __v, ...rest } = v;
      return { vacancy: { id: String(_id), ...rest }, score, matched, missing };
    })
    .sort((a, b) => b.score - a.score);

  // One training query for every missing skill across all vacancies.
  const allMissing = [...new Set(ranked.flatMap((r) => r.missing))];
  const trainings = await suggestTrainings(Training, allMissing, 50);
  const trainingsFor = (skill) =>
    trainings.filter((t) => t.skillTags.some((tag) => tag.toLowerCase().includes(skill.toLowerCase().split(/[\s&/.]+/)[0])));

  const results = ranked.map((r) => ({
    ...r,
    suggestedTrainings: r.missing.map((m) => ({ skill: m, trainings: trainingsFor(m).slice(0, 3) })),
  }));

  // Alternate flow (UC5): nothing matches → suggest training for the most-demanded skills.
  let fallback = [];
  if (!results.some((r) => r.score >= 1)) {
    const demand = {};
    vacancies.forEach((v) => v.requiredSkills.forEach((s) => (demand[s.name] = (demand[s.name] || 0) + 1)));
    const top = Object.entries(demand).sort((a, b) => b[1] - a[1]).slice(0, 5).map(([k]) => k);
    fallback = await suggestTrainings(Training, top, 6);
  }

  res.json({ results, fallbackTrainings: fallback });
});

/**
 * GET /api/match/:vacancyId/learning — detailed gap for one vacancy plus free
 * trainings and YouTube videos for every missing / under-proficient skill.
 */
const getLearningPlan = asyncHandler(async (req, res) => {
  if (!isObjectId(req.params.vacancyId)) throw new HttpError(400, 'Invalid vacancy id.');
  const v = await Vacancy.findById(req.params.vacancyId).lean();
  if (!v) throw new HttpError(404, 'Vacancy not found.');
  const profile = await getOwnProfile(req.user);
  const { score, matched, missing } = computeMatch(v.requiredSkills, profile.skills);

  // Skills the seeker has but below the vacancy's minimum proficiency also need learning.
  const weak = v.requiredSkills
    .filter((r) => {
      const s = profile.skills.find((x) => x.name.toLowerCase() === r.name.toLowerCase());
      return s && s.proficiency < r.minimumProficiency;
    })
    .map((r) => r.name);
  const toLearn = [...new Set([...missing, ...weak])];

  const [trainings, videoLists] = await Promise.all([
    suggestTrainings(Training, toLearn, 10),
    Promise.all(toLearn.map((s) => getVideosForTopic(s, { max: 4 }).catch(() => []))),
  ]);

  res.json({
    vacancyId: String(v._id),
    jobTitle: v.title,
    score,
    matched,
    missing,
    weak,
    trainings,
    videos: toLearn.map((skill, i) => ({ skill, videos: videoLists[i] })),
  });
});

module.exports = { getMatches, getLearningPlan };
