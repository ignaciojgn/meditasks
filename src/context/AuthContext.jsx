import { createContext, useContext, useEffect, useMemo, useState } from "react";
import { supabase } from "../lib/supabase.js";

const AuthContext = createContext(null);
const photoKey = (id) => `mt-photo:${id}`; // TEMPORAL: la foto vive en este navegador hasta configurar Storage
const localPhoto = (id) => { try { return localStorage.getItem(photoKey(id)); } catch { return null; } };

const MESSAGES = {
  invalid_credentials: "Correo o contraseña incorrectos.",
  email_not_confirmed: "Debes confirmar tu correo antes de entrar. Revisa tu bandeja de entrada (y el spam).",
  weak_password: "La contraseña es demasiado débil. Usa al menos 8 caracteres.",
  over_email_send_rate_limit: "Se enviaron demasiados correos. Espera unos minutos e inténtalo de nuevo.",
  over_request_rate_limit: "Demasiados intentos. Espera unos minutos e inténtalo de nuevo.",
  email_address_invalid: "Ese correo no es válido.",
  email_address_not_authorized: "El servicio de correo aún no está configurado para enviar a esta dirección.",
  signup_disabled: "El registro está deshabilitado.",
};
function friendly(error) {
  const e = new Error(MESSAGES[error.code] ?? "No se pudo completar la acción. Inténtalo de nuevo.");
  e.code = error.code;
  return e;
}

export function AuthProvider({ children }) {
  const [session, setSession] = useState(undefined); // undefined = todavía no sabemos si hay sesión
  const [profile, setProfile] = useState(null);
  const uid = session?.user?.id ?? null;

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => setSession(data.session));
    const { data } = supabase.auth.onAuthStateChange((_event, s) => setSession(s));
    return () => data.subscription.unsubscribe();
  }, []);

  useEffect(() => {
    if (!uid) return;
    let cancelled = false;
    supabase.from("profiles").select("*").eq("id", uid).maybeSingle()
      .then(({ data }) => { if (!cancelled) setProfile({ ...(data ?? { id: uid }), photo: localPhoto(uid) }); });
    return () => { cancelled = true; };
  }, [uid]);

  const loading = session === undefined || (uid !== null && profile?.id !== uid);

  const user = useMemo(() => {
    if (!session || loading) return null;
    const email = session.user.email;
    const fallback = email.split("@")[0];
    return {
      id: session.user.id,
      email,
      username: profile.username ?? fallback,
      name: profile.name ?? fallback,
      cargo: profile.cargo ?? "Funcionario",
      phone: profile.phone ?? "",
      photo: profile.photo ?? null,
    };
  }, [session, profile, loading]);


  const signIn = async ({ email, password }) => {
    const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
    if (error) throw friendly(error);
  };

  const register = async ({ email, username, password }) => {
    const uname = username.trim();
    const { data: free, error: checkError } = await supabase.rpc("username_available", { p_username: uname });
    if (checkError) throw new Error("No se pudo verificar el nombre de usuario. Inténtalo de nuevo.");
    if (!free) throw new Error("Ese nombre de usuario ya existe.");
    const { error } = await supabase.auth.signUp({
      email: email.trim(),
      password,
      options: { data: { username: uname }, emailRedirectTo: `${window.location.origin}/auth/login` },
    });
    if (error) throw friendly(error);
    // Si el correo ya existía, Supabase no avisa a propósito (evita revelar quién tiene cuenta).
  };

  const resendConfirmation = async (email) => {
    const { error } = await supabase.auth.resend({
      type: "signup",
      email: email.trim(),
      options: { emailRedirectTo: `${window.location.origin}/auth/login` },
    });
    if (error) throw friendly(error);
  };

  const signOut = () => supabase.auth.signOut();

  // Autoedición: nombre y teléfono van a la base de datos. El cargo NO se puede cambiar desde aquí.
  const updateProfile = async ({ name, phone, photo }) => {
    const patch = {};
    if (name !== undefined) patch.name = name;
    if (phone !== undefined) patch.phone = phone || null;
    if (Object.keys(patch).length) {
      const { error } = await supabase.from("profiles").update(patch).eq("id", uid);
      if (error) throw new Error("No se pudo guardar el perfil. Inténtalo de nuevo.");
      setProfile((p) => ({ ...p, ...patch }));
    }
    if (photo !== undefined) {
      try { photo ? localStorage.setItem(photoKey(uid), photo) : localStorage.removeItem(photoKey(uid)); } catch { /* cuota llena */ }
      setProfile((p) => ({ ...p, photo: photo ?? null }));
    }
  };


  return (
    <AuthContext.Provider value={{ user, loading, signIn, register, resendConfirmation, signOut, updateProfile }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth debe usarse dentro de AuthProvider");
  return ctx;
}