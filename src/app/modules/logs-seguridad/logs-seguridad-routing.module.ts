import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { VistaLogsSeguridadComponent } from './pages/vista-logs-seguridad/vista-logs-seguridad.component';

const routes: Routes = [
  { path: '', component: VistaLogsSeguridadComponent }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class LogsSeguridadRoutingModule { }
