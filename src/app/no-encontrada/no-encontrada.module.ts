import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Routes } from '@angular/router';
import { IonicModule } from '@ionic/angular/lazy';

import { NoEncontradaPage } from './no-encontrada.page';

const routes: Routes = [{ path: '', component: NoEncontradaPage }];

@NgModule({
  imports: [CommonModule, IonicModule, RouterModule.forChild(routes)],
  declarations: [NoEncontradaPage],
})
export class NoEncontradaPageModule {}
