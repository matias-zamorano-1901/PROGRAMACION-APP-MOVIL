import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { IonicModule } from '@ionic/angular/lazy';

import { MiColoniaPageRoutingModule } from './mi-colonia-routing.module';

import { MiColoniaPage } from './mi-colonia.page';

@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    IonicModule,
    MiColoniaPageRoutingModule
  ],
  declarations: [MiColoniaPage]
})
export class MiColoniaPageModule {}
