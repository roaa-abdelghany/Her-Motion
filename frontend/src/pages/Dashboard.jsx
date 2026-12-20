import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import Button from '../components/Button.jsx';
import ChartCard from '../components/ChartCard.jsx';
import ErrorBox from '../components/ErrorBox.jsx';
import PageHeader from '../components/PageHeader.jsx';
import Skeleton from '../components/Skeleton.jsx';
import StatCard from '../components/StatCard.jsx';
import { useAuth } from '../hooks/useAuth.js';
import { useData } from '../hooks/useData.js';
import { useDocumentTitle } from '../hooks/useDocumentTitle.js';
import {
  formatDate,
  getActiveStreak,
  getGreeting,
  getLatestWorkout,
  getMuscleGroupData,
  getTotalCalories,
  getWeekData,
  getWeeklyMinutes,
  getWeeklyWorkoutCount,
} from '../utils/stats.js';

const CHART_COLORS = ['#B85C78', '#D98298', '#93405B', '#E8EBE0', '#FFF3E6', '#F8DDE3'];

function Dashboard() {
  const { history, settings, loading, error, reload } = useData();
  const { session } = useAuth();
  useDocumentTitle('Dashboard');

  // Chart data and summary numbers are only recalculated when history changes.
  const {
    weeklyData,
    muscleGroupData,
    latestWorkout,
    totalWorkouts,
    activeStreak,
    totalCalories,
    weeklyMinutes,
    weeklyWorkouts,
    chartDescription,
  } = useMemo(() => {
    const weekData = getWeekData(history);
    return {
      weeklyData: weekData,
      muscleGroupData: getMuscleGroupData(history),
      latestWorkout: getLatestWorkout(history),
      totalWorkouts: history.length,
      activeStreak: getActiveStreak(history),
      totalCalories: getTotalCalories(history),
      weeklyMinutes: getWeeklyMinutes(history),
      weeklyWorkouts: getWeeklyWorkoutCount(history),
      chartDescription: weekData
        .map((day) => `${day.day}: ${day.minutes} minutes`)
        .join(', '),
    };
  }, [history]);

  const sessionsGoal = Math.max(1, Number(settings.workoutsPerWeek) || 4);
  const minutesGoal = Math.max(1, Number(settings.weeklyGoal) || 120);
  const sessionPercent = Math.min(100, Math.round((weeklyWorkouts / sessionsGoal) * 100));
  const minutePercent = Math.min(100, Math.round((weeklyMinutes / minutesGoal) * 100));

  const firstName = session?.name?.trim()?.split(' ')[0] || 'there';

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 md:px-8 md:py-12">
      <PageHeader
        eyebrow="Your daily dose of possibility"
        title={`${getGreeting()}, ${firstName}.`}
        description="You're making room for yourself. That's something to feel good about."
      >
        <Button to="/routines">+ Plan a workout</Button>
      </PageHeader>

      {loading ? (
        <div role="status" aria-busy="true" className="mt-8 space-y-8">
          <span className="sr-only">Loading your dashboard…</span>
          <Skeleton className="h-44 w-full" />
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {[0, 1, 2, 3].map((item) => (
              <Skeleton key={item} className="h-28 w-full" />
            ))}
          </div>
          <div className="grid gap-6 lg:grid-cols-2">
            <Skeleton className="h-80 w-full" />
            <Skeleton className="h-80 w-full" />
          </div>
          <div className="grid gap-6 lg:grid-cols-2">
            <Skeleton className="h-48 w-full" />
            <Skeleton className="h-48 w-full" />
          </div>
        </div>
      ) : error ? (
        <div className="mt-8">
          <ErrorBox message={error} onRetry={reload} />
        </div>
      ) : (
      <div className="mt-8 space-y-8">
        {latestWorkout ? (
          <section
            aria-labelledby="latest-workout-title"
            className="flex flex-col justify-between gap-6 rounded-3xl bg-blush/40 p-6 dark:bg-stone-800 sm:flex-row sm:items-center"
          >
            <div className="space-y-3">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-deep-rose dark:text-blush">
                Your latest session
              </p>
              <h2
                id="latest-workout-title"
                className="font-heading text-2xl font-medium app-heading"
              >
                {latestWorkout.routineName}
              </h2>
              <p className="max-w-md text-xs app-muted">
                {formatDate(latestWorkout.date)} · {latestWorkout.duration} minutes ·{' '}
                {latestWorkout.calories} estimated calories.
              </p>
              <div className="flex flex-wrap gap-2 pt-1 text-xs">
                <span className="rounded-full bg-white/80 px-3 py-1 text-stone-700 dark:bg-stone-900 dark:text-stone-200">
                  Completed
                </span>
                {latestWorkout.muscleGroups.slice(0, 3).map((group) => (
                  <span
                    key={group}
                    className="rounded-full bg-white/80 px-3 py-1 text-stone-700 dark:bg-stone-900 dark:text-stone-200"
                  >
                    {group}
                  </span>
                ))}
              </div>
              <div className="pt-2">
                <Button to="/routines" variant="secondary">
                  → View routines
                </Button>
              </div>
            </div>
            <img
              src="/images/home.jpg"
              alt="Woman exercising in a calm studio"
              className="hidden h-36 w-48 rounded-2xl object-cover sm:block"
            />
          </section>
        ) : (
          <section
            aria-labelledby="empty-dashboard-title"
            className="rounded-3xl bg-blush/40 p-6 dark:bg-stone-800"
          >
            <h2
              id="empty-dashboard-title"
              className="font-heading text-2xl font-medium app-heading"
            >
              Your first session is waiting.
            </h2>
            <p className="mt-2 max-w-lg text-xs app-muted">
              Choose a routine, tick off your sets, and save the session. Your dashboard will
              grow with every workout.
            </p>
            <Button to="/routines" className="mt-4">
              Choose a routine
            </Button>
          </section>
        )}

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <StatCard
            label="Total workouts"
            value={totalWorkouts}
            hint="Saved sessions in your history"
            icon="♡"
          />
          <StatCard
            label="Active streak"
            value={`${activeStreak} ${activeStreak === 1 ? 'day' : 'days'}`}
            hint="Consecutive days with a workout"
            icon="♨"
          />
          <StatCard
            label="Estimated calories"
            value={totalCalories}
            hint="Estimated from saved sessions"
            icon="◷"
          />
          <StatCard
            label="This week"
            value={`${weeklyMinutes} min`}
            hint={`${weeklyWorkouts} ${weeklyWorkouts === 1 ? 'session' : 'sessions'} logged`}
            icon="⚝"
          />
        </div>

        <div className="grid gap-6 lg:grid-cols-2">
          <ChartCard
            title="Your week in motion"
            subtitle="Workout minutes per day"
            badge="This week"
            footer={
              <p className="text-[11px] app-muted">
                Total this week: {weeklyMinutes} minutes across {weeklyWorkouts}{' '}
                {weeklyWorkouts === 1 ? 'session' : 'sessions'}.
              </p>
            }
          >
            <div
              role="img"
              aria-label={`Bar chart of workout minutes by day. ${chartDescription}.`}
            >
              <ResponsiveContainer width="100%" height={260}>
                <BarChart data={weeklyData} margin={{ top: 8, right: 8, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e7e5e4" vertical={false} />
                  <XAxis
                    dataKey="day"
                    tick={{ fill: '#78716c', fontSize: 11 }}
                    tickLine={false}
                    axisLine={false}
                  />
                  <YAxis
                    allowDecimals={false}
                    tick={{ fill: '#78716c', fontSize: 11 }}
                    tickLine={false}
                    axisLine={false}
                  />
                  <Tooltip
                    formatter={(value) => [`${value} minutes`, 'Workout minutes']}
                    labelFormatter={(label) => `${label}`}
                  />
                  <Bar
                    dataKey="minutes"
                    name="Workout minutes"
                    fill="#B85C78"
                    radius={[4, 4, 0, 0]}
                    maxBarSize={48}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </ChartCard>

          <ChartCard
            title="Finding your rhythm"
            subtitle="Exercise distribution by muscle group"
            badge={`${muscleGroupData.length} groups`}
            footer={
              muscleGroupData.length > 0 ? (
                <p className="text-[11px] app-muted">
                  The list above names each group and its number of sessions, so the chart does
                  not rely on colour alone.
                </p>
              ) : null
            }
          >
            {muscleGroupData.length > 0 ? (
              <>
                <div
                  role="img"
                  aria-label={`Doughnut chart of workout muscle groups. ${muscleGroupData
                    .map((entry) => `${entry.name}: ${entry.value}`)
                    .join(', ')}.`}
                >
                  <ResponsiveContainer width="100%" height={230}>
                    <PieChart>
                      <Pie
                        data={muscleGroupData}
                        dataKey="value"
                        nameKey="name"
                        innerRadius={55}
                        outerRadius={88}
                        paddingAngle={2}
                      >
                        {muscleGroupData.map((entry, index) => (
                          <Cell
                            key={entry.name}
                            fill={CHART_COLORS[index % CHART_COLORS.length]}
                          />
                        ))}
                      </Pie>
                      <Tooltip formatter={(value) => [`${value} sessions`, 'Sessions']} />
                    </PieChart>
                  </ResponsiveContainer>
                </div>

                <ul className="mt-4 grid grid-cols-1 gap-2 text-xs sm:grid-cols-2">
                  {muscleGroupData.map((entry, index) => (
                    <li key={entry.name} className="flex items-center gap-2">
                      <span
                        aria-hidden="true"
                        className="h-3 w-3 shrink-0 rounded-full"
                        style={{ backgroundColor: CHART_COLORS[index % CHART_COLORS.length] }}
                      />
                      <span className="app-muted">{entry.name}</span>
                      <span className="ml-auto font-semibold app-heading">{entry.value}</span>
                    </li>
                  ))}
                </ul>
              </>
            ) : (
              <div className="rounded-xl bg-cream px-4 py-8 text-center dark:bg-stone-900">
                <p className="text-sm app-muted">
                  No muscle group data yet. Save a workout to fill this chart.
                </p>
                <Button to="/routines" variant="secondary" className="mt-4">
                  Choose a routine
                </Button>
              </div>
            )}
          </ChartCard>
        </div>

        <div className="grid gap-6 lg:grid-cols-2">
          <section aria-labelledby="goals-title" className="app-panel p-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 id="goals-title" className="font-heading text-lg font-medium app-heading">
                Little goals, lasting change
              </h2>
              <Link
                to="/settings"
                className="text-xs font-semibold text-deep-rose hover:underline focus:outline-none focus-visible:ring-2 focus-visible:ring-deep-rose dark:text-blush"
              >
                Edit →
              </Link>
            </div>

            <div className="mt-5 space-y-5 text-xs">
              <div>
                <div className="mb-1.5 flex justify-between gap-3 text-stone-700 dark:text-stone-200">
                  <span>Move {sessionsGoal} times</span>
                  <span className="app-muted">
                    {weeklyWorkouts} of {sessionsGoal} sessions
                  </span>
                </div>
                <div
                  role="progressbar"
                  aria-label="Weekly session goal"
                  aria-valuemin="0"
                  aria-valuemax={sessionsGoal}
                  aria-valuenow={weeklyWorkouts}
                  className="h-2 w-full overflow-hidden rounded-full bg-stone-100 dark:bg-stone-700"
                >
                  <div
                    className="h-full rounded-full bg-deep-rose dark:bg-rose"
                    style={{ width: `${sessionPercent}%` }}
                  />
                </div>
              </div>

              <div>
                <div className="mb-1.5 flex justify-between gap-3 text-stone-700 dark:text-stone-200">
                  <span>Make {minutesGoal} minutes for you</span>
                  <span className="app-muted">
                    {weeklyMinutes} / {minutesGoal} min
                  </span>
                </div>
                <div
                  role="progressbar"
                  aria-label="Weekly movement minutes goal"
                  aria-valuemin="0"
                  aria-valuemax={minutesGoal}
                  aria-valuenow={weeklyMinutes}
                  className="h-2 w-full overflow-hidden rounded-full bg-stone-100 dark:bg-stone-700"
                >
                  <div
                    className="h-full rounded-full bg-deep-rose/70 dark:bg-rose/70"
                    style={{ width: `${minutePercent}%` }}
                  />
                </div>
              </div>
            </div>

            <p className="mt-5 border-t border-stone-100 pt-4 text-xs app-muted dark:border-stone-700">
              You&apos;re right on track. Keep going at your pace.
            </p>
          </section>

          <section
            aria-labelledby="streak-title"
            className="flex flex-col justify-between gap-4 rounded-3xl bg-sage/60 p-6 dark:bg-stone-800 md:p-8"
          >
            <div>
              <h2 id="streak-title" className="font-heading text-xl font-medium app-heading">
                {activeStreak > 0
                  ? `${activeStreak} ${activeStreak === 1 ? 'day' : 'days'} of showing up.`
                  : 'A fresh start is still a start.'}
              </h2>
              <p className="mt-2 text-xs app-muted">
                {activeStreak > 0
                  ? 'One small session at a time is how a habit grows. Your dashboard updates with every saved workout.'
                  : 'Pick a routine, complete a few sets, and save the session. Your first day is one click away.'}
              </p>
            </div>
            <Button to="/exercises" variant="secondary" className="w-fit">
              Find a movement
            </Button>
          </section>
        </div>
      </div>
      )}
    </div>
  );
}

export default Dashboard;
