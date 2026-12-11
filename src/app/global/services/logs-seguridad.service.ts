import { HttpParams } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { EventoSeguridadDTO, ResumenEventosSeguridadDTO } from '@dto/evento-seguridad.dto';
import { environment } from '@environments/environment';
import { AppSettings } from '@global-utils/app-settings';
import { HttpUtilsService } from './http-utils/http-utils.service';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class LogsSeguridadService {

  readonly url: string = `${environment.apiURL}/logs/seguridad`;

  constructor(
    private httpUtils: HttpUtilsService
  ) { }

  get(params: HttpParams): Observable<EventoSeguridadDTO[]> {
    return this.httpUtils.get(this.url, AppSettings.getHttpOptionsAuthWithParams(params));
  }

  count(params: HttpParams): Observable<number> {
    return this.httpUtils.get(`${this.url}/total`, AppSettings.getHttpOptionsAuthWithParams(params));
  }

  getResumen(params: HttpParams): Observable<ResumenEventosSeguridadDTO> {
    return this.httpUtils.get(`${this.url}/resumen`, AppSettings.getHttpOptionsAuthWithParams(params));
  }
}
