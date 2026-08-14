import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { Invoice, InvoiceCreateDto } from '../models/invoice.model';
import { ApiConfig } from '../core/services/api.service';

@Injectable({ providedIn: 'root' })
export class InvoiceService {
  constructor(private http: HttpClient, private api: ApiConfig) {}

  create(dto: InvoiceCreateDto): Observable<Invoice> {
    return this.http.post<Invoice>(this.api.notas, dto);
  }

  list(): Observable<Invoice[]> {
    return this.http.get<Invoice[]>(this.api.notas);
  }

  print(id: number) {
    return this.http.post(`${this.api.notas}/${id}/imprimir`, {});
  }
}
