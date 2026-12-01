import { Component, ElementRef, effect, inject, signal, viewChild } from '@angular/core';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { AlertController, ToastController } from '@ionic/angular/lazy';
import { EtapaInfo, Gasto, etapaDe, infoEtapa } from '../models/gasto.model';
import { ConCambiosPendientes } from '../guards/salir-sin-guardar.guard';
import { AnimacionesService } from '../services/animaciones.service';
import { CamaraService } from '../services/camara.service';
import { Coordenadas, UbicacionService } from '../services/ubicacion.service';
import { GastosStore } from '../stores/gastos.store';
import { enteroEntre, fechaEntre, primerMensaje, textoEntre } from '../validators/validadores';

@Component({
  selector: 'app-nuevo-gasto',
  templateUrl: './nuevo-gasto.page.html',
  styleUrls: ['./nuevo-gasto.page.scss'],
  standalone: false,
})
export class NuevoGastoPage implements ConCambiosPendientes {
  private router = inject(Router);
  private animaciones = inject(AnimacionesService);
  private alertCtrl = inject(AlertController);
  private toastCtrl = inject(ToastController);
  private camara = inject(CamaraService);
  private ubicacionSrv = inject(UbicacionService);

  readonly store = inject(GastosStore);

  // Elementos de la vista (ViewChild como señal)
  private formulario = viewChild<ElementRef<HTMLElement>>('formulario');
  private emojiGrande = viewChild<ElementRef<HTMLElement>>('emojiGrande');

  readonly hoy = new Date();
  private readonly desde = new Date(2000, 0, 1);

