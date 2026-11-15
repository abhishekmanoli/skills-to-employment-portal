import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Compass, ArrowRight, UserCheck, Briefcase } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../components/ui/Toast';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { Card } from '../../components/ui/Card';
import { UserRole } from '../../types';

export const RegisterPage: React.FC = () => {
  const { register } = useAuth();
  const { success, error } = useToast();
  const navigate = useNavigate();

  const [role, setRole] = useState<UserRole>('student');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [companyName, setCompanyName] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !email || !password) {
      error('Please complete all required fields.');
      return;
    }

    if (password.length < 6) {
      error('Password must be at least 6 characters long.');
      return;
    }

    setIsLoading(true);
    try {
      const user = await register({
        name,
        email,
        password,
        role,
        companyName: role === 'employer' ? companyName : undefined,
      });

      success(`Account created for ${user.name}.`, 'Registered');
      if (user.role === 'student') navigate('/student/dashboard');
      else navigate('/employer/dashboard');
    } catch (err) {
      error('Registration failed.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-background flex flex-col justify-center py-12 sm:px-6 lg:px-8">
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
          Create an account
        </h2>
        <p className="text-xs text-neutral-500">
          Connect your skills with industry employment.
        </p>
      </div>

      <div className="mt-6 sm:mx-auto sm:w-full sm:max-w-sm px-4 sm:px-0">
        <Card className="p-5 sm:p-6 shadow-subtle border-neutral-200 space-y-4">
          {/* Role Selector Tabs */}
          <div className="grid grid-cols-2 gap-1 p-0.5 bg-neutral-100 rounded-lg">
            <button
              type="button"
              onClick={() => setRole('student')}
              className={`flex items-center justify-center gap-1.5 py-1.5 text-xs font-medium rounded-md transition-colors ${
                role === 'student'
                  ? 'bg-white text-neutral-900 shadow-xs'
                  : 'text-neutral-500 hover:text-neutral-900'
              }`}
            >
              <UserCheck className="w-3.5 h-3.5" />
              <span>Student</span>
            </button>
            <button
              type="button"
              onClick={() => setRole('employer')}
              className={`flex items-center justify-center gap-1.5 py-1.5 text-xs font-medium rounded-md transition-colors ${
                role === 'employer'
                  ? 'bg-white text-neutral-900 shadow-xs'
                  : 'text-neutral-500 hover:text-neutral-900'
              }`}
            >
              <Briefcase className="w-3.5 h-3.5" />
              <span>Employer</span>
            </button>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-3.5">
            <Input
              label={role === 'student' ? 'Full Name' : 'Contact Name'}
              placeholder="e.g. Alex Morgan"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />

            {role === 'employer' && (
              <Input
                label="Company Name"
                placeholder="e.g. TechCorp Solutions"
                value={companyName}
                onChange={(e) => setCompanyName(e.target.value)}
                required
              />
            )}

            <Input
              label="Email Address"
              type="email"
              placeholder={role === 'student' ? 'alex.morgan@university.edu' : 'recruiter@company.com'}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />

            <Input
              label="Password"
              type="password"
              placeholder="At least 6 characters"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />

            <div className="pt-1">
              <Button
                type="submit"
                variant="primary"
                size="sm"
                className="w-full justify-center"
                isLoading={isLoading}
                rightIcon={<ArrowRight className="w-3.5 h-3.5" />}
              >
                {role === 'student' ? 'Register Student' : 'Register Workspace'}
              </Button>
            </div>
          </form>

          <div className="text-center text-xs text-neutral-500 pt-1">
            Already registered?{' '}
            <Link to="/login" className="font-medium text-neutral-900 hover:underline">
              Sign in
            </Link>
          </div>
        </Card>
      </div>
    </div>
  );
};
