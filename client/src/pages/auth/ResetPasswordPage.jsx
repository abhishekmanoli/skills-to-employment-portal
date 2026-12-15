import React, { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { Compass, ArrowLeft, CheckCircle2, Lock } from 'lucide-react';
import { authService } from '../../services/authService';
import { useToast } from '../../components/ui/Toast';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { Card } from '../../components/ui/Card';

export const ResetPasswordPage = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { success, error } = useToast();

  const token = searchParams.get('token') || '';
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [done, setDone] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!token) {
      error('Missing reset token. Please request a new password reset link.');
      return;
    }
    if (password.length < 6) {
      error('Password must be at least 6 characters long.');
      return;
    }
    if (password !== confirmPassword) {
      error('Passwords do not match.');
      return;
    }

    setIsLoading(true);
    try {
      await authService.resetPassword(token, password);
      setDone(true);
      success('Your password has been updated.', 'Password Reset');
    } catch (err) {
      error(err.message || 'Reset link is invalid or has expired.');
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
          Set new password
        </h2>
        <p className="text-xs text-neutral-500">
          Choose a new password for your SkillBridge account.
        </p>
      </div>

      <div className="mt-6 sm:mx-auto sm:w-full sm:max-w-sm px-4 sm:px-0">
        <Card className="p-5 sm:p-6 shadow-subtle border-neutral-200 space-y-4">
          {done ? (
            <div className="text-center space-y-3 py-2">
              <div className="w-10 h-10 rounded-full bg-green-50 text-green-600 flex items-center justify-center mx-auto">
                <CheckCircle2 className="w-5 h-5" />
              </div>
              <h3 className="text-sm font-semibold text-neutral-900">
                Password Updated
              </h3>
              <p className="text-xs text-neutral-500 leading-relaxed">
                You can now sign in with your new password.
              </p>
              <div className="pt-2">
                <Button
                  variant="primary"
                  size="xs"
                  className="w-full justify-center"
                  onClick={() => navigate('/login')}
                >
                  Continue to Sign In
                </Button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-3.5">
              <Input
                label="New Password"
                type="password"
                placeholder="At least 6 characters"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                leftIcon={<Lock className="w-3.5 h-3.5" />}
                required
              />

              <Input
                label="Confirm Password"
                type="password"
                placeholder="Re-enter new password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                leftIcon={<Lock className="w-3.5 h-3.5" />}
                required
              />

              <Button
                type="submit"
                variant="primary"
                size="sm"
                className="w-full justify-center"
                isLoading={isLoading}
              >
                Update Password
              </Button>

              <div className="pt-1 text-center">
                <Link
                  to="/login"
                  className="inline-flex items-center gap-1 text-xs text-neutral-500 hover:text-neutral-800 font-medium"
                >
                  <ArrowLeft className="w-3 h-3" /> Back to Sign In
                </Link>
              </div>
            </form>
          )}
        </Card>
      </div>
    </div>
  );
};
