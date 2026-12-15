import { INITIAL_ASSESSMENTS, INITIAL_ASSESSMENT_RESULTS } from '../data/mockData';
import { StorageService } from './storageService';
import { studentService } from './studentService';
const ASSESSMENTS_KEY = 'assessments';
const RESULTS_KEY = 'assessment_results';
export const skillService = {
    getAssessments() {
        return StorageService.get(ASSESSMENTS_KEY, INITIAL_ASSESSMENTS);
    },
    getAssessmentById(id) {
        return this.getAssessments().find((a) => a.id === id);
    },
    getAssessmentResults(studentId) {
        const all = StorageService.get(RESULTS_KEY, INITIAL_ASSESSMENT_RESULTS);
        return all.filter((r) => r.studentId === studentId);
    },
    submitAssessment(assessmentId, answers, studentId) {
        const assessment = this.getAssessmentById(assessmentId);
        if (!assessment)
            return undefined;
        let correctCount = 0;
        assessment.questions.forEach((q) => {
            if (answers[q.id] === q.correctIndex) {
                correctCount += 1;
            }
        });
        const score = Math.round((correctCount / assessment.questions.length) * 100);
        const passed = score >= assessment.passingScore;
        const result = {
            id: `res_${Date.now()}`,
            studentId,
            skillName: assessment.skillName,
            category: assessment.category,
            score,
            passed,
            takenAt: new Date().toISOString(),
            totalQuestions: assessment.questions.length,
            correctAnswers: correctCount,
        };
        // Save result to history
        const allResults = StorageService.get(RESULTS_KEY, INITIAL_ASSESSMENT_RESULTS);
        StorageService.set(RESULTS_KEY, [result, ...allResults]);
        // Automatically verify or update skill in student profile
        studentService.addSkill({
            name: assessment.skillName,
            category: assessment.category,
            proficiency: score,
            verified: passed,
            score,
            lastAssessed: new Date().toISOString().split('T')[0],
        });
        return result;
    },
    // Perform automated rule-based skill gap analysis against a specific Job or standard role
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
            }
            else if (gapAmount > 0) {
                status = 'gap';
            }
            const ratio = Math.min(1.0, studentScore / requiredScore);
            totalPoints += Math.round(ratio * 100);
            return {
                skillName: req.name,
                studentScore,
                requiredScore,
                status,
                gapAmount,
            };
        });
        const overallMatchScore = Math.min(100, Math.round((totalPoints / (maxPoints || 100)) * 100));
        let readinessLevel = 'High';
        if (overallMatchScore < 60)
            readinessLevel = 'Needs Preparation';
        else if (overallMatchScore < 80)
            readinessLevel = 'Moderate';
        // Curated rule-based learning path recommendations
        const recommendedLearning = [];
        if (skillsComparison.some((s) => s.skillName.includes('React') && s.gapAmount > 0)) {
            recommendedLearning.push({
                title: 'Advanced React 18 Patterns & State Architecture',
                provider: 'SkillBridge Curriculum Partner',
                duration: '12 Hours • 4 Practical Labs',
                skillsCovered: ['React.js', 'Hooks', 'Virtual DOM optimization'],
            });
        }
        if (skillsComparison.some((s) => s.skillName.includes('TypeScript') && s.gapAmount > 0)) {
            recommendedLearning.push({
                title: 'Production TypeScript & Generics Masterclass',
                provider: 'Open Engineering Institute',
                duration: '8 Hours • 6 Guided Exercises',
                skillsCovered: ['TypeScript', 'Generics', 'Strict Type Checking'],
            });
        }
        if (skillsComparison.some((s) => s.skillName.includes('Docker') && s.gapAmount > 0)) {
            recommendedLearning.push({
                title: 'Containerization & Docker Fundamentals for Developers',
                provider: 'Cloud Native Foundation',
                duration: '10 Hours • Self-Paced',
                skillsCovered: ['Docker & Containers', 'Dockerfile Best Practices'],
            });
        }
        if (skillsComparison.some((s) => s.skillName.includes('SQL') && s.gapAmount > 0)) {
            recommendedLearning.push({
                title: 'Relational Database Schema Design & Index Tuning',
                provider: 'Database Systems Group',
                duration: '14 Hours • SQL Sandbox',
                skillsCovered: ['SQL & Relational DBs', 'ACID Transactions'],
            });
        }
        if (recommendedLearning.length === 0) {
            recommendedLearning.push({
                title: 'Technical Interview Readiness & System Design Workshop',
                provider: 'Industry Mentor Network',
                duration: '6 Hours • Live Simulation',
                skillsCovered: ['System Design', 'Mock Technical Interviews'],
            });
        }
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
