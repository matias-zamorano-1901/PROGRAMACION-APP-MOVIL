import { LOCALE_ID, NgModule, inject, provideAppInitializer } from '@angular/core';
import { registerLocaleData } from '@angular/common';
import { provideHttpClient, withInterceptorsFromDi } from '@angular/common/http';
import localeEsCl from '@angular/common/locales/es-CL';
import { BrowserModule } from '@angular/platform-browser';
import { RouteReuseStrategy } from '@angular/router';

import { IonicModule, IonicRouteStrategy } from '@ionic/angular/lazy';
import { IonicStorageModule } from '@ionic/storage-angular';

import { AppComponent } from './app.component';
import { AppRoutingModule } from './app-routing.module';
import { AppInicioService } from './services/app-inicio.service';

registerLocaleData(localeEsCl);

@NgModule({
  declarations: [AppComponent],
  imports: [
    BrowserModule,
    IonicModule.forRoot(),
    // Persistencia clave-valor (IndexedDB en el navegador, almacenamiento nativo en el celular)
    IonicStorageModule.forRoot({ name: '__hormiguero' }),
    AppRoutingModule,
  ],
  providers: [
    { provide: LOCALE_ID, useValue: 'es-CL' },
    { provide: RouteReuseStrategy, useClass: IonicRouteStrategy },
    // Cliente HTTP para consumir la API REST
    provideHttpClient(withInterceptorsFromDi()),
    // Antes de mostrar la primera pantalla: prepara la persistencia y carga los Stores
    provideAppInitializer(() => inject(AppInicioService).iniciar()),
  ],
  bootstrap: [AppComponent],
})
export class AppModule {}
