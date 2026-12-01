import { platformBrowserDynamic } from '@angular/platform-browser-dynamic';
import { defineCustomElements } from '@ionic/pwa-elements/loader';
import { JeepSqlite } from 'jeep-sqlite/dist/components/jeep-sqlite';

import { AppModule } from './app/app.module';

// Permite usar la cámara (webcam) del Capacitor Camera cuando la app corre en el navegador
defineCustomElements(window);

// SQLite en el navegador: el componente <jeep-sqlite> corre SQLite compilado a WebAssembly.
// (En el celular no se usa: ahí SQLite es nativo.)
customElements.define('jeep-sqlite', JeepSqlite);
const sqliteWeb = document.createElement('jeep-sqlite');
sqliteWeb.setAttribute('autosave', 'true');
document.body.appendChild(sqliteWeb);

platformBrowserDynamic().bootstrapModule(AppModule)
  .catch(err => console.log(err));
