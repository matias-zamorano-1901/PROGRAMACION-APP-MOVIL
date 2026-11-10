import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { GastosService } from '../services/gastos.service';

/**
 * Protege las rutas privadas: si no hay sesión iniciada (correo guardado),
 * redirige al Login. Así no se puede entrar escribiendo la URL directamente.
 */
export const authGuard: CanActivateFn = () => {
  const gastos = inject(GastosService);
  const router = inject(Router);
  return gastos.usuario ? true : router.createUrlTree(['/login']);
};
