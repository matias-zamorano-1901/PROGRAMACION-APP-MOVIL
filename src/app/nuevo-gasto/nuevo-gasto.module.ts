import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule } from '@angular/forms';

import { IonicModule } from '@ionic/angular/lazy';

import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { provideNativeDateAdapter } from '@angular/material/core';

import { NuevoGastoPageRoutingModule } from './nuevo-gasto-routing.module';

import { NuevoGastoPage } from './nuevo-gasto.page';

@NgModule({
  imports: [
    CommonModule,
    ReactiveFormsModule,
    IonicModule,
    MatDatepickerModule,
    MatFormFieldModule,
    MatInputModule,
    NuevoGastoPageRoutingModule
  ],
  providers: [provideNativeDateAdapter()],
  declarations: [NuevoGastoPage]
})
export class NuevoGastoPageModule {}
