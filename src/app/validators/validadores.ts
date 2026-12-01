import { AbstractControl, ValidationErrors, ValidatorFn } from '@angular/forms';

/**
 * VALIDADORES REUTILIZABLES (login, perfil y nuevo gasto).
 * Cada validador devuelve un objeto de error con una clave (por ejemplo `formato`)
 * y cada página traduce esa clave a un mensaje que explica qué condición falta.
 */

// ---------- Correo ----------
export function correoValido(): ValidatorFn {
  return (c: AbstractControl): ValidationErrors | null => {
    const v = String(c.value ?? '').trim().toLowerCase();
    if (!v) return null; // lo cubre Validators.required
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v) || v.includes('..')) return { formato: true };
    return null;
  };
}

// ---------- Contraseña ----------
export interface RequisitoClave {
  id: string;
  texto: string;
  cumple: (clave: string) => boolean;
}

export const REQUISITOS_CLAVE: RequisitoClave[] = [
  { id: 'largo', texto: 'Entre 8 y 20 caracteres', cumple: c => c.length >= 8 && c.length <= 20 },
  { id: 'mayuscula', texto: 'Una letra mayúscula', cumple: c => /[A-Z]/.test(c) },
  { id: 'minuscula', texto: 'Una letra minúscula', cumple: c => /[a-z]/.test(c) },
  { id: 'numero', texto: 'Un número', cumple: c => /[0-9]/.test(c) },
  { id: 'simbolo', texto: 'Un símbolo: ! @ # $ % & * ?', cumple: c => /[!@#$%&*?]/.test(c) },
  { id: 'espacios', texto: 'Sin espacios', cumple: c => !/\s/.test(c) },
];

export function contrasenaFuerte(): ValidatorFn {
  return (c: AbstractControl): ValidationErrors | null => {
    const v = String(c.value ?? '');
    if (!v) return null;
    const faltan = REQUISITOS_CLAVE.filter(r => !r.cumple(v)).map(r => r.id);
    return faltan.length ? { clave: faltan } : null;
  };
}

// ---------- Texto ----------
/** Evita nombres que sean solo espacios y limita el largo después de recortar. */
export function textoEntre(min: number, max: number): ValidatorFn {
  return (c: AbstractControl): ValidationErrors | null => {
    const v = String(c.value ?? '').trim().replace(/\s+/g, ' ');
    if (!v) return null;
    if (v.length < min) return { corto: { min } };
    if (v.length > max) return { largo: { max } };
    return null;
  };
}

export function soloLetras(): ValidatorFn {
  return (c: AbstractControl): ValidationErrors | null => {
    const v = String(c.value ?? '').trim().replace(/\s+/g, ' ');
    if (!v) return null;
    return /^[A-Za-zÁÉÍÓÚÜÑáéíóúüñ]+(?:[ '-][A-Za-zÁÉÍÓÚÜÑáéíóúüñ]+)*$/.test(v) ? null : { letras: true };
  };
}

// ---------- Números ----------
export function enteroEntre(min: number, max: number): ValidatorFn {
  return (c: AbstractControl): ValidationErrors | null => {
    const crudo = c.value;
    if (crudo === null || crudo === undefined || crudo === '') return null;
    const n = Number(crudo);
    if (!Number.isFinite(n) || !Number.isInteger(n)) return { entero: true };
    if (n < min) return { minimo: { min } };
    if (n > max) return { maximo: { max } };
    return null;
  };
}

// ---------- Fechas ----------
/** Compara solo el día (sin hora): así "hoy a las 10:00" no cuenta como fecha futura. */
function soloDia(d: Date): number {
  return new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();
}

export function fechaEntre(min: Date, max: Date): ValidatorFn {
  return (c: AbstractControl): ValidationErrors | null => {
    const v = c.value as Date | null;
    if (!v) return null;
    if (!(v instanceof Date) || isNaN(v.getTime())) return { fecha: true };
    if (soloDia(v) > soloDia(max)) return { futura: true };
    if (soloDia(v) < soloDia(min)) return { antigua: true };
    return null;
  };
}

/** Devuelve el primer mensaje que corresponda a los errores del control. */
export function primerMensaje(c: AbstractControl | null, mensajes: Record<string, string>): string {
  if (!c || !c.errors) return '';
  const clave = Object.keys(c.errors).find(k => mensajes[k]);
  return clave ? mensajes[clave] : '';
}
