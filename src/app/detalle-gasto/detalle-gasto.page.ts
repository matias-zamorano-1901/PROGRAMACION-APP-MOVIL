import { Component, ElementRef, computed, inject, signal, viewChild } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { AlertController, ToastController } from '@ionic/angular/lazy';
import { Gasto, emojiCategoria, infoEtapa } from '../models/gasto.model';
import { AnimacionesService } from '../services/animaciones.service';
import { SincronizacionService } from '../services/sincronizacion.service';
import { UbicacionService } from '../services/ubicacion.service';
import { GastosStore } from '../stores/gastos.store';

@Component({
  selector: 'app-detalle-gasto',
  templateUrl: './detalle-gasto.page.html',
  styleUrls: ['./detalle-gasto.page.scss'],
  standalone: false,
})
export class DetalleGastoPage {
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private animaciones = inject(AnimacionesService);
  private toastCtrl = inject(ToastController);
  private alertCtrl = inject(AlertController);
  private ubicacionSrv = inject(UbicacionService);

  readonly store = inject(GastosStore);
  readonly sync = inject(SincronizacionService);

  private emoji = viewChild<ElementRef<HTMLElement>>('emoji');

  /** Gasto entregado por el Resolver de la ruta /gasto/:id */
  readonly gasto = signal<Gasto | null>(null);
  readonly etapa = computed(() => {
    const g = this.gasto();
    return g ? infoEtapa(g.etapa) : null;
  });
  /** true si la API ya tiene este gasto. */
  readonly respaldado = computed(() => {
    const g = this.gasto();
    return !!g && this.sync.idsRemotos().has(g.id);
  });
  readonly mensajeApi = signal('');

  readonly categoriaEmoji = computed(() => emojiCategoria(this.gasto()?.categoria ?? ''));

  readonly enlaceMapa = computed(() => {
    const g = this.gasto();
    return g && g.lat !== undefined && g.lng !== undefined
      ? this.ubicacionSrv.enlaceMapa({ lat: g.lat, lng: g.lng })
      : '';
  });

  constructor() {
    this.route.data.subscribe(data => this.gasto.set(data['gasto'] ?? null));
  }

  ionViewDidEnter(): void {
    this.animaciones.rebotar(this.emoji());
  }

  /** Update: envía a la API (PATCH) los datos actuales de este gasto. */
  actualizarEnApi(): void {
    const g = this.gasto();
    if (!g) return;
    this.sync.actualizar(g, mensaje => this.mensajeApi.set(mensaje));
  }

  async confirmarEliminar(): Promise<void> {
    const g = this.gasto();
    if (!g) return;
    const alerta = await this.alertCtrl.create({
      header: 'Eliminar gasto',
      message: `¿Quieres eliminar "${g.nombre}"?`,
      buttons: [
        { text: 'Cancelar', role: 'cancel' },
        { text: 'Eliminar', role: 'destructive', handler: () => { void this.eliminar(g); } },
      ],
    });
    await alerta.present();
  }

  private async eliminar(g: Gasto): Promise<void> {
    await this.store.eliminar(g.id);
    const toast = await this.toastCtrl.create({
      message: `"${g.nombre}" eliminado del hormiguero`,
      duration: 1800,
      position: 'bottom',
    });
    await toast.present();
    await this.router.navigate(['/mi-colonia'], { replaceUrl: true });
  }
}
