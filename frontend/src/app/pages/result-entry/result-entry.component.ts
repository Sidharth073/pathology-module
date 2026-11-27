import { CommonModule } from '@angular/common';
import { Component, OnInit, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';
import { SubmitResultRequest, TestOrder, TestResult } from '../../models/pathology.models';
import { PathologyApiService } from '../../services/pathology-api.service';

@Component({
  selector: 'app-result-entry',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="grid-2">
      <section class="card">
        <h2 style="margin-top: 0;">Result Entry Form</h2>

        <div *ngIf="successMessage" class="alert alert-success">{{ successMessage }}</div>
        <div *ngIf="errorMessage" class="alert alert-error">{{ errorMessage }}</div>

        <div class="form-group">
          <label for="selectedOrder">Select Test Order *</label>
          <select
            id="selectedOrder"
            name="selectedOrder"
            class="form-control"
            [(ngModel)]="selectedOrderId"
            (ngModelChange)="onOrderSelected()"
          >
            <option [ngValue]="0" disabled>-- Select an order --</option>
            <option *ngFor="let o of orders" [ngValue]="o.id">
              {{ o.orderNumber }} - {{ o.patientName }} ({{ o.test.name }}) [{{ o.status }}]
            </option>
          </select>
        </div>

        <div
          *ngIf="selectedOrder"
          style="background: #f8fafc; border: 1px solid var(--border); border-radius: 6px; padding: 0.75rem; margin-bottom: 1rem; font-size: 0.88rem;"
        >
          <div><strong>Patient:</strong> {{ selectedOrder.patientName }} ({{ selectedOrder.phone }})</div>
          <div><strong>Test:</strong> {{ selectedOrder.test.name }} ({{ selectedOrder.test.code }})</div>
          <div><strong>Sample Type:</strong> {{ selectedOrder.test.sampleType }}</div>
          <div><strong>Normal Range:</strong> {{ selectedOrder.test.normalRange }}</div>
          <div>
            <strong>Status:</strong>
            <span
              class="badge"
              [ngClass]="selectedOrder.status === 'COMPLETED' ? 'badge-completed' : 'badge-pending'"
            >
              {{ selectedOrder.status }}
            </span>
          </div>
        </div>

        <form (ngSubmit)="submitResult()" #resultForm="ngForm">
          <div class="form-group">
            <label for="resultValue">Test Result Value *</label>
            <input
              id="resultValue"
              name="resultValue"
              class="form-control"
              [(ngModel)]="form.resultValue"
              placeholder="e.g., 92 mg/dL"
              required
              [disabled]="!selectedOrder"
            />
          </div>

          <div class="form-group">
            <label for="technicianNotes">Technician Notes</label>
            <textarea
              id="technicianNotes"
              name="technicianNotes"
              rows="3"
              class="form-control"
              [(ngModel)]="form.technicianNotes"
              placeholder="Observations, method, or remarks..."
              [disabled]="!selectedOrder"
            ></textarea>
          </div>

          <button
            type="submit"
            class="btn btn-primary"
            [disabled]="saving || !selectedOrder || resultForm.invalid"
          >
            {{ saving ? 'Saving...' : 'Save & Mark Completed' }}
          </button>
        </form>
      </section>

      <div style="display: flex; flex-direction: column; gap: 1.25rem;">
        <section class="card" *ngIf="selectedResult">
          <div style="display: flex; justify-content: space-between; align-items: center; gap: 1rem; margin-bottom: 0.75rem;">
            <h2 style="margin: 0;">Completed Report</h2>
            <button type="button" class="btn btn-secondary btn-sm" (click)="exportPdfReport(selectedResult)">
              Export / Print PDF Report
            </button>
          </div>

          <div style="border: 1px solid var(--border); border-radius: 8px; padding: 1rem; background: #fbfdff;">
            <div style="display: flex; justify-content: space-between; flex-wrap: wrap; gap: 0.5rem; border-bottom: 1px solid var(--border); padding-bottom: 0.6rem; margin-bottom: 0.75rem;">
              <div>
                <div style="font-size: 0.8rem; color: var(--muted);">ORDER NUMBER</div>
                <strong>{{ selectedResult.order.orderNumber }}</strong>
              </div>
              <div>
                <div style="font-size: 0.8rem; color: var(--muted);">PATIENT</div>
                <strong>{{ selectedResult.order.patientName }}</strong> ({{ selectedResult.order.phone }})
              </div>
              <div>
                <div style="font-size: 0.8rem; color: var(--muted);">COMPLETED AT</div>
                <span>{{ selectedResult.completedAt | date: 'medium' }}</span>
              </div>
            </div>

            <table>
              <thead>
                <tr>
                  <th>Test</th>
                  <th>Sample</th>
                  <th>Result Value</th>
                  <th>Normal Range</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>{{ selectedResult.order.test.name }} ({{ selectedResult.order.test.code }})</td>
                  <td>{{ selectedResult.order.test.sampleType }}</td>
                  <td><strong>{{ selectedResult.resultValue }}</strong></td>
                  <td>{{ selectedResult.order.test.normalRange }}</td>
                </tr>
              </tbody>
            </table>

            <div style="margin-top: 0.75rem; font-size: 0.9rem;">
              <strong>Technician Notes:</strong>
              {{ selectedResult.technicianNotes || 'None' }}
            </div>
          </div>
        </section>

        <section class="card">
          <h2 style="margin-top: 0;">Completed Results ({{ completedResults.length }})</h2>
          <div class="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Order #</th>
                  <th>Patient</th>
                  <th>Test</th>
                  <th>Result</th>
                  <th>Completed</th>
                  <th>Report</th>
                </tr>
              </thead>
              <tbody>
                <tr *ngFor="let r of completedResults">
                  <td><strong>{{ r.order.orderNumber }}</strong></td>
                  <td>{{ r.order.patientName }}</td>
                  <td>{{ r.order.test.name }}</td>
                  <td>{{ r.resultValue }}</td>
                  <td>{{ r.completedAt | date: 'short' }}</td>
                  <td style="display: flex; gap: 0.4rem;">
                    <button type="button" class="btn btn-sm btn-secondary" (click)="selectOrder(r.order.id)">
                      View
                    </button>
                    <button type="button" class="btn btn-sm btn-secondary" (click)="exportPdfReport(r)">
                      PDF
                    </button>
                  </td>
                </tr>
                <tr *ngIf="completedResults.length === 0">
                  <td colspan="6" style="text-align: center; color: var(--muted); padding: 1.5rem;">
                    No completed results yet.
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </div>
  `
})
export class ResultEntryComponent implements OnInit {
  private readonly api = inject(PathologyApiService);
  private readonly route = inject(ActivatedRoute);

  orders: TestOrder[] = [];
  completedResults: TestResult[] = [];
  selectedOrderId = 0;
  selectedOrder: TestOrder | null = null;
  selectedResult: TestResult | null = null;

  saving = false;
  successMessage = '';
  errorMessage = '';

  form: SubmitResultRequest = {
    resultValue: '',
    technicianNotes: ''
  };

  ngOnInit(): void {
    const queryOrderId = Number(this.route.snapshot.queryParamMap.get('orderId') || 0);
    this.loadOrders(queryOrderId);
    this.loadCompletedResults();
  }

  loadOrders(initialOrderId = 0): void {
    this.api.getAllOrders().subscribe({
      next: (data) => {
        this.orders = data;
        if (initialOrderId > 0) {
          this.selectOrder(initialOrderId);
        }
      },
      error: () => (this.errorMessage = 'Failed to load orders.')
    });
  }

  loadCompletedResults(): void {
    this.api.getAllResults().subscribe({
      next: (data) => (this.completedResults = data),
      error: () => (this.errorMessage = 'Failed to load completed results.')
    });
  }

  selectOrder(orderId: number): void {
    this.selectedOrderId = orderId;
    this.onOrderSelected();
  }

  onOrderSelected(): void {
    this.successMessage = '';
    this.errorMessage = '';
    this.selectedResult = null;
    this.selectedOrder = this.orders.find((o) => o.id === this.selectedOrderId) || null;

    if (!this.selectedOrder) {
      return;
    }

    if (this.selectedOrder.status === 'COMPLETED') {
      this.api.getResultByOrder(this.selectedOrder.id).subscribe({
        next: (res) => {
          this.selectedResult = res;
          this.form = {
            resultValue: res.resultValue,
            technicianNotes: res.technicianNotes || ''
          };
        },
        error: () => {
          this.form = { resultValue: '', technicianNotes: '' };
        }
      });
    } else {
      this.form = { resultValue: '', technicianNotes: '' };
    }
  }

  submitResult(): void {
    if (!this.selectedOrder) {
      return;
    }
    this.saving = true;
    this.successMessage = '';
    this.errorMessage = '';

    this.api.submitResult(this.selectedOrder.id, this.form).subscribe({
      next: (saved) => {
        this.selectedResult = saved;
        this.selectedOrder = saved.order;
        this.successMessage = `Result saved and order ${saved.order.orderNumber} marked as Completed.`;
        this.saving = false;
        this.loadOrders(saved.order.id);
        this.loadCompletedResults();
      },
      error: (err) => {
        this.errorMessage = err?.error?.message || 'Could not save result.';
        this.saving = false;
      }
    });
  }

  exportPdfReport(result: TestResult): void {
    const reportWindow = window.open('', '_blank', 'width=820,height=650');
    if (!reportWindow) {
      this.errorMessage = 'Popup blocked. Please allow popups to print/export the PDF report.';
      return;
    }

    const esc = (val: string | number | undefined | null): string =>
      String(val ?? '')
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;');

    const html = `<!doctype html>
<html>
<head>
  <meta charset="utf-8" />
  <title>Pathology Report - ${esc(result.order.orderNumber)}</title>
  <style>
    body { font-family: 'Segoe UI', Arial, sans-serif; margin: 36px; color: #1b2a3d; }
    .header { border-bottom: 2px solid #0f62fe; padding-bottom: 12px; margin-bottom: 20px; display: flex; justify-content: space-between; align-items: baseline; }
    .header h1 { margin: 0; font-size: 22px; color: #0f62fe; }
    .meta { display: grid; grid-template-columns: 1fr 1fr; gap: 10px 24px; margin-bottom: 24px; font-size: 14px; }
    table { width: 100%; border-collapse: collapse; margin-bottom: 20px; }
    th, td { border: 1px solid #d0d7de; padding: 10px 12px; text-align: left; font-size: 14px; }
    th { background: #f4f7fb; }
    .notes { background: #f8fafc; border: 1px solid #d0d7de; padding: 12px; border-radius: 6px; font-size: 14px; }
    .footer { margin-top: 40px; font-size: 12px; color: #5b6b7f; border-top: 1px solid #d0d7de; padding-top: 10px; }
    @media print { .no-print { display: none; } }
  </style>
</head>
<body>
  <div class="header">
    <h1>Pathology Lab Report</h1>
    <span>Order: <strong>${esc(result.order.orderNumber)}</strong></span>
  </div>
  <div class="meta">
    <div><strong>Patient Name:</strong> ${esc(result.order.patientName)}</div>
    <div><strong>Order Date:</strong> ${esc(result.order.orderDate)}</div>
    <div><strong>Phone:</strong> ${esc(result.order.phone)}</div>
    <div><strong>Completed At:</strong> ${esc(new Date(result.completedAt).toLocaleString())}</div>
  </div>
  <table>
    <thead>
      <tr>
        <th>Test Name</th>
        <th>Code</th>
        <th>Sample Type</th>
        <th>Observed Result</th>
        <th>Normal Range</th>
      </tr>
    </thead>
    <tbody>
      <tr>
        <td>${esc(result.order.test.name)}</td>
        <td>${esc(result.order.test.code)}</td>
        <td>${esc(result.order.test.sampleType)}</td>
        <td><strong>${esc(result.resultValue)}</strong></td>
        <td>${esc(result.order.test.normalRange)}</td>
      </tr>
    </tbody>
  </table>
  <div class="notes">
    <strong>Technician Notes:</strong> ${esc(result.technicianNotes || 'None')}
  </div>
  <div class="footer">
    Generated by Pathology Mini-Module &bull; Status: ${esc(result.order.status)}
  </div>
  <script>window.onload = function() { window.print(); };</script>
</body>
</html>`;

    reportWindow.document.open();
    reportWindow.document.write(html);
    reportWindow.document.close();
  }
}
