import {
  createRoutine,
  deleteRoutine,
  getExercises,
  getRoutines,
  loginUser,
} from '../frontend/src/services/api.js';

function jsonResponse(data, status = 200) {
  return {
    ok: status >= 200 && status < 300,
    status,
    json: async () => data,
  };
}

describe('api service', () => {
  let fetchMock;

  beforeEach(() => {
    fetchMock = vi.fn();
    vi.stubGlobal('fetch', fetchMock);
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('returns the parsed data when the request succeeds', async () => {
    const exercises = [{ id: 'exercise-1', name: 'Gentle Bridge' }];
    fetchMock.mockResolvedValueOnce(jsonResponse(exercises));

    await expect(getExercises()).resolves.toEqual(exercises);

    expect(fetchMock).toHaveBeenCalledWith(
      expect.stringMatching(/\/exercises$/),
      expect.objectContaining({
        headers: expect.objectContaining({ 'Content-Type': 'application/json' }),
      })
    );
  });

  it('sends the routine as JSON when creating a routine', async () => {
    const routine = { id: 'routine-1', name: 'Calm start' };
    fetchMock.mockResolvedValueOnce(jsonResponse(routine, 201));

    await expect(createRoutine(routine)).resolves.toEqual(routine);

    expect(fetchMock).toHaveBeenCalledWith(
      expect.stringMatching(/\/routines$/),
      expect.objectContaining({ method: 'POST', body: JSON.stringify(routine) })
    );
  });

  it('throws a readable error when the server returns an error status', async () => {
    fetchMock.mockResolvedValueOnce(jsonResponse({ message: 'boom' }, 500));

    await expect(getRoutines()).rejects.toThrow(
      'The server returned status 500. Please try again.'
    );
  });

  it('throws a readable error when the network is down', async () => {
    fetchMock.mockRejectedValueOnce(new TypeError('Failed to fetch'));

    await expect(getExercises()).rejects.toThrow(
      'Cannot reach the server. Check that the API is running.'
    );
  });

  it('returns null for a 204 response', async () => {
    fetchMock.mockResolvedValueOnce(jsonResponse(null, 204));

    await expect(deleteRoutine('routine-1')).resolves.toBeNull();

    expect(fetchMock).toHaveBeenCalledWith(
      expect.stringMatching(/\/routines\/routine-1$/),
      expect.objectContaining({ method: 'DELETE' })
    );
  });

  it('rejects when login finds no matching user', async () => {
    fetchMock.mockResolvedValueOnce(jsonResponse([]));

    await expect(loginUser('nobody@example.com', 'wrong-password')).rejects.toThrow(
      'The email or password is not correct.'
    );

    expect(fetchMock.mock.calls[0][0]).toMatch(
      /\/users\?email=nobody%40example\.com&password=wrong-password$/
    );
  });
});
