import { createContext, useCallback, useContext, useState } from "react";

const AuthContext = createContext(null);

// Restore a previous session so a page refresh does not log the user out.
function readStored() {
  try {
    return JSON.parse(localStorage.getItem("medislot_auth")) || null;
  } catch {
    return null;
  }
}

export function AuthProvider({ children }) {
  const stored = readStored();
  const [user, setUser] = useState(stored?.user ?? null);
  const [token, setToken] = useState(stored?.token ?? null);
  const [role, setRole] = useState(stored?.role ?? null);

  const login = useCallback(({ user, token }) => {
    setUser(user);
    setToken(token);
    setRole(user.role);
    localStorage.setItem(
      "medislot_auth",
      JSON.stringify({ user, token, role: user.role })
    );
  }, []);

  const logout = useCallback(() => {
    setUser(null);
    setToken(null);
    setRole(null);
    localStorage.removeItem("medislot_auth");
  }, []);

  return (
    <AuthContext.Provider value={{ user, token, role, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside <AuthProvider>");
  return ctx;
}
