import { Link } from 'react-router-dom';
import Button from '../components/Button.jsx';
import ErrorBox from '../components/ErrorBox.jsx';
import ExerciseCard from '../components/ExerciseCard.jsx';
import Skeleton from '../components/Skeleton.jsx';
import { useData } from '../hooks/useData.js';

function Home() {
  const { exercises, routines, loading, error, reload } = useData();
  const featuredRoutine =
    routines.find((routine) => routine.id === 'gentle-full-body') || routines[0] || null;

  const routinePreviewExercises = featuredRoutine
    ? featuredRoutine.exercises
        .slice(0, 3)
        .map((item) => {
          const exercise = exercises.find((entry) => entry.id === item.exerciseId);
          return exercise ? { ...exercise, sets: item.sets, reps: item.reps } : null;
        })
        .filter(Boolean)
    : [];

  const featuredExercises = ['bodyweight-squat', 'glute-bridge']
    .map((id) => exercises.find((exercise) => exercise.id === id))
    .filter(Boolean);

  return (
    <>
      <section aria-labelledby="hero-title" className="bg-peach dark:bg-stone-800">
        <div className="mx-auto max-w-6xl px-4 py-12 md:px-8 md:py-16 grid-2-col">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-deep-rose dark:text-blush">
              Your pace. Your power. Your motion.
            </p>
            <h1
              id="hero-title"
              className="mt-4 font-heading text-4xl font-medium leading-tight app-heading md:text-4xl"
            >
              A little movement.
              <br />
              A little more you.
            </h1>
            <p className="mt-4 max-w-lg text-sm text-stone-700 dark:text-stone-300">
              Build strength, find your rhythm, and feel good in your body. A gentler space to
              plan workouts and celebrate every step forward.
            </p>
            <div className="mt-6 flex-row-responsive">
              <Button to="/register">→ Find your motion</Button>
              <Button to="/exercises" variant="secondary">
                Explore exercises
              </Button>
            </div>
            <p className="mt-4 text-xs text-stone-600 dark:text-stone-400">
              No pressure. No perfect starting point. Just you.
            </p>
          </div>

          <figure className="flex flex-col gap-3">
            <img
              src="/images/home.jpg"
              alt="Woman stretching to one side in a bright, calm studio"
              className="aspect-[4/3] w-full rounded-3xl object-cover"
            />
            <figcaption className="flex items-center gap-3 rounded-2xl border border-stone-200 bg-white p-4 shadow-md dark:border-stone-700 dark:bg-stone-900">
              <span
                className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-blush text-xs font-semibold text-deep-rose dark:bg-stone-700 dark:text-blush"
                aria-hidden="true"
              >
                ♡
              </span>
              <span>
                <span className="block text-xs font-semibold text-stone-800 dark:text-stone-100">
                  Strong looks different on everyone.
                </span>
                <span className="block text-xs text-stone-600 dark:text-stone-400">
                  Make room for your kind of movement.
                </span>
              </span>
            </figcaption>
          </figure>
        </div>
      </section>

      <section
        id="why"
        aria-labelledby="why-title"
        className="mx-auto max-w-6xl px-4 py-12 md:px-8 md:py-16 grid-2-col"
      >
        <div>
          <p className="text-xs font-semibold uppercase tracking-wide text-deep-rose dark:text-blush">
            Wellness, without the all-or-nothing
          </p>
          <h2 id="why-title" className="mt-3 font-heading text-3xl font-medium app-heading md:text-4xl">
            Not a new you.
            <br />
            More room for the real you.
          </h2>
        </div>
        <div>
          <p className="text-xs text-stone-700 dark:text-stone-300 md:text-sm">
            Her Motion brings simple planning, clear exercise guidance, and meaningful progress
            into one calm space. Move in ways you enjoy. Build a routine that fits your life.
          </p>
          <dl className="mt-6 grid grid-cols-3 gap-4">
            <div className="flex flex-col-reverse">
              <dt className="text-xs app-muted">guided exercises</dt>
              <dd className="font-heading text-2xl font-medium app-heading">120+</dd>
            </div>
            <div className="flex flex-col-reverse">
              <dt className="text-xs app-muted">minute routines</dt>
              <dd className="font-heading text-2xl font-medium app-heading">15–45</dd>
            </div>
            <div className="flex flex-col-reverse">
              <dt className="text-xs app-muted">always welcome</dt>
              <dd className="font-heading text-2xl font-medium app-heading">Your pace</dd>
            </div>
          </dl>
        </div>
      </section>

      <section aria-labelledby="features-title" className="bg-white dark:bg-stone-900">
        <div className="mx-auto max-w-6xl px-4 py-12 md:px-8 md:py-16">
          <p className="text-xs font-semibold uppercase tracking-wide text-deep-rose dark:text-blush">
            A little structure. A lot of possibility.
          </p>
          <h2 id="features-title" className="mt-3 font-heading text-3xl font-medium app-heading md:text-4xl">
            Everything you need to keep showing up.
          </h2>

          <ul className="mt-8 grid-3-col">
            <li className="rounded-2xl border border-stone-200 bg-cream p-6 dark:border-stone-700 dark:bg-stone-800">
              <span
                className="flex h-7 w-7 items-center justify-center rounded-xl bg-blush text-sm text-deep-rose dark:bg-stone-700 dark:text-blush"
                aria-hidden="true"
              >
                ▦
              </span>
              <p className="mt-6 text-xs text-deep-rose dark:text-blush">Make space for movement</p>
              <h3 className="mt-1 font-heading text-lg font-medium app-heading">
                A plan that fits your week
              </h3>
              <p className="mt-3 text-xs app-muted">
                Bring a little intention to your calendar. Schedule your favorite sessions,
                leave room for rest, and adjust as life happens.
              </p>
            </li>
            <li className="rounded-2xl border border-stone-200 bg-cream p-6 dark:border-stone-700 dark:bg-stone-800">
              <span
                className="flex h-7 w-7 items-center justify-center rounded-xl bg-blush text-sm text-deep-rose dark:bg-stone-700 dark:text-blush"
                aria-hidden="true"
              >
                ◎
              </span>
              <p className="mt-6 text-xs text-deep-rose dark:text-blush">Find what feels right</p>
              <h3 className="mt-1 font-heading text-lg font-medium app-heading">
                Guidance, not guesswork
              </h3>
              <p className="mt-3 text-xs app-muted">
                Discover exercises for every experience level, with clear form tips and options
                for your space and equipment.
              </p>
              <Link
                to="/exercises"
                className="mt-4 inline-flex min-h-11 items-center text-xs font-semibold text-deep-rose hover:underline focus:outline-none focus-visible:ring-2 focus-visible:ring-deep-rose dark:text-blush"
              >
                Browse the library →
              </Link>
            </li>
            <li className="rounded-2xl border border-stone-200 bg-cream p-6 dark:border-stone-700 dark:bg-stone-800">
              <span
                className="flex h-7 w-7 items-center justify-center rounded-xl bg-blush text-sm text-deep-rose dark:bg-stone-700 dark:text-blush"
                aria-hidden="true"
              >
                ↗
              </span>
              <p className="mt-6 text-xs text-deep-rose dark:text-blush">Notice your own progress</p>
              <h3 className="mt-1 font-heading text-lg font-medium app-heading">
                Small steps worth celebrating
              </h3>
              <p className="mt-3 text-xs app-muted">
                See your consistency grow, celebrate personal milestones, and look back at the
                work you have put into yourself.
              </p>
            </li>
          </ul>
        </div>
      </section>

      <section aria-labelledby="routine-title" className="mx-auto max-w-6xl px-4 py-12 md:px-8 md:py-16">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-deep-rose dark:text-blush">
              Start with something that feels good
            </p>
            <h2 id="routine-title" className="mt-3 font-heading text-3xl font-medium app-heading md:text-4xl">
              Your next favorite way to move.
            </h2>
            <p className="mt-2 text-xs app-muted">
              Build from a guided routine or find one new exercise. There is no wrong place to
              begin.
            </p>
          </div>
          <Button to="/exercises" variant="secondary">
            → Explore all exercises
          </Button>
        </div>

        {loading ? (
          <div role="status" aria-busy="true" className="mt-8">
            <span className="sr-only">Loading routines and exercises…</span>
            <div className="grid-3-col">
              {[0, 1, 2].map((item) => (
                <Skeleton key={item} className="h-72 w-full" />
              ))}
            </div>
          </div>
        ) : error ? (
          <div className="mt-8">
            <ErrorBox message={error} onRetry={reload} />
          </div>
        ) : (
        <div className="mt-8 grid-3-col">
          <article
            aria-labelledby="gentle-title"
            className="rounded-2xl bg-blush/60 p-6 dark:bg-stone-800"
          >
            <p className="w-fit rounded-full border border-stone-300 bg-white px-3 py-1 text-[11px] font-semibold uppercase text-deep-rose dark:border-stone-600 dark:bg-stone-900 dark:text-blush">
              Your first routine
            </p>
            <h3 id="gentle-title" className="mt-4 font-heading text-2xl font-medium app-heading">
              {featuredRoutine?.name || 'Gentle full body'}
            </h3>
            <p className="mt-2 text-xs app-muted">
              {featuredRoutine?.description ||
                'A balanced little reset, from shoulders to toes. Simple movements to help you reconnect.'}
            </p>
            <p className="mt-4 flex gap-2 text-xs">
              <span className="rounded-full border border-stone-200 bg-white px-3 py-1 dark:border-stone-600 dark:bg-stone-900">
                {featuredRoutine?.duration || 25} min
              </span>
              <span className="rounded-full border border-stone-200 bg-white px-3 py-1 dark:border-stone-600 dark:bg-stone-900">
                Beginner
              </span>
            </p>
            <ul className="mt-4 space-y-2 text-xs">
              {routinePreviewExercises.length > 0 ? (
                routinePreviewExercises.map((exercise) => (
                  <li key={exercise.id}>
                    <span className="text-deep-rose dark:text-blush" aria-hidden="true">
                      ✓
                    </span>{' '}
                    {exercise.name} · {exercise.sets} × {exercise.reps} {exercise.repUnit}
                  </li>
                ))
              ) : (
                <li className="app-muted">Choose a few exercises to start your first routine.</li>
              )}
            </ul>
            <Button
              to={featuredRoutine ? `/routines/${featuredRoutine.id}/edit` : '/routines/new'}
              className="mt-6"
            >
              + Make this routine yours
            </Button>
          </article>

          {featuredExercises.map((exercise) => (
            <ExerciseCard key={exercise.id} exercise={exercise} />
          ))}
        </div>
        )}
      </section>

      <section id="how" aria-labelledby="how-title" className="bg-peach dark:bg-stone-800">
        <div className="mx-auto max-w-6xl px-4 py-12 md:px-8 md:py-16">
          <p className="text-xs font-semibold uppercase tracking-wide text-deep-rose dark:text-blush">
            A simple way to begin
          </p>
          <h2 id="how-title" className="mt-3 font-heading text-3xl font-medium app-heading md:text-4xl">
            Less overthinking. More moving.
          </h2>

          <ol className="mt-8 grid-3-col">
            <li className="flex gap-4">
              <span
                className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-blush text-xs font-semibold text-deep-rose dark:bg-stone-700 dark:text-blush"
                aria-hidden="true"
              >
                1
              </span>
              <div>
                <h3 className="font-heading text-lg font-medium app-heading">
                  Find your starting point
                </h3>
                <p className="mt-1 text-xs app-muted">
                  Tell us what you enjoy, your goals, and the time you have. We will help you find
                  your rhythm.
                </p>
              </div>
            </li>
            <li className="flex gap-4">
              <span
                className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-blush text-xs font-semibold text-deep-rose dark:bg-stone-700 dark:text-blush"
                aria-hidden="true"
              >
                2
              </span>
              <div>
                <h3 className="font-heading text-lg font-medium app-heading">
                  Build a week that works
                </h3>
                <p className="mt-1 text-xs app-muted">
                  Save exercises, create a routine, and make a little space in your week. Rest
                  days belong here, too.
                </p>
              </div>
            </li>
            <li className="flex gap-4">
              <span
                className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-blush text-xs font-semibold text-deep-rose dark:bg-stone-700 dark:text-blush"
                aria-hidden="true"
              >
                3
              </span>
              <div>
                <h3 className="font-heading text-lg font-medium app-heading">
                  Show up. Notice. Repeat.
                </h3>
                <p className="mt-1 text-xs app-muted">
                  Log each session, see your progress, and keep choosing what feels right for you.
                </p>
              </div>
            </li>
          </ol>
        </div>
      </section>

      <section
        id="community"
        aria-labelledby="community-title"
        className="mx-auto max-w-6xl px-4 py-12 md:px-8 md:py-16 grid-2-col"
      >
        <img
          src="/images/mat.png"
          alt="Amelia sitting cross-legged on a mat, smiling with a mug in her hands"
          className="aspect-[4/3] w-full rounded-3xl object-cover"
        />
        <div>
          <p className="text-xs font-semibold uppercase tracking-wide text-deep-rose dark:text-blush">
            Progress that feels like you
          </p>
          <h2 id="community-title" className="mt-3 font-heading text-3xl font-medium app-heading md:text-4xl">
            “I stopped starting over.
            <br />
            I just kept showing up.”
          </h2>
          <p className="mt-4 text-xs app-muted">
            For Amelia, progress meant finding 25 minutes for herself, three times a week. Six
            months later, her routine feels less like a task and more like coming home.
          </p>
          <dl className="mt-6 grid grid-cols-3 gap-4">
            <div className="flex flex-col-reverse">
              <dt className="text-xs app-muted">of making space</dt>
              <dd className="font-heading text-lg font-medium app-heading">6 months</dd>
            </div>
            <div className="flex flex-col-reverse">
              <dt className="text-xs app-muted">one at a time</dt>
              <dd className="font-heading text-lg font-medium app-heading">87 sessions</dd>
            </div>
            <div className="flex flex-col-reverse">
              <dt className="text-xs app-muted">in everyday life</dt>
              <dd className="font-heading text-lg font-medium app-heading">More energy</dd>
            </div>
          </dl>
          <div className="mt-6 border-t border-stone-200 pt-4 dark:border-stone-700">
            <p className="text-xs font-semibold app-heading">Amelia M. · Her Motion member</p>
            <p className="mt-1 text-xs app-muted">
              Every journey is different. Your progress is your own.
            </p>
          </div>
        </div>
      </section>

      <section aria-labelledby="cta-title" className="bg-blush/60 dark:bg-stone-800">
        <div className="mx-auto max-w-2xl px-4 py-12 text-center md:py-16">
          <p className="text-xs font-semibold uppercase tracking-wide text-deep-rose dark:text-blush">
            There is room for you here
          </p>
          <h2 id="cta-title" className="mt-3 font-heading text-3xl font-medium app-heading md:text-4xl">
            Your next chapter starts with one small move.
          </h2>
          <p className="mt-3 text-xs app-muted">
            Discover what feels good. Make a plan that fits. Grow from there.
          </p>
          <Button to="/register" className="mt-6">
            → Find your motion
          </Button>
          <p className="mt-4 text-xs app-muted">Free to begin. Always at your pace.</p>
        </div>
      </section>
    </>
  );
}

export default Home;
