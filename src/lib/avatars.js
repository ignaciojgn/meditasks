import { useEffect, useState } from "react";
import { supabase } from "./supabase.js";

const TTL = 50 * 60 * 1000; // los enlaces firmados duran 1 hora; se renuevan antes
const cache = new Map();    // ruta -> { url, at } | { promise }

export function getAvatarUrl(path) {
  const hit = cache.get(path);
  if (hit?.promise) return hit.promise;
  if (hit && Date.now() - hit.at < TTL) return Promise.resolve(hit.url);
  const promise = supabase.storage.from("avatars").createSignedUrl(path, 3600).then(({ data, error }) => {
    if (error) { cache.delete(path); return null; }
    cache.set(path, { url: data.signedUrl, at: Date.now() });
    return data.signedUrl;
  });
  cache.set(path, { promise });
  return promise;
}

// Devuelve la URL de la foto (o null mientras carga / si no hay foto).
export function useAvatarUrl(path) {
  const [state, setState] = useState({ path: null, url: null });
  useEffect(() => {
    if (!path) return;
    let cancelled = false;
    getAvatarUrl(path).then((url) => { if (!cancelled) setState({ path, url }); });
    return () => { cancelled = true; };
  }, [path]);
  return path && state.path === path ? state.url : null;
}