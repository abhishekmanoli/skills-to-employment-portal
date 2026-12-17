import React from 'react';
import { Link } from 'react-router-dom';
import { Users, Handshake, FileCheck, Award, ShieldCheck, Clock, GraduationCap, BarChart3, ArrowRight, AlertTriangle } from 'lucide-react';
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend } from 'recharts';
import { adminApi } from '../../services/adminService';
import { Card, CardHeader, CardTitle, CardContent } from '../../components/ui/Card';
import { WelcomeBar } from '../../components/common/WelcomeBar';
import { useAuth } from '../../context/AuthContext';
import { PageHeader, Loading, ErrorNote, useAdminData } from './adminUi';

// Validated categorical palette (dataviz validator: all CVD checks pass on white)
const C1 = '#F05A28';
const C2 = '#3A1A0A';
const AXIS = { fontSize: 11, fill: 'rgba(43,20,8,.75)' };
const GRID = 'rgba(43,20,8,.14)';

const ChartTooltip = ({ active, payload, label }) =>
  active && payload?.length ? (
    <div className="bg-[#fffaf5] ring-1 ring-black/10 rounded-xl shadow-[0_14px_34px_rgba(120,50,10,.3)] px-3.5 py-2.5 text-xs">
      <p className="font-medium text-neutral-900 mb-0.5">{label}</p>
      {payload.map((p) => (
        <p key={p.dataKey} className="text-neutral-600 flex items-center gap-1.5">
          <span className="w-2 h-2 rounded-sm" style={{ background: p.color }} />
          {p.name}: <span className="font-semibold text-neutral-900">{p.value}</span>
        </p>
      ))}
    </div>
  ) : null;

const Metric = ({ label, value, icon: Icon, to, hint, featured }) => {
  const body = (
    <Card className={`p-4 sm:p-5 h-full hover:-translate-y-0.5 transition-transform ${featured ? 'stat-featured gradient-orange' : ''}`}>
      <div className="flex items-center justify-between mb-2">
        <span className="text-xs font-medium text-neutral-500">{label}</span>
        <Icon className="w-8 h-8 p-2 rounded-full bg-brand-50 text-brand-600" />
      </div>
      <span className="text-2xl sm:text-3xl font-semibold text-neutral-900 tracking-tight">{value ?? '–'}</span>
      {hint && <p className="text-[11px] text-neutral-500 mt-1">{hint}</p>}
    </Card>
  );
  return to ? <Link to={to}>{body}</Link> : body;
};

/** Horizontal single-series bar chart (one hue, no legend — the axis names each bar). */
const HBar = ({ data, dataKey, nameKey, name, height = 240 }) =>
  data.length === 0 ? (
    <p className="text-xs text-neutral-500 py-8 text-center">No data yet.</p>
  ) : (
    <ResponsiveContainer width="100%" height={height}>
      <BarChart data={data} layout="vertical" margin={{ top: 4, right: 24, bottom: 4, left: 8 }} barCategoryGap={6}>
        <CartesianGrid horizontal={false} stroke={GRID} />
        <XAxis type="number" allowDecimals={false} tick={AXIS} axisLine={false} tickLine={false} />
        <YAxis type="category" dataKey={nameKey} width={130} tick={AXIS} axisLine={false} tickLine={false} />
        <Tooltip wrapperStyle={{ zIndex: 50, outline: 'none' }} content={<ChartTooltip />} cursor={false} />
        <Bar dataKey={dataKey} name={name} fill={C1} radius={[0, 10, 10, 0]} maxBarSize={18} label={{ position: 'right', fontSize: 11, fill: 'rgba(43,20,8,.85)' }} />
      </BarChart>
    </ResponsiveContainer>
  );

