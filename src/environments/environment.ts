// This file can be replaced during build by using the `fileReplacements` array.
// `ng build` replaces `environment.ts` with `environment.prod.ts`.
// The list of file replacements can be found in `angular.json`.

export const environment = {
  production: false,
  /** Dirección de la API REST propia (json-server) cuando la app corre en el navegador. */
  apiUrl: 'http://localhost:3000',
  /** Dirección de la API dentro de Android: 10.0.2.2 es el computador visto desde el emulador. En un teléfono real, usar la IP del computador (ej. http://192.168.1.23:3000). */
  apiUrlAndroid: 'http://10.0.2.2:3000',
};

/*
 * For easier debugging in development mode, you can import the following file
 * to ignore zone related error stack frames such as `zone.run`, `zoneDelegate.invokeTask`.
 *
 * This import should be commented out in production mode because it will have a negative impact
 * on performance if an error is thrown.
 */
// import 'zone.js/plugins/zone-error';  // Included with Angular CLI.
