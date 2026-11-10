import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';

import { MiColoniaPage } from './mi-colonia.page';

const routes: Routes = [
  {
    path: '',
    component: MiColoniaPage
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class MiColoniaPageRoutingModule {}
