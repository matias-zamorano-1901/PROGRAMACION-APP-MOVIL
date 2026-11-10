import { ChangeDetectorRef, Component, ElementRef, OnInit } from '@angular/core';
import { AlertController, ToastController } from '@ionic/angular/lazy';
import { AnimacionesService } from '../services/animaciones.service';
import { EtapaInfo, Gasto, GastosService } from '../services/gastos.service';

@Component({
  selector: 'app-mi-colonia',
  templateUrl: './mi-colonia.page.html',
  styleUrls: ['./mi-colonia.page.scss'],
  standalone: false,
})
export class MiColoniaPage implements OnInit {
  lista: Gasto[] = [];
  filtroCategoria = 'Todas';
  filtroEtapa = 'todas';

  constructor(
    private host: ElementRef<HTMLElement>,
    private animaciones: AnimacionesService,
    private toastCtrl: ToastController,
    private alertCtrl: AlertController,
    private cdr: ChangeDetectorRef,
    public gastos: GastosService,
  ) {}

  ngOnInit(): void {
    this.lista = this.gastos.todos();
  }

  ionViewWillEnter(): void {
    this.lista = this.gastos.todos();
    this.cdr.detectChanges();
  }

  ionViewDidEnter(): void {
    this.animar();
  }

  get filtrados(): Gasto[] {
    return this.lista.filter(g =>
      (this.filtroCategoria === 'Todas' || g.categoria === this.filtroCategoria) &&
      (this.filtroEtapa === 'todas' || g.etapa === this.filtroEtapa));
  }

  info(g: Gasto): EtapaInfo {
    return this.gastos.infoEtapa(g.etapa);
  }

  animar(): void {
    setTimeout(() => {
      this.animaciones.aparecer(this.host.nativeElement.querySelectorAll('.fila'));
    }, 30);
  }

  /** Pide confirmación antes de borrar un gasto ingresado por error. */
  async confirmarEliminar(g: Gasto): Promise<void> {
    const alerta = await this.alertCtrl.create({
      header: 'Eliminar gasto',
      message: `¿Quieres eliminar "${g.nombre}" por ${g.monto.toLocaleString('es-CL', { style: 'currency', currency: 'CLP' })}?`,
      buttons: [
        { text: 'Cancelar', role: 'cancel' },
        { text: 'Eliminar', role: 'destructive', handler: () => { this.eliminar(g); } },
      ],
    });
    await alerta.present();
  }

  async eliminar(g: Gasto): Promise<void> {
    this.gastos.eliminar(g.id);
    this.lista = this.gastos.todos();
    const toast = await this.toastCtrl.create({
      message: `"${g.nombre}" eliminado del hormiguero`,
      duration: 1800,
      position: 'bottom',
    });
    await toast.present();
  }
}
