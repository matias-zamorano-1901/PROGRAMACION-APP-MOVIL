import { Injectable, inject } from '@angular/core';
import { Storage } from '@ionic/storage-angular';

/** Claves usadas en el almacenamiento (Ionic Storage). */
export const CLAVES = {
  usuario: 'hormiguero_usuario',
  gastos: 'hormiguero_gastos',
  respaldo: 'hormiguero_respaldo_api',
  porEliminar: 'hormiguero_por_eliminar',
  simular404: 'hormiguero_simular_404',
  perfil: (correo: string) => 'hormiguero_perfil_' + correo.trim().toLowerCase(),
};

/**
 * Capa de PERSISTENCIA clave-valor (Ionic Storage).
 * Usa IndexedDB en el navegador y el almacenamiento del dispositivo en el celular.
 * Guarda: la sesión, el perfil y lo último que respondió la API (caché offline).
 */
@Injectable({ providedIn: 'root' })
export class StorageService {
  private storage = inject(Storage);
  private listo?: Promise<Storage>;

  /** Crea la base una sola vez y la reutiliza. */
  private bd(): Promise<Storage> {
    return (this.listo ??= this.storage.create());
  }

  async get<T>(clave: string): Promise<T | null> {
    try {
      const valor = await (await this.bd()).get(clave);
      return (valor ?? null) as T | null;
    } catch {
      return null;
    }
  }

  async set(clave: string, valor: unknown): Promise<void> {
    try {
      await (await this.bd()).set(clave, valor);
    } catch { /* almacenamiento no disponible */ }
  }

  async remove(clave: string): Promise<void> {
    try {
      await (await this.bd()).remove(clave);
    } catch { /* almacenamiento no disponible */ }
  }
}
