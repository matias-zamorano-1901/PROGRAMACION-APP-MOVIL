import { Injectable } from '@angular/core';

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

const CLAVE_GASTOS = 'hormiguero_gastos';
const CLAVE_USUARIO = 'hormiguero_usuario';

export function aISO(fecha: Date): string {
  const y = fecha.getFullYear();
  const m = String(fecha.getMonth() + 1).padStart(2, '0');
  const d = String(fecha.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

@Injectable({ providedIn: 'root' })
export class GastosService {
  readonly etapas = ETAPAS;
  readonly categorias = CATEGORIAS;

  private lista: Gasto[] = [];
  private _usuario = '';

  constructor() {
    try {
      const guardados = localStorage.getItem(CLAVE_GASTOS);
      if (guardados) {
        this.lista = JSON.parse(guardados) as Gasto[];
      }
      this._usuario = localStorage.getItem(CLAVE_USUARIO) ?? '';
    } catch {
      this.lista = [];
    }
  }

  // ---------- Usuario ----------
  get usuario(): string {
    return this._usuario;
  }

  set usuario(valor: string) {
    this._usuario = valor;
    try {
      if (valor) {
        localStorage.setItem(CLAVE_USUARIO, valor);
      } else {
        localStorage.removeItem(CLAVE_USUARIO);
      }
    } catch { /* sin almacenamiento disponible */ }
  }

  // ---------- Reglas de negocio ----------
  etapaDe(monto: number): EtapaClave {
    if (monto < 2000) return 'huevo';
    if (monto < 5000) return 'larva';
    if (monto < 10000) return 'pupa';
    if (monto < 15000) return 'obrera';
    return 'reina';
  }

  infoEtapa(clave: EtapaClave): EtapaInfo {
    return this.etapas.find(e => e.clave === clave) ?? this.etapas[0];
  }

  emojiCategoria(nombre: string): string {
    return this.categorias.find(c => c.nombre === nombre)?.emoji ?? '📦';
  }

  // ---------- Datos ----------
  todos(): Gasto[] {
    return [...this.lista].sort((a, b) =>
      a.fecha === b.fecha ? b.id - a.id : (a.fecha < b.fecha ? 1 : -1));
  }

  agregar(datos: { nombre: string; monto: number; fecha: Date; categoria: string; cuotas: number }): Gasto {
    const gasto: Gasto = {
      id: Date.now(),
      nombre: datos.nombre.trim(),
      monto: datos.monto,
      fecha: aISO(datos.fecha),
      categoria: datos.categoria,
      cuotas: datos.cuotas,
      montoCuota: Math.round(datos.monto / datos.cuotas),
      etapa: this.etapaDe(datos.monto),
    };
    this.lista.push(gasto);
    this.guardar();
    return gasto;
  }

  eliminar(id: number): void {
    this.lista = this.lista.filter(g => g.id !== id);
    this.guardar();
  }

  private guardar(): void {
    try {
      localStorage.setItem(CLAVE_GASTOS, JSON.stringify(this.lista));
    } catch { /* sin almacenamiento disponible */ }
  }

  // ---------- Totales ----------
  totalHoy(): number {
    const hoy = aISO(new Date());
    return this.lista.filter(g => g.fecha === hoy).reduce((s, g) => s + g.monto, 0);
  }

  totalMes(): number {
    const prefijo = aISO(new Date()).substring(0, 7);
    return this.lista.filter(g => g.fecha.startsWith(prefijo)).reduce((s, g) => s + g.monto, 0);
  }

  totalGeneral(): number {
    return this.lista.reduce((s, g) => s + g.monto, 0);
  }

  contarPorEtapa(): Record<EtapaClave, number> {
    const cuenta: Record<EtapaClave, number> = { huevo: 0, larva: 0, pupa: 0, obrera: 0, reina: 0 };
    this.lista.forEach(g => cuenta[g.etapa]++);
    return cuenta;
  }

  totalPorCategoria(): { nombre: string; emoji: string; total: number; cantidad: number }[] {
    return this.categorias.map(c => {
      const gastos = this.lista.filter(g => g.categoria === c.nombre);
      return {
        nombre: c.nombre,
        emoji: c.emoji,
        total: gastos.reduce((s, g) => s + g.monto, 0),
        cantidad: gastos.length,
      };
    });
  }

  // ---------- Nivel del hormiguero ----------
  puntos(): number {
    return this.lista.reduce((s, g) => s + this.infoEtapa(g.etapa).puntos, 0);
  }

  nivel(): { nombre: string; puntos: number; siguiente: number | null; progreso: number } {
    const tramos = [
      { min: 0, nombre: 'Colonia recién nacida' },
      { min: 10, nombre: 'Pequeño hormiguero' },
      { min: 30, nombre: 'Hormiguero activo' },
      { min: 70, nombre: 'Gran imperio de hormigas' },
    ];
    const puntos = this.puntos();
    let indice = 0;
    tramos.forEach((t, i) => { if (puntos >= t.min) indice = i; });
    const siguiente = tramos[indice + 1]?.min ?? null;
    const base = tramos[indice].min;
    const progreso = siguiente === null ? 1 : (puntos - base) / (siguiente - base);
    return { nombre: tramos[indice].nombre, puntos, siguiente, progreso };
  }
}
