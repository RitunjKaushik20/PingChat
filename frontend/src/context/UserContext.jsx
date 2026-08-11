import { createContext, useContext, useEffect, useState } from 'react';

const UserContext = createContext(null);
const STORAGE_KEY = 'pingback:username';

export function UserProvider({ children }) {
  const [username, setUsernameState] = useState(() => {
    try {
      return localStorage.getItem(STORAGE_KEY) || '';
    } catch {
      return '';
    }
  });

  useEffect(() => {
    try {
      if (username) {
        localStorage.setItem(STORAGE_KEY, username);
      } else {
        localStorage.removeItem(STORAGE_KEY);
      }
    } catch {
    }
  }, [username]);

  function setUsername(name) {
    setUsernameState(name.trim());
  }

  function logout() {
    setUsernameState('');
  }

  return (
    <UserContext.Provider value={{ username, setUsername, logout }}>
      {children}
    </UserContext.Provider>
  );
}

export function useUser() {
  const ctx = useContext(UserContext);
  if (!ctx) throw new Error('useUser must be used inside a UserProvider');
  return ctx;
}
