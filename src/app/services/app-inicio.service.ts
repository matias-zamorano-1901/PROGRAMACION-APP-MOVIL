import { Injectable, inject } from '@angular/core';
import { Gasto } from '../models/gasto.model';
import { PerfilStore } from '../stores/perfil.store';
import { GastosStore } from '../stores/gastos.store';
import { SesionStore } from '../stores/sesion.store';
import { GastosDbService } from './gastos-db.service';
import { CLAVES, StorageService } from './storage.service';
import { SincronizacionService } from './sincronizacion.service';

/**
 * Se ejecuta UNA vez antes de mostrar la primera pantalla:
 * prepara la persistencia y carga a los Stores lo que había guardado.
 */
@Injectable({ providedIn: 'root' })
export class AppInicioService {
  private storage = inject(StorageService);
  private db = inject(GastosDbService);
  private sesion = inject(SesionStore);
  private perfil = inject(PerfilStore);
  private gastos = inject(GastosStore);
  private sync = inject(SincronizacionService);

  async iniciar(): Promise<void> {
    await this.db.iniciar();
    await this.migrarDatosAntiguos();
    await this.sesion.hidratar();
    await Promise.all([this.perfil.hidratar(), this.gastos.hidratar(), this.sync.hidratar()]);
  }

  /**
   * La Experiencia 1 guardaba todo en localStorage. Si existen esos datos y el
   * nuevo almacenamiento está vacío, se copian para no perder los gastos.
   */
  private async migrarDatosAntiguos(): Promise<void> {
    try {
      // Si antes los gastos estaban en Ionic Storage (versión anterior en el navegador),
      // se pasan a la base SQLite la primera vez que se abre.
      if (this.db.usaSqlite && (await this.db.todos()).length === 0) {
        const enStorage = (await this.storage.get<Gasto[]>(CLAVES.gastos)) ?? [];
        for (const g of enStorage) await this.db.guardar(g);
      }
      const yaHayGastos = this.db.usaSqlite
        ? (await this.db.todos()).length > 0
        : (await this.storage.get(CLAVES.gastos)) !== null;
      const antiguos = localStorage.getItem(CLAVES.gastos);
      if (!yaHayGastos && antiguos) {
        const lista = JSON.parse(antiguos);
        if (this.db.usaSqlite) {
          for (const g of lista) await this.db.guardar(g);
        } else {
          await this.storage.set(CLAVES.gastos, lista);
        }
      }
      const usuario = localStorage.getItem(CLAVES.usuario);
      if (usuario && (await this.storage.get(CLAVES.usuario)) === null) {
        await this.storage.set(CLAVES.usuario, usuario);
      }
      for (let i = 0; i < localStorage.length; i++) {
        const clave = localStorage.key(i);
        if (clave?.startsWith('hormiguero_perfil_')) {
          const valor = localStorage.getItem(clave);
          if (valor && (await this.storage.get(clave)) === null) {
            await this.storage.set(clave, JSON.parse(valor));
          }
        }
      }
    } catch { /* si algo falla, se parte con datos vacíos */ }
  }
}
