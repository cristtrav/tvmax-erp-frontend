import { HttpParams } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { InutilizacionDTO, ResultadoComunicacionDTO, ResumenTalonarioInutilizacionDTO } from '@dto/facturacion/inutilizacion.dto';
import { environment } from '@environments/environment';
import { HttpUtilsService } from '@services/http-utils/http-utils.service';
import { AppSettings } from '@util/app-settings';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class InutilizacionesService {

  private readonly url: string = `${environment.apiURL}/inutilizaciones`;

  constructor(
    private httpUtils: HttpUtilsService
  ) { }

  get(params: HttpParams): Observable<InutilizacionDTO[]> {
    return this.httpUtils.get(this.url, AppSettings.getHttpOptionsAuthWithParams(params));
  }

  count(params: HttpParams): Observable<number> {
    return this.httpUtils.get(`${this.url}/total`, AppSettings.getHttpOptionsAuthWithParams(params));
  }

  getResumenTalonarios(): Observable<ResumenTalonarioInutilizacionDTO[]> {
    return this.httpUtils.get(`${this.url}/talonarios`, AppSettings.getHttpOptionsAuth());
  }

  escanear(idtalonario?: number): Observable<InutilizacionDTO[]> {
    const body = idtalonario != null ? { idtalonario } : {};
    return this.httpUtils.post(`${this.url}/escanear`, body, AppSettings.getHttpOptionsAuth());
  }

  editarMotivo(id: number, motivo: string): Observable<InutilizacionDTO> {
    return this.httpUtils.put(`${this.url}/${id}`, { motivo }, AppSettings.getHttpOptionsAuth());
  }

  comunicar(id: number): Observable<ResultadoComunicacionDTO> {
    return this.httpUtils.post(`${this.url}/${id}/comunicar`, null, AppSettings.getHttpOptionsAuth());
  }

  descartar(id: number, observacion: string): Observable<InutilizacionDTO> {
    return this.httpUtils.post(`${this.url}/${id}/descartar`, { observacion }, AppSettings.getHttpOptionsAuth());
  }

  getXml(id: number): Observable<Blob> {
    return this.httpUtils.get(`${this.url}/${id}/xml`, AppSettings.getHttpOptionsBlobAuth());
  }
}
