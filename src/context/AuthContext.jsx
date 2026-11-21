import { createContext, useContext } from "react";
import usePersistentState from "../lib/usePersistentState.js";
import { seedUsers } from "../data/seed.js";

// AUTH DE DEMO (sin backend). Al conectar la API real se mantiene esta forma:
// { user, users, signIn, register, signOut, updateProfile }
const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [users, setUsers] = usePersistentState("mt-users", seedUsers);
  const [userId, setUserId] = usePersistentState("mt-session", null);
  const user = users.find((u) => u.id === userId) ?? null;

  const signIn = async ({ username, password }) => {
    const found = users.find(
      (u) => u.username.toLowerCase() === username.trim().toLowerCase() && u.password === password,
    );
    if (!found) throw new Error("Usuario o contraseña incorrectos.");
    setUserId(found.id);
  };

  const register = async ({ email, username, password }) => {
    if (users.some((u) => u.email.toLowerCase() === email.toLowerCase())) throw new Error("Ese correo ya está registrado.");
    if (users.some((u) => u.username.toLowerCase() === username.toLowerCase())) throw new Error("Ese nombre de usuario ya existe.");
    const created = { id: crypto.randomUUID(), email, username, password, name: username, cargo: "Funcionario" };
    setUsers((list) => [...list, created]);
    setUserId(created.id);
  };

  const signOut = () => setUserId(null);
  // Autoedición: solo nombre, teléfono y foto. El cargo NO se puede cambiar desde aquí.
const updateProfile = ({ name, phone, photo }) =>
  setUsers((list) => list.map((u) => (u.id === userId ? {
    ...u,
    name: name ?? u.name,
    phone: phone ?? u.phone,
    photo: photo === undefined ? u.photo : photo,
  } : u)));

// Edición de otra persona: la usa DataContext.setMemberCargo, que exige ser jefatura.
const updateUser = (id, patch) => setUsers((list) => list.map((u) => (u.id === id ? { ...u, ...patch } : u)));

  return (
    <AuthContext.Provider value={{ user, users, signIn, register, signOut, updateProfile, updateUser }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth debe usarse dentro de AuthProvider");
  return ctx;
}