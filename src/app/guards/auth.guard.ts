import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { SesionStore } from '../stores/sesion.store';

/**
 * Protege las rutas privadas. Lee la sesión desde el STORAGE (persistencia),
 * así que funciona aunque se recargue la página o se vuelva a abrir la app.
 * Sin sesión -> redirige al Login.
 */
export const authGuard: CanActivateFn = async () => {
  const sesion = inject(SesionStore);
  const router = inject(Router);
  return (await sesion.leerSesion()) ? true : router.createUrlTree(['/login']);
};

/** Guard inverso: si ya hay sesión, el Login no se muestra y se va al Home. */
export const sinSesionGuard: CanActivateFn = async () => {
  const sesion = inject(SesionStore);
  const router = inject(Router);
  return (await sesion.leerSesion()) ? router.createUrlTree(['/home']) : true;
};
