import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import {
  CreateOrderRequest,
  CreateTestRequest,
  PathologyTest,
  SubmitResultRequest,
  TestOrder,
  TestResult
} from '../models/pathology.models';

@Injectable({
  providedIn: 'root'
})
export class PathologyApiService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = 'http://localhost:8080/api';

  getTests(search?: string): Observable<PathologyTest[]> {
    let params = new HttpParams();
    if (search && search.trim().length > 0) {
      params = params.set('search', search.trim());
    }
    return this.http.get<PathologyTest[]>(`${this.baseUrl}/tests`, { params });
  }

  createTest(payload: CreateTestRequest): Observable<PathologyTest> {
    return this.http.post<PathologyTest>(`${this.baseUrl}/tests`, payload);
  }

  getTodayOrders(): Observable<TestOrder[]> {
    return this.http.get<TestOrder[]>(`${this.baseUrl}/orders/today`);
  }

  getAllOrders(date?: string): Observable<TestOrder[]> {
    let params = new HttpParams();
    if (date) {
      params = params.set('date', date);
    }
    return this.http.get<TestOrder[]>(`${this.baseUrl}/orders`, { params });
  }

  createOrder(payload: CreateOrderRequest): Observable<TestOrder> {
    return this.http.post<TestOrder>(`${this.baseUrl}/orders`, payload);
  }

  submitResult(orderId: number, payload: SubmitResultRequest): Observable<TestResult> {
    return this.http.post<TestResult>(`${this.baseUrl}/orders/${orderId}/result`, payload);
  }

  getResultByOrder(orderId: number): Observable<TestResult> {
    return this.http.get<TestResult>(`${this.baseUrl}/orders/${orderId}/result`);
  }

  getAllResults(): Observable<TestResult[]> {
    return this.http.get<TestResult[]>(`${this.baseUrl}/results`);
  }
}
