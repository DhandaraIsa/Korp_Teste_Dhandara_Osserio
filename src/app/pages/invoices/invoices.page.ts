import {Component,ChangeDetectorRef} from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { InvoiceService } from '../../core/services/invoice.service';
import { ProductService } from '../../services/product.service';
import { InvoiceCreateDto } from '../../models/invoice.model';
import { finalize } from 'rxjs';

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

  <div *ngIf="!notas.length && !showCreateForm" class="empty-state">
    <p>Nenhuma nota fiscal cadastrada.</p>
    <button class="primary-btn" type="button" (click)="openCreateForm()">+ Criar nota</button>
  </div>

  <div *ngIf="showCreateForm || notas.length" class="invoice-builder">

    <div class="items-toolbar">
      <h3>Criar nota</h3>
      <button class="secondary-btn" type="button" (click)="addItem()">Adicionar item</button>
    </div>

    <div *ngFor="let it of model.items; let i = index" class="invoice-item">

      <div class="field">
        <label>Produto</label>

        <select [(ngModel)]="it.productId" name="product-{{ i }}">
          <option *ngFor="let p of products" [ngValue]="p.id" [disabled]="p.balance <= 0">
            #{{ p.id }} · {{ p.code }} - {{ p.description }} ({{ p.balance }} und.)
          </option>
        </select>

        <small *ngIf="getSelectedProduct(it.productId)" class="available-info">
          Saldo disponível:
          <strong>{{ getSelectedProduct(it.productId)?.balance }}</strong> unidades
        </small>
      </div>

      <div class="field">
        <label>Quantidade</label>

        <input
          type="number"
          min="1"
          [max]="getSelectedProduct(it.productId)?.balance || 1"
          [(ngModel)]="it.quantity"
          name="qty-{{ i }}"
          (change)="validateQuantity(it, i)"
          [class.invalid]="isQuantityInvalid(it)"
        />

        <small *ngIf="isQuantityInvalid(it)" class="error-msg">
          ⚠️ Quantidade excede o saldo disponível ({{ getSelectedProduct(it.productId)?.balance }} und.)
        </small>
      </div>

      <button type="button" class="delete-btn" (click)="removeItem(i)" title="Excluir este item">✕</button>

    </div>

    <div class="builder-actions">
      <button class="primary-btn" type="button" (click)="create()">Criar nota</button>
      <button *ngIf="!notas.length" class="ghost-btn" type="button" (click)="closeCreateForm()">Cancelar</button>
    </div>

  </div>

  <div *ngIf="notas.length" class="list-panel">

    <h3>Notas existentes</h3>

    <ul class="item-list">

      <li *ngFor="let n of notas" class="invoice-card">

        <div class="invoice-main">

          <div class="invoice-heading">
            <strong>{{ formatInvoiceNumber(n.numero) }}</strong>

            <span
              class="status-badge"
              [class.status-open]="n.status === 'ABERTA'"
              [class.status-closed]="n.status === 'FECHADA'"
            >
              {{ n.status }}
            </span>
          </div>

          <div class="invoice-meta">
            <span>Quantidade de itens: <strong>{{ getItemCount(n) }}</strong></span>
            <span>Total de unidades: <strong>{{ getTotalUnits(n) }}</strong></span>
            <span>Data de criação: <strong>{{ formatDate(n.createdAt) }}</strong></span>
          </div>

        </div>

        <div class="invoice-actions">

          <button class="ghost-btn" type="button" (click)="toggleDetalhes(n)">
            {{ detalhesNotaId === n.id ? 'Ocultar detalhes' : 'Ver detalhes' }}
          </button>

          <button
            *ngIf="n.status === 'ABERTA'"
            class="delete-invoice-btn"
            type="button"
            [disabled]="excluindoNotaId === n.id"
            (click)="excluirNota(n)"
          >
            {{ excluindoNotaId === n.id ? 'Excluindo...' : 'Excluir' }}
          </button>

          <button
            class="action-btn"
            type="button"
            [disabled]="n.status !== 'ABERTA' || !n.items?.length || processingNoteId === n.id"
            [title]="n.status !== 'ABERTA'
              ? 'Nota processada'
              : (!n.items?.length ? 'Nota sem itens para imprimir' : 'Imprimir nota')"
            (click)="print(n)"
          >
            {{
              processingNoteId === n.id
                ? 'Processando...'
                : (n.status === 'ABERTA' && n.items?.length ? 'Imprimir' : 'Nota processada')
            }}
          </button>

        </div>

        <div *ngIf="detalhesNotaId === n.id" class="invoice-details">

          <h4>Itens da nota</h4>

          <div *ngFor="let item of n.items" class="detail-item">

            <div class="detail-product">
              <strong>{{ getProductDescription(item.productId) }}</strong>
              <small>Produto #{{ item.productId }}</small>
            </div>

            <div class="detail-values">
              <span>Quantidade na nota: <strong>{{ item.quantity }}</strong></span>
              <span>Saldo atual: <strong>{{ getProductBalance(item.productId) }} unidades</strong></span>
            </div>

          </div>

          <div class="detail-summary">
            <span>Total de itens: <strong>{{ getItemCount(n) }}</strong></span>
            <span>Total de unidades: <strong>{{ getTotalUnits(n) }}</strong></span>
          </div>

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
    .invoice-builder { display: grid; gap: 16px; margin-bottom: 24px; }
    .builder-actions { display: flex; gap: 12px; align-items: center; }
    .items-toolbar { display: flex; justify-content: space-between; align-items: center; }
    .secondary-btn, .primary-btn, .ghost-btn, .action-btn { font: inherit; }
    .secondary-btn { border: none; border-radius: 12px; padding: 12px 16px; font-weight: 700; cursor: pointer; background: #eef2ff; color: #312e81; }
    .primary-btn { border: none; border-radius: 12px; padding: 12px 16px; font-weight: 700; cursor: pointer; background: linear-gradient(135deg, #2563eb, #7c3aed); color: white; box-shadow: 0 12px 22px rgba(59,130,246,.2); justify-self: start; }
    .ghost-btn { border: 1px solid #dbe3f0; border-radius: 10px; padding: 8px 10px; font-weight: 700; background: white; color: #334155; cursor: pointer; }
    .action-btn { border: none; border-radius: 10px; padding: 8px 10px; font-weight: 700; background: #f59e0b; color: white; cursor: pointer; }
    .action-btn:disabled { opacity: 0.55; cursor: not-allowed; background: #e2e8f0; color: #475569; }
    .field { display: flex; flex-direction: column; gap: 8px; }
    label { font-size: .76rem; font-weight: 700; color: #475569; letter-spacing: .02em; }
    select, input { width: 100%; border: 1px solid #dbe3f0; background: #f8fafc; border-radius: 12px; padding: 12px 14px; color: #0f172a; }
    select:focus, input:focus { outline: none; border-color: #4f46e5; box-shadow: 0 0 0 3px rgba(79,70,229,.12); }
    input.invalid { border-color: #dc2626; background: #fef2f2; }
    input.invalid:focus { box-shadow: 0 0 0 3px rgba(220,38,38,.12); }
    small { font-size: .75rem; color: #64748b; }
    .available-info { color: #16a34a; font-weight: 600; }
    .error-msg { color: #dc2626; font-weight: 600; }
    .invoice-item { display: grid; grid-template-columns: minmax(220px, 1.5fr) minmax(120px, 0.6fr) auto; gap: 16px; padding: 16px; background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 14px; align-items: start; }
    .delete-btn { border: none; background: #fee2e2; color: #dc2626; border-radius: 8px; width: 36px; height: 36px; cursor: pointer; font-weight: bold; font-size: 1.2rem; padding: 0; display: flex; align-items: center; justify-content: center; margin-top: 24px; transition: all 0.2s; }
    .delete-btn:hover { background: #fecaca; transform: scale(1.1); }
    .delete-btn:active { transform: scale(0.95); }
    .empty-state { display: grid; place-items: center; gap: 16px; padding: 32px 18px; border: 1px dashed #cbd5e1; border-radius: 16px; background: #f8fafc; text-align: center; color: #334155; }
    .empty-state p { margin: 0; font-size: 1.1rem; font-weight: 600; }
    .list-panel { border-top: 1px solid #e2e8f0; padding-top: 22px; }
    .item-list { list-style: none; padding: 0; margin: 16px 0 0; display: grid; gap: 14px; }
    .invoice-card { display: flex; justify-content: space-between; align-items: center; gap: 14px; background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 16px; padding: 16px 18px; }
    .invoice-main { display: grid; gap: 10px; flex: 1; }
    .invoice-heading { display: flex; align-items: center; justify-content: space-between; gap: 12px; }
    .invoice-heading strong { color: #0f172a; font-size: 1.05rem; }
    .status-badge { display: inline-flex; align-items: center; justify-content: center; padding: 6px 10px; border-radius: 999px; font-size: .74rem; font-weight: 800; letter-spacing: .04em; text-transform: uppercase; }
    .status-open { background: #fef3c7; color: #92400e; }
    .status-closed { background: #dcfce7; color: #166534; }
    .invoice-meta { display: flex; flex-wrap: wrap; gap: 16px; color: #475569; font-size: .82rem; }
    .invoice-actions { display: flex; align-items: center; gap: 10px;border: 1px }
    .delete-invoice-btn { border: 1px solid #dc2626; border-radius: 10px; padding: 8px 12px; font-weight: 700; background: #ffffff; color: #dc2626; cursor: pointer; transition: 0.2s ease; }
    .delete-invoice-btn:hover:not(:disable) { background: #dc2626; color: #ffffff; }
    .delete-invoice-btn:disabled {opacity: 0,5: cursor: not-allowed; }
    @media (max-width: 900px) { .invoice-item { grid-template-columns: 1fr; } }
    @media (max-width: 640px) { .page-card { padding: 18px; } .page-header, .items-toolbar, .invoice-card, .builder-actions { flex-direction: column; align-items: flex-start; } .invoice-heading, .invoice-meta, .invoice-actions { width: 100%; } .invoice-actions { justify-content: space-between; } }
  `]
})
export class InvoicesPage {
  products: any[] = [];
  notas: any[] = [];

  showCreateForm = false;
  processingNoteId: number | null = null;
  excluindoNotaId: number | null = null;
  detalhesNotaId: number | null = null;
  excluindoProdutoId: number | null = null;

  model: InvoiceCreateDto = { items: [] };

  constructor(
    private invoiceSvc: InvoiceService,
    private productSvc: ProductService,
    private cdr: ChangeDetectorRef
  ) {
    this.loadProducts();
    this.loadNotas();
  }

  loadProducts() {
    this.productSvc.list().subscribe(r => {
      this.products = r || [];
      this.cdr.detectChanges();
    });
  }

  loadNotas() {
    this.invoiceSvc.list().subscribe(r => {
      this.notas = r || [];

      if (!this.notas.length) {
        this.showCreateForm = false;
      }

      this.cdr.detectChanges();
    });

    setTimeout(() => {
      this.loadProducts();
    }, 500);
  }

  openCreateForm() {
    this.showCreateForm = true;

    if (!this.model.items.length) {
      this.addItem();
    }
  }

  closeCreateForm() {
    this.showCreateForm = false;
    this.model = { items: [] };
  }

  addItem() {
  const defaultProduct = this.products.find(
    product => Number(product.balance) > 0
  );

  if (!defaultProduct) {
    alert(
      'Não há produtos com saldo disponível para adicionar à nota.'
    );
    return;
  }

  this.model.items.push({
    productId: defaultProduct.id,
    quantity: 1
  });
}

  removeItem(index: number) {
    if (this.model.items.length > 1) {
      this.model.items.splice(index, 1);
    } else {
      alert(
        'Você deve manter pelo menos um item na nota fiscal.'
      );
    }
  }

  create() {
    if (!this.model.items.length) {
      this.addItem();
    }

    const invalidItems = this.model.items.filter(
      it => this.isQuantityInvalid(it)
    );

    if (invalidItems.length > 0) {
      alert(
        '⚠️ Existem itens com quantidade maior que o saldo disponível. Ajuste as quantidades.'
      );
      return;
    }

    this.invoiceSvc.create(this.model).subscribe({
      next: () => {
        this.model = { items: [] };
        this.showCreateForm = false;
        this.loadNotas();
      },

      error: (err) => {
        console.error(
          'Erro ao criar nota:',
          err
        );

        const message =
          err?.error?.message ||
          err?.message ||
          'Não foi possível criar a nota.';

        alert(message);
      }
    });
  }

  print(n: any): void {
    if (
      n.status !== 'ABERTA' ||
      !n.items?.length
    ) {
      console.warn(
        'Cannot print invoice - status or items invalid:',
        n
      );
      return;
    }

    this.processingNoteId = n.id;

    console.log(
      'Starting print for invoice ID:',
      n.id
    );

    this.invoiceSvc
      .print(n.id)
      .pipe(
        finalize(() => {
          // Sempre remove o estado "Processando..."
          this.processingNoteId = null;
        })
      )
      .subscribe({
        next: () => {
          console.log(
            'Nota processada com sucesso.'
          );

          // Atualiza imediatamente o status na tela
          n.status = 'FECHADA';

          // Recarrega as notas para confirmar os dados do backend
          this.loadNotas();

          // Recarrega os produtos para atualizar o saldo
          this.loadProducts();
        },

        error: (err) => {
          console.error(
            'Erro ao imprimir nota:',
            err
          );

          const message =
            err?.error?.message ||
            err?.message ||
            'Não foi possível processar a nota.';

          alert(message);
        }
      });
  }

  excluirNota(nota: any): void {
    if (nota.status !== 'ABERTA') {
      alert(
        'Somente notas abertas podem ser excluídas.'
      );
      return;
    }

    const numeroFormatado = Number(
      nota.numero
    )
      .toString()
      .padStart(6, '0');

    const confirmou = confirm(
      `Deseja realmente excluir a NF #${numeroFormatado}?`
    );

    if (!confirmou) {
      return;
    }

    this.excluindoNotaId = nota.id;

    // Atualiza imediatamente para mostrar "Excluindo..."
    this.cdr.detectChanges();

    this.invoiceSvc
      .excluirNota(nota.id)
      .subscribe({
        next: () => {
          // Remove a nota da lista
          this.notas = this.notas.filter(
            n => n.id !== nota.id
          );

          // Remove o estado de loading
          this.excluindoNotaId = null;

          console.log(
            `NF #${numeroFormatado} excluída com sucesso.`
          );

          // Força atualização da tela
          this.cdr.detectChanges();
        },

        error: (err) => {
          console.error(
            'Erro ao excluir nota:',
            err
          );

          this.excluindoNotaId = null;

          // Atualiza a tela mesmo em caso de erro
          this.cdr.detectChanges();

          if (err.status === 409) {
            alert(
              'Notas fechadas não podem ser excluídas.'
            );
            return;
          }

          
          

          if (err.status === 404) {
            alert(
              'Nota fiscal não encontrada.'
            );
            return;
          }

          const message =
            err?.error?.message ||
            'Não foi possível excluir a nota.';

          alert(message);
        }
      });
  }

    toggleDetalhes(nota: any): void {
  if (this.detalhesNotaId === nota.id) {
    this.detalhesNotaId = null;
  } else {
    this.detalhesNotaId = nota.id;
  }

  this.cdr.detectChanges();
}

  getItemCount(n: any): number {
    return n.items?.length ?? 0;
  }

  getTotalUnits(n: any): number {
    return (n.items ?? []).reduce(
      (
        sum: number,
        item: any
      ) =>
        sum + Number(item.quantity || 0),
      0
    );
  }
  getProductBalance(productId: number): number {
  const product = this.products.find(
    p => p.id === productId
  );

  return Number(product?.balance ?? 0);
}

  formatInvoiceNumber(
    numero: number | string
  ): string {
    return `NF #${Number(numero)
      .toString()
      .padStart(6, '0')}`;
  }

  formatDate(
    value: string | null | undefined
  ): string {
    if (!value) {
      return 'Data indisponível';
    }

    const date = new Date(value);

    if (Number.isNaN(date.getTime())) {
      return value;
    }

    return new Intl.DateTimeFormat(
      'pt-BR',
      {
        dateStyle: 'short',
        timeStyle: 'short'
      }
    ).format(date);
  }

  getSelectedProduct(
    productId: number
  ): any {
    return this.products.find(
      p => p.id === productId
    );
  }
  getProductDescription(productId: number): string {
  const product = this.products.find(
    p => p.id === productId
  );

  return product?.description || `Produto #${productId}`;
}

  isQuantityInvalid(
    item: any
  ): boolean {
    const product =
      this.getSelectedProduct(
        item.productId
      );

    return (
      !!product &&
      Number(item.quantity) > product.balance
    );
  }

  validateQuantity(
    item: any,
    index: number
  ): void {
    const product =
      this.getSelectedProduct(
        item.productId
      );

    if (
      product &&
      Number(item.quantity) > product.balance
    ) {
      console.warn(
        `Quantidade excede o saldo. Ajustando para ${product.balance}`
      );

      item.quantity = product.balance;
    }
  }
}
