import { Injectable } from '@angular/core';

export interface Perfil {
  nombre: string;
  ocupacion: string;
  cumpleanos: string; // formato yyyy-MM-dd
}

@Injectable({ providedIn: 'root' })
export class PerfilService {
  private clave(correo: string): string {
    return 'hormiguero_perfil_' + correo.trim().toLowerCase();
  }

  obtener(correo: string): Perfil {
    try {
      const guardado = localStorage.getItem(this.clave(correo));
      if (guardado) {
        return { nombre: '', ocupacion: '', cumpleanos: '', ...JSON.parse(guardado) } as Perfil;
      }
    } catch { /* sin almacenamiento disponible */ }
    return { nombre: '', ocupacion: '', cumpleanos: '' };
  }

  guardar(correo: string, perfil: Perfil): void {
    try {
      localStorage.setItem(this.clave(correo), JSON.stringify(perfil));
    } catch { /* sin almacenamiento disponible */ }
  }

  /** Nombre para saludar: primer nombre del perfil o, si no hay, la parte del correo antes de la @. */
  nombreCorto(correo: string): string {
    const nombre = this.obtener(correo).nombre.trim();
    return nombre ? nombre.split(' ')[0] : correo.split('@')[0];
  }
}
