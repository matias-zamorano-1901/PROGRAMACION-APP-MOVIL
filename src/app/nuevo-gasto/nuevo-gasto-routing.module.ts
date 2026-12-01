import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';

import { NuevoGastoPage } from './nuevo-gasto.page';
import { salirSinGuardarGuard } from '../guards/salir-sin-guardar.guard';

const routes: Routes = [
  {
    path: '',
    component: NuevoGastoPage,
    canDeactivate: [salirSinGuardarGuard]
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class NuevoGastoPageRoutingModule {}
