import { Component, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ProductService } from '../../services/product.service';
import { Product } from '../../models/product.model';

@Component({
  selector: 'app-products',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <section class="page-card">
      <div class="page-header">
        <div>
          <p class="eyebrow">Cadastro</p>
          <h2>Produtos</h2>
        </div>
        <span class="pill">{{ products.length }} itens</span>
      </div>

      <form class="form-grid" (ngSubmit)="create()">
        <div class="field">
          <label for="code">Código</label>
          <input id="code" [(ngModel)]="model.code" name="code" placeholder="Código" required />
        </div>

        <div class="field">
          <label for="description">Descrição</label>
          <input id="description" [(ngModel)]="model.description" name="description" placeholder="Descrição" required />
        </div>

        <div class="field">
          <label for="balance">Saldo</label>
          <input id="balance" type="number" [(ngModel)]="model.balance" name="balance" placeholder="Saldo" required />
        </div>

        <button class="primary-btn" type="submit">Adicionar produto</button>
      </form>
<div class="list-panel">
  <h3>Lista de produtos</h3>

  <ul class="item-list">
    <li *ngFor="let p of products">

      <div class="item-meta">
        <strong>#{{ p.id }} · {{ p.code }}</strong>
        <span>{{ p.description }}</span>
      </div>

      <div class="product-actions">
        <span class="balance">{{ p.balance }} und.</span>

        <button
          class="delete-product-btn"
          type="button"
          [disabled]="excluindoProdutoId === p.id"
          (click)="excluirProduto(p)"
        >
          {{
            excluindoProdutoId === p.id
              ? 'Excluindo...'
              : 'Excluir'
          }}
        </button>
      </div>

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
    .form-grid { display: grid; grid-template-columns: repeat(3, minmax(180px, 1fr)); gap: 16px; margin-bottom: 24px; }
    .field { display: flex; flex-direction: column; gap: 8px; }
    label { font-size: .76rem; font-weight: 700; color: #475569; letter-spacing: .02em; }
    input, button { font: inherit; }
    input { width: 100%; border: 1px solid #dbe3f0; background: #f8fafc; border-radius: 12px; padding: 12px 14px; color: #0f172a; }
    input:focus { outline: none; border-color: #4f46e5; box-shadow: 0 0 0 3px rgba(79,70,229,.12); }
    .primary-btn { border: none; border-radius: 12px; padding: 12px 16px; font-weight: 700; cursor: pointer; background: linear-gradient(135deg, #2563eb, #7c3aed); color: white; box-shadow: 0 12px 22px rgba(59,130,246,.2); align-self: end; }
    .list-panel { border-top: 1px solid #e2e8f0; padding-top: 22px; }
    .item-list { list-style: none; padding: 0; margin: 16px 0 0; display: grid; gap: 12px; }
    .item-list li { display: flex; justify-content: space-between; align-items: center; gap: 12px; background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 14px; padding: 14px 16px; }
    .item-meta { display: flex; flex-direction: column; gap: 4px; }
    .item-meta strong { font-size: .84rem; color: #0f172a; }
    .item-meta span { color: #475569; font-size: .82rem; }
    .balance { font-weight: 700; color: #0f172a; white-space: nowrap; }
    .product-actions { display: flex; align-items: center; gap: 12px; }
    .balance { font-weight: 700; color: #0f172a; white-space: nowrap; }
    .delete-product-btn { border: 1px solid #dc2626; background: #ffffff; color: #dc2626; border-radius: 8px; padding: 7px 10px; font-weight: 700; cursor: pointer; transition: 0.2s ease; }
    .delete-product-btn:hover:not(:disabled) { background: #dc2626; color: #ffffff; }
    .delete-product-btn:disabled { opacity: 0.5; cursor: not-allowed; }
    @media (max-width: 900px) { .form-grid { grid-template-columns: 1fr; } }
    @media (max-width: 640px) { .page-card { padding: 18px; } .page-header { flex-direction: column; align-items: flex-start; } .item-list li { flex-direction: column; align-items: flex-start; } }
  `]
})
export class ProductsPage {
  products: Product[] = [];
  model: Product = { code: '', description: '', balance: 0 };
  excluindoProdutoId: number | null = null;


  constructor(
  private svc: ProductService,
  private cdr: ChangeDetectorRef
  ) {
  this.load();
}

  load() {
  this.svc.list().subscribe(r => {
    this.products = r || [];
    this.cdr.detectChanges();
  });
}

  create() {
    this.svc.create(this.model).subscribe(() => { this.model = { code: '', description: '', balance: 0 }; this.load(); });
  }

  
excluirProduto(produto: Product): void {
  const confirmou = confirm(
    `Deseja realmente excluir "${produto.description}"?`
  );

  if (!confirmou) {
    return;
  }

  this.excluindoProdutoId = produto.id ?? null;

  // Mostra "Excluindo..." imediatamente
  this.cdr.detectChanges();

  this.svc
    .excluirProduto(produto.id!)
    .subscribe({
      next: () => {
        // Remove o produto da lista
        this.products = this.products.filter(
          p => p.id !== produto.id
        );

        // Remove o estado "Excluindo..."
        this.excluindoProdutoId = null;

        // Atualiza a tela imediatamente
        this.cdr.detectChanges();

        console.log(
          `Produto "${produto.description}" excluído com sucesso.`
        );
      },

      error: (err) => {
        console.error(
          'Erro ao excluir produto:',
          err
        );

        this.excluindoProdutoId = null;

        // Atualiza a tela mesmo em caso de erro
        this.cdr.detectChanges();

        if (err.status === 404) {
          alert('Produto não encontrado.');
          return;
        }

        const message =
          err?.error?.message ||
          'Não foi possível excluir o produto.';

        alert(message);
      }
    });
}
}
