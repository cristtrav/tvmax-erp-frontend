import { HttpParams } from '@angular/common/http';
import { Component, OnInit } from '@angular/core';
import { EventoSeguridadDTO, ResumenEventosSeguridadDTO } from '@dto/evento-seguridad.dto';
import { LogsSeguridadService } from '@services/logs-seguridad.service';
import { Extra } from '@global-utils/extra';
import { IParametroFiltro } from '@global-utils/iparametrosfiltros.interface';
import { NzTableQueryParams } from 'ng-zorro-antd/table';
import { finalize, forkJoin } from 'rxjs';
import {
  ACCIONES_METODO_HTTP,
  CATEGORIAS_EVENTO_SEGURIDAD,
  SEVERIDADES_EVENTO_SEGURIDAD,
  TIPOS_EVENTO_SEGURIDAD
} from '../../etiquetas-eventos-seguridad';

interface FiltroRapido {
  etiqueta: string;
  params: IParametroFiltro;
}

@Component({
  selector: 'app-vista-logs-seguridad',
  templateUrl: './vista-logs-seguridad.component.html',
  styleUrls: ['./vista-logs-seguridad.component.scss']
})
export class VistaLogsSeguridadComponent implements OnInit {

  readonly tipos = TIPOS_EVENTO_SEGURIDAD;
  readonly categorias = CATEGORIAS_EVENTO_SEGURIDAD;
  readonly severidades = SEVERIDADES_EVENTO_SEGURIDAD;

  lstEventos: EventoSeguridadDTO[] = [];
  totalRegistros: number = 0;
  pageIndex: number = 1;
  pageSize: number = 10;
  sortStr: string | null = '-fechahora';
  tableLoading: boolean = false;

  textoBusqueda: string = '';
  private timerBusq: any;

  /** Filtros del drawer. */
  paramsFiltros: IParametroFiltro = {};
  cantFiltrosAplicados: number = 0;
  drawerFiltrosVisible: boolean = false;
  /** Filtro aplicado desde las tarjetas de resumen. */
  filtroRapido: FiltroRapido | null = null;

  periodoResumenHoras: number = 24;
  resumen: ResumenEventosSeguridadDTO | null = null;
  resumenLoading: boolean = false;

  eventoSelec: EventoSeguridadDTO | null = null;
  modalDetalleVisible: boolean = false;

  constructor(
    private logsSeguridadSrv: LogsSeguridadService
  ) { }

  ngOnInit(): void {
    this.cargarResumen();
  }

  recargar() {
    this.cargarDatos();
    this.cargarResumen();
  }

  cargarDatos() {
    this.tableLoading = true;
    const params = this.getHttpQueryParams();
    forkJoin({
      eventos: this.logsSeguridadSrv.get(params),
      total: this.logsSeguridadSrv.count(params)
    })
    .pipe(finalize(() => this.tableLoading = false))
    .subscribe({
      next: (resp) => {
        this.lstEventos = resp.eventos;
        this.totalRegistros = resp.total;
      },
      // HttpUtilsService ya notifica el error
      error: (e) => console.error('Error al cargar eventos de seguridad', e)
    });
  }

  cargarResumen() {
    this.resumenLoading = true;
    const desde = new Date(Date.now() - this.periodoResumenHoras * 60 * 60 * 1000);
    const params = new HttpParams().append('fechahoradesde', desde.toISOString());
    this.logsSeguridadSrv.getResumen(params)
      .pipe(finalize(() => this.resumenLoading = false))
      .subscribe({
        next: (resumen) => this.resumen = resumen,
        error: (e) => console.error('Error al cargar resumen de eventos de seguridad', e)
      });
  }

  getHttpQueryParams(): HttpParams {
    let params: HttpParams = new HttpParams();
    params = params.append('limit', `${this.pageSize}`);
    params = params.append('offset', `${(this.pageIndex - 1) * this.pageSize}`);
    if (this.sortStr) params = params.append('sort', this.sortStr);
    // El filtro rápido tiene prioridad sobre el mismo parámetro del drawer
    params = params.appendAll({ ...this.paramsFiltros, ...(this.filtroRapido?.params ?? {}) });
    if (this.textoBusqueda.trim().length !== 0) params = params.append('search', this.textoBusqueda.trim());
    return params;
  }

  onTableQueryParamsChange(p: NzTableQueryParams) {
    this.pageIndex = p.pageIndex;
    this.pageSize = p.pageSize;
    this.sortStr = Extra.buildSortString(p.sort);
    this.cargarDatos();
  }

  onParamsFiltrosChange(p: IParametroFiltro) {
    if (JSON.stringify(p) === JSON.stringify(this.paramsFiltros)) return;
    this.paramsFiltros = p;
    this.irPrimeraPagina();
  }

  onPeriodoResumenChange() {
    this.cargarResumen();
  }

  aplicarFiltroRapido(etiqueta: string, params: IParametroFiltro) {
    const desde = new Date(Date.now() - this.periodoResumenHoras * 60 * 60 * 1000);
    this.filtroRapido = {
      etiqueta: `${etiqueta} (${this.getEtiquetaPeriodo()})`,
      params: { ...params, fechahoradesde: desde.toISOString() }
    };
    this.irPrimeraPagina();
  }

  quitarFiltroRapido() {
    this.filtroRapido = null;
    this.irPrimeraPagina();
  }

  private irPrimeraPagina() {
    this.pageIndex = 1;
    this.cargarDatos();
  }

  getEtiquetaPeriodo(): string {
    if (this.periodoResumenHoras === 24) return 'últimas 24 h';
    return `últimos ${this.periodoResumenHoras / 24} días`;
  }

  limpiarBusqueda() {
    this.textoBusqueda = '';
    this.irPrimeraPagina();
  }

  buscar() {
    clearTimeout(this.timerBusq);
    this.timerBusq = setTimeout(() => this.irPrimeraPagina(), 300);
  }

  verDetalle(evento: EventoSeguridadDTO) {
    this.eventoSelec = evento;
    this.modalDetalleVisible = true;
  }

  cerrarDetalle() {
    this.modalDetalleVisible = false;
    this.eventoSelec = null;
  }

  getEtiquetaTipo(tipo: string): string {
    return this.tipos[tipo]?.etiqueta ?? tipo;
  }

  getAccion(evento: EventoSeguridadDTO): string {
    return (evento.metodo && ACCIONES_METODO_HTTP[evento.metodo]) ?? evento.metodo ?? '';
  }

  getNombreUsuario(e: { nombresusuario: string | null, apellidosusuario: string | null }): string {
    return [e.nombresusuario, e.apellidosusuario].filter(v => !!v).join(' ');
  }

  getTotalResumen(): number {
    return this.resumen?.porTipo.reduce((acc, t) => acc + t.cantidad, 0) ?? 0;
  }

  getDetalleJson(evento: EventoSeguridadDTO | null): string {
    return evento?.detalle ? JSON.stringify(evento.detalle, null, 2) : '';
  }
}
