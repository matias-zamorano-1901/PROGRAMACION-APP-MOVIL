import { Injectable } from '@angular/core';
import { Capacitor } from '@capacitor/core';
import { Geolocation } from '@capacitor/geolocation';

export interface Coordenadas {
  lat: number;
  lng: number;
}

/**
 * Plugin GEOLOCALIZACIÓN (@capacitor/geolocation).
 * Obtiene la posición actual para registrar dónde se hizo el gasto.
 */
@Injectable({ providedIn: 'root' })
export class UbicacionService {
  /** Devuelve las coordenadas o un texto con el motivo del error. */
  async obtener(): Promise<{ coords?: Coordenadas; error?: string; ms?: number }> {
    const inicio = performance.now();
    try {
      if (Capacitor.isNativePlatform()) {
        const permiso = await Geolocation.requestPermissions();
        if (permiso.location === 'denied') {
          return { error: 'Permiso de ubicación denegado.' };
        }
      }
      const pos = await Geolocation.getCurrentPosition({ enableHighAccuracy: false, timeout: 10000 });
      return {
        coords: { lat: pos.coords.latitude, lng: pos.coords.longitude },
        ms: Math.round(performance.now() - inicio),   // medición de rendimiento
      };
    } catch {
      return { error: 'No se pudo obtener la ubicación. Revisa el permiso del navegador.' };
    }
  }

  /** Enlace a OpenStreetMap para ver el punto en un mapa. */
  enlaceMapa(c: Coordenadas): string {
    return `https://www.openstreetmap.org/?mlat=${c.lat}&mlon=${c.lng}#map=17/${c.lat}/${c.lng}`;
  }
}
