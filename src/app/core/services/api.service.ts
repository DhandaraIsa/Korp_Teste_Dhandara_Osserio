import { Injectable } from '@angular/core';

@Injectable({ providedIn: 'root' })
export class ApiConfig {
  // endpoints used by frontend; adjust ports if backend differs
  faturamentoBase = (window as any).__faturamentoBase || 'http://localhost:5002';
  estoqueBase = (window as any).__estoqueBase || 'http://localhost:5001';

  get produtos() { return `${this.estoqueBase}/api/products`; }
  get
  notas() { return `${this.faturamentoBase}/api/notas`; }
}
