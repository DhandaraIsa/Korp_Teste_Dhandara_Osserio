import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { Product } from '../models/product.model';
import { ApiConfig } from '../core/services/api.service';

@Injectable({ providedIn: 'root' })
export class ProductService {
  constructor(private http: HttpClient, private api: ApiConfig) {}

  list(): Observable<Product[]> {
    return this.http.get<Product[]>(this.api.produtos);
  }

  create(product: Product) {
    return this.http.post<Product>(this.api.produtos, product);
  }
excluirProduto(id: number) {
  return this.http.delete<void>(
    `${this.api.produtos}/${id}`
  );
}
}
