# Employee Management System (EMS)

A full-stack enterprise HR management system built with **Spring Boot 3.2** (Java 17) and **React 18**.

---

## Tech Stack

### Backend
- Java 17 + Spring Boot 3.2
- Spring Security + JWT Authentication
- Spring Data JPA + PostgreSQL
- Maven + Lombok + Swagger/OpenAPI

### Frontend
- React 18 + Vite
- React Router v6
- Axios + React Hot Toast
- Chart.js + react-chartjs-2
- Lucide Icons + Framer Motion

---

## Prerequisites

- Java 17+
- Maven 3.8+
- Node.js 18+
- PostgreSQL 14+

---

## Database Setup

```sql
CREATE DATABASE ems_db;
```

Then run the schema:
```bash
psql -U postgres -d ems_db -f backend/src/main/resources/schema.sql
psql -U postgres -d ems_db -f backend/src/main/resources/sample_data.sql
```

---

## Backend Setup

```bash
cd backend

# Configure database in application.properties
# spring.datasource.url=jdbc:postgresql://localhost:5432/ems_db
# spring.datasource.username=postgres
# spring.datasource.password=postgres

mvn spring-boot:run
```

Backend runs on: **http://localhost:8080**

Swagger UI: **http://localhost:8080/swagger-ui.html**

---

## Frontend Setup

```bash
cd frontend

npm install

npm run dev
```

Frontend runs on: **http://localhost:5173**

---

## Demo Credentials

All demo accounts use **`password`** as their login password.

| Role         | Email                | Password   |
|-------------|----------------------|------------|
| Admin        | `admin@ems.com`      | `password` |
| HR Manager   | `priya.hr@ems.com`   | `password` |
| Employee     | `arjun.k@ems.com`    | `password` |

Additional demo Employee accounts (all using `password`):
- `sneha.p@ems.com`
- `rahul.v@ems.com`
- `ananya.s@ems.com`
- `vikram.r@ems.com`

> **Note:** The database initialization runner automatically synchronizes and hashes the password for all default accounts to `password` on startup.

---

## Features

- ✅ JWT Authentication & Role-Based Access Control
- ✅ Employee Records Management (CRUD)
- ✅ Department Management
- ✅ Attendance Tracking
- ✅ Leave Management with Approval Workflow
- ✅ Payroll Processing & Payslip Generation
- ✅ Performance Reviews (1–5 star rating)
- ✅ Analytics Dashboard with Charts
- ✅ Reports (Overview, Employees, Attendance, Payroll)
- ✅ Notifications System
- ✅ Employee Profile Page
- ✅ Responsive UI with premium design
- ✅ Swagger API Documentation

---

## API Endpoints

| Method | Endpoint                    | Description              |
|--------|-----------------------------|--------------------------|
| POST   | /api/auth/register          | Register user            |
| POST   | /api/auth/login             | Login                    |
| GET    | /api/employees              | List employees           |
| POST   | /api/employees              | Create employee          |
| GET    | /api/departments            | List departments         |
| GET    | /api/attendance             | List attendance          |
| POST   | /api/attendance             | Mark attendance          |
| GET    | /api/leaves                 | List leave requests      |
| POST   | /api/leaves/apply/{id}      | Apply for leave          |
| PUT    | /api/leaves/{id}/review     | Approve/reject leave     |
| GET    | /api/payroll                | List payroll             |
| POST   | /api/payroll                | Create payroll           |
| GET    | /api/performance            | List reviews             |
| POST   | /api/performance            | Create review            |
| GET    | /api/dashboard/stats        | Dashboard analytics      |

---

## Project Structure

```
Employee-Management-System/
├── backend/
│   ├── src/main/java/com/ems/
│   │   ├── controller/        # REST controllers
│   │   ├── service/           # Business logic
│   │   ├── repository/        # JPA repositories
│   │   ├── entity/            # JPA entities
│   │   ├── dto/               # Request/Response DTOs
│   │   ├── security/          # JWT + Spring Security
│   │   └── exception/         # Global error handling
│   ├── src/main/resources/
│   │   ├── application.properties
│   │   ├── schema.sql
│   │   └── sample_data.sql
│   └── pom.xml
└── frontend/
    ├── src/
    │   ├── pages/             # Page components
    │   ├── components/        # Reusable components
    │   ├── context/           # Auth context
    │   ├── services/          # API calls
    │   └── App.jsx
    ├── package.json
    └── vite.config.js
```
