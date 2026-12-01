import { Component, ElementRef, inject, signal, viewChild } from '@angular/core';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { NavigationExtras, Router } from '@angular/router';
import { AnimacionesService } from '../services/animaciones.service';
import { PerfilStore } from '../stores/perfil.store';
import { SesionStore } from '../stores/sesion.store';
import {
  REQUISITOS_CLAVE, contrasenaFuerte, correoValido, primerMensaje,
} from '../validators/validadores';

/**
 * CUENTAS DE PRUEBA (solo para desarrollo y evaluación).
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
  private router = inject(Router);
  private animaciones = inject(AnimacionesService);
  private sesion = inject(SesionStore);
  private perfil = inject(PerfilStore);

  // Elementos de la vista (ViewChild como señal): nunca se busca con querySelector
  private logo = viewChild<ElementRef<HTMLElement>>('logo');
  private caja = viewChild<ElementRef<HTMLElement>>('caja');

  readonly cuentaPrueba = CUENTAS_PRUEBA[0];
  readonly requisitos = REQUISITOS_CLAVE;
  readonly mensajeGeneral = signal('');
  readonly ingresando = signal(false);

  /**
   * ESTADOS ESPERADOS del formulario:
   *  - Inicial: vacío, sin errores, solo el texto de ayuda.
   *  - Escribiendo: el error aparece de inmediato (se marca "touched" al teclear).
   *  - Campo válido: borde verde.  Campo inválido: borde rojo + mensaje de la condición que falta.
   *  - Enviar con errores: se marcan todos los campos y la caja se sacude.
   */
  readonly form = new FormGroup({
    correo: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required, Validators.maxLength(100), correoValido()],
    }),
    contrasena: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required, contrasenaFuerte()],
    }),
  });

  ionViewWillEnter(): void {
    this.form.reset({ correo: '', contrasena: '' });
    this.mensajeGeneral.set('');
  }

  ionViewDidEnter(): void {
    this.animaciones.rebotar(this.logo());
  }

  /** Marca el campo como tocado apenas la persona escribe (validación inmediata). */
  tocar(campo: 'correo' | 'contrasena'): void {
    this.form.controls[campo].markAsTouched();
    this.mensajeGeneral.set('');
  }

  errorCorreo(): string {
    return primerMensaje(this.form.controls.correo, {
      required: 'El correo es obligatorio.',
      maxlength: 'El correo no puede superar los 100 caracteres.',
      formato: 'Falta un correo con formato válido, por ejemplo nombre@dominio.cl',
    });
  }

  errorContrasena(): string {
    const c = this.form.controls.contrasena;
    if (c.hasError('required')) return 'La contraseña es obligatoria.';
    const faltan: string[] = c.getError('clave') ?? [];
    const textos = this.requisitos.filter(r => faltan.includes(r.id)).map(r => r.texto.toLowerCase());
    return textos.length ? `Falta: ${textos.join(', ')}.` : '';
  }

  cumple(id: string): boolean {
    const r = this.requisitos.find(x => x.id === id);
    return !!r && r.cumple(this.form.controls.contrasena.value);
  }

  async ingresar(): Promise<void> {
    this.mensajeGeneral.set('');
    this.form.markAllAsTouched();

    if (this.form.invalid) {
      this.animaciones.sacudir(this.caja());
      return;
    }

    const { correo, contrasena } = this.form.getRawValue();
    const correoLimpio = correo.trim().toLowerCase();

    const valida = CUENTAS_PRUEBA.some(c => c.correo === correoLimpio && c.contrasena === contrasena);
    if (!valida) {
      this.mensajeGeneral.set('El correo o la contraseña no coinciden.');
      this.animaciones.sacudir(this.caja());
      return;
    }

    this.ingresando.set(true);
    await this.sesion.iniciar(correoLimpio);   // guarda la sesión en Storage
    await this.perfil.hidratar();              // carga el perfil de esta cuenta
    this.ingresando.set(false);

    const extras: NavigationExtras = {
      state: { correo: correoLimpio },
      replaceUrl: true, // el Login no queda en el historial
    };
    await this.router.navigate(['/home'], extras);
  }
}
