-- SkillBridge schema (MySQL 8). Mirrors client/src/types/index.ts
CREATE DATABASE IF NOT EXISTS skillbridge;
USE skillbridge;

CREATE TABLE users (
  id            VARCHAR(36) PRIMARY KEY,
  name          VARCHAR(120) NOT NULL,
  email         VARCHAR(160) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  role          ENUM('student','employer','admin') NOT NULL,
  avatar        VARCHAR(255),
  created_at    TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE student_profiles (
  id                 VARCHAR(36) PRIMARY KEY,
  user_id            VARCHAR(36) NOT NULL UNIQUE,
  phone              VARCHAR(20),
  location           VARCHAR(120),
  bio                TEXT,
  resume_url         VARCHAR(255),
  profile_completion TINYINT DEFAULT 0,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE student_skills (
  id            VARCHAR(36) PRIMARY KEY,
  student_id    VARCHAR(36) NOT NULL,
  name          VARCHAR(80) NOT NULL,
  category      ENUM('Frontend','Backend','Database','DevOps','Data Science','Soft Skills','General') DEFAULT 'General',
  proficiency   TINYINT NOT NULL CHECK (proficiency BETWEEN 0 AND 100),
  verified      BOOLEAN DEFAULT FALSE,
  last_assessed TIMESTAMP NULL,
  FOREIGN KEY (student_id) REFERENCES student_profiles(id) ON DELETE CASCADE
);

CREATE TABLE education (
  id             VARCHAR(36) PRIMARY KEY,
  student_id     VARCHAR(36) NOT NULL,
  institution    VARCHAR(160) NOT NULL,
  degree         VARCHAR(120),
  field_of_study VARCHAR(120),
  start_year     CHAR(4),
  end_year       CHAR(4),
  grade          VARCHAR(20),
  FOREIGN KEY (student_id) REFERENCES student_profiles(id) ON DELETE CASCADE
);

CREATE TABLE employer_profiles (
  id           VARCHAR(36) PRIMARY KEY,
  user_id      VARCHAR(36) NOT NULL UNIQUE,
  company_name VARCHAR(160) NOT NULL,
  logo         VARCHAR(255),
  industry     VARCHAR(80),
  location     VARCHAR(120),
  website      VARCHAR(255),
  description  TEXT,
  size         VARCHAR(40),
  verified     BOOLEAN DEFAULT FALSE,
  founded_year CHAR(4),
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE jobs (
  id               VARCHAR(36) PRIMARY KEY,
  employer_id      VARCHAR(36) NOT NULL,
  title            VARCHAR(160) NOT NULL,
  description      TEXT,
  location         VARCHAR(120),
  type             ENUM('Full-time','Internship','Part-time','Remote') NOT NULL,
  experience_level ENUM('Entry','Mid','Senior') NOT NULL,
  salary_range     VARCHAR(60),
  deadline         DATE,
  status           ENUM('active','closed') DEFAULT 'active',
  created_at       TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (employer_id) REFERENCES employer_profiles(id) ON DELETE CASCADE
);

CREATE TABLE job_skills (
  job_id              VARCHAR(36) NOT NULL,
  skill_name          VARCHAR(80) NOT NULL,
  minimum_proficiency TINYINT NOT NULL,
  PRIMARY KEY (job_id, skill_name),
  FOREIGN KEY (job_id) REFERENCES jobs(id) ON DELETE CASCADE
);

CREATE TABLE applications (
  id          VARCHAR(36) PRIMARY KEY,
  job_id      VARCHAR(36) NOT NULL,
  student_id  VARCHAR(36) NOT NULL,
  match_score TINYINT DEFAULT 0,
  status      ENUM('Applied','Under Review','Shortlisted','Interview Scheduled','Rejected','Selected') DEFAULT 'Applied',
  notes       TEXT,
  applied_at  TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at  TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  UNIQUE (job_id, student_id),
  FOREIGN KEY (job_id) REFERENCES jobs(id) ON DELETE CASCADE,
  FOREIGN KEY (student_id) REFERENCES student_profiles(id) ON DELETE CASCADE
);
