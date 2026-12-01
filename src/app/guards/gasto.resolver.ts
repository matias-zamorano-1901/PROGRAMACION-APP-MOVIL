import { inject } from '@angular/core';
import { RedirectCommand, ResolveFn, Router } from '@angular/router';
import { Gasto } from '../models/gasto.model';
import { GastosStore } from '../stores/gastos.store';

/**
 * Antes de abrir /gasto/:id busca el gasto en el Store.
 * Si no existe (por ejemplo fue eliminado) vuelve a "Mi colonia".
 */
export const gastoResolver: ResolveFn<Gasto> = (route) => {
  const store = inject(GastosStore);
  const router = inject(Router);
  const gasto = store.porId(Number(route.paramMap.get('id')));
  return gasto ?? new RedirectCommand(router.parseUrl('/mi-colonia'));
};
