import { HttpClient, HttpErrorResponse, HttpHeaders } from '@angular/common/http';
import { Injectable, inject, signal } from '@angular/core';
import { Capacitor } from '@capacitor/core';
import { Observable, catchError, retry, throwError, timeout, timer } from 'rxjs';
import { environment } from '../../environments/environment';

/** Un gasto tal como se guarda en la API (la foto no viaja: solo se indica si existe). */
export interface GastoApi {
  id: number;
  nombre: string;
  monto: number;
  fecha: string;
  categoria: string;
  cuotas: number;
  montoCuota: number;
  etapa: string;
  lat?: number;
  lng?: number;
  tieneFoto: boolean;
  usuario: string;
  actualizadoEn?: string;
}

/**
 * Servicio HTTP hacia la API REST propia (json-server + db.json).
 * Operaciones CRUD sobre /gastos:
 *   Create -> POST   /gastos
 *   Read   -> GET    /gastos
 *   Update -> PATCH  /gastos/:id
 *   Delete -> DELETE /gastos/:id
 * Todas devuelven un Observable: quien las llama se suscribe con .subscribe().
 */
@Injectable({ providedIn: 'root' })
export class ApiGastosService {
  private http = inject(HttpClient);

  /** URL base de la API (variable global del servicio). */
  private readonly urlBase = Capacitor.getPlatform() === 'android' ? environment.apiUrlAndroid : environment.apiUrl;

  /** Opciones Http: cabecera JSON. */
  private readonly opciones = {
    headers: new HttpHeaders({ 'Content-Type': 'application/json' }),
  };

  /** Interruptor de pruebas: apunta a un recurso que no existe para provocar un 404. */
  readonly simular404 = signal(false);

  private get recurso(): string {
    return `${this.urlBase}/${this.simular404() ? 'gastos-que-no-existen' : 'gastos'}`;
  }

  /** Read: todos los gastos que hay en la API. */
  listar(): Observable<GastoApi[]> {
    return this.http.get<GastoApi[]>(this.recurso, this.opciones).pipe(this.conReintento());
  }

  /** Create: agrega un gasto nuevo. */
  crear(gasto: GastoApi): Observable<GastoApi> {
    return this.http.post<GastoApi>(this.recurso, gasto, this.opciones).pipe(this.conReintento());
  }

  /** Update: modifica los campos indicados de un gasto existente. */
  actualizar(id: number, cambios: Partial<GastoApi>): Observable<GastoApi> {
    return this.http.patch<GastoApi>(`${this.recurso}/${id}`, cambios, this.opciones).pipe(this.conReintento());
  }

  /** Delete: elimina un gasto por su id. */
  eliminar(id: number): Observable<object> {
    return this.http.delete(`${this.recurso}/${id}`, this.opciones).pipe(this.conReintento());
  }

  /**
   * Espera máxima de 6 s; si falla por red o por un error 5xx se reintenta una vez.
   * Los errores 4xx (por ejemplo 404) no se reintentan porque volverían a fallar igual.
   */
  private conReintento<T>() {
    return (origen: Observable<T>) => origen.pipe(
      timeout(6000),
      retry({
        count: 1,
        delay: (error: unknown) =>
          error instanceof HttpErrorResponse && error.status >= 400 && error.status < 500
            ? throwError(() => error)
            : timer(300),
      }),
      catchError((error: unknown) => throwError(() => error)),
    );
  }
}
