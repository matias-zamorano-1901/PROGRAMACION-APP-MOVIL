import { ChangeDetectorRef, Component, ElementRef, OnInit } from '@angular/core';
import { AnimacionesService } from '../services/animaciones.service';
import { GastosService } from '../services/gastos.service';

@Component({
  selector: 'app-resumen',
  templateUrl: './resumen.page.html',
  styleUrls: ['./resumen.page.scss'],
  standalone: false,
})
export class ResumenPage implements OnInit {
  categorias: { nombre: string; emoji: string; total: number; cantidad: number }[] = [];
  totalGeneral = 0;
  totalMes = 0;
  cantidad = 0;
  nivel = { nombre: '', puntos: 0, siguiente: null as number | null, progreso: 0 };
  conteo = { huevo: 0, larva: 0, pupa: 0, obrera: 0, reina: 0 };

  constructor(
    private host: ElementRef<HTMLElement>,
    private animaciones: AnimacionesService,
    private cdr: ChangeDetectorRef,
    public gastos: GastosService,
  ) {}

  ngOnInit(): void {
    this.actualizar();
  }

  ionViewWillEnter(): void {
    this.actualizar();
    this.cdr.detectChanges();
  }

  private actualizar(): void {
    this.categorias = this.gastos.totalPorCategoria();
    this.totalGeneral = this.gastos.totalGeneral();
    this.totalMes = this.gastos.totalMes();
    this.cantidad = this.gastos.todos().length;
    this.nivel = this.gastos.nivel();
    this.conteo = this.gastos.contarPorEtapa();
  }

  ionViewDidEnter(): void {
    this.animaciones.aparecer(this.host.nativeElement.querySelectorAll('.tarjeta'));
    this.animaciones.rebotar(this.host.nativeElement.querySelector('.reina'));
  }

  porcentaje(total: number): number {
    return this.totalGeneral > 0 ? total / this.totalGeneral : 0;
  }
}
