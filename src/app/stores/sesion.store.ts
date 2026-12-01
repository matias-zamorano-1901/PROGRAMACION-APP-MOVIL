import { Injectable, computed, inject, signal } from '@angular/core';
import { CLAVES, StorageService } from '../services/storage.service';

/**
 * STORE de la sesión (memoria interna).
 *  - ESTADO: la señal `usuario` vive en memoria y la app la lee al instante.
 *  - DATOS: el correo se guarda también en Ionic Storage para que la sesión
 *    sobreviva al cerrar y volver a abrir la app.
 */
@Injectable({ providedIn: 'root' })
export class SesionStore {
  private storage = inject(StorageService);

  private readonly _usuario = signal('');
  readonly usuario = this._usuario.asReadonly();
  readonly activa = computed(() => this._usuario() !== '');

  /** Carga la sesión guardada (se llama al iniciar la app). */
  async hidratar(): Promise<void> {
    this._usuario.set((await this.storage.get<string>(CLAVES.usuario)) ?? '');
  }

  /** Lee la sesión directo desde el Storage (la usa el Route Guard). */
  async leerSesion(): Promise<boolean> {
    await this.hidratar();
    return this.activa();
  }

  async iniciar(correo: string): Promise<void> {
    this._usuario.set(correo);
    await this.storage.set(CLAVES.usuario, correo);
  }

  async cerrar(): Promise<void> {
    this._usuario.set('');
    await this.storage.remove(CLAVES.usuario);
  }
}
