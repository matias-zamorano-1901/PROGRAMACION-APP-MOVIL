import { Component, ElementRef, inject, viewChild, viewChildren } from '@angular/core';
import { AnimacionesService } from '../services/animaciones.service';
import { GastosStore } from '../stores/gastos.store';

@Component({
  selector: 'app-resumen',
  templateUrl: './resumen.page.html',
  styleUrls: ['./resumen.page.scss'],
  standalone: false,
})
export class ResumenPage {
  private animaciones = inject(AnimacionesService);
  readonly store = inject(GastosStore);

  // Elementos de la vista (ViewChild como señal)
  private tarjetaNivel = viewChild<ElementRef<HTMLElement>>('tarjetaNivel');
  private tarjetaTotales = viewChild<ElementRef<HTMLElement>>('tarjetaTotales');
  private tarjetaHabitantes = viewChild<ElementRef<HTMLElement>>('tarjetaHabitantes');
  private categorias = viewChildren<ElementRef<HTMLElement>>('categoria');
  private reina = viewChild<ElementRef<HTMLElement>>('reina');

  /** Los totales se leen directo de las señales del Store: no hace falta "refrescar" a mano. */
  porcentaje(total: number): number {
    const general = this.store.totalGeneral();
    return general > 0 ? total / general : 0;
  }

  ionViewDidEnter(): void {
    this.animaciones.aparecer([
      this.tarjetaNivel(), this.tarjetaTotales(), ...this.categorias(), this.tarjetaHabitantes(),
    ]);
    this.animaciones.rebotar(this.reina());
  }
}
