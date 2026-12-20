import { useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import Button from '../components/Button.jsx';
import InputField from '../components/InputField.jsx';
import PageHeader from '../components/PageHeader.jsx';
import Spinner from '../components/Spinner.jsx';
import { useAuth } from '../hooks/useAuth.js';
import { useToast } from '../hooks/useToast.js';
import { isValidEmail } from '../utils/validation.js';

function Login() {
  const { session, login } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  // People who are already logged in do not need the login page.
  if (session) {
    return <Navigate to="/dashboard" replace />;
  }

  async function handleSubmit(event) {
    event.preventDefault();
    const nextErrors = {};

    if (email.trim() === '') {
      nextErrors.email = 'Please enter your email address.';
    } else if (!isValidEmail(email)) {
      nextErrors.email = 'Enter a valid email address, such as you@example.com.';
    }
    if (password === '') {
      nextErrors.password = 'Please enter your password.';
    } else if (password.length < 8) {
      nextErrors.password = 'Your password needs at least 8 characters.';
    }

    setErrors(nextErrors);
    setFormError('');
    if (Object.keys(nextErrors).length > 0) {
      return;
    }

    setIsSubmitting(true);
    try {
      await login(email.trim(), password);
      showToast('Welcome back!', 'success');

      // Go back to the protected page the visitor wanted first.
      const from = location.state?.from;
      const redirectTo =
        typeof from === 'string' && from.startsWith('/') && !from.startsWith('//')
          ? from
          : '/dashboard';
      navigate(redirectTo, { replace: true });
    } catch (error) {
      const message = error.message || 'Could not log in. Please try again.';
      setFormError(message);
      showToast(message, 'error');
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 md:px-8 md:py-16">
      <div className="mx-auto w-full max-w-md">
        <PageHeader
          eyebrow="Your space to move"
          title="Welcome back"
          description="A little space for your goals, your routines, and whatever feels right today."
        />

        <section aria-labelledby="login-form-title" className="app-card mt-8 p-6">
          <h2 id="login-form-title" className="sr-only">
            Log in to your account
          </h2>

          <form onSubmit={handleSubmit} noValidate className="space-y-5">
            <InputField
              id="login-email"
              label="Email"
              type="email"
              value={email}
              onChange={(event) => {
                setEmail(event.target.value);
                setErrors((current) => ({ ...current, email: undefined }));
                setFormError('');
              }}
              placeholder="you@example.com"
              autoComplete="email"
              error={errors.email}
            />

            <InputField
              id="login-password"
              label="Password"
              type="password"
              value={password}
              onChange={(event) => {
                setPassword(event.target.value);
                setErrors((current) => ({ ...current, password: undefined }));
                setFormError('');
              }}
              placeholder="Enter your password"
              autoComplete="current-password"
              error={errors.password}
              hint="This demo sends your password to the local mock API only. It is never saved in your browser."
            />

            <div className="text-right">
              <button
                type="button"
                onClick={() =>
                  showToast('Password resets are not available in this demo.', 'info')
                }
                className="min-h-11 rounded-lg px-2 text-xs font-semibold text-deep-rose hover:underline focus:outline-none focus-visible:ring-2 focus-visible:ring-deep-rose dark:text-blush"
              >
                Forgot password?
              </button>
            </div>

            {formError && (
              <p
                role="alert"
                className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800 dark:border-red-800 dark:bg-red-950 dark:text-red-200"
              >
                {formError}
              </p>
            )}

            <Button type="submit" className="w-full" disabled={isSubmitting}>
              {isSubmitting ? (
                <>
                  <Spinner label="" className="h-4 w-4" />
                  Logging in…
                </>
              ) : (
                'Log in'
              )}
            </Button>
          </form>

          <p className="mt-6 border-t border-stone-200 pt-5 text-center text-xs app-muted dark:border-stone-700">
            New to Her Motion?{' '}
            <Link
              to="/register"
              className="font-semibold text-deep-rose hover:underline focus:outline-none focus-visible:ring-2 focus-visible:ring-deep-rose dark:text-blush"
            >
              Register
            </Link>
          </p>
        </section>
      </div>
    </div>
  );
}

export default Login;