export const AdminDashboard = () => {
  const { currentUser: user } = useAuth();
  const { data, error, loading } = useAdminData(() => Promise.all([adminApi.stats(), adminApi.analytics(), adminApi.employers()]));
  if (loading) return <Loading />;
  const [stats, a, employers] = data || [{}, null, []];
  const unverifiedEmployers = (employers || []).filter((e) => !e.verified);

  return (
    <div className="space-y-6 pb-12">
      <WelcomeBar name={(user?.name || 'Admin').split(' ')[0]} tip="Review pending vacancies and employers" tipTo="/admin/vacancies"/>
      <PageHeader title="Admin Overview" description="Keep the portal trustworthy: verify employers and vacancies, and track how job seekers move from training to hiring." />
      <ErrorNote error={error} />

      {(stats.pendingVacancies > 0 || unverifiedEmployers.length > 0) && (
        <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center gap-3 justify-between">
          <p className="text-sm text-amber-900 flex items-center gap-2">
            <AlertTriangle className="w-4 h-4" />
            <span>
              <strong>{stats.pendingVacancies}</strong> vacanc{stats.pendingVacancies === 1 ? 'y' : 'ies'} and <strong>{unverifiedEmployers.length}</strong> employer
              {unverifiedEmployers.length === 1 ? '' : 's'} are waiting for verification.
            </span>
          </p>
          <div className="flex gap-3 text-xs font-medium">
            <Link to="/admin/vacancies" className="text-amber-900 hover:underline inline-flex items-center gap-1">Review vacancies <ArrowRight className="w-3 h-3" /></Link>
            <Link to="/admin/employers" className="text-amber-900 hover:underline inline-flex items-center gap-1">Review employers <ArrowRight className="w-3 h-3" /></Link>
          </div>
        </div>
      )}

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <Metric featured label="Registered job seekers" value={stats.seekers} icon={Users} to="/admin/users" />
        <Metric label="Active verified vacancies" value={stats.activeVacancies} icon={Handshake} to="/admin/vacancies" />
        <Metric label="Referrals (applications)" value={stats.referrals} icon={FileCheck} to="/admin/referrals" />
        <Metric label="Hired" value={stats.hires} icon={Award} to="/admin/referrals" hint={stats.referrals ? `${Math.round((stats.hires / stats.referrals) * 100)}% of referrals` : undefined} />
        <Metric label="Employers & NGOs" value={stats.employers} icon={ShieldCheck} to="/admin/employers" />
        <Metric label="Pending vacancies" value={stats.pendingVacancies} icon={Clock} to="/admin/vacancies" />
        <Metric label="Free trainings" value={stats.trainings} icon={GraduationCap} to="/admin/trainings" />
        <Metric label="Training enrollments" value={stats.enrollments} icon={BarChart3} to="/admin/trainings" />
      </div>

      {a && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <Card>
            <CardHeader><CardTitle>Referral pipeline</CardTitle></CardHeader>
            <CardContent><HBar data={a.referralsByStatus} dataKey="count" nameKey="status" name="Referrals" /></CardContent>
          </Card>

          <Card>
            <CardHeader><CardTitle>New registrations (last 6 months)</CardTitle></CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={240}>
                <BarChart data={a.signupsByMonth} margin={{ top: 8, right: 8, bottom: 0, left: -16 }} barCategoryGap="30%">
                  <CartesianGrid vertical={false} stroke={GRID} />
                  <XAxis dataKey="month" tick={AXIS} axisLine={false} tickLine={false} />
                  <YAxis allowDecimals={false} tick={AXIS} axisLine={false} tickLine={false} />
                  <Tooltip wrapperStyle={{ zIndex: 50, outline: 'none' }} content={<ChartTooltip />} cursor={false} />
                  <Legend iconType="square" iconSize={10} wrapperStyle={{ fontSize: 11 }} formatter={(v) => <span style={{ color: '#404040' }}>{v}</span>} />
                  {/* stacked with a 2px white gap between segments */}
                  <Bar dataKey="seekers" name="Job seekers" stackId="s" fill={C1} stroke="rgba(255,255,255,.85)" strokeWidth={1.5} maxBarSize={36} />
                  <Bar dataKey="employers" name="Employers / NGOs" stackId="s" fill={C2} stroke="rgba(255,255,255,.85)" strokeWidth={1.5} radius={[4, 4, 0, 0]} maxBarSize={36} />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Most demanded skills</CardTitle>
              <p className="text-xs text-neutral-500">Across active verified vacancies</p>
            </CardHeader>
            <CardContent><HBar data={a.topDemandedSkills} dataKey="count" nameKey="skill" name="Vacancies" /></CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Most common skill gaps</CardTitle>
              <p className="text-xs text-neutral-500">Missing skills in applications — good candidates for new free trainings</p>
            </CardHeader>
            <CardContent><HBar data={a.topMissingSkills} dataKey="count" nameKey="skill" name="Applicants missing it" /></CardContent>
          </Card>
        </div>
      )}

      {a?.popularTrainings?.length > 0 && (
        <Card>
          <CardHeader><CardTitle>Popular trainings</CardTitle></CardHeader>
          <CardContent>
            <table className="w-full text-xs">
              <thead><tr className="text-left text-neutral-500"><th className="py-1.5 font-medium">Course</th><th className="font-medium">Enrollments</th><th className="font-medium">Avg. progress</th></tr></thead>
              <tbody>
                {a.popularTrainings.map((t) => (
                  <tr key={t.title} className="border-t border-neutral-100">
                    <td className="py-2 text-neutral-900">{t.title}</td>
                    <td>{t.enrollments}</td>
                    <td className="w-48">
                      <div className="flex items-center gap-2">
                        <div className="h-1.5 flex-1 rounded-full bg-neutral-100 overflow-hidden"><div className="h-full rounded-full" style={{ width: `${t.avgProgress}%`, background: C1 }} /></div>
                        <span className="w-8 text-right">{t.avgProgress}%</span>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </CardContent>
        </Card>
      )}
    </div>
  );
};
