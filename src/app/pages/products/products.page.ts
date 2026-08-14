import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ProductService } from '../../services/product.service';
import { Product } from '../../models/product.model';

@Component({
  selector: 'app-products',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <h2>Produtos</h2>
    <form (ngSubmit)="create()">
      <input [(ngModel)]="model.code" name="code" placeholder="Código" required />
      <input [(ngModel)]="model.description" name="description" placeholder="Descrição" required />
      <input type="number" [(ngModel)]="model.balance" name="balance" placeholder="Saldo" required />
      <button type="submit">Adicionar</button>
    </form>

    <ul>
      <li *ngFor="let p of products">{{p.id}} - {{p.code}} - {{p.description}} ({{p.balance}})</li>
    </ul>
  `
})
export class ProductsPage {
  products: Product[] = [];
  model: Product = { code: '', description: '', balance: 0 };

  constructor(private svc: ProductService) {
    this.load();
  }

  load() {
    this.svc.list().subscribe(r => this.products = r || []);
  }

  create() {
    this.svc.create(this.model).subscribe(() => { this.model = { code: '', description: '', balance: 0 }; this.load(); });
  }
}
