import { StorageService } from './storageService';
import { api } from './api';
import { KEYS } from './dataStore';
import { trainingService } from './trainingService';
export const skillService = {
  /** Assessments come from MongoDB without the answer key. */
  getAssessments() {
    return StorageService.get(KEYS.assessments, []);
  },
  getAssessmentById(id) {
    return this.getAssessments().find((a) => a.id === id);
  },
  getAssessmentResults(studentId) {
    return StorageService.get(KEYS.results, []).filter((r) => r.studentId === studentId);
  },
  /** POST /api/assessments/:id/submit — graded on the server; verifies the skill on pass. */
  async submitAssessment(assessmentId, answers) {
    const { result, profile } = await api(`/assessments/${assessmentId}/submit`, { body: { answers } });
    StorageService.set(KEYS.results, [result, ...StorageService.get(KEYS.results, [])]);
    StorageService.set(KEYS.studentProfile, profile);
    window.dispatchEvent(new CustomEvent('skillbridge:data-changed'));
    return result;
  },
  /** Rule-based gap analysis against a vacancy; learning suggestions come from the free-training catalogue. */
  analyzeSkillGap(targetJob, studentSkills) {
    let totalPoints = 0;
    const maxPoints = targetJob.requiredSkills.length * 100;
    const missingSkills = [];
    const skillsComparison = targetJob.requiredSkills.map((req) => {
      const matched = studentSkills.find((s) => s.name.toLowerCase() === req.name.toLowerCase());
      const studentScore = matched ? matched.proficiency : 0;
      const requiredScore = req.minimumProficiency;
      const gapAmount = Math.max(0, requiredScore - studentScore);
      let status = 'met';
      if (!matched) {
        status = 'missing';
        missingSkills.push(req.name);
      } else if (gapAmount > 0) {
        status = 'gap';
      }
      totalPoints += Math.round(Math.min(1.0, studentScore / (requiredScore || 1)) * 100);
      return { skillName: req.name, studentScore, requiredScore, status, gapAmount };
    });
    const overallMatchScore = Math.min(100, Math.round((totalPoints / (maxPoints || 100)) * 100));
    let readinessLevel = 'High';
    if (overallMatchScore < 60) readinessLevel = 'Needs Preparation';
    else if (overallMatchScore < 80) readinessLevel = 'Moderate';
    const toLearn = skillsComparison.filter((s) => s.status !== 'met').map((s) => s.skillName);
    const recommendedLearning = trainingService
      .forSkills(toLearn)
      .slice(0, 6)
      .map((t) => ({
        title: t.title,
        provider: `${t.provider} • Free • ${t.mode}`,
        duration: `${t.durationWeeks} week${t.durationWeeks > 1 ? 's' : ''}${t.mode === 'offline' ? ` • ${t.location}` : ''}`,
        skillsCovered: t.skillTags,
      }));
    return {
      jobId: targetJob.id,
      jobTitle: targetJob.title,
      overallMatchScore,
      readinessLevel,
      skillsComparison,
      missingSkills,
      recommendedLearning,
    };
  },
};
