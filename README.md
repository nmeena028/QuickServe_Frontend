# QuickServe — Restaurant Management & QR-Based Ordering System

QuickServe is a full-stack **Restaurant Management & Contactless QR-Based Ordering System** built with **Java 21, Spring Boot, Spring Security (JWT), Spring Data JPA, MySQL, WebSocket/STOMP, React, Vite, and Tailwind CSS**.

---

## Project Structure

```text
QuickServe/
├── QuickServe-For-Restaurant/   # Spring Boot 4 / Java 21 Backend
│   ├── src/main/java/.../
│   │   ├── Config/              # OpenAPI, WebSocket/STOMP, WebMvc, DataInitializer
│   │   ├── Common/              # ApiResponse, PagedResponse
│   │   ├── Controller/          # REST Controllers (Auth, Public QR, Admin, Staff, etc.)
│   │   ├── Dto/                 # Request & Response DTOs with Bean Validation
│   │   ├── Entity/              # JPA Entities & Enums
│   │   ├── Exception/           # GlobalExceptionHandler & custom exceptions
│   │   ├── Repo/                # Spring Data JPA Repositories
│   │   ├── Security/            # JWT Filter, JwtUtil, SecurityConfig, RBAC helper
│   │   └── Service/             # Business logic, Cart, Order lifecycle, Razorpay, Analytics
│   └── .env.example
├── frontend/                    # React 19 + Vite + Tailwind CSS Frontend
│   ├── src/
│   │   ├── api/                 # Centralized Axios client & domain API modules
│   │   ├── components/          # ProtectedRoute, StatusBadge
│   │   ├── context/             # AuthContext, ThemeContext, ToastContext
│   │   ├── hooks/               # useWebSocket (STOMP)
│   │   ├── layouts/             # AdminLayout, StaffLayout
│   │   └── pages/               # Admin, Staff, Customer QR, and Login pages
│   └── .env.example
└── README.md
```

---

## Roles & Permissions

1. **ADMIN**
   - Full restaurant management: Dashboard, Orders, Menu, Categories, Tables, QR Code generation/download, Staff account management, Customers, Payments & Refunds, Inventory & Low-Stock Alerts, Reservations, Sales Analytics, Restaurant Settings, and Profile.
2. **STAFF (Cash Counter)**
   - Operational counter & kitchen-queue view: Incoming/Preparing/Ready/Served orders, permitted order status transitions (`ACCEPTED -> PREPARING -> READY -> SERVED -> COMPLETED`), Table status overview, Bill generation, and Cash payment confirmation.
   - Blocked from Admin settings, Staff management, Inventory, and Analytics.
3. **CUSTOMER (Guest via QR)**
   - No login required. Scans table QR (`/menu/:qrToken`), browses menu, customizes items, uses backend-calculated Cart + promo codes (`WELCOME10`), places order, pays at counter or via Razorpay Test Mode, and tracks live order status (`/track/:orderNumber?token=...`).

---

## Setup & Running Locally

### 1. MySQL Database
Create a MySQL database (or let Hibernate auto-create it with `createDatabaseIfNotExist=true`):
```sql
CREATE DATABASE IF NOT EXISTS quickserve;
```

### 2. Backend (`QuickServe-For-Restaurant/`)
Copy `.env.example` values into your environment variables:
- `DB_URL` (default: `jdbc:mysql://localhost:3306/quickserve?...`)
- `DB_USERNAME` (default: `root`)
- `DB_PASSWORD` (your MySQL password)
- `JWT_SECRET` (minimum 32 characters)
- `RAZORPAY_KEY_ID` & `RAZORPAY_KEY_SECRET` (optional — for Razorpay Test Mode)

Run the backend:
```bash
cd QuickServe-For-Restaurant
./mvnw spring-boot:run
```
- API Base URL: `http://localhost:8080`
- Swagger UI: `http://localhost:8080/swagger-ui.html`
- WebSocket STOMP: `ws://localhost:8080/ws`

### 3. Frontend (`frontend/`)
```bash
cd frontend
cp .env.example .env
npm install
npm run dev
```
- Frontend URL: `http://localhost:5173`

---

## Demo Accounts (Auto-Seeded when `SEED_DATA=true`)

| Role | Email | Password |
| :--- | :--- | :--- |
| **ADMIN** | `admin@quickserve.io` | `Admin@123` |
| **STAFF** | `staff@quickserve.io` | `Staff@123` |

---

## Key API Endpoints

- **Auth:** `POST /api/auth/login`, `POST /api/auth/refresh`, `POST /api/auth/logout`, `GET /api/auth/me`, `POST /api/auth/change-password`
- **Public QR & Ordering:** `GET /api/public/restaurants`, `GET /api/public/qr/{qrToken}`, `POST /api/public/qr/{qrToken}/cart/items`, `POST /api/public/qr/{qrToken}/orders`, `GET /api/public/orders/{orderNumber}?token=...`
- **Orders & Billing:** `GET /api/orders`, `PATCH /api/orders/{id}/status`, `POST /api/staff/orders/{id}/serve`, `POST /api/staff/orders/{id}/complete`, `GET /api/orders/{id}/bill`
- **Payments:** `GET /api/payments`, `POST /api/staff/payments/record`, `POST /api/admin/payments/{id}/refund`, `POST /api/public/orders/{orderNumber}/payments/razorpay/initiate`
- **Admin:** `/api/admin/restaurant`, `/api/admin/users`, `/api/admin/categories`, `/api/admin/products`, `/api/admin/tables`, `/api/admin/tables/{id}/qr/download`, `/api/inventory/**`, `/api/reservations/**`, `/api/analytics`
