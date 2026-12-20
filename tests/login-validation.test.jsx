import { fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { AuthProvider } from '../frontend/src/context/AuthContext.jsx';
import { ToastProvider } from '../frontend/src/context/ToastContext.jsx';
import Login from '../frontend/src/pages/Login.jsx';

function renderLogin() {
  return render(
    <MemoryRouter
      initialEntries={['/login']}
      future={{ v7_startTransition: true, v7_relativeSplatPath: true }}
    >
      <ToastProvider>
        <AuthProvider>
          <Routes>
            <Route path="/login" element={<Login />} />
            <Route path="/dashboard" element={<p>Dashboard page</p>} />
          </Routes>
        </AuthProvider>
      </ToastProvider>
    </MemoryRouter>
  );
}

describe('Login form validation', () => {
  let fetchMock;

  beforeEach(() => {
    fetchMock = vi.fn();
    vi.stubGlobal('fetch', fetchMock);
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('shows required errors when the form is submitted empty', async () => {
    const user = userEvent.setup();
    renderLogin();

    await user.click(screen.getByRole('button', { name: 'Log in' }));

    expect(screen.getByText('Please enter your email address.')).toBeInTheDocument();
    expect(screen.getByText('Please enter your password.')).toBeInTheDocument();
    expect(screen.getByLabelText('Email')).toHaveAttribute('aria-invalid', 'true');
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('shows format errors for an invalid email and a short password', async () => {
    const user = userEvent.setup();
    renderLogin();

    await user.type(screen.getByLabelText('Email'), 'not-an-email');
    await user.type(screen.getByLabelText('Password'), 'short');
    await user.click(screen.getByRole('button', { name: 'Log in' }));

    expect(
      screen.getByText('Enter a valid email address, such as you@example.com.')
    ).toBeInTheDocument();
    expect(screen.getByText('Your password needs at least 8 characters.')).toBeInTheDocument();
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('clears a field error as soon as the visitor types again', async () => {
    const user = userEvent.setup();
    renderLogin();

    await user.click(screen.getByRole('button', { name: 'Log in' }));
    expect(screen.getByText('Please enter your email address.')).toBeInTheDocument();

    await user.type(screen.getByLabelText('Email'), 'a');

    expect(screen.queryByText('Please enter your email address.')).not.toBeInTheDocument();
    expect(screen.getByText('Please enter your password.')).toBeInTheDocument();
  });

  it('logs in with valid details and opens the dashboard', async () => {
    const user = userEvent.setup();
    fetchMock.mockResolvedValueOnce({
      ok: true,
      status: 200,
      json: async () => [{ id: 'user-1', name: 'Yasmeen', email: 'yasmeen@example.com' }],
    });
    renderLogin();

    await user.type(screen.getByLabelText('Email'), 'yasmeen@example.com');
    await user.type(screen.getByLabelText('Password'), 'correct-password');
    await user.click(screen.getByRole('button', { name: 'Log in' }));

    expect(await screen.findByText('Dashboard page')).toBeInTheDocument();
    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(fetchMock.mock.calls[0][0]).toContain(
      '/users?email=yasmeen%40example.com&password=correct-password'
    );
    expect(JSON.parse(window.localStorage.getItem('her-motion-session'))).toEqual({
      id: 'user-1',
      name: 'Yasmeen',
      email: 'yasmeen@example.com',
    });
  });

  it('shows the server error when the login request fails', async () => {
    const user = userEvent.setup();
    fetchMock.mockResolvedValueOnce({
      ok: true,
      status: 200,
      json: async () => [],
    });
    renderLogin();

    await user.type(screen.getByLabelText('Email'), 'yasmeen@example.com');
    await user.type(screen.getByLabelText('Password'), 'wrong-password');
    fireEvent.submit(screen.getByRole('button', { name: 'Log in' }).closest('form'));

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'The email or password is not correct.'
    );
    expect(screen.queryByText('Dashboard page')).not.toBeInTheDocument();
  });
});
