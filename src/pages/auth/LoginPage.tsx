import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Compass, ArrowRight, ShieldCheck, UserCheck, Briefcase } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../components/ui/Toast';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { Card } from '../../components/ui/Card';
import { UserRole } from '../../types';

export const LoginPage: React.FC = () => {
  const { login } = useAuth();
  const { success, error } = useToast();
  const navigate = useNavigate();

  const [role, setRole] = useState<UserRole>('student');
  const [email, setEmail] = useState('alex.morgan@university.edu');
  const [password, setPassword] = useState('SkillBridge2026!');
  const [isLoading, setIsLoading] = useState(false);

  const handleRoleSelect = (selectedRole: UserRole) => {
    setRole(selectedRole);
    if (selectedRole === 'student') {
      setEmail('alex.morgan@university.edu');
    } else if (selectedRole === 'employer') {
      setEmail('sarah.jenkins@techcorp.io');
    } else {
      setEmail('admin@skillbridge.edu');
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) {
      error('Please enter an email address.');
      return;
    }

    setIsLoading(true);
    try {
      const user = await login({ email, password, role });
      success(`Welcome, ${user.name}.`, 'Signed In');
      if (user.role === 'student') navigate('/student/dashboard');
      else if (user.role === 'employer') navigate('/employer/dashboard');
      else navigate('/admin/dashboard');
    } catch (err) {
      error('Authentication failed.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleQuickLogin = async (demoRole: UserRole) => {
    handleRoleSelect(demoRole);
    setIsLoading(true);
    try {
      const demoEmail =
        demoRole === 'student'
          ? 'alex.morgan@university.edu'
          : demoRole === 'employer'
          ? 'sarah.jenkins@techcorp.io'
          : 'admin@skillbridge.edu';

      const user = await login({ email: demoEmail, role: demoRole });
      success(`Logged in as ${user.name} (${user.role.toUpperCase()})`);
      if (demoRole === 'student') navigate('/student/dashboard');
      else if (demoRole === 'employer') navigate('/employer/dashboard');
      else navigate('/admin/dashboard');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-background flex flex-col justify-center py-12 sm:px-6 lg:px-8">
      {/* Brand Header */}
      <div className="sm:mx-auto sm:w-full sm:max-w-sm text-center space-y-2">
        <Link to="/" className="inline-flex items-center gap-2 group">
          <div className="w-8 h-8 rounded-lg bg-neutral-900 flex items-center justify-center text-white shadow-2xs">
            <Compass className="w-4 h-4" />
          </div>
          <span className="font-semibold text-lg tracking-tight text-neutral-900">
            SkillBridge
          </span>
        </Link>
        <h2 className="text-xl font-semibold text-neutral-900">
          Sign in to your account
        </h2>
        <p className="text-xs text-neutral-500">
          Select a role or enter your credentials.
        </p>
      </div>

      <div className="mt-6 sm:mx-auto sm:w-full sm:max-w-sm px-4 sm:px-0">
        <Card className="p-5 sm:p-6 shadow-subtle border-neutral-200 space-y-5">
          {/* Persona Switcher Buttons */}
          <div className="space-y-1.5">
            <span className="text-[11px] font-medium text-neutral-500">
              One-Click Role Demonstration
            </span>
            <div className="grid grid-cols-3 gap-1.5">
              <button
                type="button"
                onClick={() => handleQuickLogin('student')}
                className={`flex flex-col items-center justify-center p-2 rounded-lg border text-center transition-colors ${
                  role === 'student'
                    ? 'border-neutral-900 bg-neutral-900 text-white font-medium'
                    : 'border-neutral-200 hover:border-neutral-300 text-neutral-700 bg-white'
                }`}
              >
                <UserCheck className="w-3.5 h-3.5 mb-1" />
                <span className="text-xs">Student</span>
              </button>

              <button
                type="button"
                onClick={() => handleQuickLogin('employer')}
                className={`flex flex-col items-center justify-center p-2 rounded-lg border text-center transition-colors ${
                  role === 'employer'
                    ? 'border-neutral-900 bg-neutral-900 text-white font-medium'
                    : 'border-neutral-200 hover:border-neutral-300 text-neutral-700 bg-white'
                }`}
              >
                <Briefcase className="w-3.5 h-3.5 mb-1" />
                <span className="text-xs">Employer</span>
              </button>

              <button
                type="button"
                onClick={() => handleQuickLogin('admin')}
                className={`flex flex-col items-center justify-center p-2 rounded-lg border text-center transition-colors ${
                  role === 'admin'
                    ? 'border-neutral-900 bg-neutral-900 text-white font-medium'
                    : 'border-neutral-200 hover:border-neutral-300 text-neutral-700 bg-white'
                }`}
              >
                <ShieldCheck className="w-3.5 h-3.5 mb-1" />
                <span className="text-xs">Admin</span>
              </button>
            </div>
          </div>

          <div className="relative flex py-0.5 items-center">
            <div className="flex-grow border-t border-neutral-200"></div>
            <span className="flex-shrink mx-2 text-[10px] text-neutral-400 uppercase tracking-wider">
              Or
            </span>
            <div className="flex-grow border-t border-neutral-200"></div>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-3.5">
            <Input
              label="Email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="name@organization.com"
              required
            />

            <div className="space-y-0.5">
              <div className="flex items-center justify-between">
                <label className="text-xs font-medium text-neutral-700">
                  Password
                </label>
                <Link
                  to="/forgot-password"
                  className="text-xs text-neutral-500 hover:text-neutral-900 font-medium"
                >
                  Forgot password?
                </Link>
              </div>
              <Input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••••••"
                required
              />
            </div>

            <Button
              type="submit"
              variant="primary"
              size="sm"
              className="w-full justify-center"
              isLoading={isLoading}
              rightIcon={<ArrowRight className="w-3.5 h-3.5" />}
            >
              Sign In
            </Button>
          </form>

          <div className="text-center text-xs text-neutral-500 pt-1">
            New to SkillBridge?{' '}
            <Link to="/register" className="font-medium text-neutral-900 hover:underline">
              Create account
            </Link>
          </div>
        </Card>
      </div>
    </div>
  );
};
