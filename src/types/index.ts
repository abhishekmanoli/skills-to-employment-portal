export type UserRole = 'student' | 'employer' | 'admin';

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  avatar?: string;
  companyId?: string;
  studentId?: string;
  title?: string;
  createdAt: string;
}

export interface EducationItem {
  id: string;
  institution: string;
  degree: string;
  fieldOfStudy: string;
  startYear: string;
  endYear: string;
  grade?: string;
}

export interface StudentSkill {
  id: string;
  name: string;
  category: 'Frontend' | 'Backend' | 'Database' | 'DevOps' | 'Data Science' | 'Soft Skills' | 'General';
  proficiency: number; // 0 - 100
  verified: boolean;
  score?: number;
  lastAssessed?: string;
}

export interface ProjectItem {
  id: string;
  title: string;
  description: string;
  technologies: string[];
  liveUrl?: string;
  githubUrl?: string;
}

export interface CertificationItem {
  id: string;
  name: string;
  issuer: string;
  issueDate: string;
  credentialUrl?: string;
}

export interface ExperienceItem {
  id: string;
  title: string;
  company: string;
  location?: string;
  startDate: string;
  endDate: string;
  current: boolean;
  description: string;
}

export interface StudentProfile {
  id: string;
  userId: string;
  fullName: string;
  email: string;
  phone: string;
  location: string;
  bio: string;
  avatar?: string;
  education: EducationItem[];
  skills: StudentSkill[];
  projects: ProjectItem[];
  certifications: CertificationItem[];
  experience: ExperienceItem[];
  resumeName?: string;
  resumeUrl?: string;
  profileCompletion: number;
}

export interface EmployerProfile {
  id: string;
  userId: string;
  companyName: string;
  logo?: string;
  industry: string;
  location: string;
  website: string;
  description: string;
  size: string;
  verified: boolean;
  foundedYear: string;
}

export interface RequiredSkill {
  name: string;
  minimumProficiency: number;
}

export interface Job {
  id: string;
  employerId: string;
  companyName: string;
  companyLogo?: string;
  title: string;
  description: string;
  location: string;
  type: 'Full-time' | 'Internship' | 'Part-time' | 'Remote';
  experienceLevel: 'Entry' | 'Mid' | 'Senior';
  salaryRange: string;
  requiredSkills: RequiredSkill[];
  qualifications: string[];
  responsibilities: string[];
  deadline: string;
  status: 'active' | 'closed';
  applicantsCount: number;
  createdAt: string;
}

export type ApplicationStatus =
  | 'Applied'
  | 'Under Review'
  | 'Shortlisted'
  | 'Interview Scheduled'
  | 'Rejected'
  | 'Selected';

export interface Application {
  id: string;
  jobId: string;
  jobTitle: string;
  companyName: string;
  companyLogo?: string;
  jobLocation: string;
  jobType: string;
  studentId: string;
  studentName: string;
  studentEmail: string;
  studentAvatar?: string;
  matchScore: number;
  status: ApplicationStatus;
  appliedAt: string;
  updatedAt: string;
  notes?: string;
}

export interface Question {
  id: string;
  text: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface Assessment {
  id: string;
  skillName: string;
  category: 'Frontend' | 'Backend' | 'Database' | 'DevOps' | 'Data Science' | 'General';
  durationMinutes: number;
  passingScore: number;
  questions: Question[];
}

export interface AssessmentResult {
  id: string;
  studentId: string;
  skillName: string;
  category: string;
  score: number;
  passed: boolean;
  takenAt: string;
  totalQuestions: number;
  correctAnswers: number;
}

export interface SkillGapAnalysisResult {
  jobId?: string;
  jobTitle: string;
  overallMatchScore: number;
  readinessLevel: 'High' | 'Moderate' | 'Needs Preparation';
  skillsComparison: {
    skillName: string;
    studentScore: number;
    requiredScore: number;
    status: 'met' | 'gap' | 'missing';
    gapAmount: number;
  }[];
  missingSkills: string[];
  recommendedLearning: {
    title: string;
    provider: string;
    duration: string;
    skillsCovered: string[];
  }[];
}

