import { requestJson } from './api';

// Send registration data to the FastAPI backend.
export const registerUser = async (userData) => {
  return requestJson(
    '/register',
    {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(userData),
    },
    'Registration failed.'
  );
};

// Send login credentials to the FastAPI backend.
export const loginUser = async (userData) => {
  return requestJson(
    '/login',
    {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(userData),
    },
    'Login failed.'
  );
};

// Get the currently authenticated user's details.
export const getCurrentUser = async (token) => {
  return requestJson(
    '/me',
    {
      method: 'GET',
      headers: {
        Authorization: `Bearer ${token}`,
      },
    },
    'Could not retrieve the authenticated user.'
  );
};

export const updateCurrentUser = (userData) => {
  const token = sessionStorage.getItem('access_token');
  if (!token) throw new Error('Your session has expired. Please log in again.');
  return requestJson('/me', {
    method: 'PATCH',
    headers: { Authorization: `Bearer ${token}` },
    body: JSON.stringify(userData),
  }, 'Could not update account settings.');
};
