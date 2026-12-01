import { CanDeactivateFn } from '@angular/router';

/** Las páginas con formulario implementan esta interfaz. */
export interface ConCambiosPendientes {
  puedeSalir(): boolean | Promise<boolean>;
}

/** Evita perder lo escrito: si hay cambios sin guardar, pide confirmación antes de salir. */
export const salirSinGuardarGuard: CanDeactivateFn<ConCambiosPendientes> = (pagina) =>
  pagina.puedeSalir();
