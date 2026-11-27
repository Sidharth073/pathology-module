export interface PathologyTest {
  id: number;
  name: string;
  code: string;
  sampleType: string;
  normalRange: string;
  price: number;
  createdAt?: string;
}

export interface CreateTestRequest {
  name: string;
  code: string;
  sampleType: string;
  normalRange: string;
  price: number;
}

export type OrderStatus = 'PENDING' | 'COMPLETED';

export interface TestOrder {
  id: number;
  orderNumber: string;
  patientName: string;
  phone: string;
  test: PathologyTest;
  orderDate: string;
  status: OrderStatus;
  createdAt?: string;
}

export interface CreateOrderRequest {
  patientName: string;
  phone: string;
  testId: number;
  orderDate: string;
}

export interface TestResult {
  id: number;
  order: TestOrder;
  resultValue: string;
  technicianNotes: string;
  completedAt: string;
}

export interface SubmitResultRequest {
  resultValue: string;
  technicianNotes: string;
}
