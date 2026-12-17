import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Button from '../components/Button.jsx';
import InputField from '../components/InputField.jsx';
import PageHeader from '../components/PageHeader.jsx';
import { isValidEmail } from '../utils/validation.js';

function Register({ session, onLogin }) {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
  });
  const [errors, setErrors] = useState({});

  if (session) {
    return (
      <div className="mx-auto max-w-md px-4 py-12 md:py-16">
        <PageHeader
          eyebrow="Your space to move"
          title={`You're already with us, ${session.name || 'friend'}.`}
          description="A session is already saved on this device. Visit your dashboard, or log out first to create another account."
        >
          <Button to="/dashboard">Go to dashboard</Button>
        </PageHeader>
      </div>
    );
  }

  function updateField(field, value) {
    setForm((currentForm) => ({ ...currentForm, [field]: value }));
    setErrors((currentErrors) => ({ ...currentErrors, [field]: undefined }));
  }

  function handleSubmit(event) {
    event.preventDefault();
    const nextErrors = {};

    if (form.name.trim().length < 2) {
      nextErrors.name = 'Please enter your name with at least 2 characters.';
    }
    if (form.email.trim() === '') {
      nextErrors.email = 'Please enter your email address.';
    } else if (!isValidEmail(form.email)) {
      nextErrors.email = 'Enter a valid email address, such as you@example.com.';
    }
    if (form.password.length < 8) {
      nextErrors.password = 'Choose a password with at least 8 characters.';
    }
    if (form.confirmPassword !== form.password) {
      nextErrors.confirmPassword = 'The two passwords do not match.';
    }

    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) {
      return;
    }

    // Only the display name and email are stored. Passwords are never persisted.
    onLogin({ name: form.name.trim(), email: form.email.trim() }, true);
    setForm({ name: '', email: '', password: '', confirmPassword: '' });
    navigate('/dashboard');
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 md:px-8 md:py-16">
      <div className="mx-auto w-full max-w-md">
        <PageHeader
          eyebrow="A gentle place to begin"
          title="Make a little room for you."
          description="Create your space to plan, move, and notice your progress at your own pace."
        />

        <section aria-labelledby="register-form-title" className="app-card mt-8 p-6">
          <h2 id="register-form-title" className="sr-only">
            Create your account
          </h2>

          <form onSubmit={handleSubmit} noValidate className="space-y-5">
            <InputField
              id="register-name"
              label="Name"
              type="text"
              value={form.name}
              onChange={(event) => updateField('name', event.target.value)}
              placeholder="Your name"
              autoComplete="name"
              error={errors.name}
            />

            <InputField
              id="register-email"
              label="Email"
              type="email"
              value={form.email}
              onChange={(event) => updateField('email', event.target.value)}
              placeholder="you@example.com"
              autoComplete="email"
              error={errors.email}
            />

            <InputField
              id="register-password"
              label="Password"
              type="password"
              value={form.password}
              onChange={(event) => updateField('password', event.target.value)}
              placeholder="At least 8 characters"
              autoComplete="new-password"
              error={errors.password}
              hint="Your password is checked in the browser and is never saved."
            />

            <InputField
              id="register-confirm"
              label="Confirm password"
              type="password"
              value={form.confirmPassword}
              onChange={(event) => updateField('confirmPassword', event.target.value)}
              placeholder="Type your password again"
              autoComplete="new-password"
              error={errors.confirmPassword}
            />

            <Button type="submit" className="w-full">
              Create my account
            </Button>
          </form>

          <p className="mt-6 border-t border-stone-200 pt-5 text-center text-xs app-muted dark:border-stone-700">
            Already have an account?{' '}
            <Link
              to="/login"
              className="font-semibold text-deep-rose hover:underline focus:outline-none focus-visible:ring-2 focus-visible:ring-deep-rose dark:text-blush"
            >
              Log in
            </Link>
          </p>
        </section>
      </div>
    </div>
  );
}

export default Register;
