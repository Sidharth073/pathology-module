import { Routes } from '@angular/router';
import { ResultEntryComponent } from './pages/result-entry/result-entry.component';
import { TestMasterComponent } from './pages/test-master/test-master.component';
import { TestOrderComponent } from './pages/test-order/test-order.component';

export const routes: Routes = [
  { path: '', redirectTo: 'tests', pathMatch: 'full' },
  { path: 'tests', component: TestMasterComponent, title: 'Test Master | Pathology' },
  { path: 'orders', component: TestOrderComponent, title: 'Test Orders | Pathology' },
  { path: 'results', component: ResultEntryComponent, title: 'Result Entry | Pathology' },
  { path: '**', redirectTo: 'tests' }
];
