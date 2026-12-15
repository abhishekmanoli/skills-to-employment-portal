/**
 * Mongoose models for SkillBridge — follows Section 8 (Database Design) of the
 * Review-01 report, with field names aligned to the React frontend's types.
 *
 *  users · profiles · employers · vacancies · trainings · enrollments ·
 *  referrals · supportservices · notifications · assessments ·
 *  assessmentresults · videocaches
 */
const { Schema, model, Types } = require('mongoose');

const ROLES = ['student', 'employer', 'admin'];
const REFERRAL_STATUSES = [
  'Applied',
  'Under Review',
  'Shortlisted',
  'Interview Scheduled',
  'Selected', // = "Hired" in the report
  'Rejected',
];
const SKILL_CATEGORIES = ['Frontend', 'Backend', 'Database', 'DevOps', 'Data Science', 'Soft Skills', 'General'];

/* ------------------------------------------------------------------ users */
const userSchema = new Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 100 },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    passwordHash: { type: String, required: true },
    role: { type: String, enum: ROLES, default: 'student', index: true },
    phone: String,
    title: String,
    avatar: String,
    location: { city: String, lat: Number, lng: Number },
    active: { type: Boolean, default: true }, // admin can deactivate an account
    lastLoginAt: Date,
    resetToken: String,
    resetTokenExpires: Date,
  },
  { timestamps: true }
);

/* --------------------------------------------------------------- profiles */
const sub = (def) => new Schema(def, { _id: true });
const profileSchema = new Schema(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
    fullName: { type: String, default: '' },
    email: { type: String, default: '' },
    phone: { type: String, default: '' },
    location: { type: String, default: '' },
    bio: { type: String, default: '' },
    avatar: String,
    education: [sub({ institution: String, degree: String, fieldOfStudy: String, startYear: String, endYear: String, grade: String })],
    skills: [
      sub({
        name: { type: String, required: true, trim: true },
        category: { type: String, enum: SKILL_CATEGORIES, default: 'General' },
        proficiency: { type: Number, min: 0, max: 100, default: 50 },
        verified: { type: Boolean, default: false },
        score: Number,
        lastAssessed: String,
      }),
    ],
    projects: [sub({ title: String, description: String, technologies: [String], liveUrl: String, githubUrl: String })],
    certifications: [sub({ name: String, issuer: String, issueDate: String, credentialUrl: String })],
    experience: [
      sub({ title: String, company: String, location: String, startDate: String, endDate: String, current: Boolean, description: String }),
    ],
    resumeName: String,
    resumeUrl: String,
    profileCompletion: { type: Number, default: 0 },
    savedJobIds: [{ type: Schema.Types.ObjectId, ref: 'Vacancy' }],
  },
  { timestamps: true }
);

/* -------------------------------------------------------------- employers */
const employerSchema = new Schema(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
    companyName: { type: String, required: true, trim: true },
    orgType: { type: String, enum: ['company', 'NGO'], default: 'company' },
    logo: String,
    industry: { type: String, default: '' },
    location: { type: String, default: '' },
    website: { type: String, default: '' },
    description: { type: String, default: '' },
    size: { type: String, default: '' },
    contact: { type: String, default: '' },
    foundedYear: { type: String, default: '' },
    verified: { type: Boolean, default: false, index: true },
    verificationNote: String,
  },
  { timestamps: true }
);

/* -------------------------------------------------------------- vacancies */
const vacancySchema = new Schema(
  {
    employerId: { type: Schema.Types.ObjectId, ref: 'Employer', required: true, index: true },
    companyName: String,
    companyLogo: String,
    title: { type: String, required: true, trim: true },
    description: { type: String, default: '' },
    location: { type: String, default: '' },
    type: { type: String, enum: ['Full-time', 'Internship', 'Part-time', 'Remote'], default: 'Full-time' },
    experienceLevel: { type: String, enum: ['Entry', 'Mid', 'Senior'], default: 'Entry' },
    salaryRange: { type: String, default: '' },
    requiredSkills: [{ _id: false, name: { type: String, required: true }, minimumProficiency: { type: Number, default: 60 } }],
    qualifications: [String],
    responsibilities: [String],
    deadline: String,
    status: { type: String, enum: ['active', 'closed'], default: 'active', index: true },
    // FR4 / UC9: new vacancies stay hidden from seekers until an admin verifies them.
    verified: { type: Boolean, default: false, index: true },
    verificationStatus: { type: String, enum: ['pending', 'approved', 'rejected'], default: 'pending' },
    verificationNote: String,
    applicantsCount: { type: Number, default: 0 },
  },
  { timestamps: true }
);
vacancySchema.index({ title: 'text', description: 'text', 'requiredSkills.name': 'text' });

/* -------------------------------------------------------------- trainings */
const videoSchema = new Schema(
  {
    _id: false,
    videoId: String,
    title: String,
    channel: String,
    duration: String,
    views: String,
    thumbnail: String,
    url: String, // watch link   https://www.youtube.com/watch?v=<id>
    embedUrl: String, // iframe src https://www.youtube-nocookie.com/embed/<id>
  }
);
const trainingSchema = new Schema(
  {
    title: { type: String, required: true, trim: true },
    provider: { type: String, required: true },
    description: { type: String, default: '' },
    skillTags: { type: [String], index: true },
    mode: { type: String, enum: ['online', 'offline'], default: 'online', index: true },
    location: { type: String, default: 'Online' },
    durationWeeks: { type: Number, default: 4 },
    cost: { type: Number, default: 0, min: 0 },
    link: String,
    level: { type: String, enum: ['Beginner', 'Intermediate', 'Advanced'], default: 'Beginner' },
    certificate: { type: Boolean, default: true },
    active: { type: Boolean, default: true },
    videoTopic: String, // YouTube search topic used to fetch related videos
    videos: [videoSchema],
    videosFetchedAt: Date,
  },
  { timestamps: true }
);

