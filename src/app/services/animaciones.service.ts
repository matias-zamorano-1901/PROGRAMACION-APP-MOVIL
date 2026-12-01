import { ElementRef, Injectable } from '@angular/core';
import { AnimationController } from '@ionic/angular/lazy';

/** Las animaciones reciben el elemento (o su ElementRef de un ViewChild), nunca un selector. */
export type Objetivo = Element | ElementRef<Element> | null | undefined;

function aElemento(objetivo: Objetivo): Element | null {
  if (!objetivo) return null;
  return objetivo instanceof ElementRef ? objetivo.nativeElement : objetivo;
}

/**
 * Servicio de animaciones Ionic (AnimationController).
 * Importante: las páginas llaman a estos métodos cuando el elemento YA existe:
 *   - en los hooks de Ionic (ionViewDidEnter), o
 *   - cuando un ViewChild/viewChild entrega el elemento (effect).
 * Así no hace falta setTimeout ni document.querySelector.
 */
@Injectable({ providedIn: 'root' })
export class AnimacionesService {
  constructor(private animationCtrl: AnimationController) {}

  /** Animación 1: rebote (aparece creciendo y rebotando). */
  rebotar(objetivo: Objetivo): void {
    const elemento = aElemento(objetivo);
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
  caminar(objetivo: Objetivo, retrasoMs = 0): { destroy(): void } | null {
    const elemento = aElemento(objetivo);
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
  sacudir(objetivo: Objetivo): void {
    const elemento = aElemento(objetivo);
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
  aparecer(objetivos: readonly Objetivo[]): void {
    const lista = objetivos.map(aElemento).filter((e): e is Element => e !== null);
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
