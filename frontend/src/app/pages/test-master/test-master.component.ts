import { CommonModule } from '@angular/common';
import { Component, OnInit, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { CreateTestRequest, PathologyTest } from '../../models/pathology.models';
import { PathologyApiService } from '../../services/pathology-api.service';

@Component({
  selector: 'app-test-master',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="grid-2">
      <section class="card">
        <h2 style="margin-top: 0;">Add Pathology Test</h2>

        <div *ngIf="successMessage" class="alert alert-success">{{ successMessage }}</div>
        <div *ngIf="errorMessage" class="alert alert-error">{{ errorMessage }}</div>

        <form (ngSubmit)="saveTest()" #testForm="ngForm">
          <div class="form-group">
            <label for="testName">Test Name *</label>
            <input
              id="testName"
              name="name"
              class="form-control"
              [(ngModel)]="form.name"
              placeholder="e.g., Complete Blood Count (CBC)"
              required
            />
          </div>

          <div class="form-group">
            <label for="testCode">Test Code *</label>
            <input
              id="testCode"
              name="code"
              class="form-control"
              [(ngModel)]="form.code"
              placeholder="e.g., CBC-01"
              required
            />
          </div>

          <div class="form-group">
            <label for="sampleType">Sample Type *</label>
            <input
              id="sampleType"
              name="sampleType"
              class="form-control"
              [(ngModel)]="form.sampleType"
              placeholder="e.g., Whole Blood (EDTA)"
              required
            />
          </div>

          <div class="form-group">
            <label for="normalRange">Normal Range *</label>
            <input
              id="normalRange"
              name="normalRange"
              class="form-control"
              [(ngModel)]="form.normalRange"
              placeholder="e.g., 4.5 - 11.0 x10^9/L"
              required
            />
          </div>

          <div class="form-group">
            <label for="price">Price (INR) *</label>
            <input
              id="price"
              name="price"
              type="number"
              min="0"
              step="0.01"
              class="form-control"
              [(ngModel)]="form.price"
              required
            />
          </div>

          <button type="submit" class="btn btn-primary" [disabled]="saving || testForm.invalid">
            {{ saving ? 'Saving...' : 'Add Test' }}
          </button>
        </form>
      </section>

      <section class="card">
        <div style="display: flex; justify-content: space-between; align-items: center; gap: 1rem; flex-wrap: wrap; margin-bottom: 1rem;">
          <h2 style="margin: 0;">Test Master List ({{ tests.length }})</h2>
          <div style="display: flex; gap: 0.5rem;">
            <input
              type="text"
              class="form-control"
              style="width: 220px;"
              [(ngModel)]="searchTerm"
              (ngModelChange)="loadTests()"
              placeholder="Search by test name..."
            />
            <button type="button" class="btn btn-secondary" *ngIf="searchTerm" (click)="clearSearch()">
              Clear
            </button>
          </div>
        </div>

        <div class="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Code</th>
                <th>Test Name</th>
                <th>Sample Type</th>
                <th>Normal Range</th>
                <th>Price</th>
              </tr>
            </thead>
            <tbody>
              <tr *ngFor="let t of tests">
                <td><strong>{{ t.code }}</strong></td>
                <td>{{ t.name }}</td>
                <td>{{ t.sampleType }}</td>
                <td>{{ t.normalRange }}</td>
                <td>{{ t.price | number: '1.2-2' }}</td>
              </tr>
              <tr *ngIf="!loading && tests.length === 0">
                <td colspan="5" style="text-align: center; color: var(--muted); padding: 1.5rem;">
                  No pathology tests found.
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>
    </div>
  `
})
export class TestMasterComponent implements OnInit {
  private readonly api = inject(PathologyApiService);

  tests: PathologyTest[] = [];
  searchTerm = '';
  loading = false;
  saving = false;
  successMessage = '';
  errorMessage = '';

  form: CreateTestRequest = {
    name: '',
    code: '',
    sampleType: '',
    normalRange: '',
    price: 0
  };

  ngOnInit(): void {
    this.loadTests();
  }

  loadTests(): void {
    this.loading = true;
    this.api.getTests(this.searchTerm).subscribe({
      next: (data) => {
        this.tests = data;
        this.loading = false;
      },
      error: () => {
        this.errorMessage = 'Failed to load pathology tests.';
        this.loading = false;
      }
    });
  }

  clearSearch(): void {
    this.searchTerm = '';
    this.loadTests();
  }

  saveTest(): void {
    this.saving = true;
    this.successMessage = '';
    this.errorMessage = '';

    this.api.createTest(this.form).subscribe({
      next: (created) => {
        this.successMessage = `Added test "${created.name}" (${created.code}).`;
        this.form = { name: '', code: '', sampleType: '', normalRange: '', price: 0 };
        this.saving = false;
        this.loadTests();
      },
      error: (err) => {
        this.errorMessage = err?.error?.message || 'Could not add pathology test.';
        this.saving = false;
      }
    });
  }
}
