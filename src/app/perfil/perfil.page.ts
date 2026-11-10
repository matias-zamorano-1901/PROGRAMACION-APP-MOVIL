import { Component, ElementRef } from '@angular/core';
import { Router } from '@angular/router';
import { ToastController } from '@ionic/angular/lazy';
import { AnimacionesService } from '../services/animaciones.service';
import { GastosService, aISO } from '../services/gastos.service';
import { PerfilService } from '../services/perfil.service';

@Component({
  selector: 'app-perfil',
  templateUrl: './perfil.page.html',
  styleUrls: ['./perfil.page.scss'],
  standalone: false,
})
export class PerfilPage {
  correo = '';
  nombre = '';
  ocupacion = '';
  cumpleanos: Date | null = null;

  readonly hoy = new Date();
  readonly minimo = new Date(1900, 0, 1);
  errores: Record<string, string> = {};

  constructor(
    private router: Router,
    private host: ElementRef<HTMLElement>,
    private animaciones: AnimacionesService,
    private toastCtrl: ToastController,
    private gastos: GastosService,
    private perfiles: PerfilService,
  ) {}

  ionViewWillEnter(): void {
    this.correo = this.gastos.usuario;
    const perfil = this.perfiles.obtener(this.correo);
    this.nombre = perfil.nombre;
    this.ocupacion = perfil.ocupacion;
    if (perfil.cumpleanos) {
      const [y, m, d] = perfil.cumpleanos.split('-').map(Number);
      this.cumpleanos = new Date(y, m - 1, d);
    } else {
      this.cumpleanos = null;
    }
    this.errores = {};
  }

  ionViewDidEnter(): void {
    this.animaciones.aparecer(this.host.nativeElement.querySelectorAll('.tarjeta'));
  }

  get inicial(): string {
    return (this.nombre.trim() || this.correo || '?').charAt(0).toUpperCase();
  }

  get edad(): number | null {
    if (!this.cumpleanos) return null;
    let edad = this.hoy.getFullYear() - this.cumpleanos.getFullYear();
    const aunNoCumple =
      this.hoy.getMonth() < this.cumpleanos.getMonth() ||
      (this.hoy.getMonth() === this.cumpleanos.getMonth() && this.hoy.getDate() < this.cumpleanos.getDate());
    if (aunNoCumple) edad--;
    return edad;
  }

  get esCumpleanos(): boolean {
    return !!this.cumpleanos &&
      this.cumpleanos.getDate() === this.hoy.getDate() &&
      this.cumpleanos.getMonth() === this.hoy.getMonth();
  }

  async guardar(): Promise<void> {
    const e: Record<string, string> = {};
    const nombre = this.nombre.trim().replace(/\s+/g, ' ');
    const ocupacion = this.ocupacion.trim().replace(/\s+/g, ' ');

    if (nombre.length < 2 || nombre.length > 40) {
      e['nombre'] = 'El nombre debe tener entre 2 y 40 caracteres.';
    } else if (!/^[A-Za-zÁÉÍÓÚÜÑáéíóúüñ]+(?:[ '-][A-Za-zÁÉÍÓÚÜÑáéíóúüñ]+)*$/.test(nombre)) {
      e['nombre'] = 'El nombre solo puede tener letras y espacios.';
    }

    if (ocupacion.length < 2 || ocupacion.length > 40) {
      e['ocupacion'] = 'La ocupación debe tener entre 2 y 40 caracteres.';
    }

    if (!this.cumpleanos) {
      e['cumpleanos'] = 'Selecciona tu fecha de cumpleaños.';
    } else if (this.cumpleanos > this.hoy || this.cumpleanos < this.minimo) {
      e['cumpleanos'] = 'La fecha de cumpleaños no es válida.';
    }

    this.errores = e;
    if (Object.keys(e).length > 0) {
      this.animaciones.sacudir(this.host.nativeElement.querySelector('.formulario'));
      return;
    }

    this.nombre = nombre;
    this.ocupacion = ocupacion;
    this.perfiles.guardar(this.correo, {
      nombre,
      ocupacion,
      cumpleanos: aISO(this.cumpleanos as Date),
    });

    const toast = await this.toastCtrl.create({
      message: 'Perfil guardado',
      duration: 1500,
      position: 'bottom',
    });
    await toast.present();
  }

  cerrarSesion(): void {
    this.gastos.usuario = '';
    this.router.navigateByUrl('/login', { replaceUrl: true });
  }
}
