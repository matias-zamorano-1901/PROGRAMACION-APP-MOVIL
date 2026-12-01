import { Component, ElementRef, computed, effect, inject, signal, viewChildren } from '@angular/core';
import { Router } from '@angular/router';
import { AlertController, ToastController } from '@ionic/angular/lazy';
import { EtapaInfo, Gasto, emojiCategoria, infoEtapa } from '../models/gasto.model';
import { AnimacionesService } from '../services/animaciones.service';
import { GastosStore } from '../stores/gastos.store';

@Component({
  selector: 'app-mi-colonia',
  templateUrl: './mi-colonia.page.html',
  styleUrls: ['./mi-colonia.page.scss'],
  standalone: false,
})
export class MiColoniaPage {
  private router = inject(Router);
  private animaciones = inject(AnimacionesService);
  private toastCtrl = inject(ToastController);
  private alertCtrl = inject(AlertController);

  readonly store = inject(GastosStore);

  readonly filtroCategoria = signal('Todas');
  readonly filtroEtapa = signal('todas');

  /** Lista filtrada: se recalcula sola cuando cambia el Store o algún filtro. */
  readonly filtrados = computed(() =>
    this.store.lista().filter(g =>
      (this.filtroCategoria() === 'Todas' || g.categoria === this.filtroCategoria()) &&
      (this.filtroEtapa() === 'todas' || g.etapa === this.filtroEtapa())));

  // Las filas se obtienen con viewChildren: se animan cuando Angular ya las creó
  private filas = viewChildren('fila', { read: ElementRef });
  private visible = false;

  constructor() {
    effect(() => {
      const filas = this.filas();
      if (this.visible) this.animaciones.aparecer(filas);
    });
  }

  ionViewDidEnter(): void {
    this.visible = true;
    this.animaciones.aparecer(this.filas());
  }

  ionViewWillLeave(): void {
    this.visible = false;
  }

  info(g: Gasto): EtapaInfo {
    return infoEtapa(g.etapa);
  }

  emojiCategoria(nombre: string): string {
    return emojiCategoria(nombre);
  }

  ver(g: Gasto): void {
    void this.router.navigate(['/gasto', g.id]);
  }

  /** Pide confirmación antes de borrar un gasto ingresado por error. */
  async confirmarEliminar(g: Gasto, evento: Event): Promise<void> {
    evento.stopPropagation(); // el botón está dentro de una fila clicable
    const alerta = await this.alertCtrl.create({
      header: 'Eliminar gasto',
      message: `¿Quieres eliminar "${g.nombre}" por ${g.monto.toLocaleString('es-CL', { style: 'currency', currency: 'CLP' })}?`,
      buttons: [
        { text: 'Cancelar', role: 'cancel' },
        { text: 'Eliminar', role: 'destructive', handler: () => { void this.eliminar(g); } },
      ],
    });
    await alerta.present();
  }

  async eliminar(g: Gasto): Promise<void> {
    await this.store.eliminar(g.id);
    const toast = await this.toastCtrl.create({
      message: `"${g.nombre}" eliminado del hormiguero`,
      duration: 1800,
      position: 'bottom',
    });
    await toast.present();
  }
}
