import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { IonicModule } from '@ionic/angular/lazy';

import { DetalleGastoPageRoutingModule } from './detalle-gasto-routing.module';

import { DetalleGastoPage } from './detalle-gasto.page';

@NgModule({
  imports: [
    CommonModule,
    IonicModule,
    DetalleGastoPageRoutingModule
  ],
  declarations: [DetalleGastoPage]
})
export class DetalleGastoPageModule {}
