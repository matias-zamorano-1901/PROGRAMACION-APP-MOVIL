import { Component, ElementRef } from '@angular/core';
import { NavigationExtras, Router } from '@angular/router';
import { AnimacionesService } from '../services/animaciones.service';
import { GastosService } from '../services/gastos.service';

/**
 * CUENTAS DE PRUEBA
 */
const CUENTAS_PRUEBA = [
  { correo: 'hormiga@demo.cl', contrasena: 'Hormiga2026!' },
];

@Component({
  selector: 'app-login',
  templateUrl: './login.page.html',
  styleUrls: ['./login.page.scss'],
  standalone: false,
})
export class LoginPage {
  correo = '';
  contrasena = '';
  intentado = false;
  errorCorreo = '';
  errorContrasena = '';
  mensajeGeneral = '';

  
  readonly cuentaPrueba = CUENTAS_PRUEBA[0];

  constructor(
    private router: Router,
    private host: ElementRef<HTMLElement>,
    private animaciones: AnimacionesService,
    private gastos: GastosService,
  ) {}

  ionViewWillEnter(): void {
    this.correo = '';
    this.contrasena = '';
    this.intentado = false;
    this.errorCorreo = '';
    this.errorContrasena = '';
    this.mensajeGeneral = '';
  }

  ionViewDidEnter(): void {
    this.animaciones.rebotar(this.host.nativeElement.querySelector('.logo'));
  }

  ingresar(): void {
    this.intentado = true;
    this.mensajeGeneral = '';
    this.errorCorreo = this.validarCorreo();
    this.errorContrasena = this.validarContrasena();

    if (this.errorCorreo || this.errorContrasena) {
      this.animaciones.sacudir(this.host.nativeElement.querySelector('.caja'));
      return;
    }

    const correo = this.correo.trim().toLowerCase();

    
    const valida = CUENTAS_PRUEBA.some(c => c.correo === correo && c.contrasena === this.contrasena);
    if (!valida) {
      this.mensajeGeneral = 'El correo o la contraseña no coinciden.';
      this.animaciones.sacudir(this.host.nativeElement.querySelector('.caja'));
      return;
    }

    this.gastos.usuario = correo;

    const extras: NavigationExtras = {
      state: { correo },
      replaceUrl: true, 
    };
    this.router.navigate(['/home'], extras);
  }

  private validarCorreo(): string {
    const correo = this.correo.trim().toLowerCase();

    if (correo.length === 0) {
      return 'El correo es obligatorio.';
    }
    if (correo.length > 100) {
      return 'El correo no puede superar los 100 caracteres.';
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(correo) || correo.includes('..')) {
      return 'Ingresa un correo con formato válido, por ejemplo nombre@dominio.cl';
    }
    return '';
  }

  private validarContrasena(): string {
    const clave = this.contrasena;

    if (clave.length === 0) {
      return 'La contraseña es obligatoria.';
    }
    if (clave.length < 8 || clave.length > 20) {
      return 'La contraseña debe tener entre 8 y 20 caracteres.';
    }
    if (/\s/.test(clave)) {
      return 'La contraseña no puede contener espacios.';
    }
    if (!/[A-Z]/.test(clave)) {
      return 'La contraseña debe incluir al menos una mayúscula.';
    }
    if (!/[a-z]/.test(clave)) {
      return 'La contraseña debe incluir al menos una minúscula.';
    }
    if (!/[0-9]/.test(clave)) {
      return 'La contraseña debe incluir al menos un número.';
    }
    if (!/[!@#$%&*?]/.test(clave)) {
      return 'La contraseña debe incluir al menos un símbolo: ! @ # $ % & * ?';
    }
    return '';
  }
}
