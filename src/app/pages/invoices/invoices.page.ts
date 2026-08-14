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
    <section class="page-card">
      <div class="page-header">
        <div>
          <p class="eyebrow">Operação</p>
          <h2>Notas fiscais</h2>
        </div>
        <span class="pill">{{ notas.length }} registradas</span>
      </div>

      <div class="invoice-builder">
        <div class="items-toolbar">
          <h3>Criar nota</h3>
          <button class="secondary-btn" type="button" (click)="addItem()">Adicionar item</button>
        </div>

        <div *ngFor="let it of model.items; let i = index" class="invoice-item">
          <div class="field">
            <label>Produto</label>
            <select [(ngModel)]="it.productId" name="product-{{i}}">
              <option *ngFor="let p of products" [value]="p.id">{{ p.description }}</option>
            </select>
          </div>

          <div class="field">
            <label>Quantidade</label>
            <input type="number" min="1" [(ngModel)]="it.quantity" name="qty-{{i}}" />
          </div>
        </div>

        <button class="primary-btn" type="button" (click)="create()">Criar nota</button>
      </div>

      <div class="list-panel">
        <h3>Notas existentes</h3>
        <ul class="item-list">
          <li *ngFor="let n of notas">
            <div class="item-meta">
              <strong>#{{ n.numero }}</strong>
              <span>{{ n.status }}</span>
            </div>
            <button class="action-btn" type="button" (click)="print(n)">Imprimir</button>
          </li>
        </ul>
      </div>
    </section>
  `,
  styles: [`
    :host { display: block; }
    .page-card { background: rgba(255,255,255,0.9); border: 1px solid rgba(148,163,184,.2); border-radius: 22px; box-shadow: 0 20px 45px rgba(15,23,42,.08); padding: 28px; }
    .page-header { display: flex; justify-content: space-between; align-items: center; gap: 16px; margin-bottom: 24px; }
    .eyebrow { margin: 0 0 6px; color: #4f46e5; font-size: .78rem; font-weight: 700; letter-spacing: .08em; text-transform: uppercase; }
    h2, h3 { margin: 0; color: #0f172a; }
    .pill { display: inline-flex; align-items: center; justify-content: center; padding: 8px 12px; border-radius: 999px; background: #eef2ff; color: #3730a3; font-size: .82rem; font-weight: 700; }
    .invoice-builder { display: grid; gap: 16px; margin-bottom: 24px; }
    .items-toolbar { display: flex; justify-content: space-between; align-items: center; }
    .secondary-btn, .primary-btn, .action-btn { font: inherit; }
    .secondary-btn { border: none; border-radius: 12px; padding: 12px 16px; font-weight: 700; cursor: pointer; background: #eef2ff; color: #312e81; }
    .primary-btn { border: none; border-radius: 12px; padding: 12px 16px; font-weight: 700; cursor: pointer; background: linear-gradient(135deg, #2563eb, #7c3aed); color: white; box-shadow: 0 12px 22px rgba(59,130,246,.2); justify-self: start; }
    .action-btn { border: none; border-radius: 10px; padding: 8px 10px; font-weight: 700; background: #ecfdf5; color: #047857; cursor: pointer; }
    .field { display: flex; flex-direction: column; gap: 8px; }
    label { font-size: .76rem; font-weight: 700; color: #475569; letter-spacing: .02em; }
    select, input { width: 100%; border: 1px solid #dbe3f0; background: #f8fafc; border-radius: 12px; padding: 12px 14px; color: #0f172a; }
    select:focus, input:focus { outline: none; border-color: #4f46e5; box-shadow: 0 0 0 3px rgba(79,70,229,.12); }
    .invoice-item { display: grid; grid-template-columns: minmax(220px, 1.5fr) minmax(120px, 0.6fr); gap: 16px; padding: 16px; background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 14px; }
    .list-panel { border-top: 1px solid #e2e8f0; padding-top: 22px; }
    .item-list { list-style: none; padding: 0; margin: 16px 0 0; display: grid; gap: 12px; }
    .item-list li { display: flex; justify-content: space-between; align-items: center; gap: 12px; background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 14px; padding: 14px 16px; }
    .item-meta { display: flex; flex-direction: column; gap: 4px; }
    .item-meta strong { font-size: .84rem; color: #0f172a; }
    .item-meta span { color: #475569; font-size: .82rem; }
    @media (max-width: 900px) { .invoice-item { grid-template-columns: 1fr; } }
    @media (max-width: 640px) { .page-card { padding: 18px; } .page-header, .items-toolbar, .item-list li { flex-direction: column; align-items: flex-start; } }
  `]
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
