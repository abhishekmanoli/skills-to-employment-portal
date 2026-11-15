import React, { useState } from 'react';
import {
  Layers,
  CheckCircle2,
  Search,
  Plus,
  Trash2,
  ChevronRight,
  Filter,
  User,
  LayoutDashboard,
  Briefcase,
  GraduationCap,
  FileText,
  SlidersHorizontal,
  FolderKanban,
} from 'lucide-react';
import {
  Button,
  Input,
  Textarea,
  Select,
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
  Badge,
  Dropdown,
  Modal,
  ModalFooter,
  Table,
  TableHeader,
  TableBody,
  TableHead,
  TableRow,
  TableCell,
  TableEmptyState,
  Alert,
  Tabs,
  Avatar,
  useToast,
} from '../components/ui';
import { AppLayout } from '../components/layout';

export const DesignSystemShowcase: React.FC = () => {
  const { success, error, warning, info } = useToast();

  const [activeTab, setActiveTab] = useState<'components' | 'layout' | 'typography'>('components');
  const [modalOpen, setModalOpen] = useState(false);
  const [sampleModalSize, setSampleModalSize] = useState<'sm' | 'md' | 'lg'>('md');
  const [buttonLoading, setButtonLoading] = useState(false);
  const [inputValue, setInputValue] = useState('');
  const [inputError, setInputError] = useState('');
  const [filterQuery, setFilterQuery] = useState('');
  const [showEmptyTable, setShowEmptyTable] = useState(false);

  const [candidates, setCandidates] = useState([
    {
      id: '1',
      name: 'Priya Sharma',
      role: 'Full Stack Engineer',
      matchScore: 94,
      skills: ['React', 'TypeScript', 'Node.js'],
      status: 'Shortlisted' as const,
      avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100&h=100&fit=crop&crop=faces',
    },
    {
      id: '2',
      name: 'Marcus Vance',
      role: 'Data Analyst & ML',
      matchScore: 88,
      skills: ['Python', 'SQL', 'FastAPI'],
      status: 'Under Review' as const,
      avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&h=100&fit=crop&crop=faces',
    },
    {
      id: '3',
      name: 'Sophia Patel',
      role: 'Cloud Solutions Associate',
      matchScore: 76,
      skills: ['Docker', 'AWS', 'Linux'],
      status: 'Applied' as const,
      avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&h=100&fit=crop&crop=faces',
    },
  ]);

  const sidebarSections = [
    {
      title: 'Navigation',
      items: [
        { id: 'dash', label: 'Dashboard', path: '/', icon: <LayoutDashboard className="w-4 h-4" /> },
        { id: 'jobs', label: 'Explore Jobs', path: '#jobs', icon: <Briefcase className="w-4 h-4" />, badge: 14, badgeVariant: 'default' as const },
        { id: 'assess', label: 'Assessments', path: '#assess', icon: <GraduationCap className="w-4 h-4" /> },
        { id: 'apps', label: 'Applications', path: '#apps', icon: <FileText className="w-4 h-4" />, badge: 3, badgeVariant: 'default' as const },
      ],
    },
    {
      title: 'Portal Management',
      items: [
        { id: 'projects', label: 'Student Projects', path: '#projects', icon: <FolderKanban className="w-4 h-4" /> },
        { id: 'settings', label: 'Design System', path: '#config', icon: <SlidersHorizontal className="w-4 h-4" /> },
      ],
    },
  ];

  const handleTestLoading = () => {
    setButtonLoading(true);
    setTimeout(() => {
      setButtonLoading(false);
      success('Operation completed.', 'Complete');
    }, 1200);
  };

  const filteredCandidates = candidates.filter(
    (c) =>
      c.name.toLowerCase().includes(filterQuery.toLowerCase()) ||
      c.role.toLowerCase().includes(filterQuery.toLowerCase())
  );

  return (
    <AppLayout
      sections={sidebarSections}
      portalRole="Student"
      pageTitle="Design System"
      breadcrumbs={[{ label: 'SkillBridge' }, { label: 'Minimalist Design System' }]}
      notificationCount={2}
      onLogout={() => info('Logout triggered')}
    >
      {/* Overview Banner */}
      <div className="bg-white rounded-xl p-5 sm:p-6 border border-neutral-200 shadow-subtle mb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <h2 className="text-xl font-semibold text-neutral-900">
              Minimalist SaaS Design System
            </h2>
            <Badge variant="default" size="xs">
              Refined
            </Badge>
          </div>
          <p className="text-xs sm:text-sm text-neutral-500 max-w-xl">
            Clean, restrained neutral palette (#FAFAFA, #FFFFFF, #171717, #737373, #E5E5E5). Inter typography, subtle borders, and generous whitespace.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Button
            variant="secondary"
            size="xs"
            onClick={() => info('Palette tokens: #FAFAFA, #FFFFFF, #171717, #E5E5E5')}
          >
            Inspect Tokens
          </Button>
          <Button
            variant="primary"
            size="xs"
            onClick={() => {
              setSampleModalSize('md');
              setModalOpen(true);
            }}
            leftIcon={<Plus className="w-3.5 h-3.5" />}
          >
            Open Modal
          </Button>
        </div>
      </div>

      {/* Tabs navigation */}
      <div className="mb-6">
        <Tabs
          tabs={[
            { id: 'components', label: 'UI Components', icon: <Layers className="w-3.5 h-3.5" /> },
            { id: 'layout', label: 'Layout & Hierarchy', icon: <LayoutDashboard className="w-3.5 h-3.5" /> },
            { id: 'typography', label: 'Palette & Type', icon: <SlidersHorizontal className="w-3.5 h-3.5" /> },
          ]}
          activeTab={activeTab}
          onChange={(id) => setActiveTab(id as any)}
          variant="pills"
        />
      </div>

      {activeTab === 'components' && (
        <div className="space-y-8">
          {/* SECTION 1: BUTTONS */}
          <section className="space-y-3">
            <div className="border-b border-neutral-200 pb-2">
              <h3 className="text-sm font-semibold text-neutral-900">1. Buttons</h3>
              <p className="text-xs text-neutral-500">
                Primary, secondary, and tertiary styles with 150ms transitions.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Card>
                <CardHeader>
                  <CardTitle>Button Styles</CardTitle>
                  <CardDescription>Semantic actions with minimal radius and crisp borders.</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="flex flex-wrap gap-2">
                    <Button variant="primary" size="sm">Primary</Button>
                    <Button variant="secondary" size="sm">Secondary</Button>
                    <Button variant="ghost" size="sm">Tertiary / Ghost</Button>
                    <Button variant="accent" size="sm">Dark Accent</Button>
                    <Button variant="danger" size="sm">Danger</Button>
                    <Button variant="success" size="sm">Success</Button>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Sizes & Interactive States</CardTitle>
                  <CardDescription>Compact heights with loading spinners and disabled states.</CardDescription>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="flex flex-wrap items-center gap-2">
                    <Button size="xs" variant="secondary">XS (28px)</Button>
                    <Button size="sm" variant="secondary">SM (32px)</Button>
                    <Button size="md" variant="primary">MD (36px)</Button>
                    <Button size="lg" variant="secondary">LG (40px)</Button>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-neutral-100">
                    <Button
                      variant="primary"
                      size="xs"
                      isLoading={buttonLoading}
                      onClick={handleTestLoading}
                    >
                      {buttonLoading ? 'Loading...' : 'Test Spinner'}
                    </Button>
                    <Button disabled variant="secondary" size="xs">
                      Disabled
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </div>
          </section>

          {/* SECTION 2: INPUT FIELDS, TEXTAREA & SELECT */}
          <section className="space-y-3">
            <div className="border-b border-neutral-200 pb-2">
              <h3 className="text-sm font-semibold text-neutral-900">2. Form Controls</h3>
              <p className="text-xs text-neutral-500">
                Clean input fields with thin neutral borders and minimal focus states.
              </p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
              <Card>
                <CardHeader>
                  <CardTitle>Inputs</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <Input
                    label="Full Name"
                    placeholder="e.g. Alex Morgan"
                    value={inputValue}
                    onChange={(e) => {
                      setInputValue(e.target.value);
                      if (e.target.value.length > 0 && e.target.value.length < 3) {
                        setInputError('Min 3 characters required');
                      } else {
                        setInputError('');
                      }
                    }}
                    error={inputError}
                    helperText={!inputError ? 'Legal name as per records' : undefined}
                    required
                    leftIcon={<User className="w-3.5 h-3.5" />}
                  />

                  <Input
                    type="password"
                    label="Password"
                    placeholder="Enter password"
                    defaultValue="SkillBridge2026!"
                  />
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Select</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <Select
                    label="Target Industry"
                    options={[
                      { value: 'software', label: 'Software Engineering' },
                      { value: 'data', label: 'Data Science' },
                      { value: 'cloud', label: 'Cloud Architecture' },
                    ]}
                    defaultValue="software"
                  />

                  <Select
                    label="Experience Level"
                    options={[
                      { value: 'intern', label: 'Internship' },
                      { value: 'entry', label: 'Entry Level' },
                      { value: 'mid', label: 'Mid Level' },
                    ]}
                    defaultValue="entry"
                  />
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Textarea</CardTitle>
                </CardHeader>
                <CardContent>
                  <Textarea
                    label="Bio / Professional Summary"
                    rows={3}
                    placeholder="Briefly describe your technical background..."
                    defaultValue="Third-year Computer Science student passionate about distributed systems and web architecture."
                  />
                </CardContent>
              </Card>
            </div>
          </section>

          {/* SECTION 3: BADGES, TOASTS & ALERTS */}
          <section className="space-y-3">
            <div className="border-b border-neutral-200 pb-2">
              <h3 className="text-sm font-semibold text-neutral-900">
                3. Badges, Toasts & Alerts
              </h3>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <Card>
                <CardHeader>
                  <CardTitle>Compact Badges</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="flex flex-wrap gap-1.5">
                    <Badge variant="default" hasDot>Default</Badge>
                    <Badge variant="brand" hasDot>Blue Accent</Badge>
                    <Badge variant="success" hasDot>Qualified</Badge>
                    <Badge variant="warning" hasDot>Reviewing</Badge>
                    <Badge variant="danger" hasDot>Rejected</Badge>
                    <Badge variant="outline">Outline</Badge>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Toast Notifications</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-2 gap-1.5">
                    <Button
                      size="xs"
                      variant="secondary"
                      onClick={() => success('Application submitted.')}
                    >
                      Success Toast
                    </Button>
                    <Button
                      size="xs"
                      variant="secondary"
                      onClick={() => error('Action failed.')}
                    >
                      Error Toast
                    </Button>
                    <Button
                      size="xs"
                      variant="secondary"
                      onClick={() => warning('Deadline approaching.')}
                    >
                      Warning Toast
                    </Button>
                    <Button
                      size="xs"
                      variant="secondary"
                      onClick={() => info('New matches found.')}
                    >
                      Info Toast
                    </Button>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Dropdown Menus</CardTitle>
                </CardHeader>
                <CardContent>
                  <Dropdown
                    trigger={
                      <Button variant="secondary" size="xs" rightIcon={<ChevronRight className="w-3 h-3 rotate-90" />}>
                        Actions Menu
                      </Button>
                    }
                    items={[
                      { id: 'view', label: 'View Profile', icon: <User className="w-3.5 h-3.5" />, onClick: () => info('Profile viewed') },
                      { id: 'shortlist', label: 'Shortlist', icon: <CheckCircle2 className="w-3.5 h-3.5" />, onClick: () => success('Candidate shortlisted') },
                      { id: 'divider-1', label: '', divider: true },
                      { id: 'reject', label: 'Reject', icon: <Trash2 className="w-3.5 h-3.5" />, danger: true, onClick: () => error('Candidate rejected') },
                    ]}
                  />
                </CardContent>
              </Card>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-2">
              <Alert variant="info" title="System Notice">
                Candidate match readiness scores are calculated based on verified competencies.
              </Alert>
              <Alert variant="success" title="Skill Verified">
                React.js evaluation passed with a score of 92%.
              </Alert>
            </div>
          </section>

          {/* SECTION 4: DATA TABLE */}
          <section className="space-y-3">
            <div className="border-b border-neutral-200 pb-2 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h3 className="text-sm font-semibold text-neutral-900">
                  4. Minimalist Data Table
                </h3>
                <p className="text-xs text-neutral-500">
                  Subtle row separators, compact typography, clean borders.
                </p>
              </div>

              <div className="flex items-center gap-2">
                <div className="relative">
                  <Search className="w-3 h-3 text-neutral-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    placeholder="Filter table..."
                    value={filterQuery}
                    onChange={(e) => setFilterQuery(e.target.value)}
                    className="bg-white text-xs rounded-md pl-7 pr-3 py-1 border border-neutral-200 focus:outline-none focus:border-neutral-900 w-44"
                  />
                </div>
                <Button
                  size="xs"
                  variant="secondary"
                  onClick={() => setShowEmptyTable(!showEmptyTable)}
                  leftIcon={<Filter className="w-3 h-3" />}
                >
                  {showEmptyTable ? 'Show Data' : 'Empty State'}
                </Button>
              </div>
            </div>

            {showEmptyTable ? (
              <Table>
                <TableEmptyState
                  title="No Candidates Found"
                  description="Adjust filters to view records."
                  action={
                    <Button size="xs" variant="primary" onClick={() => setShowEmptyTable(false)}>
                      Reset Table
                    </Button>
                  }
                />
              </Table>
            ) : (
              <Table>
                <TableHeader>
                  <tr>
                    <TableHead>Candidate</TableHead>
                    <TableHead>Target Role</TableHead>
                    <TableHead>Readiness</TableHead>
                    <TableHead>Skills</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-right">Action</TableHead>
                  </tr>
                </TableHeader>
                <TableBody>
                  {filteredCandidates.map((candidate) => (
                    <TableRow key={candidate.id}>
                      <TableCell>
                        <div className="flex items-center gap-2.5">
                          <Avatar name={candidate.name} src={candidate.avatar} size="sm" />
                          <div>
                            <p className="font-medium text-neutral-900 text-xs">
                              {candidate.name}
                            </p>
                            <p className="text-[10px] text-neutral-400">ID: #SB-{candidate.id}048</p>
                          </div>
                        </div>
                      </TableCell>

                      <TableCell className="text-xs text-neutral-700">
                        {candidate.role}
                      </TableCell>

                      <TableCell>
                        <div className="flex items-center gap-2">
                          <div className="w-14 bg-neutral-100 rounded-full h-1 overflow-hidden">
                            <div
                              className="bg-neutral-900 h-full rounded-full"
                              style={{ width: `${candidate.matchScore}%` }}
                            />
                          </div>
                          <span className="text-xs font-semibold text-neutral-800">
                            {candidate.matchScore}%
                          </span>
                        </div>
                      </TableCell>

                      <TableCell>
                        <div className="flex flex-wrap gap-1">
                          {candidate.skills.map((skill) => (
                            <span
                              key={skill}
                              className="text-[10px] px-1.5 py-0.2 rounded bg-neutral-100 text-neutral-700 font-medium"
                            >
                              {skill}
                            </span>
                          ))}
                        </div>
                      </TableCell>

                      <TableCell>
                        <Badge
                          variant={
                            candidate.status === 'Shortlisted'
                              ? 'success'
                              : candidate.status === 'Under Review'
                              ? 'warning'
                              : 'default'
                          }
                          size="xs"
                          hasDot
                        >
                          {candidate.status}
                        </Badge>
                      </TableCell>

                      <TableCell className="text-right">
                        <Button
                          variant="ghost"
                          size="xs"
                          onClick={() => {
                            setCandidates((prev) =>
                              prev.map((c) =>
                                c.id === candidate.id ? { ...c, status: 'Shortlisted' } : c
                              )
                            );
                            success(`Shortlisted ${candidate.name}.`);
                          }}
                        >
                          Shortlist
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </section>
        </div>
      )}

      {activeTab === 'layout' && (
        <Card>
          <CardHeader>
            <CardTitle>Minimalist Layout Hierarchy</CardTitle>
            <CardDescription>
              Generous whitespace, thin neutral borders, and quiet hover transitions.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
              <div className="p-3 rounded-lg border border-neutral-200 bg-neutral-50/50">
                <h5 className="font-semibold text-neutral-900 mb-1">Sidebar</h5>
                <p className="text-neutral-500">Compact w-56 width, neutral right border, clean 16px icons.</p>
              </div>
              <div className="p-3 rounded-lg border border-neutral-200 bg-neutral-50/50">
                <h5 className="font-semibold text-neutral-900 mb-1">Header</h5>
                <p className="text-neutral-500">56px height, subtle breadcrumbs, clean ⌘K quick search.</p>
              </div>
              <div className="p-3 rounded-lg border border-neutral-200 bg-neutral-50/50">
                <h5 className="font-semibold text-neutral-900 mb-1">Surfaces</h5>
                <p className="text-neutral-500">Crisp white cards on #FAFAFA background with 12px corner radius.</p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {activeTab === 'typography' && (
        <Card>
          <CardHeader>
            <CardTitle>Palette & Typography</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4 text-xs">
            <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-6 gap-2.5">
              <div className="p-2.5 rounded-lg border border-neutral-200 bg-white">
                <div className="h-8 rounded bg-[#FAFAFA] border border-neutral-200 mb-1.5" />
                <span className="font-medium text-neutral-800">Background</span>
                <p className="text-[10px] text-neutral-400 font-mono">#FAFAFA</p>
              </div>
              <div className="p-2.5 rounded-lg border border-neutral-200 bg-white">
                <div className="h-8 rounded bg-[#FFFFFF] border border-neutral-200 mb-1.5" />
                <span className="font-medium text-neutral-800">Surface</span>
                <p className="text-[10px] text-neutral-400 font-mono">#FFFFFF</p>
              </div>
              <div className="p-2.5 rounded-lg border border-neutral-200 bg-white">
                <div className="h-8 rounded bg-[#171717] mb-1.5" />
                <span className="font-medium text-neutral-800">Primary Text</span>
                <p className="text-[10px] text-neutral-400 font-mono">#171717</p>
              </div>
              <div className="p-2.5 rounded-lg border border-neutral-200 bg-white">
                <div className="h-8 rounded bg-[#737373] mb-1.5" />
                <span className="font-medium text-neutral-800">Secondary</span>
                <p className="text-[10px] text-neutral-400 font-mono">#737373</p>
              </div>
              <div className="p-2.5 rounded-lg border border-neutral-200 bg-white">
                <div className="h-8 rounded bg-[#E5E5E5] mb-1.5" />
                <span className="font-medium text-neutral-800">Border</span>
                <p className="text-[10px] text-neutral-400 font-mono">#E5E5E5</p>
              </div>
              <div className="p-2.5 rounded-lg border border-neutral-200 bg-white">
                <div className="h-8 rounded bg-[#2563EB] mb-1.5" />
                <span className="font-medium text-neutral-800">Accent Blue</span>
                <p className="text-[10px] text-neutral-400 font-mono">#2563EB</p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Modal Demo */}
      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Modal Dialog"
        description="Clean dialog with neutral backdrop blur and subtle actions."
        size={sampleModalSize}
      >
        <div className="space-y-3">
          <Input
            label="Confirmation Field"
            placeholder="Type CONFIRM"
            defaultValue="CONFIRM"
          />
        </div>

        <ModalFooter>
          <Button variant="secondary" size="xs" onClick={() => setModalOpen(false)}>
            Cancel
          </Button>
          <Button
            variant="primary"
            size="xs"
            onClick={() => {
              setModalOpen(false);
              success('Confirmed.');
            }}
          >
            Confirm
          </Button>
        </ModalFooter>
      </Modal>
    </AppLayout>
  );
};
