import { Routes } from '@angular/router';
import { InventoryListComponent } from './features/inventory/components/inventory-list/inventory-list.component';
import { InventoryStatsModalComponent } from './features/inventory/components/inventory-stats/inventory-stats-modal.component';

export const routes: Routes = [
  { path: '', component: InventoryListComponent },
  { path: 'stats', component: InventoryStatsModalComponent },
  { path: '**', redirectTo: '' }
];