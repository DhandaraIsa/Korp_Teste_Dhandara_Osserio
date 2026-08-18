import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable, timeout } from 'rxjs';
import { Invoice, InvoiceCreateDto } from '../models/invoice.model';
import { ApiConfig } from '../core/services/api.service';

@Injectable({ providedIn: 'root' })
export class InvoiceService {
  constructor(private http: HttpClient, private api: ApiConfig) {}

  create(dto: InvoiceCreateDto): Observable<Invoice> {
    return this.http.post<Invoice>(this.api.notas, dto).pipe(
      timeout(30000)
    );
  }

  list(): Observable<Invoice[]> {
    return this.http.get<Invoice[]>(this.api.notas).pipe(
      timeout(30000)
    );
  }

  print(id: number): Observable<Invoice> {
    return this.http.post<Invoice>(`${this.api.notas}/${id}/imprimir`, {}).pipe(
      timeout(30000)
    );
  }
}
