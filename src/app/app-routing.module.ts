import { NgModule } from '@angular/core';
import { PreloadAllModules, RouterModule, Routes } from '@angular/router';
import { authGuard } from './guards/auth.guard';

const routes: Routes = [
  // Ruta pública
  {
    path: 'login',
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
    path: 'perfil',
    canActivate: [authGuard],
    loadChildren: () => import('./perfil/perfil.module').then(m => m.PerfilPageModule),
  },

  // Redirecciones: la app parte en el Login y cualquier ruta desconocida vuelve a él
  {
    path: '',
    redirectTo: 'login',
    pathMatch: 'full',
  },
  {
    path: '**',
    redirectTo: 'login',
  },
];

@NgModule({
  imports: [
    RouterModule.forRoot(routes, { preloadingStrategy: PreloadAllModules })
  ],
  exports: [RouterModule]
})
export class AppRoutingModule { }
