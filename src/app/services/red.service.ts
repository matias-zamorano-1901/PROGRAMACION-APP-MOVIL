import { Injectable, signal } from '@angular/core';

/** Estado de la conexión a Internet del dispositivo (señal reactiva). */
@Injectable({ providedIn: 'root' })
export class RedService {
  private readonly _enLinea = signal(typeof navigator === 'undefined' ? true : navigator.onLine);
  readonly enLinea = this._enLinea.asReadonly();

  constructor() {
    window.addEventListener('online', () => this._enLinea.set(true));
    window.addEventListener('offline', () => this._enLinea.set(false));
  }
}
