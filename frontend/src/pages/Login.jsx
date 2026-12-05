import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Button from '../components/Button.jsx';
import InputField from '../components/InputField.jsx';
import PageHeader from '../components/PageHeader.jsx';
import { isValidEmail } from '../utils/validation.js';

function Login({ session, onLogin }) {
  const navigate = useNavigate();
  const [email, setEmail] = useState(session?.email || '');
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState({});
  const [status, setStatus] = useState('');

  if (session) {
    return (
      <div className="mx-auto max-w-md px-4 py-12 md:py-16">
        <PageHeader
          eyebrow="Your space to move"
          title={`You're already logged in, ${session.name || 'friend'}.`}
          description="Your session is saved on this device. Head to your dashboard or log out to use another account."
        >
          <Button to="/dashboard">Go to dashboard</Button>
        </PageHeader>
      </div>
    );
  }

  function handleSubmit(event) {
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
    if (Object.keys(nextErrors).length > 0) {
      return;
    }

    const namePart = email.trim().split('@')[0].replace(/[._-]+/g, ' ');
    const displayName = namePart
      .split(' ')
      .filter(Boolean)
      .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
      .join(' ');

    // Only the display name and email are stored. The password never leaves this form.
    onLogin({ name: displayName || 'Friend', email: email.trim() });
    setStatus('Welcome back. Taking you to your dashboard…');
    setPassword('');
    navigate('/dashboard');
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
              onChange={(event) => setEmail(event.target.value)}
              placeholder="you@example.com"
              autoComplete="email"
              error={errors.email}
            />

            <InputField
              id="login-password"
              label="Password"
              type="password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              placeholder="Enter your password"
              autoComplete="current-password"
              error={errors.password}
              hint="Your password is checked in the browser and is never saved."
            />

            <div className="text-right">
              <button
                type="button"
                onClick={() =>
                  setStatus('This is a demo account space, so password resets are not available.')
                }
                className="min-h-11 rounded-lg px-2 text-xs font-semibold text-deep-rose hover:underline focus:outline-none focus-visible:ring-2 focus-visible:ring-deep-rose dark:text-blush"
              >
                Forgot password?
              </button>
            </div>

            {status && (
              <p role="status" className="text-xs app-muted">
                {status}
              </p>
            )}

            <Button type="submit" className="w-full">
              Log in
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
