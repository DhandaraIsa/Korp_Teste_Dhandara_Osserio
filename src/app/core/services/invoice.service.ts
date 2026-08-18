import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { ApiConfig } from './api.service';
import { InvoiceCreateDto } from '../../models/invoice.model';

@Injectable({
  providedIn: 'root'
})
export class InvoiceService {

  constructor(
    private http: HttpClient,
    private api: ApiConfig
  ) {}

  list() {
    return this.http.get<any[]>(
      this.api.notas
    );
  }

  create(model: InvoiceCreateDto) {
    return this.http.post(
      this.api.notas,
      model
    );
  }

   print(id: number) {
    return this.http.post<void>(
      `${this.api.notas}/${id}/imprimir`,
      {}
    );
  }

  excluirNota(id: number) {
    return this.http.delete<void>(
      `${this.api.notas}/${id}`
    );
  }
}
