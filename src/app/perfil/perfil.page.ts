import { Component, ElementRef, inject, signal, viewChild } from '@angular/core';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { AlertController, ToastController } from '@ionic/angular/lazy';
import { aISO } from '../models/gasto.model';
import { ConCambiosPendientes } from '../guards/salir-sin-guardar.guard';
import { AnimacionesService } from '../services/animaciones.service';
import { GastosDbService } from '../services/gastos-db.service';
import { SincronizacionService } from '../services/sincronizacion.service';
import { PerfilStore } from '../stores/perfil.store';
import { SesionStore } from '../stores/sesion.store';
import { fechaEntre, primerMensaje, soloLetras, textoEntre } from '../validators/validadores';

@Component({
  selector: 'app-perfil',
  templateUrl: './perfil.page.html',
  styleUrls: ['./perfil.page.scss'],
  standalone: false,
})
export class PerfilPage implements ConCambiosPendientes {
  private router = inject(Router);
  private animaciones = inject(AnimacionesService);
  private toastCtrl = inject(ToastController);
  private alertCtrl = inject(AlertController);

  readonly sesion = inject(SesionStore);
  readonly perfilStore = inject(PerfilStore);
  readonly sync = inject(SincronizacionService);
  readonly bd = inject(GastosDbService);

  private formulario = viewChild<ElementRef<HTMLElement>>('formulario');
  private tarjetaCabecera = viewChild<ElementRef<HTMLElement>>('tarjetaCabecera');
  private tarjetaPruebas = viewChild<ElementRef<HTMLElement>>('tarjetaPruebas');

  readonly hoy = new Date();
  readonly minimo = new Date(1900, 0, 1);
  readonly guardando = signal(false);

  /**
   * ESTADOS ESPERADOS del formulario:
   *  - Inicial: se cargan los datos guardados (o vacío la primera vez), sin errores.
   *  - Escribiendo: errores inmediatos (solo letras, 2 a 40 caracteres).
   *  - Guardar con errores: se marcan los campos y el formulario se sacude.
   *  - Guardar correcto: aviso "Perfil guardado" y el formulario queda sin cambios pendientes.
   */
  readonly form = new FormGroup({
    nombre: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required, textoEntre(2, 40), soloLetras()],
    }),
    ocupacion: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required, textoEntre(2, 40)],
    }),
    cumpleanos: new FormControl<Date | null>(null, [Validators.required, fechaEntre(this.minimo, this.hoy)]),
  });

  ionViewWillEnter(): void {
    const p = this.perfilStore.perfil();
    let fecha: Date | null = null;
    if (p.cumpleanos) {
      const [y, m, d] = p.cumpleanos.split('-').map(Number);
      fecha = new Date(y, m - 1, d);
    }
    this.form.reset({ nombre: p.nombre, ocupacion: p.ocupacion, cumpleanos: fecha });
  }

  ionViewDidEnter(): void {
    this.animaciones.aparecer([this.tarjetaCabecera(), this.tarjetaPruebas()]);
  }

  get inicial(): string {
    return (this.form.controls.nombre.value.trim() || this.sesion.usuario() || '?').charAt(0).toUpperCase();
  }

  get edad(): number | null {
    const cumple = this.form.controls.cumpleanos.value;
    if (!cumple || this.form.controls.cumpleanos.invalid) return null;
    let edad = this.hoy.getFullYear() - cumple.getFullYear();
    const aunNoCumple =
      this.hoy.getMonth() < cumple.getMonth() ||
      (this.hoy.getMonth() === cumple.getMonth() && this.hoy.getDate() < cumple.getDate());
    if (aunNoCumple) edad--;
    return edad;
  }

  get esCumpleanos(): boolean {
    const cumple = this.form.controls.cumpleanos.value;
    return !!cumple && cumple.getDate() === this.hoy.getDate() && cumple.getMonth() === this.hoy.getMonth();
  }

  tocar(campo: 'nombre' | 'ocupacion' | 'cumpleanos'): void {
    this.form.controls[campo].markAsTouched();
  }

  errorNombre(): string {
    return primerMensaje(this.form.controls.nombre, {
      required: 'El nombre es obligatorio.',
      corto: 'Escribe al menos 2 caracteres.',
      largo: 'El nombre no puede superar los 40 caracteres.',
      letras: 'El nombre solo puede tener letras y espacios.',
    });
  }

  errorOcupacion(): string {
    return primerMensaje(this.form.controls.ocupacion, {
      required: 'La ocupación es obligatoria.',
      corto: 'Escribe al menos 2 caracteres.',
      largo: 'La ocupación no puede superar los 40 caracteres.',
    });
  }

  errorCumpleanos(): string {
    return primerMensaje(this.form.controls.cumpleanos, {
      required: 'Selecciona tu fecha de cumpleaños.',
      futura: 'La fecha no puede ser posterior a hoy.',
      matDatepickerMax: 'La fecha no puede ser posterior a hoy.',
      antigua: 'La fecha de cumpleaños no es válida.',
      matDatepickerMin: 'La fecha de cumpleaños no es válida.',
      fecha: 'La fecha de cumpleaños no es válida.',
    });
  }

  async guardar(): Promise<void> {
    this.form.markAllAsTouched();
    if (this.form.invalid) {
      this.animaciones.sacudir(this.formulario());
      return;
    }

    const v = this.form.getRawValue();
    const nombre = v.nombre.trim().replace(/\s+/g, ' ');
    const ocupacion = v.ocupacion.trim().replace(/\s+/g, ' ');

    this.guardando.set(true);
    await this.perfilStore.guardar({
      nombre,
      ocupacion,
      cumpleanos: aISO(v.cumpleanos as Date),
    });
    this.guardando.set(false);
    this.form.patchValue({ nombre, ocupacion });
    this.form.markAsPristine();

    const toast = await this.toastCtrl.create({
      message: 'Perfil guardado',
      duration: 1500,
      position: 'bottom',
    });
    await toast.present();
  }

  async cambiarSimulacion(valor: boolean): Promise<void> {
    await this.sync.cambiarSimulacion(valor);
  }

  async cerrarSesion(): Promise<void> {
    this.form.markAsPristine();
    await this.sesion.cerrar();
    this.perfilStore.limpiar();
    await this.router.navigateByUrl('/login', { replaceUrl: true });
  }

  // ---------- Route Guard (canDeactivate) ----------
  async puedeSalir(): Promise<boolean> {
    if (!this.sesion.activa() || !this.form.dirty) return true;

    return new Promise<boolean>(async resolver => {
      const alerta = await this.alertCtrl.create({
        header: 'Cambios sin guardar',
        message: 'Modificaste tu perfil y no lo guardaste. ¿Quieres salir igual?',
        buttons: [
          { text: 'Seguir editando', role: 'cancel', handler: () => resolver(false) },
          { text: 'Salir', role: 'destructive', handler: () => resolver(true) },
        ],
        backdropDismiss: false,
      });
      await alerta.present();
    });
  }
}
