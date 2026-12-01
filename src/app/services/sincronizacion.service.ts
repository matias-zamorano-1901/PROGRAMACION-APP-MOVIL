import { HttpErrorResponse } from '@angular/common/http';
import { Injectable, computed, inject, signal } from '@angular/core';
import { forkJoin, map, of, switchMap } from 'rxjs';
import { Gasto } from '../models/gasto.model';
import { SesionStore } from '../stores/sesion.store';
import { ApiGastosService, GastoApi } from './api-gastos.service';
import { CLAVES, StorageService } from './storage.service';

export type EstadoApi = 'inicial' | 'cargando' | 'en-linea' | 'sin-conexion';

/** Lo que se guarda en el dispositivo para poder mostrarlo sin conexión. */
interface RespaldoGuardado {
  remotos: GastoApi[];
  guardadoEn: string;
}

/**
 * Mantiene al día la API con los gastos del dispositivo.
 *  - Primero se guarda siempre en el dispositivo (SQLite / Storage).
 *  - Luego se intenta enviar a la API. Si no hay conexión, el gasto queda "pendiente".
 *  - Al sincronizar, se envían los pendientes y se procesan las eliminaciones atrasadas.
 *  - Lo último que respondió la API se guarda, para mostrarlo si después falla (404 / sin Internet).
 */
@Injectable({ providedIn: 'root' })
export class SincronizacionService {
  private api = inject(ApiGastosService);
  private storage = inject(StorageService);
  private sesion = inject(SesionStore);

  /** Gastos que la API tiene (última respuesta conocida). */
  readonly remotos = signal<GastoApi[]>([]);
  readonly idsRemotos = computed(() => new Set(this.remotos().map(r => r.id)));
  /** Eliminaciones hechas sin conexión que aún no llegaron a la API. */
  private readonly porEliminar = signal<number[]>([]);
  readonly guardadoEn = signal<string | null>(null);

  readonly estado = signal<EstadoApi>('inicial');
  readonly mensaje = signal('');
  /** Tiempo que tardó la última consulta (medición de rendimiento). */
  readonly duracionMs = signal<number | null>(null);
  readonly simular404 = this.api.simular404;

  /** Recupera lo guardado la última vez (caché) y la opción de simular 404. */
  async hidratar(): Promise<void> {
    const guardado = await this.storage.get<RespaldoGuardado>(CLAVES.respaldo);
    this.remotos.set(guardado?.remotos ?? []);
    this.guardadoEn.set(guardado?.guardadoEn ?? null);
    this.porEliminar.set((await this.storage.get<number[]>(CLAVES.porEliminar)) ?? []);
    this.api.simular404.set((await this.storage.get<boolean>(CLAVES.simular404)) === true);
  }

  async cambiarSimulacion(valor: boolean): Promise<void> {
    this.api.simular404.set(valor);
    await this.storage.set(CLAVES.simular404, valor);
  }

  // ---------- Create ----------
  /** Envía un gasto recién creado. Si falla, queda pendiente hasta la próxima sincronización. */
  enviar(gasto: Gasto): void {
    const inicio = performance.now();
    this.api.crear(this.aPayload(gasto)).subscribe({
      next: creado => {
        this.duracionMs.set(Math.round(performance.now() - inicio));
        this.remotos.update(l => [...l.filter(r => r.id !== creado.id), creado]);
        this.exito('Gasto enviado a la API.');
      },
      error: (error: unknown) => {
        this.duracionMs.set(Math.round(performance.now() - inicio));
        this.fallo(`${this.explicar(error)} El gasto quedó pendiente de enviar.`);
      },
    });
  }

  // ---------- Delete ----------
  /** Elimina un gasto en la API. Si no se puede, la eliminación queda anotada para después. */
  quitar(id: number): void {
    this.api.eliminar(id).subscribe({
      next: () => {
        this.remotos.update(l => l.filter(r => r.id !== id));
        this.exito('Gasto eliminado también en la API.');
      },
      error: (error: unknown) => {
        if (error instanceof HttpErrorResponse && error.status === 404 && !this.api.simular404()) {
          this.remotos.update(l => l.filter(r => r.id !== id));   // ya no existía en la API
          void this.guardarRespaldo();
          return;
        }
        this.porEliminar.update(l => [...l, id]);
        void this.storage.set(CLAVES.porEliminar, this.porEliminar());
        this.fallo(`${this.explicar(error)} La eliminación quedó pendiente.`);
      },
    });
  }

