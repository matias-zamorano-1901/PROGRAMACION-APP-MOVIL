import { NgModule } from '@angular/core';
import { PreloadAllModules, RouterModule, Routes } from '@angular/router';
import { authGuard, sinSesionGuard } from './guards/auth.guard';
import { gastoResolver } from './guards/gasto.resolver';

const routes: Routes = [
  // Ruta pública (si ya hay sesión guardada, se salta directo al Home)
  {
    path: 'login',
    canActivate: [sinSesionGuard],
    loadChildren: () => import('./login/login.module').then(m => m.LoginPageModule),
  },

  // Rutas privadas (requieren sesión iniciada)
  {
    path: 'home',
    canActivate: [authGuard],
    loadChildren: () => import('./home/home.module').then(m => m.HomePageModule),
  },
  {
    path: 'nuevo-gasto',
    canActivate: [authGuard],
    loadChildren: () => import('./nuevo-gasto/nuevo-gasto.module').then(m => m.NuevoGastoPageModule),
  },
  {
    path: 'mi-colonia',
    canActivate: [authGuard],
    loadChildren: () => import('./mi-colonia/mi-colonia.module').then(m => m.MiColoniaPageModule),
  },
  {
    path: 'resumen',
    canActivate: [authGuard],
    loadChildren: () => import('./resumen/resumen.module').then(m => m.ResumenPageModule),
  },
  {
    // Ruta con parámetro + Resolver: busca el gasto en el Store antes de abrir la página
    path: 'gasto/:id',
    canActivate: [authGuard],
    resolve: { gasto: gastoResolver },
    loadChildren: () => import('./detalle-gasto/detalle-gasto.module').then(m => m.DetalleGastoPageModule),
  },
  {
    path: 'perfil',
    canActivate: [authGuard],
    loadChildren: () => import('./perfil/perfil.module').then(m => m.PerfilPageModule),
  },

  // La app parte en el Login
  {
    path: '',
    redirectTo: 'login',
    pathMatch: 'full',
  },
  // Cualquier otra dirección muestra la página 404 (con botón para volver al Home)
  {
    path: '**',
    loadChildren: () => import('./no-encontrada/no-encontrada.module').then(m => m.NoEncontradaPageModule),
  },
];

@NgModule({
  imports: [
    RouterModule.forRoot(routes, { preloadingStrategy: PreloadAllModules })
  ],
  exports: [RouterModule]
})
export class AppRoutingModule { }
