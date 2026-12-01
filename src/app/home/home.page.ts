import { Component, ElementRef, effect, inject, viewChild, viewChildren } from '@angular/core';
import { Router } from '@angular/router';
import { EtapaInfo, Gasto, infoEtapa } from '../models/gasto.model';
import { AnimacionesService } from '../services/animaciones.service';
import { RedService } from '../services/red.service';
import { SincronizacionService } from '../services/sincronizacion.service';
import { GastosStore } from '../stores/gastos.store';
import { PerfilStore } from '../stores/perfil.store';
import { SesionStore } from '../stores/sesion.store';

@Component({
  selector: 'app-home',
  templateUrl: 'home.page.html',
  styleUrls: ['home.page.scss'],
  standalone: false,
})
export class HomePage {
  private router = inject(Router);
  private animaciones = inject(AnimacionesService);

  readonly store = inject(GastosStore);
  readonly sesion = inject(SesionStore);
  readonly perfil = inject(PerfilStore);
  readonly sync = inject(SincronizacionService);
  readonly red = inject(RedService);

  /** Correo recibido desde el Login mediante NavigationExtras (si se llegó desde allí). */
  readonly correoRecibido: string = this.router.getCurrentNavigation()?.extras.state?.['correo'] ?? '';

  // Varias hormigas que salen una tras otra, para dar la sensación de una fila infinita
  readonly hormigas = [1, 2, 3, 4, 5];
  private hormigasRef = viewChildren<ElementRef<HTMLElement>>('hormiga');
  private tarjetaResumen = viewChild<ElementRef<HTMLElement>>('tarjetaResumen');
  private tarjetaApi = viewChild<ElementRef<HTMLElement>>('tarjetaApi');
  private recientesRef = viewChildren<ElementRef<HTMLElement>>('reciente');
  private animacionesHormigas: ({ destroy(): void } | null)[] = [];

  constructor() {
    // Las tarjetas "Últimos gastos" nacen cuando el Store cambia: se animan apenas existen.
    effect(() => {
      const nuevas = this.recientesRef();
      if (this.visible) this.animaciones.aparecer(nuevas);
    });
  }

  private visible = false;

  ionViewWillEnter(): void {
    // Sincroniza con la API cada vez que se entra al Home (si falla, usa lo guardado)
    this.sincronizar();
  }

  ionViewDidEnter(): void {
    this.visible = true;
    this.animaciones.aparecer([this.tarjetaResumen(), this.tarjetaApi(), ...this.recientesRef()]);
    // Reinicia las hormigas cada vez que se entra al Home
    this.detenerHormigas();
    this.hormigasRef().forEach((hormiga, i) => {
      this.animacionesHormigas.push(this.animaciones.caminar(hormiga, i * 1400));
    });
  }

  ionViewWillLeave(): void {
    this.visible = false;
    this.detenerHormigas();
  }

  private detenerHormigas(): void {
    this.animacionesHormigas.forEach(a => a?.destroy());
    this.animacionesHormigas = [];
  }

  info(g: Gasto): EtapaInfo {
    return infoEtapa(g.etapa);
  }

  textoEstado(): string {
    switch (this.sync.estado()) {
      case 'cargando': return 'Consultando…';
      case 'en-linea': return 'En línea';
      case 'sin-conexion': return 'Sin conexión';
      default: return 'Pendiente';
    }
  }

  sincronizar(): void {
    this.sync.sincronizar(this.store.lista());
  }

  async salir(): Promise<void> {
    await this.sesion.cerrar();
    this.perfil.limpiar();
    await this.router.navigateByUrl('/login', { replaceUrl: true });
  }
}
