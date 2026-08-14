export interface InvoiceItemDto {
  productId: number;
  quantity: number;
}

export interface InvoiceCreateDto {
  items: InvoiceItemDto[];
}

export interface Invoice {
  id?: number;
  numero: number;
  status: 'ABERTA' | 'FECHADA';
  createdAt?: string;
  items?: { productId: number; quantity: number }[];
}
