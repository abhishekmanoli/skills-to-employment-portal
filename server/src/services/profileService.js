/** FR2: profile-completeness percentage (same weights the frontend shows). */
function calculateCompletion(p) {
  let score = 0;
  if (p.fullName && p.email && p.phone) score += 20;
  if (p.bio && p.bio.length > 20) score += 15;
  if (p.education?.length > 0) score += 20;
  if (p.skills?.length >= 3) score += 20;
  if (p.projects?.length > 0 || p.experience?.length > 0) score += 15;
  if (p.resumeName) score += 10;
  return Math.min(100, score);
}

module.exports = { calculateCompletion };
