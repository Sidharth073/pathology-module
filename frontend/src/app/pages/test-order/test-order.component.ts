import { CommonModule } from '@angular/common';
import { Component, OnInit, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { CreateOrderRequest, PathologyTest, TestOrder } from '../../models/pathology.models';
import { PathologyApiService } from '../../services/pathology-api.service';

@Component({
  selector: 'app-test-order',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="grid-2">
      <section class="card">
        <h2 style="margin-top: 0;">Create Test Order</h2>

        <div *ngIf="successMessage" class="alert alert-success">{{ successMessage }}</div>
        <div *ngIf="errorMessage" class="alert alert-error">{{ errorMessage }}</div>

        <form (ngSubmit)="createOrder()" #orderForm="ngForm">
          <div class="form-group">
            <label for="patientName">Patient Name *</label>
            <input
              id="patientName"
              name="patientName"
              class="form-control"
              [(ngModel)]="form.patientName"
              placeholder="e.g., Aarav Sharma"
              required
            />
          </div>

          <div class="form-group">
            <label for="phone">Phone Number *</label>
            <input
              id="phone"
              name="phone"
              class="form-control"
              [(ngModel)]="form.phone"
              placeholder="e.g., 9876543210"
              required
            />
          </div>

          <div class="form-group">
            <label for="testId">Select Pathology Test *</label>
            <select
              id="testId"
              name="testId"
              class="form-control"
              [(ngModel)]="form.testId"
              required
            >
              <option [ngValue]="0" disabled>-- Select a test --</option>
              <option *ngFor="let t of tests" [ngValue]="t.id">
                {{ t.name }} ({{ t.code }}) - {{ t.price | number: '1.2-2' }}
              </option>
            </select>
          </div>

          <div class="form-group">
            <label for="orderDate">Order Date *</label>
            <input
              id="orderDate"
              name="orderDate"
              type="date"
              class="form-control"
              [(ngModel)]="form.orderDate"
              required
            />
          </div>

          <button
            type="submit"
            class="btn btn-primary"
            [disabled]="saving || orderForm.invalid || form.testId === 0"
          >
            {{ saving ? 'Creating...' : 'Create Order' }}
          </button>
        </form>
      </section>

      <section class="card">
        <div style="display: flex; justify-content: space-between; align-items: center; gap: 1rem; flex-wrap: wrap; margin-bottom: 1rem;">
          <h2 style="margin: 0;">
            {{ viewMode === 'today' ? "Today's Orders" : 'All Orders' }} ({{ orders.length }})
          </h2>
          <div style="display: flex; gap: 0.5rem;">
            <button
              type="button"
              class="btn btn-sm"
              [ngClass]="viewMode === 'today' ? 'btn-primary' : 'btn-secondary'"
              (click)="switchView('today')"
            >
              Today's Orders
            </button>
            <button
              type="button"
              class="btn btn-sm"
              [ngClass]="viewMode === 'all' ? 'btn-primary' : 'btn-secondary'"
              (click)="switchView('all')"
            >
              All Orders
            </button>
          </div>
        </div>

        <div class="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Order #</th>
                <th>Patient</th>
                <th>Phone</th>
                <th>Test</th>
                <th>Date</th>
                <th>Status</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              <tr *ngFor="let o of orders">
                <td><strong>{{ o.orderNumber }}</strong></td>
                <td>{{ o.patientName }}</td>
                <td>{{ o.phone }}</td>
                <td>{{ o.test.name }}</td>
                <td>{{ o.orderDate }}</td>
                <td>
                  <span
                    class="badge"
                    [ngClass]="o.status === 'COMPLETED' ? 'badge-completed' : 'badge-pending'"
                  >
                    {{ o.status }}
                  </span>
                </td>
                <td>
                  <button
                    type="button"
                    class="btn btn-sm btn-secondary"
                    (click)="goToResult(o.id)"
                  >
                    {{ o.status === 'COMPLETED' ? 'View Report' : 'Enter Result' }}
                  </button>
                </td>
              </tr>
              <tr *ngIf="!loading && orders.length === 0">
                <td colspan="7" style="text-align: center; color: var(--muted); padding: 1.5rem;">
                  No orders found for this view.
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>
    </div>
  `
})
export class TestOrderComponent implements OnInit {
  private readonly api = inject(PathologyApiService);
  private readonly router = inject(Router);

  tests: PathologyTest[] = [];
  orders: TestOrder[] = [];
  viewMode: 'today' | 'all' = 'today';
  loading = false;
  saving = false;
  successMessage = '';
  errorMessage = '';

  form: CreateOrderRequest = {
    patientName: '',
    phone: '',
    testId: 0,
    orderDate: this.todayIso()
  };

  ngOnInit(): void {
    this.api.getTests().subscribe({
      next: (data) => (this.tests = data),
      error: () => (this.errorMessage = 'Failed to load pathology tests.')
    });
    this.loadOrders();
  }

  switchView(mode: 'today' | 'all'): void {
    this.viewMode = mode;
    this.loadOrders();
  }

  loadOrders(): void {
    this.loading = true;
    const req$ = this.viewMode === 'today' ? this.api.getTodayOrders() : this.api.getAllOrders();
    req$.subscribe({
      next: (data) => {
        this.orders = data;
        this.loading = false;
      },
      error: () => {
        this.errorMessage = 'Failed to load test orders.';
        this.loading = false;
      }
    });
  }

  createOrder(): void {
    this.saving = true;
    this.successMessage = '';
    this.errorMessage = '';

    this.api.createOrder(this.form).subscribe({
      next: (created) => {
        this.successMessage = `Created order ${created.orderNumber} for ${created.patientName}.`;
        this.form = {
          patientName: '',
          phone: '',
          testId: 0,
          orderDate: this.todayIso()
        };
        this.saving = false;
        this.loadOrders();
      },
      error: (err) => {
        this.errorMessage = err?.error?.message || 'Could not create test order.';
        this.saving = false;
      }
    });
  }

  goToResult(orderId: number): void {
    this.router.navigate(['/results'], { queryParams: { orderId } });
  }

  private todayIso(): string {
    return new Date().toISOString().slice(0, 10);
  }
}