/* ------------------------------------------------------------ enrollments */
const enrollmentSchema = new Schema(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    trainingId: { type: Schema.Types.ObjectId, ref: 'Training', required: true },
    progress: { type: Number, min: 0, max: 100, default: 0 },
    completedVideoIds: [String],
    enrolledAt: { type: Date, default: Date.now },
  },
  { timestamps: true }
);
enrollmentSchema.index({ userId: 1, trainingId: 1 }, { unique: true });

/* -------------------------------------------------------------- referrals */
const referralSchema = new Schema(
  {
    seekerId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    profileId: { type: Schema.Types.ObjectId, ref: 'Profile', required: true },
    vacancyId: { type: Schema.Types.ObjectId, ref: 'Vacancy', required: true, index: true },
    employerId: { type: Schema.Types.ObjectId, ref: 'Employer', required: true, index: true },
    matchScore: { type: Number, default: 0 },
    missingSkills: [String],
    status: { type: String, enum: REFERRAL_STATUSES, default: 'Applied' },
    history: [{ _id: false, status: String, at: { type: Date, default: Date.now }, note: String }],
    notes: String,
    // denormalised snapshot used by the dashboards
    jobTitle: String,
    companyName: String,
    companyLogo: String,
    jobLocation: String,
    jobType: String,
    studentName: String,
    studentEmail: String,
    studentAvatar: String,
  },
  { timestamps: true }
);
referralSchema.index({ seekerId: 1, vacancyId: 1 }, { unique: true }); // TC05: no duplicate applications

/* ------------------------------------------------------- support services */
const supportServiceSchema = new Schema(
  {
    name: { type: String, required: true },
    type: { type: String, enum: ['skill centre', 'counselling', 'employment exchange'], required: true },
    description: String,
    address: String,
    city: String,
    phone: String,
    email: String,
    website: String,
    hours: String,
    geo: {
      type: { type: String, enum: ['Point'], default: 'Point' },
      coordinates: { type: [Number], required: true }, // [lng, lat]
    },
    active: { type: Boolean, default: true },
  },
  { timestamps: true }
);
supportServiceSchema.index({ geo: '2dsphere' });

/* ---------------------------------------------------------- notifications */
const notificationSchema = new Schema(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    message: { type: String, required: true },
    type: { type: String, default: 'info' },
    link: String,
    read: { type: Boolean, default: false },
  },
  { timestamps: true }
);

/* ------------------------------------------------------------ assessments */
const assessmentSchema = new Schema(
  {
    skillName: { type: String, required: true },
    category: { type: String, default: 'General' },
    durationMinutes: { type: Number, default: 10 },
    passingScore: { type: Number, default: 70 },
    questions: [{ text: String, options: [String], correctIndex: Number, explanation: String }],
  },
  { timestamps: true }
);
const assessmentResultSchema = new Schema(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    studentId: String, // profile id (frontend uses this)
    assessmentId: { type: Schema.Types.ObjectId, ref: 'Assessment' },
    skillName: String,
    category: String,
    score: Number,
    passed: Boolean,
    totalQuestions: Number,
    correctAnswers: Number,
    takenAt: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

/* --------------------------------------------- learning library (topics file) */
// One document per topic of the "Youth Employability & Life-Readiness" checklist.
// YouTube links are fetched once and stored here, so pages render instantly.
const learningTopicSchema = new Schema(
  {
    category: { type: String, required: true },
    categorySlug: { type: String, required: true, index: true },
    categoryOrder: { type: Number, default: 0 },
    categoryNote: String,
    title: { type: String, required: true },
    slug: { type: String, required: true, unique: true },
    order: { type: Number, default: 0 },
    searchQuery: String, // what we search YouTube for (admin-editable)
    videos: [videoSchema],
    videosFetchedAt: Date,
    fetchError: String,
  },
  { timestamps: true }
);
learningTopicSchema.index({ title: 'text', category: 'text' });

/* ------------------------------------------------------ youtube video cache */
const videoCacheSchema = new Schema({
  topic: { type: String, required: true, unique: true },
  videos: [videoSchema],
  source: String,
  fetchedAt: { type: Date, default: Date.now, expires: 60 * 60 * 24 * 7 }, // TTL: 7 days
});

module.exports = {
  Types,
  ROLES,
  REFERRAL_STATUSES,
  SKILL_CATEGORIES,
  User: model('User', userSchema),
  Profile: model('Profile', profileSchema),
  Employer: model('Employer', employerSchema),
  Vacancy: model('Vacancy', vacancySchema),
  Training: model('Training', trainingSchema),
  Enrollment: model('Enrollment', enrollmentSchema),
  Referral: model('Referral', referralSchema),
  SupportService: model('SupportService', supportServiceSchema),
  Notification: model('Notification', notificationSchema),
  Assessment: model('Assessment', assessmentSchema),
  AssessmentResult: model('AssessmentResult', assessmentResultSchema),
  VideoCache: model('VideoCache', videoCacheSchema),
  LearningTopic: model('LearningTopic', learningTopicSchema),
};
