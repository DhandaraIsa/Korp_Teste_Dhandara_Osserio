import { Routes } from '@angular/router';
import { ProductsPage } from './pages/products/products.page';
import { InvoicesPage } from './pages/invoices/invoices.page';

export const routes: Routes = [
	{ path: '', redirectTo: 'produtos', pathMatch: 'full' },
	{ path: 'produtos', component: ProductsPage },
	{ path: 'notas', component: InvoicesPage },
];
