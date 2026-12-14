import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { NzBreadCrumbModule } from 'ng-zorro-antd/breadcrumb';
import { NzTableModule } from 'ng-zorro-antd/table';
import { NzToolTipModule } from 'ng-zorro-antd/tooltip';
import { NzGridModule } from 'ng-zorro-antd/grid';
import { NzTagModule } from 'ng-zorro-antd/tag';
import { NzInputModule } from 'ng-zorro-antd/input';
import { NzButtonModule } from 'ng-zorro-antd/button';
import { NzSelectModule } from 'ng-zorro-antd/select';
import { NzModalModule } from 'ng-zorro-antd/modal';
import { NzAlertModule } from 'ng-zorro-antd/alert';
import { NzDropDownModule } from 'ng-zorro-antd/dropdown';
import { NzMenuModule } from 'ng-zorro-antd/menu';
import { NzNotificationModule } from 'ng-zorro-antd/notification';
import { NzTypographyModule } from 'ng-zorro-antd/typography';
import { IconsProviderModule } from 'src/app/icons-provider.module';
import { WorkspaceLayoutModule } from '@shared/workspace-layout';
import { InutilizacionesRoutingModule } from './inutilizaciones-routing.module';
import { VistaInutilizacionesComponent } from './pages/vista-inutilizaciones/vista-inutilizaciones.component';

@NgModule({
  declarations: [
    VistaInutilizacionesComponent
  ],
  imports: [
    CommonModule,
    FormsModule,
    RouterModule,
    InutilizacionesRoutingModule,
    IconsProviderModule,
    WorkspaceLayoutModule,
    NzBreadCrumbModule,
    NzTableModule,
    NzToolTipModule,
    NzGridModule,
    NzTagModule,
    NzInputModule,
    NzButtonModule,
    NzSelectModule,
    NzModalModule,
    NzAlertModule,
    NzDropDownModule,
    NzMenuModule,
    NzNotificationModule,
    NzTypographyModule
  ]
})
export class InutilizacionesModule { }
