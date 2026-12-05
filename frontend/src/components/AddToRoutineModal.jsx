import { useEffect, useState } from 'react';
import Button from './Button.jsx';
import InputField from './InputField.jsx';
import Modal from './Modal.jsx';
import SelectField from './SelectField.jsx';

function AddToRoutineModal({ exercise, routines, onClose, onSubmit }) {
  const [routineId, setRoutineId] = useState('');
  const [sets, setSets] = useState(3);
  const [reps, setReps] = useState(12);
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (!exercise) {
      return;
    }

    setRoutineId(routines[0]?.id || '');
    setSets(exercise.sets ?? 3);
    setReps(exercise.reps ?? 12);
    setErrors({});
  }, [exercise, routines]);

  const open = Boolean(exercise);
  const routineOptions = routines.map((routine) => ({
    value: routine.id,
    label: routine.name,
  }));

  function handleSubmit(event) {
    event.preventDefault();
    const nextErrors = {};
    const setsNumber = Number(sets);
    const repsNumber = Number(reps);

    if (!routineId) {
      nextErrors.routine = 'Choose a routine first.';
    }
    if (!Number.isInteger(setsNumber) || setsNumber < 1 || setsNumber > 99) {
      nextErrors.sets = 'Enter a whole number from 1 to 99.';
    }
    if (!Number.isInteger(repsNumber) || repsNumber < 1 || repsNumber > 99) {
      nextErrors.reps = 'Enter a whole number from 1 to 99.';
    }

    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0 || !exercise) {
      return;
    }

    onSubmit(routineId, exercise.id, setsNumber, repsNumber);
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={exercise ? `Add ${exercise.name} to a routine` : 'Add to a routine'}
    >
      {routines.length === 0 ? (
        <div className="text-center">
          <p className="text-sm app-muted">
            You do not have a routine yet. Create one first, then add this exercise.
          </p>
          <div className="mt-5 flex justify-center">
            <Button to="/routines/new" onClick={onClose}>
              Create a routine
            </Button>
          </div>
          <div className="mt-3">
            <Button variant="secondary" onClick={onClose}>
              Close
            </Button>
          </div>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4">
          <SelectField
            id="add-routine"
            label="Choose a routine"
            value={routineId}
            onChange={(event) => setRoutineId(event.target.value)}
            options={routineOptions}
            error={errors.routine}
          />

          <div className="grid grid-cols-2 gap-3">
            <InputField
              id="add-sets"
              label="Sets"
              type="number"
              min="1"
              max="99"
              value={sets}
              onChange={(event) => setSets(event.target.value)}
              error={errors.sets}
            />
            <InputField
              id="add-reps"
              label="Reps"
              type="number"
              min="1"
              max="99"
              value={reps}
              onChange={(event) => setReps(event.target.value)}
              error={errors.reps}
            />
          </div>

          <p className="text-[11px] app-muted">
            Sets and reps must be whole numbers from 1 to 99.
          </p>

          <div className="flex flex-wrap justify-end gap-3 pt-2">
            <Button variant="secondary" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit">Add to routine</Button>
          </div>
        </form>
      )}
    </Modal>
  );
}

export default AddToRoutineModal;