  // ---------- Update ----------
  /** Corrige en la API un gasto que ya estaba respaldado. Devuelve el resultado con un callback. */
  actualizar(gasto: Gasto, alTerminar: (mensaje: string) => void): void {
    if (!this.idsRemotos().has(gasto.id)) {
      alTerminar('Este gasto aún no está en la API: se enviará al sincronizar.');
      return;
    }
    const cambios: Partial<GastoApi> = { ...this.aPayload(gasto), actualizadoEn: new Date().toISOString() };
    this.api.actualizar(gasto.id, cambios).subscribe({
      next: actualizado => {
        this.remotos.update(l => l.map(r => (r.id === actualizado.id ? actualizado : r)));
        this.exito('Gasto actualizado en la API.');
        alTerminar('Gasto actualizado en la API.');
      },
      error: (error: unknown) => {
        this.fallo(this.explicar(error));
        alTerminar(`${this.explicar(error)} No se pudo actualizar.`);
      },
    });
  }

  // ---------- Read + sincronización completa ----------
  /** Lee la API (GET), procesa eliminaciones pendientes y envía los gastos que faltan. */
  sincronizar(locales: readonly Gasto[]): void {
    this.estado.set('cargando');
    this.mensaje.set('');
    const inicio = performance.now();

    this.api.listar().pipe(
      switchMap(remotos => {
        const ids = new Set(remotos.map(r => r.id));
        const borrar = this.porEliminar().filter(id => ids.has(id));
        const subir = locales.filter(g => !ids.has(g.id));
        const borrados$ = borrar.length ? forkJoin(borrar.map(id => this.api.eliminar(id))) : of([]);
        const subidos$ = subir.length ? forkJoin(subir.map(g => this.api.crear(this.aPayload(g)))) : of([] as GastoApi[]);
        return forkJoin({ borrados: borrados$, subidos: subidos$ }).pipe(
          map(r => ({
            remotos: [...remotos.filter(x => !borrar.includes(x.id)), ...r.subidos],
            enviados: r.subidos.length,
            eliminados: borrar.length,
          })),
        );
      }),
    ).subscribe({
      next: r => {
        this.duracionMs.set(Math.round(performance.now() - inicio));
        this.remotos.set(r.remotos);
        this.porEliminar.set([]);
        void this.storage.set(CLAVES.porEliminar, []);
        const partes: string[] = [];
        if (r.enviados) partes.push(`${r.enviados} enviado${r.enviados > 1 ? 's' : ''}`);
        if (r.eliminados) partes.push(`${r.eliminados} eliminado${r.eliminados > 1 ? 's' : ''}`);
        this.exito(partes.length ? `Sincronizado: ${partes.join(', ')}.` : 'Todo está al día con la API.');
      },
      error: (error: unknown) => {
        this.duracionMs.set(Math.round(performance.now() - inicio));
        this.fallo(this.explicar(error));
      },
    });
  }

  // ---------- Apoyo ----------
  private aPayload(g: Gasto): GastoApi {
    const p: GastoApi = {
      id: g.id,
      nombre: g.nombre,
      monto: g.monto,
      fecha: g.fecha,
      categoria: g.categoria,
      cuotas: g.cuotas,
      montoCuota: g.montoCuota,
      etapa: g.etapa,
      tieneFoto: !!g.foto,
      usuario: this.sesion.usuario(),
    };
    if (g.lat !== undefined && g.lng !== undefined) {
      p.lat = g.lat;
      p.lng = g.lng;
    }
    return p;
  }

  private exito(texto: string): void {
    this.estado.set('en-linea');
    this.mensaje.set(texto);
    void this.guardarRespaldo();   // persistencia para el modo sin conexión
  }

  private fallo(motivo: string): void {
    this.estado.set('sin-conexion');
    this.mensaje.set(this.remotos().length || this.guardadoEn()
      ? `${motivo} Mostrando lo último guardado.`
      : motivo);
  }

  private async guardarRespaldo(): Promise<void> {
    const ahora = new Date().toISOString();
    this.guardadoEn.set(ahora);
    const guardado: RespaldoGuardado = { remotos: this.remotos(), guardadoEn: ahora };
    await this.storage.set(CLAVES.respaldo, guardado);
  }

  private explicar(error: unknown): string {
    if (error instanceof HttpErrorResponse) {
      if (error.status === 0) return 'Sin conexión con la API (¿está encendida? ¿hay Internet?).';
      if (error.status === 404) return 'Error 404: el servicio no fue encontrado.';
      return `Error ${error.status} al consultar la API.`;
    }
    return 'La API tardó demasiado en responder.';
  }
}
