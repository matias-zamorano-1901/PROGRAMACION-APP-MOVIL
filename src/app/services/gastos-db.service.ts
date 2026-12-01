import { Injectable, inject } from '@angular/core';
import { Capacitor } from '@capacitor/core';
import { CapacitorSQLite, SQLiteConnection, SQLiteDBConnection } from '@capacitor-community/sqlite';
import { Gasto } from '../models/gasto.model';
import { CLAVES, StorageService } from './storage.service';

const NOMBRE_BD = 'hormiguero';

/**
 * Repositorio de gastos (capa de PERSISTENCIA de los datos).
 *  - Motor principal: base de datos SQLite (tabla "gastos").
 *      · En el celular (Android/iOS): SQLite nativo.
 *      · En el navegador (ionic serve): SQLite compilado a WebAssembly (componente jeep-sqlite).
 *  - Respaldo: si SQLite no se pudiera abrir, se usa Ionic Storage (IndexedDB).
 * El resto de la app no sabe cuál se usa: solo llama a todos/guardar/eliminar.
 */
@Injectable({ providedIn: 'root' })
export class GastosDbService {
  private storage = inject(StorageService);
  private sqlite = new SQLiteConnection(CapacitorSQLite);
  private bd: SQLiteDBConnection | null = null;

  readonly plataforma = Capacitor.getPlatform();   // 'web', 'android' o 'ios'
  private readonly web = this.plataforma === 'web';

  /** true cuando SQLite quedó abierto y se está usando. */
  get usaSqlite(): boolean {
    return this.bd !== null;
  }

  /** Nombre del motor en uso, para mostrarlo o explicarlo. */
  get motor(): string {
    return this.usaSqlite ? (this.web ? 'SQLite (web)' : 'SQLite (nativo)') : 'Ionic Storage';
  }

  async iniciar(): Promise<void> {
    try {
      if (this.web) {
        // En el navegador hay que esperar al componente <jeep-sqlite> y crear su almacén interno.
        await customElements.whenDefined('jeep-sqlite');
        await this.sqlite.initWebStore();
      }
      const existente = (await this.sqlite.isConnection(NOMBRE_BD, false)).result;
      this.bd = existente
        ? await this.sqlite.retrieveConnection(NOMBRE_BD, false)
        : await this.sqlite.createConnection(NOMBRE_BD, false, 'no-encryption', 1, false);
      await this.bd.open();
      await this.bd.execute(`
        CREATE TABLE IF NOT EXISTS gastos (
          id INTEGER PRIMARY KEY NOT NULL,
          nombre TEXT NOT NULL,
          monto INTEGER NOT NULL,
          fecha TEXT NOT NULL,
          categoria TEXT NOT NULL,
          cuotas INTEGER NOT NULL,
          montoCuota INTEGER NOT NULL,
          etapa TEXT NOT NULL,
          foto TEXT,
          lat REAL,
          lng REAL
        );`);
    } catch {
      // Si SQLite falla, se sigue funcionando con Ionic Storage
      this.bd = null;
    }
  }

  async todos(): Promise<Gasto[]> {
    if (this.bd) {
      const res = await this.bd.query('SELECT * FROM gastos');
      const filas = (res.values ?? []).filter(f => f && typeof f === 'object' && 'id' in f);
      return filas.map(f => ({
        id: f.id, nombre: f.nombre, monto: f.monto, fecha: f.fecha, categoria: f.categoria,
        cuotas: f.cuotas, montoCuota: f.montoCuota, etapa: f.etapa,
        ...(f.foto ? { foto: f.foto } : {}),
        ...(f.lat !== null && f.lat !== undefined ? { lat: f.lat, lng: f.lng } : {}),
      })) as Gasto[];
    }
    return (await this.storage.get<Gasto[]>(CLAVES.gastos)) ?? [];
  }

  async guardar(g: Gasto): Promise<void> {
    if (this.bd) {
      await this.bd.run(
        `INSERT OR REPLACE INTO gastos
         (id, nombre, monto, fecha, categoria, cuotas, montoCuota, etapa, foto, lat, lng)
         VALUES (?,?,?,?,?,?,?,?,?,?,?)`,
        [g.id, g.nombre, g.monto, g.fecha, g.categoria, g.cuotas, g.montoCuota, g.etapa,
          g.foto ?? null, g.lat ?? null, g.lng ?? null],
      );
      await this.persistirWeb();
      return;
    }
    const lista = (await this.storage.get<Gasto[]>(CLAVES.gastos)) ?? [];
    await this.storage.set(CLAVES.gastos, [...lista.filter(x => x.id !== g.id), g]);
  }

  async eliminar(id: number): Promise<void> {
    if (this.bd) {
      await this.bd.run('DELETE FROM gastos WHERE id = ?', [id]);
      await this.persistirWeb();
      return;
    }
    const lista = (await this.storage.get<Gasto[]>(CLAVES.gastos)) ?? [];
    await this.storage.set(CLAVES.gastos, lista.filter(x => x.id !== id));
  }

  /** En el navegador, copia la base desde la memoria hacia IndexedDB para que sobreviva a recargar. */
  private async persistirWeb(): Promise<void> {
    if (this.web) await this.sqlite.saveToStore(NOMBRE_BD);
  }
}
