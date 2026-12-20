import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { ToastProvider } from '../frontend/src/context/ToastContext.jsx';
import { useData } from '../frontend/src/hooks/useData.js';
import Exercises from '../frontend/src/pages/Exercises.jsx';

// Replace the real data context so each test can choose the state it needs.
vi.mock('../frontend/src/hooks/useData.js', () => ({
  useData: vi.fn(),
}));

const sampleExercise = {
  id: 'exercise-1',
  name: 'Gentle Bridge',
  muscleGroup: 'Glutes',
  equipment: 'Mat',
  difficulty: 'Beginner',
  sets: 3,
  reps: 10,
  repUnit: 'reps',
  duration: 8,
  image: '/images/placeholder.jpg',
};

function mockData(overrides = {}) {
  const value = {
    exercises: [],
    routines: [],
    loading: false,
    error: '',
    reload: vi.fn(),
    addExerciseToRoutine: vi.fn(),
    ...overrides,
  };
  useData.mockReturnValue(value);
  return value;
}

function renderExercises() {
  return render(
    <ToastProvider>
      <MemoryRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
        <Exercises />
      </MemoryRouter>
    </ToastProvider>
  );
}

describe('Exercises page states', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('shows the loading skeleton while data is loading', () => {
    mockData({ loading: true });
    renderExercises();

    expect(screen.getByRole('status')).toHaveAttribute('aria-busy', 'true');
    expect(screen.getByText('Loading exercises…')).toBeInTheDocument();
    expect(screen.queryByRole('heading', { name: 'Gentle Bridge' })).not.toBeInTheDocument();
    expect(screen.queryByText('No exercises found')).not.toBeInTheDocument();
  });

  it('shows the error box and retries when the Try again button is clicked', async () => {
    const user = userEvent.setup();
    const data = mockData({ error: 'Cannot reach the server. Check that the API is running.' });
    renderExercises();

    expect(screen.getByRole('alert')).toHaveTextContent('Something went wrong');
    expect(screen.getByRole('alert')).toHaveTextContent(
      'Cannot reach the server. Check that the API is running.'
    );

    await user.click(screen.getByRole('button', { name: 'Try again' }));
    expect(data.reload).toHaveBeenCalledTimes(1);
  });

  it('shows the empty state when there are no exercises', () => {
    mockData();
    renderExercises();

    expect(screen.getByRole('heading', { name: 'No exercises found' })).toBeInTheDocument();
    expect(screen.getByText('No exercises match these filters.')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Clear filters' })).toBeInTheDocument();
  });

  it('renders exercise cards when data is available and opens the quick-add modal', async () => {
    const user = userEvent.setup();
    mockData({ exercises: [sampleExercise] });
    renderExercises();

    expect(screen.getByRole('heading', { name: 'Gentle Bridge' })).toBeInTheDocument();
    expect(screen.getByText('Showing 1–1 of 1 exercises')).toBeInTheDocument();

    await user.click(
      screen.getByRole('button', { name: 'Add Gentle Bridge to a routine' })
    );

    const dialog = screen.getByRole('dialog', { name: 'Add Gentle Bridge to a routine' });
    expect(dialog).toBeInTheDocument();
    expect(screen.getByText('You do not have a routine yet. Create one first, then add this exercise.')).toBeInTheDocument();
  });
});
