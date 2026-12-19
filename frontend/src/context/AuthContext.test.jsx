import { render, screen, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

const { getCurrentUser, loginUser, updateCurrentUser } = vi.hoisted(() => ({
  getCurrentUser: vi.fn(),
  loginUser: vi.fn(),
  updateCurrentUser: vi.fn(),
}));
vi.mock('../services/authService', () => ({ getCurrentUser, loginUser, updateCurrentUser }));

import { AuthProvider, useAuth } from './AuthContext';

function SessionStatus() {
  const { user, loading, logout } = useAuth();
  return <div><span>{loading ? 'loading' : user?.full_name || 'signed out'}</span><button onClick={logout}>Logout</button></div>;
}

describe('AuthProvider', () => {
  beforeEach(() => {
    sessionStorage.clear();
    getCurrentUser.mockReset();
    loginUser.mockReset();
    updateCurrentUser.mockReset();
  });

  it('restores a valid session from session storage', async () => {
    sessionStorage.setItem('access_token', 'valid-token');
    getCurrentUser.mockResolvedValue({ id: 4, full_name: 'Pat Creator', email: 'pat@example.com' });
    render(<AuthProvider><SessionStatus /></AuthProvider>);
    expect(await screen.findByText('Pat Creator')).toBeInTheDocument();
  });

  it('clears an invalid stored session', async () => {
    sessionStorage.setItem('access_token', 'expired-token');
    getCurrentUser.mockRejectedValue(new Error('expired'));
    render(<AuthProvider><SessionStatus /></AuthProvider>);
    expect(await screen.findByText('signed out')).toBeInTheDocument();
    expect(sessionStorage.getItem('access_token')).toBeNull();
  });

  it('removes stored credentials on logout', async () => {
    sessionStorage.setItem('access_token', 'valid-token');
    getCurrentUser.mockResolvedValue({ id: 4, full_name: 'Pat Creator', email: 'pat@example.com' });
    render(<AuthProvider><SessionStatus /></AuthProvider>);
    await screen.findByText('Pat Creator');
    screen.getByRole('button', { name: 'Logout' }).click();
    await waitFor(() => expect(screen.getByText('signed out')).toBeInTheDocument());
    expect(sessionStorage.getItem('access_token')).toBeNull();
  });
});
