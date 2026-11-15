import React, { useState } from 'react';
import {
  Save,
  Plus,
  Trash2,
  Upload,
  GraduationCap,
  FileText,
  Award,
  ExternalLink,
  Code2,
  Sparkles,
} from 'lucide-react';
import { studentService } from '../../services/studentService';
import { useToast } from '../../components/ui/Toast';
import { Button } from '../../components/ui/Button';
import { Input, Textarea, Select } from '../../components/ui/Input';
import { Card, CardHeader, CardTitle, CardContent } from '../../components/ui/Card';
import { Badge } from '../../components/ui/Badge';
import { Modal, ModalFooter } from '../../components/ui/Modal';
import { Tabs } from '../../components/ui/Tabs';
import { StudentProfile, StudentSkill } from '../../types';

export const StudentProfilePage: React.FC = () => {
  const { success, info } = useToast();
  const [profile, setProfile] = useState<StudentProfile>(() => studentService.getProfile());
  const [activeTab, setActiveTab] = useState<'personal' | 'skills' | 'projects' | 'education' | 'resume'>('personal');

  // New Skill Modal
  const [skillModalOpen, setSkillModalOpen] = useState(false);
  const [newSkillName, setNewSkillName] = useState('');
  const [newSkillCategory, setNewSkillCategory] = useState<StudentSkill['category']>('Frontend');
  const [newSkillProficiency, setNewSkillProficiency] = useState(80);

  // New Project Modal
  const [projectModalOpen, setProjectModalOpen] = useState(false);
  const [newProjTitle, setNewProjTitle] = useState('');
  const [newProjDesc, setNewProjDesc] = useState('');
  const [newProjTech, setNewProjTech] = useState('');
  const [newProjGithub, setNewProjGithub] = useState('');

  const handleSavePersonal = (e: React.FormEvent) => {
    e.preventDefault();
    const updated = studentService.saveProfile(profile);
    setProfile(updated);
    success('Profile details saved.', 'Saved');
  };

  const handleAddSkill = () => {
    if (!newSkillName.trim()) return;
    const updated = studentService.addSkill({
      name: newSkillName.trim(),
      category: newSkillCategory,
      proficiency: newSkillProficiency,
      verified: false,
    });
    setProfile(updated);
    setSkillModalOpen(false);
    setNewSkillName('');
    success(`Added skill: ${newSkillName}`);
  };

  const handleRemoveSkill = (skillId: string) => {
    const updated = studentService.removeSkill(skillId);
    setProfile(updated);
    info('Skill removed from profile.');
  };

  const handleAddProject = () => {
    if (!newProjTitle.trim()) return;
    const techArray = newProjTech.split(',').map((t) => t.trim()).filter(Boolean);
    const updated = studentService.addProject({
      title: newProjTitle.trim(),
      description: newProjDesc.trim(),
      technologies: techArray,
      githubUrl: newProjGithub.trim() || undefined,
    });
    setProfile(updated);
    setProjectModalOpen(false);
    setNewProjTitle('');
    setNewProjDesc('');
    setNewProjTech('');
    setNewProjGithub('');
    success(`Project added: ${newProjTitle}`);
  };

  const handleDeleteProject = (projId: string) => {
    const updated = studentService.deleteProject(projId);
    setProfile(updated);
    info('Project removed.');
  };

  const handleSimulateResumeUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const updated = studentService.updateProfile({
        resumeName: file.name,
      });
      setProfile(updated);
      success(`Uploaded: ${file.name}`, 'Resume Saved');
    }
  };

  return (
    <div className="space-y-6 pb-12">
      {/* Profile Header Card */}
      <div className="bg-white rounded-xl p-5 sm:p-6 border border-neutral-200 shadow-subtle flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <img
            src={profile.avatar}
            alt={profile.fullName}
            className="w-14 h-14 rounded-xl object-cover border border-neutral-200"
          />

          <div className="space-y-0.5">
            <div className="flex items-center gap-2">
              <h2 className="text-lg sm:text-xl font-semibold text-neutral-900">
                {profile.fullName}
              </h2>
              <Badge variant="default" size="xs">
                Candidate #SB-9042
              </Badge>
            </div>
            <p className="text-xs text-neutral-500">{profile.email} • {profile.location}</p>
            <p className="text-xs text-neutral-400">
              Profile Completeness: <strong className="text-neutral-800">{profile.profileCompletion}%</strong>
            </p>
          </div>
        </div>

        <Button
          variant="primary"
          size="sm"
          onClick={handleSavePersonal}
          leftIcon={<Save className="w-3.5 h-3.5" />}
        >
          Save Changes
        </Button>
      </div>

      {/* Tabs */}
      <Tabs
        tabs={[
          { id: 'personal', label: 'Personal & Bio', icon: <FileText className="w-3.5 h-3.5" /> },
          { id: 'skills', label: `Skills (${profile.skills.length})`, icon: <Sparkles className="w-3.5 h-3.5" /> },
          { id: 'projects', label: `Projects (${profile.projects.length})`, icon: <Code2 className="w-3.5 h-3.5" /> },
          { id: 'education', label: 'Education & Certs', icon: <GraduationCap className="w-3.5 h-3.5" /> },
          { id: 'resume', label: 'Resume', icon: <Upload className="w-3.5 h-3.5" /> },
        ]}
        activeTab={activeTab}
        onChange={(id) => setActiveTab(id as any)}
        variant="pills"
      />

      {/* TAB 1: PERSONAL & BIO */}
      {activeTab === 'personal' && (
        <Card>
          <CardHeader className="border-b border-neutral-100 pb-3">
            <CardTitle>Personal Information</CardTitle>
            <p className="text-xs text-neutral-500">
              Information visible to partner employers for candidate review.
            </p>
          </CardHeader>
          <CardContent className="pt-2">
            <form onSubmit={handleSavePersonal} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Input
                  label="Legal Full Name"
                  value={profile.fullName}
                  onChange={(e) => setProfile({ ...profile, fullName: e.target.value })}
                  required
                />
                <Input
                  label="Contact Email"
                  type="email"
                  value={profile.email}
                  onChange={(e) => setProfile({ ...profile, email: e.target.value })}
                  required
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Input
                  label="Phone Number"
                  value={profile.phone}
                  onChange={(e) => setProfile({ ...profile, phone: e.target.value })}
                />
                <Input
                  label="Location"
                  value={profile.location}
                  onChange={(e) => setProfile({ ...profile, location: e.target.value })}
                  placeholder="e.g. San Francisco, CA"
                />
              </div>

              <Textarea
                label="Professional Summary / Bio"
                rows={3}
                value={profile.bio}
                onChange={(e) => setProfile({ ...profile, bio: e.target.value })}
                helperText="Summarize your academic focus, technical interests, and career goals."
              />

              <div className="flex justify-end pt-1">
                <Button type="submit" variant="primary" size="sm" leftIcon={<Save className="w-3.5 h-3.5" />}>
                  Save Information
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      )}

      {/* TAB 2: SKILLS */}
      {activeTab === 'skills' && (
        <Card>
          <CardHeader className="flex flex-row items-center justify-between border-b border-neutral-100 pb-3">
            <div>
              <CardTitle>Technical Competencies</CardTitle>
              <p className="text-xs text-neutral-500">
                Verified skills carry weighted importance in the matching engine.
              </p>
            </div>
            <Button
              variant="secondary"
              size="xs"
              onClick={() => setSkillModalOpen(true)}
              leftIcon={<Plus className="w-3.5 h-3.5" />}
            >
              Add Skill
            </Button>
          </CardHeader>
          <CardContent className="pt-2">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {profile.skills.map((skill) => (
                <div
                  key={skill.id}
                  className="p-3 rounded-lg border border-neutral-200 bg-white hover:border-neutral-300 transition-colors space-y-2"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-medium text-neutral-900 text-xs sm:text-sm">
                      {skill.name}
                    </span>
                    <button
                      type="button"
                      onClick={() => handleRemoveSkill(skill.id)}
                      className="text-neutral-400 hover:text-status-error p-0.5 rounded transition-colors"
                      title="Remove skill"
                    >
                      <Trash2 className="w-3 h-3" />
                    </button>
                  </div>

                  <div className="flex items-center justify-between text-xs text-neutral-500">
                    <Badge variant={skill.verified ? 'brand' : 'default'} size="xs" hasDot={skill.verified}>
                      {skill.verified ? 'Verified' : 'Self-Reported'}
                    </Badge>
                    <span className="font-semibold text-neutral-900">
                      {skill.proficiency}%
                    </span>
                  </div>

                  <div className="w-full bg-neutral-100 rounded-full h-1 overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-300 ${
                        skill.verified ? 'bg-neutral-900' : 'bg-neutral-300'
                      }`}
                      style={{ width: `${skill.proficiency}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* TAB 3: PROJECTS */}
      {activeTab === 'projects' && (
        <Card>
          <CardHeader className="flex flex-row items-center justify-between border-b border-neutral-100 pb-3">
            <div>
              <CardTitle>Technical Projects</CardTitle>
              <p className="text-xs text-neutral-500">
                Practical engineering applications and source code repositories.
              </p>
            </div>
            <Button
              variant="secondary"
              size="xs"
              onClick={() => setProjectModalOpen(true)}
              leftIcon={<Plus className="w-3.5 h-3.5" />}
            >
              Add Project
            </Button>
          </CardHeader>
          <CardContent className="space-y-3 pt-2">
            {profile.projects.length === 0 ? (
              <p className="text-xs text-neutral-400 py-4 text-center">No projects listed yet.</p>
            ) : (
              profile.projects.map((proj) => (
                <div
                  key={proj.id}
                  className="p-4 rounded-lg border border-neutral-200 bg-white hover:border-neutral-300 transition-colors space-y-2.5"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <h4 className="font-semibold text-neutral-900 text-sm">
                        {proj.title}
                      </h4>
                      <p className="text-xs text-neutral-500 mt-0.5 leading-relaxed">
                        {proj.description}
                      </p>
                    </div>
                    <button
                      onClick={() => handleDeleteProject(proj.id)}
                      className="text-neutral-400 hover:text-status-error p-1 rounded transition-colors"
                      title="Delete Project"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-neutral-100">
                    <div className="flex flex-wrap gap-1">
                      {proj.technologies.map((t) => (
                        <span
                          key={t}
                          className="text-[10px] px-2 py-0.5 rounded bg-neutral-100 text-neutral-600 font-medium"
                        >
                          {t}
                        </span>
                      ))}
                    </div>

                    {proj.githubUrl && (
                      <a
                        href={proj.githubUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 text-xs text-neutral-600 hover:text-neutral-900 font-medium"
                      >
                        Source <ExternalLink className="w-3 h-3" />
                      </a>
                    )}
                  </div>
                </div>
              ))
            )}
          </CardContent>
        </Card>
      )}

      {/* TAB 4: EDUCATION */}
      {activeTab === 'education' && (
        <Card>
          <CardHeader className="border-b border-neutral-100 pb-3">
            <CardTitle>Academic Credentials</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4 pt-2">
            {profile.education.map((edu) => (
              <div
                key={edu.id}
                className="p-4 rounded-lg border border-neutral-200 bg-neutral-50/50 space-y-1"
              >
                <div className="flex items-start justify-between">
                  <div>
                    <h4 className="font-semibold text-neutral-900 text-sm">
                      {edu.institution}
                    </h4>
                    <p className="text-xs text-neutral-600">
                      {edu.degree} in {edu.fieldOfStudy}
                    </p>
                  </div>
                  <Badge variant="default" size="xs">
                    {edu.startYear} – {edu.endYear}
                  </Badge>
                </div>
                {edu.grade && <p className="text-[11px] text-neutral-400">Academic Standing: {edu.grade}</p>}
              </div>
            ))}

            <div className="pt-2 border-t border-neutral-100">
              <h4 className="font-semibold text-xs text-neutral-800 mb-2">
                Certifications
              </h4>
              {profile.certifications.map((c) => (
                <div
                  key={c.id}
                  className="flex items-center justify-between p-2.5 rounded-lg border border-neutral-200 text-xs"
                >
                  <div className="flex items-center gap-2">
                    <Award className="w-3.5 h-3.5 text-neutral-500" />
                    <div>
                      <span className="font-medium text-neutral-800">{c.name}</span>
                      <span className="text-neutral-400 ml-1.5">({c.issuer})</span>
                    </div>
                  </div>
                  <span className="text-neutral-400 text-[11px]">{c.issueDate}</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* TAB 5: RESUME */}
      {activeTab === 'resume' && (
        <Card>
          <CardHeader className="border-b border-neutral-100 pb-3">
            <CardTitle>Resume Document</CardTitle>
            <p className="text-xs text-neutral-500">
              Document shared with recruiters upon application submission.
            </p>
          </CardHeader>
          <CardContent className="space-y-4 pt-2">
            <div className="p-6 rounded-lg border border-dashed border-neutral-300 text-center space-y-2 bg-neutral-50/50">
              <Upload className="w-5 h-5 text-neutral-400 mx-auto" />
              <div>
                <p className="text-xs font-medium text-neutral-800">
                  Upload PDF or DOCX Resume
                </p>
                <p className="text-[11px] text-neutral-400">
                  Max file size: 5MB
                </p>
              </div>

              <label className="inline-block cursor-pointer pt-1">
                <Button variant="secondary" size="xs" type="button">
                  Select File
                </Button>
                <input
                  type="file"
                  accept=".pdf,.doc,.docx"
                  onChange={handleSimulateResumeUpload}
                  className="hidden"
                />
              </label>
            </div>

            {profile.resumeName && (
              <div className="p-3 rounded-lg border border-neutral-200 bg-white flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <FileText className="w-4 h-4 text-neutral-500" />
                  <div>
                    <p className="text-xs font-medium text-neutral-800">
                      {profile.resumeName}
                    </p>
                    <p className="text-[10px] text-neutral-400">Linked to job applications</p>
                  </div>
                </div>
                <Badge variant="success" size="xs">
                  Active
                </Badge>
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {/* Modal: Add Skill */}
      <Modal
        isOpen={skillModalOpen}
        onClose={() => setSkillModalOpen(false)}
        title="Add Skill"
        size="sm"
      >
        <div className="space-y-3">
          <Input
            label="Skill Name"
            placeholder="e.g. Next.js, GraphQL, PostgreSQL"
            value={newSkillName}
            onChange={(e) => setNewSkillName(e.target.value)}
            required
          />

          <Select
            label="Category"
            options={[
              { value: 'Frontend', label: 'Frontend' },
              { value: 'Backend', label: 'Backend' },
              { value: 'Database', label: 'Database' },
              { value: 'DevOps', label: 'DevOps' },
              { value: 'Data Science', label: 'Data Science' },
              { value: 'Soft Skills', label: 'Soft Skills' },
            ]}
            value={newSkillCategory}
            onChange={(e) => setNewSkillCategory(e.target.value as any)}
          />

          <div className="space-y-1">
            <div className="flex justify-between text-xs text-neutral-600">
              <span>Proficiency</span>
              <span className="font-semibold text-neutral-900">{newSkillProficiency}%</span>
            </div>
            <input
              type="range"
              min="20"
              max="100"
              value={newSkillProficiency}
              onChange={(e) => setNewSkillProficiency(Number(e.target.value))}
              className="w-full accent-neutral-900"
            />
          </div>
        </div>

        <ModalFooter>
          <Button variant="secondary" size="xs" onClick={() => setSkillModalOpen(false)}>
            Cancel
          </Button>
          <Button variant="primary" size="xs" onClick={handleAddSkill}>
            Add Skill
          </Button>
        </ModalFooter>
      </Modal>

      {/* Modal: Add Project */}
      <Modal
        isOpen={projectModalOpen}
        onClose={() => setProjectModalOpen(false)}
        title="Add Project"
        size="md"
      >
        <div className="space-y-3">
          <Input
            label="Project Title"
            placeholder="e.g. Real-Time Collaboration Tool"
            value={newProjTitle}
            onChange={(e) => setNewProjTitle(e.target.value)}
            required
          />

          <Textarea
            label="Description"
            rows={2}
            placeholder="Key functionalities and challenges solved..."
            value={newProjDesc}
            onChange={(e) => setNewProjDesc(e.target.value)}
            required
          />

          <Input
            label="Technologies (Comma-separated)"
            placeholder="React, TypeScript, Docker"
            value={newProjTech}
            onChange={(e) => setNewProjTech(e.target.value)}
          />

          <Input
            label="Repository URL"
            placeholder="https://github.com/..."
            value={newProjGithub}
            onChange={(e) => setNewProjGithub(e.target.value)}
          />
        </div>

        <ModalFooter>
          <Button variant="secondary" size="xs" onClick={() => setProjectModalOpen(false)}>
            Cancel
          </Button>
          <Button variant="primary" size="xs" onClick={handleAddProject}>
            Save Project
          </Button>
        </ModalFooter>
      </Modal>
    </div>
  );
};
