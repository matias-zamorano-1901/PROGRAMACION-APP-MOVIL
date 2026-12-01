import { Component, inject } from '@angular/core';
import { Router } from '@angular/router';
import { SesionStore } from '../stores/sesion.store';

/** Página 404: se muestra cuando se escribe una dirección que no existe. */
@Component({
  selector: 'app-no-encontrada',
  templateUrl: './no-encontrada.page.html',
  styleUrls: ['./no-encontrada.page.scss'],
  standalone: false,
})
export class NoEncontradaPage {
  private router = inject(Router);
  private sesion = inject(SesionStore);

  /** Dirección que se intentó abrir. */
  readonly direccion = this.router.url;

  async volver(): Promise<void> {
    // El Home está protegido: si no hay sesión, el Route Guard lleva al Login.
    await this.router.navigateByUrl(this.sesion.activa() ? '/home' : '/login', { replaceUrl: true });
  }
}
