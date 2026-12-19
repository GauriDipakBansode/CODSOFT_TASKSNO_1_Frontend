import {
  createContext,
  useContext,
  useEffect,
  useState,
} from 'react';

import {
  loginUser,
  getCurrentUser,
  updateCurrentUser,
} from '../services/authService';

const AuthContext = createContext(null);

const clearStoredSession = () => {
  sessionStorage.removeItem('access_token');
  sessionStorage.removeItem('token_type');
};

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // Restore an existing session when the application loads or refreshes.
  useEffect(() => {
    const checkAuthentication = async () => {
      const token = sessionStorage.getItem('access_token');

      if (!token) {
        setUser(null);
        setLoading(false);
        return;
      }

      try {
        const currentUser = await getCurrentUser(token);
        setUser(currentUser);
      } catch {
        clearStoredSession();
        setUser(null);
      } finally {
        setLoading(false);
      }
    };

    checkAuthentication();
  }, []);

  useEffect(() => {
    const expireSession = () => {
      clearStoredSession();
      setUser(null);
    };
    window.addEventListener('portfoliohub:session-expired', expireSession);
    return () => window.removeEventListener('portfoliohub:session-expired', expireSession);
  }, []);

  // Login requires both a successful /login response and a successful /me response.
  const login = async (credentials) => {
    try {
      const tokenResponse = await loginUser(credentials);

      if (
        !tokenResponse?.access_token ||
        !tokenResponse?.token_type
      ) {
        throw new Error(
          'The login response did not contain a valid access token.'
        );
      }

      sessionStorage.setItem(
        'access_token',
        tokenResponse.access_token
      );
      sessionStorage.setItem(
        'token_type',
        tokenResponse.token_type
      );

      const currentUser = await getCurrentUser(
        tokenResponse.access_token
      );

      if (!currentUser?.id || !currentUser?.full_name) {
        throw new Error(
          'The server did not return a valid user profile.'
        );
      }

      setUser(currentUser);
      return currentUser;
    } catch (error) {
      clearStoredSession();
      setUser(null);
      throw error;
    }
  };

  const logout = () => {
    clearStoredSession();
    setUser(null);
  };

  const updateProfile = async (profile) => {
    const updatedUser = await updateCurrentUser(profile);
    setUser(updatedUser);
    return updatedUser;
  };

  const value = {
    user,
    loading,
    isAuthenticated: Boolean(user),
    login,
    logout,
    updateProfile,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error('useAuth must be used inside an AuthProvider.');
  }

  return context;
}
