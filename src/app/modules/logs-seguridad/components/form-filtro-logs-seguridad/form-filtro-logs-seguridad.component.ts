import { HttpParams } from '@angular/common/http';
import { Component, EventEmitter, OnInit, Output } from '@angular/core';
import { UsuarioDTO } from '@dto/usuario.dto';
import { UsuariosService } from '@services/usuarios.service';
import { SesionService } from '@services/sesion.service';
import { HttpErrorResponseHandlerService } from '@services/http-utils/http-error-response-handler.service';
import { IParametroFiltro } from '@global-utils/iparametrosfiltros.interface';
import { CATEGORIAS_EVENTO_SEGURIDAD, SEVERIDADES_EVENTO_SEGURIDAD, TIPOS_EVENTO_SEGURIDAD } from '../../etiquetas-eventos-seguridad';

/** Funcionalidad USUARIOS.CONSULTAR: sin ella no se carga la lista de usuarios (evita un 403 innecesario). */
const ID_FUNC_CONSULTAR_USUARIOS = 120;

@Component({
  selector: 'app-form-filtro-logs-seguridad',
  templateUrl: './form-filtro-logs-seguridad.component.html',
  styleUrls: ['./form-filtro-logs-seguridad.component.scss']
})
export class FormFiltroLogsSeguridadComponent implements OnInit {

  @Output()
  paramsFiltrosChange: EventEmitter<IParametroFiltro> = new EventEmitter();
  @Output()
  cantFiltrosChange: EventEmitter<number> = new EventEmitter();

  readonly lstCategorias = Object.entries(CATEGORIAS_EVENTO_SEGURIDAD).map(([valor, c]) => ({ valor, etiqueta: c?.etiqueta ?? valor }));
  readonly lstSeveridades = Object.entries(SEVERIDADES_EVENTO_SEGURIDAD).map(([valor, s]) => ({ valor, etiqueta: s?.etiqueta ?? valor }));
  readonly lstTipos = Object.entries(TIPOS_EVENTO_SEGURIDAD).map(([valor, t]) => ({ valor, etiqueta: t?.etiqueta ?? valor }));

  puedeConsultarUsuarios: boolean = false;
  lstUsuarios: UsuarioDTO[] = [];

  idUsuarioSelec: number | null = null;
  fechaHoraDesde: Date | null = null;
  fechaHoraHasta: Date | null = null;
  categoriasSelec: string[] = [];
  severidadesSelec: string[] = [];
  tiposSelec: string[] = [];
  ip: string = '';
  private timerIp: any;

  constructor(
    private usuariosSrv: UsuariosService,
    private sesionSrv: SesionService,
    private httpErrorHandler: HttpErrorResponseHandlerService
  ) { }

  ngOnInit(): void {
    this.puedeConsultarUsuarios = this.sesionSrv.permisos.has(ID_FUNC_CONSULTAR_USUARIOS);
    if (this.puedeConsultarUsuarios) this.cargarUsuarios();
  }

  cargarUsuarios() {
    const params: HttpParams = new HttpParams().append('sort', '+nombres');
    this.usuariosSrv.get(params).subscribe({
      next: (usuarios) => this.lstUsuarios = usuarios,
      error: (e) => {
        console.error('Error al cargar usuarios', e);
        this.httpErrorHandler.handle(e);
      }
    });
  }

  private getParametrosFiltros(): IParametroFiltro {
    const par: IParametroFiltro = {};
    if (this.idUsuarioSelec) par['idusuario'] = this.idUsuarioSelec;
    if (this.fechaHoraDesde) par['fechahoradesde'] = this.fechaHoraDesde.toISOString();
    if (this.fechaHoraHasta) par['fechahorahasta'] = this.fechaHoraHasta.toISOString();
    if (this.categoriasSelec.length) par['categoria'] = this.categoriasSelec;
    if (this.severidadesSelec.length) par['severidad'] = this.severidadesSelec;
    if (this.tiposSelec.length) par['tipo'] = this.tiposSelec;
    if (this.ip.trim()) par['ip'] = this.ip.trim();
    return par;
  }

  private getCantFiltros(): number {
    let cant = 0;
    if (this.idUsuarioSelec) cant++;
    if (this.fechaHoraDesde) cant++;
    if (this.fechaHoraHasta) cant++;
    if (this.categoriasSelec.length) cant++;
    if (this.severidadesSelec.length) cant++;
    if (this.tiposSelec.length) cant++;
    if (this.ip.trim()) cant++;
    return cant;
  }

  limpiarFiltroUsuario() { this.idUsuarioSelec = null; this.onParamsFiltroChange(); }
  limpiarFiltrosFechaHora() { this.fechaHoraDesde = null; this.fechaHoraHasta = null; this.onParamsFiltroChange(); }
  limpiarFiltroCategoria() { this.categoriasSelec = []; this.onParamsFiltroChange(); }
  limpiarFiltroSeveridad() { this.severidadesSelec = []; this.onParamsFiltroChange(); }
  limpiarFiltroTipo() { this.tiposSelec = []; this.onParamsFiltroChange(); }
  limpiarFiltroIp() { this.ip = ''; this.onParamsFiltroChange(); }

  limpiarTodo() {
    this.idUsuarioSelec = null;
    this.fechaHoraDesde = null;
    this.fechaHoraHasta = null;
    this.categoriasSelec = [];
    this.severidadesSelec = [];
    this.tiposSelec = [];
    this.ip = '';
    this.onParamsFiltroChange();
  }

  onIpChange() {
    clearTimeout(this.timerIp);
    this.timerIp = setTimeout(() => this.onParamsFiltroChange(), 400);
  }

  onParamsFiltroChange() {
    this.cantFiltrosChange.emit(this.getCantFiltros());
    this.paramsFiltrosChange.emit(this.getParametrosFiltros());
  }

  disabledStartDate = (startValue: Date): boolean => {
    if (!startValue || !this.fechaHoraHasta) return false;
    return startValue.getTime() > this.fechaHoraHasta.getTime();
  };

  disabledEndDate = (endValue: Date): boolean => {
    if (!endValue || !this.fechaHoraDesde) return false;
    const fd: Date = new Date(this.fechaHoraDesde.getTime());
    fd.setDate(fd.getDate() - 1);
    return endValue.getTime() <= fd.getTime();
  };
}
