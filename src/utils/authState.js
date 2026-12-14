import { useEffect, useState } from 'react';
import { request } from './http';

/**
 * Tracks whether a visitor is signed in. The session is an HttpOnly cookie, which JavaScript cannot read,
 * so the state comes from GET /api/auth/me and is updated after login, signup and logout.
 * Values: undefined = not checked yet, null = signed out, object = signed-in user.
 */
let currentUser;
let pending = null;
const listeners = new Set();

const publish = () => listeners.forEach((listener) => listener(currentUser));

export function refreshSignedInUser() {
  if (!pending) {
    pending = request('/auth/me')
      .then((result) => {
        currentUser = result.user;
      })
      .catch(() => {
        currentUser = null;
      })
      .finally(() => {
        pending = null;
        publish();
      });
  }
  return pending;
}

export function setSignedInUser(user) {
  currentUser = user;
  publish();
}

export async function signOut() {
  try {
    await request('/auth/logout', { method: 'POST' });
  } catch {
    // Even if the request fails, clear the state in this browser.
  }
  currentUser = null;
  publish();
}

export function useSignedInUser() {
  const [user, setUser] = useState(currentUser);

  useEffect(() => {
    listeners.add(setUser);
    if (currentUser === undefined) refreshSignedInUser();
    return () => listeners.delete(setUser);
  }, []);

  return user;
}
