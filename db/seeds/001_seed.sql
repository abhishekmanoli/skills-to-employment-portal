USE skillbridge;

INSERT INTO users (id, name, email, password_hash, role) VALUES
  ('u-emp-1', 'TechCorp HR', 'hr@techcorp.example', 'CHANGE_ME', 'employer');

INSERT INTO employer_profiles (id, user_id, company_name, industry, location) VALUES
  ('e-1', 'u-emp-1', 'TechCorp', 'Software', 'Bengaluru');

INSERT INTO jobs (id, employer_id, title, description, location, type, experience_level, salary_range, deadline) VALUES
  ('j-1', 'e-1', 'Frontend Intern', 'Build React UIs', 'Hubballi', 'Internship', 'Entry', '15k-20k/month', '2026-12-31');

INSERT INTO job_skills (job_id, skill_name, minimum_proficiency) VALUES
  ('j-1', 'React', 60),
  ('j-1', 'TypeScript', 50);
