import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'cl.duoc.elhormiguero',
  appName: 'El Hormiguero',
  webDir: 'www',
  server: {
    // La app corre en el celular con http://localhost y puede llamar a la API (http://IP:3000) sin bloqueo.
    androidScheme: 'http',
    cleartext: true,
  },
};

export default config;
