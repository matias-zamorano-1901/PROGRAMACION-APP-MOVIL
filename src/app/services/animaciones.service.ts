import { Injectable } from '@angular/core';
import { AnimationController } from '@ionic/angular/lazy';

@Injectable({ providedIn: 'root' })
export class AnimacionesService {
  constructor(private animationCtrl: AnimationController) {}

  /** Animación 1: rebote (aparece creciendo y rebotando). */
  rebotar(elemento: Element | null): void {
    if (!elemento) return;
    this.animationCtrl.create()
      .addElement(elemento)
      .duration(800)
      .easing('ease-out')
      .keyframes([
        { offset: 0, transform: 'scale(0)', opacity: '0' },
        { offset: 0.5, transform: 'scale(1.4)', opacity: '1' },
        { offset: 0.75, transform: 'scale(0.9)', opacity: '1' },
        { offset: 1, transform: 'scale(1)', opacity: '1' },
      ])
      .play();
  }

  /** Animación 2: la hormiga cruza la pantalla de lado a lado, en bucle. */
  caminar(elemento: Element | null, retrasoMs = 0): { destroy(): void } | null {
    if (!elemento) return null;
    const animacion = this.animationCtrl.create()
      .addElement(elemento)
      .delay(retrasoMs)
      .duration(7000)
      .iterations(Infinity)
      .easing('linear')
      .fromTo('transform', 'translateX(-10vw)', 'translateX(100vw)');
    animacion.play();
    return animacion;
  }

  /** Animación 3: sacudida para errores de validación. */
  sacudir(elemento: Element | null): void {
    if (!elemento) return;
    this.animationCtrl.create()
      .addElement(elemento)
      .duration(400)
      .keyframes([
        { offset: 0, transform: 'translateX(0)' },
        { offset: 0.2, transform: 'translateX(-10px)' },
        { offset: 0.4, transform: 'translateX(10px)' },
        { offset: 0.6, transform: 'translateX(-10px)' },
        { offset: 0.8, transform: 'translateX(10px)' },
        { offset: 1, transform: 'translateX(0)' },
      ])
      .play();
  }

  /** Aparición suave de varios elementos (fade + subida). */
  aparecer(elementos: Element[] | NodeListOf<Element>): void {
    const lista = Array.from(elementos);
    if (lista.length === 0) return;
    this.animationCtrl.create()
      .addElement(lista)
      .duration(600)
      .easing('ease-out')
      .fromTo('opacity', '0', '1')
      .fromTo('transform', 'translateY(20px)', 'translateY(0)')
      .play();
  }
}
