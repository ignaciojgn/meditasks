import { createContext, useContext, useEffect, useMemo, useState } from "react";
import { supabase } from "../lib/supabase.js";
import { fileToJpegBlob } from "../lib/image.js";
import { PRIVACY_VERSION } from "../lib/privacy.js";

const AuthContext = createContext(null);

const MESSAGES = {
  invalid_credentials: "Correo o contraseña incorrectos.",
  email_not_confirmed: "Debes confirmar tu correo antes de entrar. Revisa tu bandeja de entrada (y el spam).",
  weak_password: "La contraseña es demasiado débil. Usa al menos 8 caracteres.",
  same_password: "La nueva contraseña debe ser distinta de la anterior.",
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
      .then(({ data }) => { if (!cancelled) setProfile(data ?? { id: uid }); });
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
      photoPath: profile.photo_path ?? null,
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
            options: { data: { username: uname, privacy_version: PRIVACY_VERSION }, emailRedirectTo: `${window.location.origin}/auth/login` },
    });
    if (error) {
      if (/database error saving new user/i.test(error.message)) {
        throw new Error("No se pudo crear la cuenta. Es posible que el nombre de usuario ya exista o no sea válido.");
      }
      throw friendly(error);
    }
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

  const requestPasswordReset = async (email) => {
    const { error } = await supabase.auth.resetPasswordForEmail(email.trim(), {
      redirectTo: `${window.location.origin}/auth/reset`,
    });
    if (error) throw friendly(error);
  };

  const updatePassword = async (password) => {
    const { error } = await supabase.auth.updateUser({ password });
    if (error) throw friendly(error);
  };

  const signOut = () => supabase.auth.signOut();

  // Autoedición: solo nombre y teléfono. El cargo NO se puede cambiar desde aquí.
  const updateProfile = async ({ name, phone }) => {
    const patch = {};
    if (name !== undefined) patch.name = name;
    if (phone !== undefined) patch.phone = phone || null;
    if (!Object.keys(patch).length) return;
    const { error } = await supabase.from("profiles").update(patch).eq("id", uid);
    if (error) throw new Error("No se pudo guardar el perfil. Inténtalo de nuevo.");
    setProfile((p) => ({ ...p, ...patch }));
  };

  // La foto va al bucket privado `avatars` (ruta <mi id>/<archivo>) y su ruta se guarda en el perfil.
  const setProfilePhoto = async (file) => {
    let blob;
    try { blob = await fileToJpegBlob(file, 512); } catch { throw new Error("No se pudo leer la imagen."); }
    const path = `${uid}/${Date.now()}.jpg`;
    const { error: upError } = await supabase.storage.from("avatars").upload(path, blob, { contentType: "image/jpeg" });
    if (upError) throw new Error("No se pudo subir la foto. Inténtalo de nuevo.");
    const old = profile?.photo_path;
    const { error } = await supabase.from("profiles").update({ photo_path: path }).eq("id", uid);
    if (error) {
      await supabase.storage.from("avatars").remove([path]);
      throw new Error("No se pudo guardar la foto. Inténtalo de nuevo.");
    }
    setProfile((p) => ({ ...p, photo_path: path }));
    if (old) supabase.storage.from("avatars").remove([old]); // limpieza de la foto anterior
  };

  const removeProfilePhoto = async () => {
    const old = profile?.photo_path;
    if (!old) return;
    const { error } = await supabase.from("profiles").update({ photo_path: null }).eq("id", uid);
    if (error) throw new Error("No se pudo quitar la foto. Inténtalo de nuevo.");
    setProfile((p) => ({ ...p, photo_path: null }));
    supabase.storage.from("avatars").remove([old]);
  };

  return (
    <AuthContext.Provider value={{ user, loading, signIn, register, resendConfirmation, requestPasswordReset, updatePassword, signOut, updateProfile, setProfilePhoto, removeProfilePhoto }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth debe usarse dentro de AuthProvider");
  return ctx;
}