  /**
   * ESTADOS ESPERADOS del formulario:
   *  - Inicial: nombre y monto vacíos, fecha de hoy, cuotas = 1, sin errores.
   *  - Escribiendo: el mensaje de error aparece apenas se escribe algo inválido.
   *  - Válido: borde verde y vista previa de la etapa (huevo, larva, pupa...).
   *  - Guardar con errores: se marcan todos los campos y el formulario se sacude.
   *  - Guardar correcto: se muestra la tarjeta "Nació un/una ..." con rebote.
   */
  readonly form = new FormGroup({
    nombre: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required, textoEntre(2, 30)],
    }),
    monto: new FormControl<number | null>(null, [Validators.required, enteroEntre(1, 100000000)]),
    fecha: new FormControl<Date | null>(new Date(), [Validators.required, fechaEntre(this.desde, this.hoy)]),
    categoria: new FormControl('', { nonNullable: true, validators: [Validators.required] }),
    cuotas: new FormControl<number | null>(1, [Validators.required, enteroEntre(1, 48)]),
  });

  // Plugins del dispositivo
  readonly foto = signal<string | null>(null);
  readonly ubicacion = signal<Coordenadas | null>(null);
  readonly ubicando = signal(false);
  readonly fotoKb = signal<number | null>(null);
  readonly ubicacionMs = signal<number | null>(null);
  readonly errorUbicacion = signal('');

  // Resultado tras guardar: en qué se transformó el gasto
  readonly guardado = signal<Gasto | null>(null);
  readonly guardando = signal(false);

  constructor() {
    // El emoji del resultado vive dentro de un *ngIf: se anima apenas Angular lo crea
    effect(() => {
      const emoji = this.emojiGrande();
      if (emoji) this.animaciones.rebotar(emoji);
    });
  }

  get etapaGuardada(): EtapaInfo | null {
    const g = this.guardado();
    return g ? infoEtapa(g.etapa) : null;
  }

  /** Artículo correcto para el mensaje: un huevo, una larva, una pupa... */
  get articulo(): string {
    return this.guardado()?.etapa === 'huevo' ? 'un' : 'una';
  }

  /** Monto de la cuota = monto / cuotas (se calcula solo). */
  get montoCuota(): number {
    const monto = Number(this.form.controls.monto.value);
    const cuotas = Number(this.form.controls.cuotas.value);
    if (!monto || !cuotas || monto <= 0 || cuotas < 1) return 0;
    return Math.round(monto / cuotas);
  }

  /** Etapa que tendría el gasto según el monto total (vista previa). */
  get vistaPrevia(): EtapaInfo | null {
    const monto = Number(this.form.controls.monto.value);
    return monto > 0 && this.form.controls.monto.valid ? infoEtapa(etapaDe(monto)) : null;
  }

  /** Validación inmediata: el campo se marca como "tocado" apenas se escribe. */
  tocar(campo: keyof typeof this.form.controls): void {
    this.form.controls[campo].markAsTouched();
  }

  errorNombre(): string {
    return primerMensaje(this.form.controls.nombre, {
      required: 'El nombre del gasto es obligatorio.',
      corto: 'Escribe al menos 2 caracteres.',
      largo: 'El nombre no puede superar los 30 caracteres.',
    });
  }

  errorMonto(): string {
    return primerMensaje(this.form.controls.monto, {
      required: 'El monto es obligatorio.',
      entero: 'Escribe un número entero, sin puntos ni decimales.',
      minimo: 'El monto debe ser mayor a 0.',
      maximo: 'El monto no puede superar $100.000.000.',
    });
  }

  errorFecha(): string {
    return primerMensaje(this.form.controls.fecha, {
      required: 'Selecciona la fecha del gasto.',
      futura: 'La fecha no puede ser posterior a hoy.',
      matDatepickerMax: 'La fecha no puede ser posterior a hoy.',
      antigua: 'La fecha es demasiado antigua.',
      fecha: 'La fecha no es válida.',
    });
  }

  errorCategoria(): string {
    return primerMensaje(this.form.controls.categoria, {
      required: 'Selecciona una categoría.',
    });
  }

  errorCuotas(): string {
    return primerMensaje(this.form.controls.cuotas, {
      required: 'Indica las cuotas (1 si es al contado).',
      entero: 'Las cuotas deben ser un número entero.',
      minimo: 'Mínimo 1 cuota.',
      maximo: 'Máximo 48 cuotas.',
    });
  }

  // ---------- Plugins ----------
  async adjuntarFoto(): Promise<void> {
    const foto = await this.camara.tomarFoto();
    if (foto) {
      this.foto.set(foto.dataUrl);
      this.fotoKb.set(foto.kb);
    }
  }

  quitarFoto(): void {
    this.foto.set(null);
    this.fotoKb.set(null);
  }

  async agregarUbicacion(): Promise<void> {
    this.ubicando.set(true);
    this.errorUbicacion.set('');
    const res = await this.ubicacionSrv.obtener();
    this.ubicando.set(false);
    if (res.coords) {
      this.ubicacion.set(res.coords);
      this.ubicacionMs.set(res.ms ?? null);
    } else {
      this.errorUbicacion.set(res.error ?? 'No se pudo obtener la ubicación.');
    }
  }

  quitarUbicacion(): void {
    this.ubicacion.set(null);
    this.ubicacionMs.set(null);
  }

  // ---------- Guardar ----------
  async guardar(): Promise<void> {
    this.form.markAllAsTouched();
    if (this.form.invalid) {
      this.animaciones.sacudir(this.formulario());
      return;
    }

    const v = this.form.getRawValue();
    const coords = this.ubicacion();
    this.guardando.set(true);
    const gasto = await this.store.agregar({
      nombre: v.nombre,
      monto: Number(v.monto),
      fecha: v.fecha as Date,
      categoria: v.categoria,
      cuotas: Number(v.cuotas),
      foto: this.foto() ?? undefined,
      lat: coords?.lat,
      lng: coords?.lng,
    });
    this.guardando.set(false);
    this.guardado.set(gasto);
  }

  registrarOtro(): void {
    this.form.reset({ nombre: '', monto: null, fecha: new Date(), categoria: '', cuotas: 1 });
    this.foto.set(null);
    this.fotoKb.set(null);
    this.ubicacion.set(null);
    this.ubicacionMs.set(null);
    this.errorUbicacion.set('');
    this.guardado.set(null);
  }

  async irAlHormiguero(): Promise<void> {
    this.registrarOtro();
    await this.router.navigate(['/home']);
  }

  // ---------- Route Guard (canDeactivate) ----------
  async puedeSalir(): Promise<boolean> {
    const hayCambios = !this.guardado() && (this.form.dirty || !!this.foto() || !!this.ubicacion());
    if (!hayCambios) return true;

    return new Promise<boolean>(async resolver => {
      const alerta = await this.alertCtrl.create({
        header: 'Gasto sin guardar',
        message: 'Si sales ahora se perderá lo que escribiste. ¿Quieres salir igual?',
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
