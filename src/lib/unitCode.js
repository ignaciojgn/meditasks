// Formato de los códigos de unidad: 4 letras, guion, 4 números (ej. HSCL-1976)
export const UNIT_CODE_FORMAT = /^[A-Z]{4}-[0-9]{4}$/;

// Código aleatorio con el generador criptográfico del navegador (no Math.random).
export function randomUnitCode() {
  const letters = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
  const buf = new Uint32Array(8);
  crypto.getRandomValues(buf);
  let code = "";
  for (let i = 0; i < 4; i++) code += letters[buf[i] % 26];
  code += "-";
  for (let i = 4; i < 8; i++) code += String(buf[i] % 10);
  return code;
}