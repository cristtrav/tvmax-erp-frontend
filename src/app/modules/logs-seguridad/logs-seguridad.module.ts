import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { NzBreadCrumbModule } from 'ng-zorro-antd/breadcrumb';
import { NzTableModule } from 'ng-zorro-antd/table';
import { NzToolTipModule } from 'ng-zorro-antd/tooltip';
import { NzGridModule } from 'ng-zorro-antd/grid';
import { NzDescriptionsModule } from 'ng-zorro-antd/descriptions';
import { NzTagModule } from 'ng-zorro-antd/tag';
import { NzDrawerModule } from 'ng-zorro-antd/drawer';
import { NzBadgeModule } from 'ng-zorro-antd/badge';
import { NzInputModule } from 'ng-zorro-antd/input';
import { NzButtonModule } from 'ng-zorro-antd/button';
import { NzSelectModule } from 'ng-zorro-antd/select';
import { NzDatePickerModule } from 'ng-zorro-antd/date-picker';
import { NzModalModule } from 'ng-zorro-antd/modal';
import { NzCardModule } from 'ng-zorro-antd/card';
import { NzRadioModule } from 'ng-zorro-antd/radio';
import { NzEmptyModule } from 'ng-zorro-antd/empty';
import { IconsProviderModule } from 'src/app/icons-provider.module';
import { WorkspaceLayoutModule } from '@shared/workspace-layout';
import { LogsSeguridadRoutingModule } from './logs-seguridad-routing.module';
import { VistaLogsSeguridadComponent } from './pages/vista-logs-seguridad/vista-logs-seguridad.component';
import { FormFiltroLogsSeguridadComponent } from './components/form-filtro-logs-seguridad/form-filtro-logs-seguridad.component';

@NgModule({
  declarations: [
    VistaLogsSeguridadComponent,
    FormFiltroLogsSeguridadComponent
  ],
  imports: [
    CommonModule,
    FormsModule,
    RouterModule,
    LogsSeguridadRoutingModule,
    IconsProviderModule,
    WorkspaceLayoutModule,
    NzBreadCrumbModule,
    NzTableModule,
    NzToolTipModule,
    NzGridModule,
    NzDescriptionsModule,
    NzTagModule,
    NzDrawerModule,
    NzBadgeModule,
    NzInputModule,
    NzButtonModule,
    NzSelectModule,
    NzDatePickerModule,
    NzModalModule,
    NzCardModule,
    NzRadioModule,
    NzEmptyModule
  ]
})
export class LogsSeguridadModule { }
