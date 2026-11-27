# Pathology Mini-Module

A full-stack Pathology Lab mini-module built with **Spring Boot**, **Spring Data JPA**, **MySQL**, and **Angular** covering:
1. **Test Master Setup** (add test, list tests, search by test name)
2. **Test Order / Lab Request** (create order with unique order number, list today's orders & all orders)
3. **Result Entry & Report** (enter result value & technician notes, mark order as `COMPLETED`, view completed reports, export/print PDF report)

---

## Tech Stack
- **Backend:** Java 21, Spring Boot, Spring Data JPA, Jakarta Validation, MySQL 8
- **Frontend:** Angular 19 (Standalone Components)
- **Database:** MySQL (`pathology_db` auto-created on startup via JDBC URL)

---

## Setup & Run Instructions

### 1. Database (MySQL)
Ensure MySQL 8 is running on `localhost:3306`.
Update credentials if needed in `backend/src/main/resources/application.properties` (or set environment variables `DB_USERNAME` and `DB_PASSWORD`, both defaulting to `root`):
```properties
spring.datasource.url=jdbc:mysql://localhost:3306/pathology_db?createDatabaseIfNotExist=true&useSSL=false&allowPublicKeyRetrieval=true&serverTimezone=UTC
spring.datasource.username=${DB_USERNAME:root}
spring.datasource.password=${DB_PASSWORD:root}
```
> On first startup against an empty database, `DataInitializer` automatically seeds 5 sample pathology tests and 2 sample orders (1 `COMPLETED`, 1 `PENDING`) so the app is immediately demo-ready.

### 2. Run Backend (Spring Boot)
```powershell
cd backend
.\mvnw.cmd spring-boot:run
```
Backend API runs at `http://localhost:8080`.

To run backend tests (uses H2 in-memory database in MySQL compatibility mode):
```powershell
cd backend
.\mvnw.cmd test
```

### 3. Run Frontend (Angular)
```powershell
cd frontend
npm install
npm start
```
Frontend UI runs at `http://localhost:4200`.

---

## REST API Endpoints

| Feature | Method & Path | Description |
|---|---|---|
| **Test Master** | `GET /api/tests?search=` | List all tests or search by test name |
| | `POST /api/tests` | Add a new pathology test (`name`, `code`, `sampleType`, `normalRange`, `price`) |
| **Test Orders** | `GET /api/orders/today` | List all orders for today |
| | `GET /api/orders?date=` | List all orders (optionally filtered by `YYYY-MM-DD`) |
| | `POST /api/orders` | Create a test order and generate a unique `orderNumber` (`ORD-YYYYMMDD-XXXX`) |
| **Result Entry** | `POST /api/orders/{orderId}/result` | Save `resultValue` & `technicianNotes` and mark order as `COMPLETED` |
| | `GET /api/orders/{orderId}/result` | View completed result for an order |
| | `GET /api/results` | List all completed results |

---

## Functional Flow & Code Flow (Assessment Reference)

1. **Test Master (`/tests`)**
   - **UI:** `TestMasterComponent` sends `POST /api/tests` to create a test and `GET /api/tests?search=` on search input.
   - **Backend:** `PathologyTestController` -> `PathologyTestService` (normalizes & checks unique `code`) -> `PathologyTestRepository` -> `pathology_tests` table.
2. **Test Order (`/orders`)**
   - **UI:** `TestOrderComponent` loads tests for the dropdown, submits `POST /api/orders`, and toggles between `Today's Orders` (`GET /api/orders/today`) and `All Orders` (`GET /api/orders`).
   - **Backend:** `TestOrderController` -> `TestOrderService` (fetches `PathologyTest`, generates unique `orderNumber`, sets `status = PENDING`) -> `TestOrderRepository` -> `test_orders` table.
3. **Result Entry & Report (`/results`)**
   - **UI:** `ResultEntryComponent` selects an order, submits `POST /api/orders/{orderId}/result`, displays the completed report, and provides **Export / Print PDF Report** (`window.print()`).
   - **Backend:** `TestResultController` -> `TestResultService` (`@Transactional`: saves `TestResult`, sets `completedAt`, updates `TestOrder.status` to `COMPLETED`) -> `TestResultRepository` & `TestOrderRepository` -> `test_results` table.
