import { useState } from 'react';
import { Link } from 'react-router-dom';
import Button from '../components/Button.jsx';
import ErrorBox from '../components/ErrorBox.jsx';
import InputField from '../components/InputField.jsx';
import PageHeader from '../components/PageHeader.jsx';
import SelectField from '../components/SelectField.jsx';
import Skeleton from '../components/Skeleton.jsx';
import Spinner from '../components/Spinner.jsx';
import { initialSettings } from '../data/settings.js';
import { useAuth } from '../hooks/useAuth.js';
import { useData } from '../hooks/useData.js';
import { useToast } from '../hooks/useToast.js';
import { isValidEmail } from '../utils/validation.js';

const GOAL_OPTIONS = [
  'Build strength',
  'Feel more energized',
  'Improve mobility',
  'Find balance',
];

const EQUIPMENT_OPTIONS = ['Mat', 'Dumbbells', 'Resistance band'];

const NOTIFICATION_FIELDS = [
  {
    key: 'reminders',
    title: 'Workout reminders',
    description: 'A gentle reminder 30 minutes before a planned session.',
  },
  {
    key: 'weeklyPlan',
    title: 'Your weekly plan',
    description: 'A Sunday email with a little space to plan the week ahead.',
  },
  {
    key: 'milestones',
    title: 'Milestone celebrations',
    description: 'A little encouragement when you reach a personal milestone.',
  },
  {
    key: 'community',
    title: 'Community stories & news',
    description: 'Occasional inspiration and updates from Her Motion.',
  },
];

function ToggleSwitch({ checked, onChange, labelledBy }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-labelledby={labelledBy}
      onClick={onChange}
      className="relative h-11 w-14 shrink-0 rounded-full focus:outline-none focus-visible:ring-2 focus-visible:ring-deep-rose focus-visible:ring-offset-2 dark:focus-visible:ring-offset-stone-800"
    >
      <span
        aria-hidden="true"
        className={[
          'absolute left-1.5 top-1/2 h-6 w-11 -translate-y-1/2 rounded-full transition',
          checked ? 'bg-deep-rose dark:bg-rose' : 'bg-stone-200 dark:bg-stone-600',
        ].join(' ')}
      />
      <span
        aria-hidden="true"
        className={[
          'absolute top-1/2 h-5 w-5 -translate-y-1/2 rounded-full bg-white transition-all',
          checked ? 'left-[26px]' : 'left-[8px]',
        ].join(' ')}
      />
    </button>
  );
}

function mergeWithDefaults(storedSettings) {
  const safeSettings =
    storedSettings && typeof storedSettings === 'object' ? storedSettings : {};

  return {
    ...initialSettings,
    ...safeSettings,
    goals: Array.isArray(safeSettings.goals) ? safeSettings.goals : initialSettings.goals,
    equipment: Array.isArray(safeSettings.equipment)
      ? safeSettings.equipment
      : initialSettings.equipment,
    notifications: {
      ...initialSettings.notifications,
      ...(safeSettings.notifications || {}),
    },
  };
}

function Settings() {
  const { settings, loading, error, reload } = useData();

  if (loading) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-8 md:px-8 md:py-12">
        <PageHeader
          eyebrow="Make this space yours"
          title="A little more about you."
          description="Your goals, your preferences, your pace. Keep everything feeling like a good fit."
        />
        <div role="status" aria-busy="true" className="mt-8 space-y-6">
          <span className="sr-only">Loading your settings…</span>
          <Skeleton className="h-56 w-full" />
          <div className="grid gap-6 md:grid-cols-2">
            <Skeleton className="h-64 w-full" />
            <Skeleton className="h-64 w-full" />
          </div>
          <Skeleton className="h-48 w-full" />
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-8 md:px-8 md:py-12">
        <PageHeader
          eyebrow="Make this space yours"
          title="A little more about you."
          description="Your goals, your preferences, your pace. Keep everything feeling like a good fit."
        />
        <div className="mt-8">
          <ErrorBox message={error} onRetry={reload} />
        </div>
      </div>
    );
  }

  return <SettingsForm settings={settings} />;
}

