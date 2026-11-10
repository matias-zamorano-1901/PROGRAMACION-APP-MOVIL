import { Component, ElementRef } from '@angular/core';
import { Router } from '@angular/router';
import { AnimacionesService } from '../services/animaciones.service';
import { Gasto, GastosService, EtapaInfo } from '../services/gastos.service';

@Component({
  selector: 'app-nuevo-gasto',
  templateUrl: './nuevo-gasto.page.html',
  styleUrls: ['./nuevo-gasto.page.scss'],
  standalone: false,
})
export class NuevoGastoPage {
  nombre = '';
  monto: number | string | null = null;
  fecha: Date | null = new Date();
  categoria = '';
  cuotas: number | string | null = 1;

  readonly hoy = new Date();
  errores: Record<string, string> = {};

  // Resultado tras guardar: en qué se transformó el gasto
  guardado: Gasto | null = null;
  etapaGuardada: EtapaInfo | null = null;

  constructor(
    private router: Router,
    private host: ElementRef<HTMLElement>,
    private animaciones: AnimacionesService,
    public gastos: GastosService,
  ) {}

  /** Artículo correcto para el mensaje: un huevo, una larva, una pupa... */
  get articulo(): string {
    return this.etapaGuardada?.clave === 'huevo' ? 'un' : 'una';
  }

  /** Monto de la cuota = monto / cuotas (se calcula solo). */
  get montoCuota(): number {
    const monto = Number(this.monto);
    const cuotas = Number(this.cuotas);
    if (!monto || !cuotas || monto <= 0 || cuotas < 1) {
      return 0;
    }
    return Math.round(monto / cuotas);
  }

  /** Etapa que tendría el gasto según el monto total (vista previa). */
  get vistaPrevia(): EtapaInfo | null {
    const monto = Number(this.monto);
    return monto > 0 ? this.gastos.infoEtapa(this.gastos.etapaDe(monto)) : null;
  }

  guardar(): void {
    const monto = Number(this.monto);
    const cuotas = Number(this.cuotas);
    const e: Record<string, string> = {};

    const nombre = (this.nombre ?? '').trim();
    if (nombre.length < 2 || nombre.length > 30) {
      e['nombre'] = 'Ingresa un nombre de 2 a 30 caracteres.';
    }
    if (!Number.isInteger(monto) || monto <= 0 || monto > 100000000) {
      e['monto'] = 'Ingresa un monto entero mayor a 0.';
    }
    if (!this.fecha) {
      e['fecha'] = 'Selecciona una fecha.';
    }
    if (!this.categoria) {
      e['categoria'] = 'Selecciona una categoría.';
    }
    if (!Number.isInteger(cuotas) || cuotas < 1 || cuotas > 48) {
      e['cuotas'] = 'Las cuotas deben ser un número entre 1 y 48.';
    }
    this.errores = e;

    if (Object.keys(e).length > 0) {
      this.animaciones.sacudir(this.host.nativeElement.querySelector('.formulario'));
      return;
    }

    this.guardado = this.gastos.agregar({
      nombre,
      monto,
      fecha: this.fecha as Date,
      categoria: this.categoria,
      cuotas,
    });
    this.etapaGuardada = this.gastos.infoEtapa(this.guardado.etapa);

    // Animación de transformación: el gasto "nace" como huevo, larva, pupa, obrera o reina
    setTimeout(() => {
      this.animaciones.rebotar(this.host.nativeElement.querySelector('.emoji-grande'));
    }, 50);
  }

  registrarOtro(): void {
    this.nombre = '';
    this.monto = null;
    this.fecha = new Date();
    this.categoria = '';
    this.cuotas = 1;
    this.errores = {};
    this.guardado = null;
    this.etapaGuardada = null;
  }

  irAlHormiguero(): void {
    this.registrarOtro();
    this.router.navigate(['/home']);
  }
}
