import { render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { describe, expect, it, vi } from 'vitest';

const { authState } = vi.hoisted(() => ({ authState: { isAuthenticated: false, loading: false } }));
vi.mock('../context/AuthContext', () => ({ useAuth: () => authState }));

import ProtectedRoute from './ProtectedRoute';

describe('ProtectedRoute', () => {
  it('redirects unauthenticated users to login', () => {
    authState.isAuthenticated = false;
    render(
      <MemoryRouter initialEntries={['/dashboard']}>
        <Routes>
          <Route element={<ProtectedRoute />}><Route path="/dashboard" element={<p>Private dashboard</p>} /></Route>
          <Route path="/login" element={<p>Sign in page</p>} />
        </Routes>
      </MemoryRouter>,
    );
    expect(screen.getByText('Sign in page')).toBeInTheDocument();
  });

  it('shows protected content for authenticated users', () => {
    authState.isAuthenticated = true;
    render(
      <MemoryRouter initialEntries={['/dashboard']}>
        <Routes><Route element={<ProtectedRoute />}><Route path="/dashboard" element={<p>Private dashboard</p>} /></Route></Routes>
      </MemoryRouter>,
    );
    expect(screen.getByText('Private dashboard')).toBeInTheDocument();
  });
});
