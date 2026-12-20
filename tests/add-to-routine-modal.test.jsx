import { useState } from 'react';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import AddToRoutineModal from '../frontend/src/components/AddToRoutineModal.jsx';

const exercise = { id: 'exercise-1', name: 'Gentle Bridge', sets: 3, reps: 12 };
const routines = [
  { id: 'routine-1', name: 'Morning stretch' },
  { id: 'routine-2', name: 'Evening calm' },
];

// Small wrapper with a real open/close button, like the Exercises page has.
function ModalHarness({ routineList = routines, onSubmit = vi.fn() }) {
  const [selectedExercise, setSelectedExercise] = useState(null);

  return (
    <MemoryRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
      <button type="button" onClick={() => setSelectedExercise(exercise)}>
        Open add modal
      </button>
      <AddToRoutineModal
        exercise={selectedExercise}
        routines={routineList}
        onClose={() => setSelectedExercise(null)}
        onSubmit={onSubmit}
      />
    </MemoryRouter>
  );
}

async function openModal(user, props) {
  render(<ModalHarness {...props} />);
  await user.click(screen.getByRole('button', { name: 'Open add modal' }));
  return screen.getByRole('dialog', { name: 'Add Gentle Bridge to a routine' });
}

describe('AddToRoutineModal interactions', () => {
  it('opens with the first routine and default sets and reps, and closes with Cancel', async () => {
    const user = userEvent.setup();
    await openModal(user);

    expect(screen.getByLabelText('Choose a routine')).toHaveValue('routine-1');
    expect(screen.getByLabelText('Sets')).toHaveValue(3);
    expect(screen.getByLabelText('Reps')).toHaveValue(12);

    await user.click(screen.getByRole('button', { name: 'Cancel' }));

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Open add modal' })).toBeInTheDocument();
  });

  it('closes when Escape is pressed', async () => {
    const user = userEvent.setup();
    await openModal(user);

    await user.keyboard('{Escape}');

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('submits the chosen routine, sets, and reps', async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn().mockResolvedValue(undefined);
    await openModal(user, { onSubmit });

    await user.selectOptions(screen.getByLabelText('Choose a routine'), 'routine-2');
    await user.clear(screen.getByLabelText('Sets'));
    await user.type(screen.getByLabelText('Sets'), '4');
    await user.clear(screen.getByLabelText('Reps'));
    await user.type(screen.getByLabelText('Reps'), '15');
    await user.click(screen.getByRole('button', { name: 'Add to routine' }));

    await waitFor(() => {
      expect(onSubmit).toHaveBeenCalledWith('routine-2', 'exercise-1', 4, 15);
    });
    expect(onSubmit).toHaveBeenCalledTimes(1);
  });

  it('shows validation errors and does not submit invalid numbers', async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn();
    await openModal(user, { onSubmit });

    await user.clear(screen.getByLabelText('Sets'));
    await user.type(screen.getByLabelText('Sets'), '0');
    await user.clear(screen.getByLabelText('Reps'));
    await user.type(screen.getByLabelText('Reps'), '120');
    await user.click(screen.getByRole('button', { name: 'Add to routine' }));

    expect(screen.getAllByText('Enter a whole number from 1 to 99.')).toHaveLength(2);
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it('shows the empty state when no routine exists yet', async () => {
    const user = userEvent.setup();
    render(<ModalHarness routineList={[]} />);

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Open add modal' }));

    expect(screen.getByRole('dialog', { name: 'Add Gentle Bridge to a routine' })).toBeInTheDocument();
    expect(
      screen.getByText('You do not have a routine yet. Create one first, then add this exercise.')
    ).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Create a routine' })).toHaveAttribute(
      'href',
      '/routines/new'
    );

    await user.click(screen.getByRole('button', { name: 'Close' }));
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });
});
