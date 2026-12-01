import { Injectable, computed, inject, signal } from '@angular/core';
import { Perfil } from '../models/gasto.model';
import { CLAVES, StorageService } from '../services/storage.service';
import { SesionStore } from './sesion.store';

const VACIO: Perfil = { nombre: '', ocupacion: '', cumpleanos: '' };

/** STORE del perfil del usuario con sesión: estado en memoria + copia en Storage. */
@Injectable({ providedIn: 'root' })
export class PerfilStore {
  private storage = inject(StorageService);
  private sesion = inject(SesionStore);

  private readonly _perfil = signal<Perfil>({ ...VACIO });
  readonly perfil = this._perfil.asReadonly();

  /** Nombre para saludar: primer nombre del perfil o, si no hay, la parte del correo antes de la @. */
  readonly nombreCorto = computed(() => {
    const nombre = this._perfil().nombre.trim();
    return nombre ? nombre.split(' ')[0] : this.sesion.usuario().split('@')[0];
  });

  async hidratar(): Promise<void> {
    const correo = this.sesion.usuario();
    if (!correo) {
      this._perfil.set({ ...VACIO });
      return;
    }
    const guardado = await this.storage.get<Perfil>(CLAVES.perfil(correo));
    this._perfil.set({ ...VACIO, ...(guardado ?? {}) });
  }

  async guardar(perfil: Perfil): Promise<void> {
    this._perfil.set(perfil);
    await this.storage.set(CLAVES.perfil(this.sesion.usuario()), perfil);
  }

  limpiar(): void {
    this._perfil.set({ ...VACIO });
  }
}
