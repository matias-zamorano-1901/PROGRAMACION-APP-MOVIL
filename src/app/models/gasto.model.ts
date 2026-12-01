/**
 * MODELOS Y REGLAS DE NEGOCIO (solo TypeScript, sin Angular).
 * Aquí viven los tipos de datos y las funciones puras de la app, para
 * poder reutilizarlos en el Store, la base de datos y las páginas.
 */

export type EtapaClave = 'huevo' | 'larva' | 'pupa' | 'obrera' | 'reina';

export interface EtapaInfo {
  clave: EtapaClave;
  nombre: string;
  emoji: string;
  rango: string;
  puntos: number;
}

export interface Categoria {
  nombre: string;
  emoji: string;
}

export interface Gasto {
  id: number;
  nombre: string;
  monto: number;
  fecha: string; // formato yyyy-MM-dd
  categoria: string;
  cuotas: number;
  montoCuota: number;
  etapa: EtapaClave;
  /** Foto de la boleta (plugin Cámara), como data URL. Opcional. */
  foto?: string;
  /** Ubicación donde se hizo el gasto (plugin Geolocalización). Opcional. */
  lat?: number;
  lng?: number;
}

/** Datos que entrega el formulario para crear un gasto. */
export interface NuevoGastoDatos {
  nombre: string;
  monto: number;
  fecha: Date;
  categoria: string;
  cuotas: number;
  foto?: string;
  lat?: number;
  lng?: number;
}

export interface Perfil {
  nombre: string;
  ocupacion: string;
  cumpleanos: string; // formato yyyy-MM-dd
}

export interface Nivel {
  nombre: string;
  puntos: number;
  siguiente: number | null;
  progreso: number;
}

export const ETAPAS: EtapaInfo[] = [
  { clave: 'huevo', nombre: 'Huevo', emoji: '🥚', rango: 'Hasta $1.999', puntos: 1 },
  { clave: 'larva', nombre: 'Larva', emoji: '🐛', rango: '$2.000 a $4.999', puntos: 2 },
  { clave: 'pupa', nombre: 'Pupa', emoji: '🫘', rango: '$5.000 a $9.999', puntos: 3 },
  { clave: 'obrera', nombre: 'Obrera', emoji: '🐜', rango: '$10.000 a $14.999', puntos: 4 },
  { clave: 'reina', nombre: 'Reina', emoji: '👑', rango: '$15.000 o más', puntos: 5 },
];

export const CATEGORIAS: Categoria[] = [
  { nombre: 'Transporte', emoji: '🚌' },
  { nombre: 'Alimentos', emoji: '🍔' },
  { nombre: 'Entretención', emoji: '🎮' },
  { nombre: 'Salud', emoji: '💊' },
  { nombre: 'Educación', emoji: '📚' },
  { nombre: 'Otros', emoji: '📦' },
];

const TRAMOS_NIVEL = [
  { min: 0, nombre: 'Colonia recién nacida' },
  { min: 10, nombre: 'Pequeño hormiguero' },
  { min: 30, nombre: 'Hormiguero activo' },
  { min: 70, nombre: 'Gran imperio de hormigas' },
];

export function aISO(fecha: Date): string {
  const y = fecha.getFullYear();
  const m = String(fecha.getMonth() + 1).padStart(2, '0');
  const d = String(fecha.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function etapaDe(monto: number): EtapaClave {
  if (monto < 2000) return 'huevo';
  if (monto < 5000) return 'larva';
  if (monto < 10000) return 'pupa';
  if (monto < 15000) return 'obrera';
  return 'reina';
}

export function infoEtapa(clave: EtapaClave): EtapaInfo {
  return ETAPAS.find(e => e.clave === clave) ?? ETAPAS[0];
}

export function emojiCategoria(nombre: string): string {
  return CATEGORIAS.find(c => c.nombre === nombre)?.emoji ?? '📦';
}

/** Crea el objeto Gasto completo (id, cuota y etapa se calculan aquí). */
export function crearGasto(datos: NuevoGastoDatos): Gasto {
  const gasto: Gasto = {
    id: Date.now(),
    nombre: datos.nombre.trim(),
    monto: datos.monto,
    fecha: aISO(datos.fecha),
    categoria: datos.categoria,
    cuotas: datos.cuotas,
    montoCuota: Math.round(datos.monto / datos.cuotas),
    etapa: etapaDe(datos.monto),
  };
  if (datos.foto) gasto.foto = datos.foto;
  if (datos.lat !== undefined && datos.lng !== undefined) {
    gasto.lat = datos.lat;
    gasto.lng = datos.lng;
  }
  return gasto;
}

export function calcularNivel(puntos: number): Nivel {
  let indice = 0;
  TRAMOS_NIVEL.forEach((t, i) => { if (puntos >= t.min) indice = i; });
  const siguiente = TRAMOS_NIVEL[indice + 1]?.min ?? null;
  const base = TRAMOS_NIVEL[indice].min;
  const progreso = siguiente === null ? 1 : (puntos - base) / (siguiente - base);
  return { nombre: TRAMOS_NIVEL[indice].nombre, puntos, siguiente, progreso };
}

export function ordenarGastos(lista: Gasto[]): Gasto[] {
  return [...lista].sort((a, b) =>
    a.fecha === b.fecha ? b.id - a.id : (a.fecha < b.fecha ? 1 : -1));
}
