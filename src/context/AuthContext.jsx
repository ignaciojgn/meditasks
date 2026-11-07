import { createContext, useContext, useState } from "react";

// PLACEHOLDER AUTH: no backend yet. signIn stores a fake user in memory.
// Replace the bodies with a real provider later and keep the same shape:
// { user, signIn, signOut }.
const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);

  const signIn = async ({ email }) => {
    setUser({ email, name: email.split("@")[0] || "User" });
  };

  const signOut = async () => {
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, signIn, signOut }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside AuthProvider");
  return ctx;
}
