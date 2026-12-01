import { Injectable } from '@angular/core';
import { Camera, CameraResultType, CameraSource } from '@capacitor/camera';

/**
 * Plugin CÁMARA (@capacitor/camera).
 * Devuelve la foto como "data URL" para poder guardarla junto al gasto.
 * En el celular abre la cámara/galería; en el navegador usa la webcam
 * (con @ionic/pwa-elements) o el selector de archivos.
 */
@Injectable({ providedIn: 'root' })
export class CamaraService {
  /** Devuelve la foto (con su peso en KB) o null si la persona cancela o no hay permiso. */
  async tomarFoto(): Promise<{ dataUrl: string; kb: number } | null> {
    try {
      const foto = await Camera.getPhoto({
        quality: 60,
        width: 800,
        allowEditing: false,
        resultType: CameraResultType.DataUrl,
        source: CameraSource.Prompt,
        promptLabelHeader: 'Foto de la boleta',
        promptLabelPhoto: 'Elegir de la galería',
        promptLabelPicture: 'Tomar foto',
        promptLabelCancel: 'Cancelar',
      });
      if (!foto.dataUrl) return null;
      // peso aproximado de la imagen (base64 -> bytes), útil para revisar el rendimiento
      const kb = Math.round((foto.dataUrl.length * 0.75) / 1024);
      return { dataUrl: foto.dataUrl, kb };
    } catch {
      return null; // cancelado o sin permiso
    }
  }
}
