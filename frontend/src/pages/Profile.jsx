import Button from '../components/Button.jsx';
import ErrorBox from '../components/ErrorBox.jsx';
import PageHeader from '../components/PageHeader.jsx';
import Skeleton from '../components/Skeleton.jsx';
import { useAuth } from '../hooks/useAuth.js';
import { useData } from '../hooks/useData.js';

function Profile() {
  const { settings, loading, error, reload } = useData();
  const { logout } = useAuth();

  if (loading) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-8 md:px-8 md:py-12">
        <PageHeader eyebrow="Your space" title="Your profile" />
        <div role="status" aria-busy="true" className="mt-8">
          <span className="sr-only">Loading your profile…</span>
          <Skeleton className="h-64 w-full" />
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-8 md:px-8 md:py-12">
        <PageHeader eyebrow="Your space" title="Your profile" />
        <div className="mt-8">
          <ErrorBox message={error} onRetry={reload} />
        </div>
      </div>
    );
  }

  const fullName = `${settings.firstName} ${settings.lastName}`.trim();
  const details = [
    ['Email', settings.email],
    ['Location', settings.location],
    ['Experience', settings.experience],
    ['Weekly sessions', settings.workoutsPerWeek],
    ['Weekly minutes', settings.weeklyGoal],
    ['Goals', settings.goals?.join(', ')],
    ['Equipment', settings.equipment?.join(', ')],
  ];

  return (
    <div className="mx-auto max-w-3xl px-4 py-8 md:px-8 md:py-12">
      <PageHeader eyebrow="Your space" title={fullName || 'Your profile'}>
        <Button to="/settings">Edit in settings</Button>
      </PageHeader>

      <section aria-label="Profile details" className="app-card mt-8 p-6">
        <dl className="grid gap-5 sm:grid-cols-2">
          {details.map(([label, value]) => (
            <div key={label}>
              <dt className="text-xs app-muted">{label}</dt>
              <dd className="mt-1 break-words text-sm font-medium app-heading">{value || 'Not set'}</dd>
            </div>
          ))}
        </dl>
      </section>

      <Button variant="secondary" onClick={logout} className="mt-6">
        Log out
      </Button>
    </div>
  );
}

export default Profile;
