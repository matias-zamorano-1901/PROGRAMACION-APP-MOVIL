import { Injectable, computed, inject, signal } from '@angular/core';
import {
  CATEGORIAS, ETAPAS, EtapaClave, Gasto, NuevoGastoDatos,
  aISO, calcularNivel, crearGasto, infoEtapa, ordenarGastos,
} from '../models/gasto.model';
import { GastosDbService } from '../services/gastos-db.service';
import { SincronizacionService } from '../services/sincronizacion.service';

/**
 * STORE de gastos (memoria interna de la app).
 *
 *  ESTADO  = la señal `lista` (en memoria, se pierde al cerrar la app) y todo lo
 *            que se calcula a partir de ella (`computed`): totales, nivel, etc.
 *  DATOS   = lo que se guarda en disco mediante GastosDbService
 *            (SQLite en el celular / Ionic Storage en el navegador).
 *
 * Flujo: la página llama a agregar() -> se guarda en disco -> se actualiza la
 * señal -> todas las pantallas que la leen se refrescan solas.
 */
@Injectable({ providedIn: 'root' })
export class GastosStore {
  private db = inject(GastosDbService);
  private sync = inject(SincronizacionService);

  readonly etapas = ETAPAS;
  readonly categorias = CATEGORIAS;

  private readonly _lista = signal<Gasto[]>([]);

  // ---------- ESTADO derivado (se recalcula solo) ----------
  readonly lista = computed(() => ordenarGastos(this._lista()));
  readonly recientes = computed(() => this.lista().slice(0, 3));
  readonly cantidad = computed(() => this._lista().length);

  readonly totalHoy = computed(() => {
    const hoy = aISO(new Date());
    return this._lista().filter(g => g.fecha === hoy).reduce((s, g) => s + g.monto, 0);
  });

  readonly totalMes = computed(() => {
    const prefijo = aISO(new Date()).substring(0, 7);
    return this._lista().filter(g => g.fecha.startsWith(prefijo)).reduce((s, g) => s + g.monto, 0);
  });

  readonly totalGeneral = computed(() => this._lista().reduce((s, g) => s + g.monto, 0));

  readonly conteo = computed(() => {
    const cuenta: Record<EtapaClave, number> = { huevo: 0, larva: 0, pupa: 0, obrera: 0, reina: 0 };
    this._lista().forEach(g => cuenta[g.etapa]++);
    return cuenta;
  });

  readonly porCategoria = computed(() =>
    this.categorias.map(c => {
      const gastos = this._lista().filter(g => g.categoria === c.nombre);
      return {
        nombre: c.nombre,
        emoji: c.emoji,
        total: gastos.reduce((s, g) => s + g.monto, 0),
        cantidad: gastos.length,
      };
    }));

  /** Gastos del dispositivo que la API todavía no tiene. */
  readonly pendientes = computed(() => this._lista().filter(g => !this.sync.idsRemotos().has(g.id)).length);

  readonly puntos = computed(() => this._lista().reduce((s, g) => s + infoEtapa(g.etapa).puntos, 0));
  readonly nivel = computed(() => calcularNivel(this.puntos()));

  // ---------- Acciones ----------
  /** Carga los gastos guardados en disco hacia la memoria (al iniciar la app). */
  async hidratar(): Promise<void> {
    this._lista.set(await this.db.todos());
  }

  porId(id: number): Gasto | undefined {
    return this._lista().find(g => g.id === id);
  }

  async agregar(datos: NuevoGastoDatos): Promise<Gasto> {
    const gasto = crearGasto(datos);
    await this.db.guardar(gasto);
    this._lista.update(l => [...l, gasto]);
    this.sync.enviar(gasto);   // Create en la API (si falla, queda pendiente)
    return gasto;
  }

  async eliminar(id: number): Promise<void> {
    await this.db.eliminar(id);
    this._lista.update(l => l.filter(g => g.id !== id));
    this.sync.quitar(id);   // Delete en la API (si falla, queda anotado)
  }
}
