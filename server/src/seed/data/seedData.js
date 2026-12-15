/**
 * Demo seed data. Replace / extend freely — `npm run seed` reloads it.
 * Demo password for every seeded account: SkillBridge2026!
 */
module.exports = {
  password: 'SkillBridge2026!',

  users: [
    // Job seekers
    { key: 'aarav', name: 'Aarav Sharma', email: 'aarav.sharma@example.com', role: 'student', title: 'B.E. Computer Science, 3rd year', phone: '+91 98450 12345', location: { city: 'Belagavi', lat: 15.8497, lng: 74.4977 } },
    { key: 'priya', name: 'Priya Patil', email: 'priya.patil@example.com', role: 'student', title: 'Diploma – Electronics', phone: '+91 99000 11223', location: { city: 'Belagavi', lat: 15.86, lng: 74.51 } },
    { key: 'rohan', name: 'Rohan Desai', email: 'rohan.desai@example.com', role: 'student', title: 'B.Com graduate', phone: '+91 97411 22334', location: { city: 'Hubballi', lat: 15.3647, lng: 75.124 } },
    { key: 'sneha', name: 'Sneha Kulkarni', email: 'sneha.kulkarni@example.com', role: 'student', title: 'BCA final year', phone: '+91 96320 44556', location: { city: 'Dharwad', lat: 15.4589, lng: 75.0078 } },
    { key: 'vikram', name: 'Vikram Naik', email: 'vikram.naik@example.com', role: 'student', title: 'ITI – Electrician', phone: '+91 94480 66778', location: { city: 'Belagavi', lat: 15.87, lng: 74.5 } },
    // Employers / NGOs
    { key: 'ananya', name: 'Ananya Iyer', email: 'ananya.iyer@kaveritech.example', role: 'employer', title: 'Head of Talent Acquisition' },
    { key: 'ravi', name: 'Ravi Kulkarni', email: 'ravi.kulkarni@udyogsetu.example', role: 'employer', title: 'Programme Coordinator' },
    { key: 'meera', name: 'Meera Joshi', email: 'meera.joshi@sahyadriagro.example', role: 'employer', title: 'HR Manager' },
    // Admin
    { key: 'admin', name: 'Rajesh Hiremath', email: 'admin@skillbridge.example', role: 'admin', title: 'System Administrator' },
  ],

  profiles: {
    aarav: {
      bio: 'Third-year CS student focusing on web engineering and modern JavaScript. Seeking a frontend or full-stack internship.',
      location: 'Belagavi, Karnataka',
      education: [{ institution: 'KLE Technological University, Belagavi', degree: 'B.E.', fieldOfStudy: 'Computer Science', startYear: '2024', endYear: '2028', grade: '8.6 CGPA' }],
      skills: [
        { name: 'React.js', category: 'Frontend', proficiency: 88, verified: true, score: 88 },
        { name: 'TypeScript', category: 'Frontend', proficiency: 80, verified: true, score: 80 },
        { name: 'Tailwind CSS', category: 'Frontend', proficiency: 85, verified: false },
        { name: 'Node.js', category: 'Backend', proficiency: 72, verified: false },
        { name: 'HTML', category: 'Frontend', proficiency: 90, verified: false },
        { name: 'CSS', category: 'Frontend', proficiency: 85, verified: false },
        { name: 'Problem Solving', category: 'Soft Skills', proficiency: 85, verified: false },
      ],
      projects: [{ title: 'SkillBridge Portal', description: 'MERN app connecting job seekers with free training and verified vacancies.', technologies: ['React', 'Express', 'MongoDB'] }],
      resumeName: 'Aarav_Sharma_Resume.pdf',
    },
    priya: {
      bio: 'Electronics diploma holder looking for entry-level technician or data-entry roles near Belagavi.',
      location: 'Belagavi, Karnataka',
      education: [{ institution: 'Govt. Polytechnic, Belagavi', degree: 'Diploma', fieldOfStudy: 'Electronics & Communication', startYear: '2022', endYear: '2025' }],
      skills: [
        { name: 'MS Excel', category: 'General', proficiency: 70 },
        { name: 'Communication', category: 'Soft Skills', proficiency: 65 },
        { name: 'Electronics Repair', category: 'General', proficiency: 60 },
      ],
    },
    rohan: {
      bio: 'Commerce graduate comfortable with Excel and Tally, looking for office and accounts jobs.',
      location: 'Hubballi, Karnataka',
      education: [{ institution: 'KLE Society\'s College of Commerce, Hubballi', degree: 'B.Com', fieldOfStudy: 'Commerce', startYear: '2021', endYear: '2024' }],
      skills: [
        { name: 'MS Excel', category: 'General', proficiency: 75 },
        { name: 'Typing', category: 'General', proficiency: 70 },
        { name: 'Tally', category: 'General', proficiency: 65 },
      ],
    },
    sneha: {
      bio: 'BCA student who enjoys building websites. Learning React and looking for a web internship.',
      location: 'Dharwad, Karnataka',
      education: [{ institution: 'Karnatak University, Dharwad', degree: 'BCA', fieldOfStudy: 'Computer Applications', startYear: '2023', endYear: '2026' }],
      skills: [
        { name: 'HTML', category: 'Frontend', proficiency: 80 },
        { name: 'CSS', category: 'Frontend', proficiency: 75 },
        { name: 'JavaScript', category: 'Frontend', proficiency: 65 },
      ],
    },
    vikram: {
      bio: 'ITI electrician interested in solar installation and field technician work.',
      location: 'Belagavi, Karnataka',
      education: [{ institution: 'Govt. ITI, Belagavi', degree: 'ITI', fieldOfStudy: 'Electrician', startYear: '2023', endYear: '2025' }],
      skills: [
        { name: 'Electronics Repair', category: 'General', proficiency: 70 },
        { name: 'Solar Installation', category: 'General', proficiency: 55 },
      ],
    },
  },

  employers: {
    ananya: { companyName: 'Kaveri Tech Solutions', orgType: 'company', verified: true, industry: 'Software & Cloud', location: 'Bengaluru & Remote', website: 'https://kaveritech.example',
      size: '250 - 500 Employees', foundedYear: '2019', description: 'Kaveri Tech builds collaboration tools and cloud workflow engines.' },
    ravi: { companyName: 'Udyog Setu Foundation', orgType: 'NGO', verified: false, industry: 'Livelihood NGO', location: 'Belagavi, Karnataka', website: 'https://udyogsetu.example',
      size: '20 - 50 Employees', foundedYear: '2012', description: 'NGO placing first-generation job seekers into decent local jobs.' },
    meera: { companyName: 'Sahyadri Agro Foods', orgType: 'company', verified: false, industry: 'Food Processing', location: 'Belagavi, Karnataka', website: 'https://sahyadriagro.example',
      size: '50 - 100 Employees', foundedYear: '2015', description: 'Local food-processing unit hiring for accounts, operations and quality roles.' },
  },

  vacancies: [
    { employer: 'ananya', verified: true, title: 'Frontend Engineer (Intern)', type: 'Internship', experienceLevel: 'Entry', location: 'Bengaluru (Hybrid)', salaryRange: '₹25,000 / month',
      description: 'Build fast, accessible React interfaces with TypeScript and Tailwind.',
      requiredSkills: [{ name: 'React.js', minimumProficiency: 80 }, { name: 'TypeScript', minimumProficiency: 75 }, { name: 'Tailwind CSS', minimumProficiency: 70 }, { name: 'Node.js', minimumProficiency: 65 }],
      qualifications: ['Pursuing or completed B.E./B.Tech in CS/IT', 'Portfolio of React projects'], responsibilities: ['Build UI modules', 'Write unit tests'], deadline: '2027-03-31' },
    { employer: 'ananya', verified: true, title: 'Full Stack Junior Developer', type: 'Full-time', experienceLevel: 'Entry', location: 'Remote, India', salaryRange: '₹6 – 8 LPA',
      description: 'Build REST APIs in Node.js and connect them to React dashboards.',
      requiredSkills: [{ name: 'React.js', minimumProficiency: 75 }, { name: 'Node.js', minimumProficiency: 75 }, { name: 'MongoDB', minimumProficiency: 70 }, { name: 'Docker', minimumProficiency: 60 }],
      qualifications: ['Strong JavaScript fundamentals'], responsibilities: ['Design APIs', 'Optimise database queries'], deadline: '2027-04-15' },
    { employer: 'ananya', verified: true, title: 'Web Developer Trainee', type: 'Full-time', experienceLevel: 'Entry', location: 'Belagavi', salaryRange: '₹2.8 – 3.6 LPA',
      description: 'Entry-level web role for freshers — HTML, CSS, JavaScript and React.',
      requiredSkills: [{ name: 'HTML', minimumProficiency: 60 }, { name: 'CSS', minimumProficiency: 60 }, { name: 'JavaScript', minimumProficiency: 60 }, { name: 'React.js', minimumProficiency: 50 }],
      qualifications: ['Any graduate / diploma with web basics'], responsibilities: ['Maintain websites', 'Fix UI bugs'], deadline: '2027-02-28' },
    { employer: 'ravi', verified: true, title: 'Data Entry Operator', type: 'Full-time', experienceLevel: 'Entry', location: 'Belagavi', salaryRange: '₹14,000 / month',
      description: 'Accurate data entry and record keeping for a local livelihood programme.',
      requiredSkills: [{ name: 'MS Excel', minimumProficiency: 60 }, { name: 'Typing', minimumProficiency: 60 }, { name: 'Communication', minimumProficiency: 50 }],
      qualifications: ['PUC / Diploma'], responsibilities: ['Enter beneficiary records', 'Prepare weekly Excel reports'], deadline: '2027-01-31' },
    { employer: 'ravi', verified: false, title: 'Field Electronics Technician', type: 'Full-time', experienceLevel: 'Entry', location: 'Hubballi', salaryRange: '₹16,000 – 20,000 / month',
      description: 'Install and repair solar home-lighting kits in rural households.',
      requiredSkills: [{ name: 'Electronics Repair', minimumProficiency: 60 }, { name: 'Solar Installation', minimumProficiency: 50 }, { name: 'Communication', minimumProficiency: 50 }],
      qualifications: ['ITI / Diploma in Electronics'], responsibilities: ['Field installation', 'Customer support'], deadline: '2027-02-15' },
    { employer: 'meera', verified: false, title: 'Accounts Assistant', type: 'Full-time', experienceLevel: 'Entry', location: 'Belagavi', salaryRange: '₹15,000 – 18,000 / month',
      description: 'Maintain day books, GST invoices and stock registers in Tally and Excel.',
      requiredSkills: [{ name: 'Tally', minimumProficiency: 60 }, { name: 'MS Excel', minimumProficiency: 60 }, { name: 'Communication', minimumProficiency: 50 }],
      qualifications: ['B.Com / BBA'], responsibilities: ['Daily bookkeeping', 'Monthly GST reports'], deadline: '2027-02-20' },
    { employer: 'ananya', verified: false, title: 'Cloud DevOps Associate', type: 'Full-time', experienceLevel: 'Entry', location: 'Pune (Remote available)', salaryRange: '₹7 – 9 LPA',
      description: 'Maintain Kubernetes clusters and CI/CD pipelines.',
      requiredSkills: [{ name: 'Docker', minimumProficiency: 75 }, { name: 'Linux', minimumProficiency: 75 }, { name: 'CI/CD', minimumProficiency: 70 }],
      qualifications: ['Linux and cloud basics'], responsibilities: ['Automate deployments'], deadline: '2027-03-01' },
  ],

  trainings: [
    { title: 'JavaScript Fundamentals', provider: 'freeCodeCamp', skillTags: ['JavaScript', 'HTML', 'CSS'], mode: 'online', durationWeeks: 6, level: 'Beginner', link: 'https://www.freecodecamp.org/learn', videoTopic: 'JavaScript full course' },
    { title: 'React.js for Beginners', provider: 'Skill India Digital', skillTags: ['React.js', 'JavaScript'], mode: 'online', durationWeeks: 4, level: 'Beginner', link: 'https://www.skillindiadigital.gov.in', videoTopic: 'React JS' },
    { title: 'TypeScript Essentials', provider: 'Microsoft Learn', skillTags: ['TypeScript', 'JavaScript'], mode: 'online', durationWeeks: 3, level: 'Intermediate', link: 'https://learn.microsoft.com/training/', videoTopic: 'TypeScript' },
    { title: 'Node.js & Express APIs', provider: 'NPTEL / SWAYAM', skillTags: ['Node.js', 'Express', 'REST API'], mode: 'online', durationWeeks: 8, level: 'Intermediate', link: 'https://swayam.gov.in', videoTopic: 'Node.js Express REST API' },
    { title: 'MongoDB Basics', provider: 'MongoDB University', skillTags: ['MongoDB', 'Database'], mode: 'online', durationWeeks: 3, level: 'Beginner', link: 'https://learn.mongodb.com', videoTopic: 'MongoDB' },
    { title: 'Docker & Containers', provider: 'KodeKloud Free Labs', skillTags: ['Docker', 'Containers', 'DevOps'], mode: 'online', durationWeeks: 3, level: 'Beginner', link: 'https://kodekloud.com/free-labs/', videoTopic: 'Docker' },
    { title: 'Linux Command Line', provider: 'Spoken Tutorial (IIT Bombay)', skillTags: ['Linux', 'Shell'], mode: 'online', durationWeeks: 4, level: 'Beginner', link: 'https://spoken-tutorial.org', videoTopic: 'Linux command line' },
    { title: 'CI/CD with GitHub Actions', provider: 'GitHub Skills', skillTags: ['CI/CD', 'Git', 'DevOps'], mode: 'online', durationWeeks: 2, level: 'Intermediate', link: 'https://skills.github.com', videoTopic: 'GitHub Actions CI/CD' },
    { title: 'Tailwind CSS Crash Course', provider: 'freeCodeCamp', skillTags: ['Tailwind CSS', 'CSS'], mode: 'online', durationWeeks: 1, level: 'Beginner', link: 'https://www.freecodecamp.org', videoTopic: 'Tailwind CSS' },
    { title: 'MS Excel for Office Jobs', provider: 'PMKVY Skill Centre Belagavi', skillTags: ['MS Excel', 'Typing', 'Data Entry'], mode: 'offline', location: 'Belagavi', durationWeeks: 4, level: 'Beginner', link: 'https://www.pmkvyofficial.org', videoTopic: 'MS Excel basics' },
    { title: 'Spoken English & Workplace Communication', provider: 'DDU-GKY Centre', skillTags: ['Communication', 'English'], mode: 'offline', location: 'Belagavi', durationWeeks: 6, level: 'Beginner', link: 'https://ddugky.gov.in', videoTopic: 'spoken English workplace communication' },
    { title: 'Solar PV Installation Technician', provider: 'Suryamitra – NISE', skillTags: ['Solar Installation', 'Electronics Repair'], mode: 'offline', location: 'Hubballi', durationWeeks: 12, level: 'Beginner', link: 'https://nise.res.in', videoTopic: 'solar panel installation' },
    { title: 'Basic Electronics Repair', provider: 'ITI Belagavi (Short Term)', skillTags: ['Electronics Repair'], mode: 'offline', location: 'Belagavi', durationWeeks: 8, level: 'Beginner', link: 'https://dgt.gov.in', videoTopic: 'basic electronics repair' },
    { title: 'Typing Speed & Data Entry', provider: 'NIELIT', skillTags: ['Typing', 'Data Entry'], mode: 'online', durationWeeks: 2, level: 'Beginner', link: 'https://www.nielit.gov.in', videoTopic: 'typing speed data entry' },
  ],

  // [lng, lat]
  services: [
    { name: 'District Employment Exchange, Belagavi', type: 'employment exchange', address: 'Mini Vidhana Soudha, Club Road', city: 'Belagavi', phone: '0831-2407120', hours: 'Mon–Sat 10:00–17:30', coordinates: [74.5089, 15.8521] },
    { name: 'PMKVY Skill Centre – Tilakwadi', type: 'skill centre', address: '1st Gate, Tilakwadi', city: 'Belagavi', phone: '0831-2480011', hours: 'Mon–Sat 09:30–18:00', coordinates: [74.5045, 15.8355] },
    { name: 'KLE Tech Career Guidance Cell', type: 'counselling', address: 'Udyambag', city: 'Belagavi', phone: '0831-2441104', hours: 'Mon–Fri 10:00–16:00', coordinates: [74.4893, 15.8259] },
    { name: 'DDU-GKY Training Centre – Shahapur', type: 'skill centre', address: 'Shahapur Main Road', city: 'Belagavi', phone: '0831-2422233', hours: 'Mon–Sat 09:00–17:00', coordinates: [74.5168, 15.8434] },
    { name: 'Model Career Centre (NCS)', type: 'counselling', address: 'Camp Area', city: 'Belagavi', phone: '1514', hours: 'Mon–Fri 10:00–17:00', coordinates: [74.5212, 15.8601] },
    { name: 'Govt. ITI Belagavi', type: 'skill centre', address: 'Ashok Nagar', city: 'Belagavi', phone: '0831-2471222', hours: 'Mon–Sat 09:30–16:30', coordinates: [74.4965, 15.8719] },
    { name: 'District Employment Exchange, Dharwad', type: 'employment exchange', address: 'DC Office Compound', city: 'Dharwad', phone: '0836-2447112', hours: 'Mon–Sat 10:00–17:30', coordinates: [75.0078, 15.4589] },
    { name: 'Rural Self Employment Training Institute (RSETI)', type: 'skill centre', address: 'Hubballi Road', city: 'Hubballi', phone: '0836-2333444', hours: 'Mon–Sat 09:30–17:30', coordinates: [75.124, 15.3647] },
  ],

  assessments: [
    { skillName: 'React.js', category: 'Frontend', durationMinutes: 10, passingScore: 70, questions: [
      { text: 'What hook lets a function component hold local state?', options: ['useEffect', 'useState', 'useMemo', 'useRef'], correctIndex: 1, explanation: 'useState returns a state value and a setter.' },
      { text: 'Why should list items have a stable `key` prop?', options: ['For CSS styling', 'So React can track items between renders', 'It is required by HTML', 'To make them clickable'], correctIndex: 1, explanation: 'Keys let React reconcile list items efficiently.' },
      { text: 'When does a useEffect with an empty dependency array run?', options: ['Every render', 'Never', 'Once after the first render', 'Only on unmount'], correctIndex: 2, explanation: '[] means no dependencies, so it runs once after mount.' },
    ] },
    { skillName: 'JavaScript', category: 'Frontend', durationMinutes: 10, passingScore: 70, questions: [
      { text: 'What does `===` compare?', options: ['Value only', 'Value and type', 'Reference only', 'Length'], correctIndex: 1, explanation: 'Strict equality checks value and type without coercion.' },
      { text: 'Which method creates a new array with transformed items?', options: ['forEach', 'map', 'push', 'splice'], correctIndex: 1, explanation: 'map returns a new array.' },
      { text: 'What is the result of `typeof null`?', options: ['"null"', '"undefined"', '"object"', '"number"'], correctIndex: 2, explanation: 'A historical quirk: typeof null is "object".' },
    ] },
    { skillName: 'Node.js', category: 'Backend', durationMinutes: 10, passingScore: 70, questions: [
      { text: 'Node.js runs JavaScript using which engine?', options: ['SpiderMonkey', 'V8', 'Chakra', 'JavaScriptCore'], correctIndex: 1, explanation: 'Node is built on Chrome\'s V8.' },
      { text: 'Which module is used to build an HTTP server without frameworks?', options: ['fs', 'path', 'http', 'os'], correctIndex: 2, explanation: 'The built-in http module.' },
      { text: 'In Express, `next()` in middleware…', options: ['Ends the response', 'Passes control to the next handler', 'Restarts the server', 'Reloads the route'], correctIndex: 1, explanation: 'next() hands off to the next middleware.' },
    ] },
    { skillName: 'MS Excel', category: 'General', durationMinutes: 8, passingScore: 60, questions: [
      { text: 'Which function adds a range of numbers?', options: ['=ADD()', '=SUM()', '=TOTAL()', '=PLUS()'], correctIndex: 1, explanation: 'SUM adds all numbers in a range.' },
      { text: 'What does a pivot table do?', options: ['Draws shapes', 'Summarises data by groups', 'Spell-checks', 'Protects a sheet'], correctIndex: 1, explanation: 'Pivot tables aggregate data by category.' },
      { text: 'Which symbol fixes a cell reference (absolute)?', options: ['#', '@', '$', '&'], correctIndex: 2, explanation: '$A$1 is an absolute reference.' },
    ] },
    { skillName: 'Communication', category: 'Soft Skills', durationMinutes: 8, passingScore: 60, questions: [
      { text: 'The STAR method in interviews stands for…', options: ['Skill, Task, Action, Result', 'Situation, Task, Action, Result', 'Story, Theme, Answer, Review', 'Situation, Talent, Aim, Reward'], correctIndex: 1, explanation: 'Situation, Task, Action, Result.' },
      { text: 'Active listening mainly means…', options: ['Waiting to speak', 'Taking notes only', 'Fully focusing and confirming understanding', 'Agreeing with everything'], correctIndex: 2, explanation: 'Focus, reflect and clarify.' },
      { text: 'A professional email should start with…', options: ['A clear subject and greeting', 'Emojis', 'All caps', 'No greeting'], correctIndex: 0, explanation: 'Clear subject + polite greeting.' },
    ] },
  ],

  applications: [
    { student: 'aarav', vacancy: 'Frontend Engineer (Intern)', status: 'Shortlisted', notes: 'Strong React profile.' },
    { student: 'aarav', vacancy: 'Full Stack Junior Developer', status: 'Applied' },
    { student: 'priya', vacancy: 'Data Entry Operator', status: 'Interview Scheduled', notes: 'Interview at NGO office.' },
    { student: 'rohan', vacancy: 'Data Entry Operator', status: 'Selected', notes: 'Joining on 1st of next month.' },
    { student: 'sneha', vacancy: 'Web Developer Trainee', status: 'Under Review' },
    { student: 'sneha', vacancy: 'Frontend Engineer (Intern)', status: 'Rejected', notes: 'Needs stronger React skills — retry after training.' },
  ],
};
