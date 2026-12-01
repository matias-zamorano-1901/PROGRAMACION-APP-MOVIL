import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';

import { PerfilPage } from './perfil.page';
import { salirSinGuardarGuard } from '../guards/salir-sin-guardar.guard';

const routes: Routes = [
  {
    path: '',
    component: PerfilPage,
    canDeactivate: [salirSinGuardarGuard]
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class PerfilPageRoutingModule {}
