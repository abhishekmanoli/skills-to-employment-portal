import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Compass, ArrowRight, ShieldCheck, UserCheck, Handshake } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { DEMO_PASSWORD } from '../../services/authService';
import { useToast } from '../../components/ui/Toast';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { AuthShell } from '../../components/common/AuthShell';
export const LoginPage = () => {
    const { login } = useAuth();
    const { success, error } = useToast();
    const navigate = useNavigate();
    const [role, setRole] = useState('student');
    const [email, setEmail] = useState('aarav.sharma@example.com');
    const [password, setPassword] = useState('SkillBridge2026!');
    const [isLoading, setIsLoading] = useState(false);
    const handleRoleSelect = (selectedRole) => {
        setRole(selectedRole);
        if (selectedRole === 'student') {
            setEmail('aarav.sharma@example.com');
        }
        else if (selectedRole === 'employer') {
            setEmail('ananya.iyer@kaveritech.example');
        }
        else {
            setEmail('admin@skillbridge.example');
        }
    };
    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!email) {
            error('Please enter an email address.');
            return;
        }
        setIsLoading(true);
        try {
            const user = await login({ email, password, role });
            success(`Welcome, ${user.name}.`, 'Signed In');
            if (user.role === 'student')
                navigate('/student/dashboard');
            else if (user.role === 'employer')
                navigate('/employer/dashboard');
            else
                navigate('/admin/dashboard');
        }
        catch (err) {
            error(err.message || 'Authentication failed.');
        }
        finally {
            setIsLoading(false);
        }
    };
    const handleQuickLogin = async (demoRole) => {
        handleRoleSelect(demoRole);
        setIsLoading(true);
        try {
            const demoEmail = demoRole === 'student'
                ? 'aarav.sharma@example.com'
                : demoRole === 'employer'
                    ? 'ananya.iyer@kaveritech.example'
                    : 'admin@skillbridge.example';
            const user = await login({ email: demoEmail, password: DEMO_PASSWORD, role: demoRole });
            success(`Logged in as ${user.name} (${user.role.toUpperCase()})`);
            if (demoRole === 'student')
                navigate('/student/dashboard');
            else if (demoRole === 'employer')
                navigate('/employer/dashboard');
            else
                navigate('/admin/dashboard');
        }
        catch (err) {
            error(err.message || 'Demo login failed. Is the backend running and seeded?');
        }
        finally {
            setIsLoading(false);
        }
    };
    return (<AuthShell title="Sign in to your account" subtitle="Select a role or enter your credentials.">
        <div className="space-y-5">
          {/* Persona Switcher Buttons */}
          <div className="space-y-1.5">
            <span className="text-[11px] font-medium text-neutral-500">
              One-Click Role Demonstration
            </span>
            <div className="grid grid-cols-3 gap-1.5">
              <button type="button" onClick={() => handleQuickLogin('student')} className={`flex flex-col items-center justify-center p-2 rounded-lg border text-center transition-colors ${role === 'student'
            ? 'border-neutral-900 bg-neutral-900 text-white font-medium'
            : 'border-neutral-200 hover:border-neutral-300 text-neutral-700 bg-white'}`}>
                <UserCheck className="w-3.5 h-3.5 mb-1"/>
                <span className="text-xs">Student</span>
              </button>

              <button type="button" onClick={() => handleQuickLogin('employer')} className={`flex flex-col items-center justify-center p-2 rounded-lg border text-center transition-colors ${role === 'employer'
            ? 'border-neutral-900 bg-neutral-900 text-white font-medium'
            : 'border-neutral-200 hover:border-neutral-300 text-neutral-700 bg-white'}`}>
                <Handshake className="w-3.5 h-3.5 mb-1"/>
                <span className="text-xs">Employer</span>
              </button>

              <button type="button" onClick={() => handleQuickLogin('admin')} className={`flex flex-col items-center justify-center p-2 rounded-lg border text-center transition-colors ${role === 'admin'
            ? 'border-neutral-900 bg-neutral-900 text-white font-medium'
            : 'border-neutral-200 hover:border-neutral-300 text-neutral-700 bg-white'}`}>
                <ShieldCheck className="w-3.5 h-3.5 mb-1"/>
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
            <Input label="Email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="name@organization.com" required/>

            <div className="space-y-0.5">
              <div className="flex items-center justify-between">
                <label className="text-xs font-medium text-neutral-700">
                  Password
                </label>
                <Link to="/forgot-password" className="text-xs text-neutral-500 hover:text-neutral-900 font-medium">
                  Forgot password?
                </Link>
              </div>
              <Input type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="••••••••••••" required/>
            </div>

            <Button type="submit" variant="primary" size="sm" className="w-full justify-center" isLoading={isLoading} rightIcon={<ArrowRight className="w-3.5 h-3.5"/>}>
              Sign In
            </Button>
          </form>

          <div className="text-center text-xs text-neutral-500 pt-1">
            New to SkillBridge?{' '}
            <Link to="/register" className="font-medium text-neutral-900 hover:underline">
              Create account
            </Link>
          </div>
        </div>
    </AuthShell>);
};
