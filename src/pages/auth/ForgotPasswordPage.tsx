import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Compass, ArrowLeft, Mail, CheckCircle2 } from 'lucide-react';
import { authService } from '../../services/authService';
import { useToast } from '../../components/ui/Toast';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { Card } from '../../components/ui/Card';

export const ForgotPasswordPage: React.FC = () => {
  const { success, error } = useToast();
  const [email, setEmail] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) {
      error('Please enter an email.');
      return;
    }

    setIsLoading(true);
    try {
      await authService.forgotPassword(email);
      setSubmitted(true);
      success('Reset instructions sent.', 'Dispatched');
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
          Reset password
        </h2>
        <p className="text-xs text-neutral-500">
          Enter your email to receive recovery instructions.
        </p>
      </div>

      <div className="mt-6 sm:mx-auto sm:w-full sm:max-w-sm px-4 sm:px-0">
        <Card className="p-5 sm:p-6 shadow-subtle border-neutral-200 space-y-4">
          {submitted ? (
            <div className="text-center space-y-3 py-2">
              <div className="w-10 h-10 rounded-full bg-green-50 text-green-600 flex items-center justify-center mx-auto">
                <CheckCircle2 className="w-5 h-5" />
              </div>
              <h3 className="text-sm font-semibold text-neutral-900">
                Recovery Link Dispatched
              </h3>
              <p className="text-xs text-neutral-500 leading-relaxed">
                Instructions have been generated for <strong>{email}</strong>.
              </p>
              <div className="pt-2">
                <Link to="/login">
                  <Button variant="secondary" size="xs" className="w-full justify-center">
                    Return to Sign In
                  </Button>
                </Link>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-3.5">
              <Input
                label="Registered Email"
                type="email"
                placeholder="name@university.edu"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                leftIcon={<Mail className="w-3.5 h-3.5" />}
                required
              />

              <Button
                type="submit"
                variant="primary"
                size="sm"
                className="w-full justify-center"
                isLoading={isLoading}
              >
                Send Recovery Instructions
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
