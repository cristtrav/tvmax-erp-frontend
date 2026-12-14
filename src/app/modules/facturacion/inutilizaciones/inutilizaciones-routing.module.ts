import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { VistaInutilizacionesComponent } from './pages/vista-inutilizaciones/vista-inutilizaciones.component';

const routes: Routes = [
  { path: '', component: VistaInutilizacionesComponent }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class InutilizacionesRoutingModule { }