function SettingsForm({ settings }) {
  const { saveSettings, theme, setTheme } = useData();
  const { session, logout, updateSession } = useAuth();
  const { showToast } = useToast();
  const [form, setForm] = useState(() => mergeWithDefaults(settings));
  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  function updateField(field, value) {
    setForm((currentForm) => ({ ...currentForm, [field]: value }));
    setErrors((currentErrors) => ({ ...currentErrors, [field]: undefined }));
  }

  function toggleGoal(goal) {
    setForm((currentForm) => ({
      ...currentForm,
      goals: currentForm.goals.includes(goal)
        ? currentForm.goals.filter((item) => item !== goal)
        : [...currentForm.goals, goal],
    }));
  }

  function toggleEquipment(item) {
    setForm((currentForm) => ({
      ...currentForm,
      equipment: currentForm.equipment.includes(item)
        ? currentForm.equipment.filter((entry) => entry !== item)
        : [...currentForm.equipment, item],
    }));
  }

  function toggleNotification(key) {
    setForm((currentForm) => ({
      ...currentForm,
      notifications: {
        ...currentForm.notifications,
        [key]: !currentForm.notifications[key],
      },
    }));
  }

  function scrollToSection(id) {
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    document.getElementById(id)?.scrollIntoView({
      behavior: reduceMotion ? 'auto' : 'smooth',
      block: 'start',
    });
  }

  async function handleSubmit(event) {
    event.preventDefault();
    const nextErrors = {};

    if (form.firstName.trim() === '') {
      nextErrors.firstName = 'Please enter your first name.';
    }
    if (!isValidEmail(form.email)) {
      nextErrors.email = 'Enter a valid email address, such as you@example.com.';
    }

    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) {
      return;
    }

    const savedSettings = {
      ...form,
      firstName: form.firstName.trim(),
      lastName: form.lastName.trim(),
      email: form.email.trim(),
      workoutsPerWeek: Number(form.workoutsPerWeek) || initialSettings.workoutsPerWeek,
      weeklyGoal: Number(form.weeklyGoal) || initialSettings.weeklyGoal,
    };

    setIsSubmitting(true);
    try {
      const saved = await saveSettings(savedSettings);
      setForm(mergeWithDefaults(saved));
      updateSession({
        name: `${saved.firstName} ${saved.lastName}`.trim(),
        email: saved.email,
      });
      showToast('Your settings have been saved.', 'success');
    } catch (saveError) {
      showToast(
        saveError.message || 'Could not save your settings. Please try again.',
        'error'
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  function handleCancel() {
    setForm(mergeWithDefaults(settings));
    setErrors({});
    showToast('Changes discarded.', 'info');
  }

  const fullName = `${form.firstName} ${form.lastName}`.trim() || 'Your profile';
  const initials =
    `${form.firstName.charAt(0)}${form.lastName.charAt(0)}`.trim().toUpperCase() || 'HM';

  const saveLabel = isSubmitting ? (
    <>
      <Spinner label="" className="h-4 w-4" />
      Saving…
    </>
  ) : (
    '✓ Save changes'
  );

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 md:px-8 md:py-12">
      <PageHeader
        eyebrow="Make this space yours"
        title="A little more about you."
        description="Your goals, your preferences, your pace. Keep everything feeling like a good fit."
      >
        <Button type="submit" form="settings-form" disabled={isSubmitting}>
          {saveLabel}
        </Button>
      </PageHeader>

      <form
        id="settings-form"
        onSubmit={handleSubmit}
        noValidate
        className="mt-8 grid gap-8 lg:grid-cols-[240px_minmax(0,1fr)]"
      >
        <aside aria-label="Settings sections" className="space-y-6">
          <ul className="app-card flex flex-col gap-1 p-2">
            {[
              { id: 'profile-title', icon: '👤', label: 'Profile' },
              { id: 'goals-title', icon: '🎯', label: 'Goals & preferences' },
              { id: 'notifications-title', icon: '🔔', label: 'Notifications' },
              { id: 'account-title', icon: '🔒', label: 'Account & privacy' },
            ].map((section, index) => (
              <li key={section.id}>
                <button
                  type="button"
                  onClick={() => scrollToSection(section.id)}
                  className={[
                    'flex min-h-11 w-full items-center gap-3 rounded-2xl px-4 py-3 text-left text-xs focus:outline-none focus-visible:ring-2 focus-visible:ring-deep-rose',
                    index === 0
                      ? 'bg-blush/60 font-semibold text-deep-rose dark:bg-stone-700 dark:text-blush'
                      : 'font-medium app-muted hover:bg-cream dark:hover:bg-stone-700',
                  ].join(' ')}
                >
                  <span aria-hidden="true">{section.icon}</span>
                  {section.label}
                </button>
              </li>
            ))}
          </ul>

          <div className="px-3 pt-2">
            <span aria-hidden="true" className="mb-1 block text-base text-deep-rose dark:text-blush">
              ♡
            </span>
            <p className="text-[11px] app-muted">
              A little reminder: your goals can change as you do.
            </p>
          </div>
        </aside>

        <div className="space-y-6">
          <section aria-labelledby="profile-title" className="app-card space-y-6 p-6 md:p-8">
            <h2 id="profile-title" className="font-heading text-xl font-medium app-heading">
              Your profile
            </h2>

            <div className="flex items-center gap-5 pb-2 pt-2">
              <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-blush text-lg font-semibold text-deep-rose dark:bg-stone-700 dark:text-blush">
                {initials}
              </div>
              <div>
                <h3 className="font-heading text-lg font-medium app-heading">{fullName}</h3>
                <p className="text-xs app-muted">Making space since May 2026</p>
              </div>
            </div>

            <div className="grid gap-5 border-t border-stone-100 pt-4 dark:border-stone-700 sm:grid-cols-2">
              <InputField
                id="settings-first-name"
                label="First name"
                value={form.firstName}
                onChange={(event) => updateField('firstName', event.target.value)}
                autoComplete="given-name"
                error={errors.firstName}
              />
              <InputField
                id="settings-last-name"
                label="Last name"
                value={form.lastName}
                onChange={(event) => updateField('lastName', event.target.value)}
                autoComplete="family-name"
                error={errors.lastName}
              />
              <InputField
                id="settings-email"
                label="Email address"
                type="email"
                value={form.email}
                onChange={(event) => updateField('email', event.target.value)}
                autoComplete="email"
                hint="Used for your account and the updates you choose to receive."
                error={errors.email}
                className="sm:col-span-2"
              />
              <InputField
                id="settings-location"
                label="Location"
                value={form.location}
                onChange={(event) => updateField('location', event.target.value)}
                autoComplete="address-level2"
                placeholder="City, region"
              />
              <SelectField
                id="settings-timezone"
                label="Time zone"
                value={form.timeZone}
                onChange={(event) => updateField('timeZone', event.target.value)}
                options={[
                  'Pacific Time (US & Canada)',
                  'Mountain Time (US & Canada)',
                  'Central Time (US & Canada)',
                  'Eastern Time (US & Canada)',
                  'Greenwich Mean Time',
                  'Central European Time',
                ]}
              />
            </div>
          </section>

          <div className="grid gap-6 md:grid-cols-2">
            <section aria-labelledby="goals-title" className="app-card p-6">
              <h2 id="goals-title" className="font-heading text-lg font-medium app-heading">
                Your movement goals
              </h2>
              <p className="mt-1 text-xs app-muted">
                Choose what you&apos;d like a little more of.
              </p>

              <div className="mt-4 flex flex-wrap gap-2">
                {GOAL_OPTIONS.map((goal) => {
                  const isSelected = form.goals.includes(goal);
                  return (
                    <button
                      key={goal}
                      type="button"
                      aria-pressed={isSelected}
                      onClick={() => toggleGoal(goal)}
                      className={[
                        'min-h-11 rounded-full border px-3.5 py-2 text-xs focus:outline-none focus-visible:ring-2 focus-visible:ring-deep-rose',
                        isSelected
                          ? 'border-deep-rose/30 bg-blush font-semibold text-deep-rose dark:border-stone-500 dark:bg-stone-700 dark:text-blush'
                          : 'border-stone-200 text-stone-700 hover:bg-cream dark:border-stone-600 dark:text-stone-200 dark:hover:bg-stone-700',
                      ].join(' ')}
                    >
                      {isSelected ? '✓ ' : ''}
                      {goal}
                    </button>
                  );
                })}
              </div>

              <div className="mt-5 space-y-4">
                <SelectField
                  id="settings-workouts"
                  label="Workouts per week"
                  value={String(form.workoutsPerWeek)}
                  onChange={(event) => updateField('workoutsPerWeek', event.target.value)}
                  options={[
                    { value: '2', label: '2 sessions' },
                    { value: '3', label: '3 sessions' },
                    { value: '4', label: '4 sessions' },
                    { value: '5', label: '5 sessions' },
                    { value: '6', label: '6 sessions' },
                  ]}
                />
                <SelectField
                  id="settings-weekly-goal"
                  label="Weekly movement goal"
                  value={String(form.weeklyGoal)}
                  onChange={(event) => updateField('weeklyGoal', event.target.value)}
                  options={[
                    { value: '60', label: '60 minutes' },
                    { value: '90', label: '90 minutes' },
                    { value: '120', label: '120 minutes' },
                    { value: '150', label: '150 minutes' },
                    { value: '180', label: '180 minutes' },
                    { value: '240', label: '240 minutes' },
                  ]}
                  hint="Leave space for rest. Your goals should support you, not pressure you."
                />
              </div>
            </section>

            <section aria-labelledby="preferences-title" className="app-card p-6">
              <h2 id="preferences-title" className="font-heading text-lg font-medium app-heading">
                What feels right for you
              </h2>

              <div className="mt-4 space-y-4">
                <SelectField
                  id="settings-experience"
                  label="Experience level"
                  value={form.experience}
                  onChange={(event) => updateField('experience', event.target.value)}
                  options={[
                    'Just getting started',
                    'Building confidence',
                    'Feeling consistent',
                    'Looking for a challenge',
                  ]}
                />
                <SelectField
                  id="settings-session-length"
                  label="Preferred session length"
                  value={form.sessionLength}
                  onChange={(event) => updateField('sessionLength', event.target.value)}
                  options={[
                    '10–20 minutes',
                    '25–40 minutes',
                    '45–60 minutes',
                    '60+ minutes',
                  ]}
                />

                <div>
                  <p className="app-label">Equipment you have</p>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {EQUIPMENT_OPTIONS.map((item) => {
                      const isSelected = form.equipment.includes(item);
                      return (
                        <button
                          key={item}
                          type="button"
                          aria-pressed={isSelected}
                          onClick={() => toggleEquipment(item)}
                          className={[
                            'min-h-11 rounded-full border px-3.5 py-2 text-xs focus:outline-none focus-visible:ring-2 focus-visible:ring-deep-rose',
                            isSelected
                              ? 'border-deep-rose/30 bg-blush font-semibold text-deep-rose dark:border-stone-500 dark:bg-stone-700 dark:text-blush'
                              : 'border-stone-200 text-stone-700 hover:bg-cream dark:border-stone-600 dark:text-stone-200 dark:hover:bg-stone-700',
                          ].join(' ')}
                        >
                          {isSelected ? '✓ ' : ''}
                          {item}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <SelectField
                  id="settings-units"
                  label="Measurement units"
                  value={form.units}
                  onChange={(event) => updateField('units', event.target.value)}
                  options={['Metric - kg, cm', 'Imperial - lb, in']}
                />
              </div>
            </section>
          </div>

          <section aria-labelledby="notifications-title" className="app-card space-y-5 p-6 md:p-8">
            <div>
              <h2
                id="notifications-title"
                className="font-heading text-xl font-medium app-heading"
              >
                A nudge, only when you want one
              </h2>
              <p className="mt-1 text-xs app-muted">
                Choose which updates make it into your day. You&apos;re always in control.
              </p>
            </div>

            <ul className="space-y-5 pt-2">
              {NOTIFICATION_FIELDS.map((field, index) => {
                const headingId = `notification-${field.key}-title`;
                const isOn = Boolean(form.notifications[field.key]);
                return (
                  <li
                    key={field.key}
                    className={[
                      'flex flex-wrap items-center justify-between gap-4',
                      index < NOTIFICATION_FIELDS.length - 1
                        ? 'border-b border-stone-100 pb-5 dark:border-stone-700'
                        : '',
                    ].join(' ')}
                  >
                    <div>
                      <h3 id={headingId} className="text-xs font-semibold app-heading">
                        {field.title}
                      </h3>
                      <p className="mt-0.5 text-[11px] app-muted">{field.description}</p>
                    </div>
                    <ToggleSwitch
                      checked={isOn}
                      labelledBy={headingId}
                      onChange={() => toggleNotification(field.key)}
                    />
                  </li>
                );
              })}
            </ul>
          </section>

          <section aria-labelledby="appearance-title" className="app-card space-y-5 p-6 md:p-8">
            <div>
              <h2 id="appearance-title" className="font-heading text-xl font-medium app-heading">
                Appearance
              </h2>
              <p className="mt-1 text-xs app-muted">
                Choose a light or dark space. Your choice applies on every page.
              </p>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <h3 id="dark-mode-title" className="text-xs font-semibold app-heading">
                  Dark mode
                </h3>
                <p className="mt-0.5 text-[11px] app-muted">
                  {theme === 'dark'
                    ? 'Dark mode is on. A softer space for evening movement.'
                    : 'Light mode is on. Bright, calm, and easy on the eyes.'}
                </p>
              </div>
              <ToggleSwitch
                checked={theme === 'dark'}
                labelledBy="dark-mode-title"
                onChange={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
              />
            </div>
          </section>

          <section aria-labelledby="account-title" className="app-card space-y-5 p-6 md:p-8">
            <h2 id="account-title" className="font-heading text-xl font-medium app-heading">
              Account &amp; privacy
            </h2>

            <div className="space-y-5 pt-2">
              <div className="flex flex-wrap items-center justify-between gap-4 border-b border-stone-100 pb-5 dark:border-stone-700">
                <div>
                  <h3 className="text-xs font-semibold app-heading">Your session</h3>
                  <p className="mt-0.5 text-[11px] app-muted">
                    {session
                      ? `Signed in as ${session.name} (${session.email}).`
                      : 'You are browsing as a guest. Log in to save a session on this device.'}
                  </p>
                </div>
                {session ? (
                  <Button variant="secondary" onClick={logout}>
                    Log out
                  </Button>
                ) : (
                  <Button variant="secondary" to="/login">
                    Log in
                  </Button>
                )}
              </div>

              <div className="flex flex-wrap items-center justify-between gap-4 border-b border-stone-100 pb-5 dark:border-stone-700">
                <div>
                  <h3 className="text-xs font-semibold app-heading">Password</h3>
                  <p className="mt-0.5 text-[11px] app-muted">
                    This demo sends your password to the local mock API to check it. It is
                    never saved in your browser.
                  </p>
                </div>
                <span className="rounded-xl border border-stone-200 px-4 py-2 text-xs font-semibold app-muted dark:border-stone-600">
                  🔒 Not in browser
                </span>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h3 className="text-xs font-semibold app-heading">Your data belongs to you.</h3>
                  <p className="mt-0.5 text-[11px] app-muted">
                    Routines, history, and settings are saved by the local mock API. Your
                    theme, favorites, and session stay in this browser&apos;s localStorage.
                  </p>
                </div>
                <Link
                  to="/routines"
                  className="inline-flex min-h-11 items-center rounded-xl border border-stone-200 px-4 py-2 text-xs font-semibold text-stone-800 hover:bg-cream focus:outline-none focus-visible:ring-2 focus-visible:ring-deep-rose dark:border-stone-600 dark:text-stone-100 dark:hover:bg-stone-700"
                >
                  View routines
                </Link>
              </div>
            </div>
          </section>

          <div className="flex flex-col justify-between gap-4 border-t border-stone-200 pt-6 dark:border-stone-700 sm:flex-row sm:items-center">
            <div>
              <h3 className="text-xs font-semibold app-heading">
                A good fit can change over time.
              </h3>
              <p className="mt-0.5 text-[11px] app-muted">
                Your theme applies right away. Other changes save when you choose Save changes.
              </p>
            </div>
            <div className="flex shrink-0 items-center gap-3">
              <Button variant="secondary" onClick={handleCancel} disabled={isSubmitting}>
                Cancel
              </Button>
              <Button type="submit" disabled={isSubmitting}>
                {saveLabel}
              </Button>
            </div>
          </div>
        </div>
      </form>
    </div>
  );
}

export default Settings;
