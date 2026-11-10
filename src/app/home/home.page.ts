import { ChangeDetectorRef, Component, ElementRef } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { AnimacionesService } from '../services/animaciones.service';
import { Gasto, GastosService, EtapaInfo } from '../services/gastos.service';
import { PerfilService } from '../services/perfil.service';

@Component({
  selector: 'app-home',
  templateUrl: 'home.page.html',
  styleUrls: ['home.page.scss'],
  standalone: false,
})
export class HomePage {
  usuario = '';   // correo de la sesión
  nombre = '';    // nombre para el saludo
  totalHoy = 0;
  totalMes = 0;
  conteo = { huevo: 0, larva: 0, pupa: 0, obrera: 0, reina: 0 };
  recientes: Gasto[] = [];
  // Varias hormigas que salen una tras otra, para dar la sensación de una fila infinita
  readonly hormigas = [1, 2, 3, 4, 5];
  private animacionesHormigas: ({ destroy(): void } | null)[] = [];

  constructor(
    private router: Router,
    private route: ActivatedRoute,
    private host: ElementRef<HTMLElement>,
    private animaciones: AnimacionesService,
    private cdr: ChangeDetectorRef,
    private perfiles: PerfilService,
    public gastos: GastosService,
  ) {
    // Recibe el correo enviado desde el Login mediante NavigationExtras
    this.route.queryParams.subscribe(() => {
      const state = this.router.getCurrentNavigation()?.extras.state;
      if (state?.['correo']) {
        this.usuario = state['correo'];
      }
    });
  }

  ionViewWillEnter(): void {
    if (!this.usuario) {
      this.usuario = this.gastos.usuario;
    }
    if (!this.usuario) {
      this.router.navigate(['/login'], { replaceUrl: true });
      return;
    }
    this.nombre = this.perfiles.nombreCorto(this.usuario);
    this.totalHoy = this.gastos.totalHoy();
    this.totalMes = this.gastos.totalMes();
    this.conteo = this.gastos.contarPorEtapa();
    this.recientes = this.gastos.todos().slice(0, 3);
    this.cdr.detectChanges();
  }

  ionViewDidEnter(): void {
    const raiz = this.host.nativeElement;
    this.animaciones.aparecer(raiz.querySelectorAll('.tarjeta'));
    // Reinicia la hormiga cada vez que se entra al Home
    this.detenerHormigas();
    raiz.querySelectorAll('.hormiga').forEach((hormiga, i) => {
      this.animacionesHormigas.push(this.animaciones.caminar(hormiga, i * 1400));
    });
  }

  ionViewWillLeave(): void {
    this.detenerHormigas();
  }

  private detenerHormigas(): void {
    this.animacionesHormigas.forEach(a => a?.destroy());
    this.animacionesHormigas = [];
  }

  info(g: Gasto): EtapaInfo {
    return this.gastos.infoEtapa(g.etapa);
  }

  salir(): void {
    this.gastos.usuario = '';
    this.usuario = '';
    this.router.navigateByUrl('/login', { replaceUrl: true });
  }
}
