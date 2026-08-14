import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { InvoiceService } from '../../services/invoice.service';
import { ProductService } from '../../services/product.service';
import { InvoiceCreateDto } from '../../models/invoice.model';

@Component({
  selector: 'app-invoices',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <h2>Notas</h2>
    <div>
      <h3>Criar Nota</h3>
      <div *ngFor="let it of model.items; let i = index">
        <select [(ngModel)]="it.productId" name="product-{{i}}">
          <option *ngFor="let p of products" [value]="p.id">{{p.description}}</option>
        </select>
        <input type="number" [(ngModel)]="it.quantity" name="qty-{{i}}" />
      </div>
      <button (click)="addItem()">Adicionar item</button>
      <button (click)="create()">Criar Nota</button>
    </div>

    <h3>Notas existentes</h3>
    <ul>
      <li *ngFor="let n of notas">#{{n.numero}} - {{n.status}} <button (click)="print(n)">Imprimir</button></li>
    </ul>
  `
})
export class InvoicesPage {
  products: any[] = [];
  notas: any[] = [];

  model: InvoiceCreateDto = { items: [] };

  constructor(private invoiceSvc: InvoiceService, private productSvc: ProductService) {
    this.loadProducts();
    this.loadNotas();
  }

  loadProducts() { this.productSvc.list().subscribe(r => this.products = r || []); }
  loadNotas() { this.invoiceSvc.list().subscribe(r => this.notas = r || []); }

  addItem() { this.model.items.push({ productId: this.products[0]?.id ?? 0, quantity: 1 }); }

  create() { this.invoiceSvc.create(this.model).subscribe(() => { this.model = { items: [] }; this.loadNotas(); }); }

  print(n: any) { this.invoiceSvc.print(n.id).subscribe(() => this.loadNotas()); }
}
