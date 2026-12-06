# IT Asset Lifecycle Management System

A full-stack web application designed to manage and monitor company IT assets throughout their lifecycle — from registration and assignment to maintenance, return, and retirement.

The application provides a centralized platform for managing IT assets, employee assignments, asset inspections, maintenance activities, and lifecycle history.

---

## Table of Contents

- [Project Overview](#project-overview)
- [Key Features](#key-features)
- [Technology Stack](#technology-stack)
- [System Architecture](#system-architecture)
- [Application Data Flow](#application-data-flow)
- [Asset Lifecycle Workflow](#asset-lifecycle-workflow)
- [Database Design](#database-design)
- [Backend API Modules](#backend-api-modules)
- [Project Structure](#project-structure)
- [Installation and Setup](#installation-and-setup)
- [Testing and Validation](#testing-and-validation)
- [Future Scope](#future-scope)

---

## Project Overview

Organizations manage multiple IT assets such as laptops, desktops, monitors, keyboards, and other equipment. Tracking their availability, ownership, maintenance, and operational history manually can lead to data inconsistencies and inefficient asset utilization.

The **IT Asset Lifecycle Management System** addresses these challenges through a centralized application.

It enables administrators to:

- Register and maintain IT asset records.
- Manage employee information.
- Assign assets to employees and process returns.
- Inspect returned assets and evaluate their condition.
- Create and track maintenance records.
- Monitor asset lifecycle history.
- Retire assets with proper validation.
- View asset statistics through a dashboard.

The application follows a layered architecture separating the frontend, backend business logic, and database operations.

---

## Key Features

| Module | Description |
|---|---|
| Asset Management | Register, view, and update IT assets |
| Employee Management | Maintain employee information and status |
| Asset Assignment | Assign available assets to active employees |
| Asset Return | Process asset returns and update availability |
| Asset Inspection | Evaluate returned asset conditions |
| Maintenance Management | Create and track repair and preventive maintenance |
| Asset History | Maintain a chronological record of lifecycle events |
| Dashboard | Display asset statistics and operational summaries |
| Asset Retirement | Retire eligible assets with a recorded reason |

### Asset Status Management

The application uses the following asset statuses:

| Status | Meaning |
|---|---|
| `AVAILABLE` | Asset is available for assignment |
| `ASSIGNED` | Asset is currently assigned to an employee |
| `RETURNED` | Asset has been returned and is awaiting inspection |
| `IN_REPAIR` | Asset requires maintenance or repair |
| `RETIRED` | Asset has been permanently retired |

---

## Technology Stack

### Frontend
- React.js
- JavaScript
- Vite
- Tailwind CSS
- shadcn/ui
- Lucide React

### Backend
- Node.js
- Express.js
- RESTful APIs

### Database
- PostgreSQL
- Node PostgreSQL client (`pg`)

### Development Tools
- Visual Studio Code
- Git and GitHub
- Postman
- pgAdmin 4
- npm

---

## System Architecture

The application follows a three-layer architecture.

```mermaid
flowchart TB
    USER["Administrator / User"]

    subgraph FRONTEND["Presentation Layer"]
        UI["React.js Application"]
        PAGES["Application Pages"]
        API_CLIENT["API Service Layer"]
        UI --> PAGES
        PAGES --> API_CLIENT
    end

    subgraph BACKEND["Application Layer"]
        SERVER["Node.js + Express Server"]
        ROUTES["REST API Routes"]
        CONTROLLERS["Controllers"]
        SERVICES["Business Logic / Services"]
        SERVER --> ROUTES
        ROUTES --> CONTROLLERS
        CONTROLLERS --> SERVICES
    end

    subgraph DATABASE["Data Layer"]
        DB["PostgreSQL Database"]
    end

    USER --> UI
    API_CLIENT -->|"HTTP Requests / JSON"| SERVER
    SERVICES -->|"SQL Queries"| DB
    DB -->|"Query Results"| SERVICES
    SERVICES --> CONTROLLERS
    CONTROLLERS --> ROUTES
    ROUTES --> SERVER
    SERVER -->|"JSON Responses"| API_CLIENT
```

### Architecture Explanation

**1. Presentation Layer — React.js**

Provides the user interface for asset management, employee management, assignments, inspections, maintenance, history, and dashboard operations.

**2. Application Layer — Node.js and Express.js**

Handles incoming HTTP requests, API routing, request validation, business rules, database operations, and error responses.

**3. Data Layer — PostgreSQL**

Stores application information, including asset records, employee records, assignments, maintenance records, and lifecycle events.

---

## Application Data Flow

The following diagram illustrates how information travels through the application when a user performs an operation.

```mermaid
flowchart TD
    A["User Performs an Action"] --> B["React Frontend"]
    B --> C["API Service Layer"]
    C --> D["HTTP Request"]
    D --> E["Express.js API Route"]
    E --> F["Controller"]
    F --> G["Input Validation"]
    G --> H["Business Logic / Service"]
    H --> I[("PostgreSQL Database")]
    I --> J["Database Result"]
    J --> K["Controller Response"]
    K --> L["JSON API Response"]
    L --> M["React Updates the UI"]

    G -->|"Invalid Request"| N["Error Response"]
    N --> M
```

### Example: Assigning an Asset

1. The administrator selects an available asset and an employee in the React interface.
2. The frontend sends an assignment request to the backend.
3. Express routes the request to the assignment controller.
4. The backend validates the asset and employee.
5. Business logic checks that the asset is available and the employee is active.
6. PostgreSQL stores the assignment and updates the asset status.
7. A lifecycle event is recorded.
8. The backend returns a JSON response.
9. React refreshes the interface to display the updated asset status.

Database transactions and validation help maintain consistency during important lifecycle operations.

---

## Asset Lifecycle Workflow

The following workflow represents the main lifecycle transitions supported by the application.

```mermaid
flowchart TD
    START(["Register New Asset"]) --> AVAILABLE["AVAILABLE"]

    AVAILABLE --> ASSIGN["Assign to Employee"]
    ASSIGN --> ASSIGNED["ASSIGNED"]

    ASSIGNED --> RETURN["Process Asset Return"]
    RETURN --> RETURNED["RETURNED"]

    RETURNED --> INSPECT["Perform Asset Inspection"]

    INSPECT -->|"GOOD / FAIR"| AVAILABLE
    INSPECT -->|"POOR"| REPAIR["IN_REPAIR"]

    REPAIR --> MAINTENANCE["Maintenance Process"]
    MAINTENANCE --> COMPLETE["Maintenance Completed"]
    COMPLETE --> AVAILABLE

    AVAILABLE --> RETIRE["Retirement Validation"]
    RETURNED --> RETIRE
    REPAIR --> RETIRE

    RETIRE --> RETIRED["RETIRED"]

    RETIRED --> END(["Lifecycle Completed"])
```

### Important Business Rules

- Only available assets can be assigned.
- Only active employees can receive assignments.
- An asset cannot have multiple active assignments.
- Returned assets require inspection before becoming available again.
- Assets with poor inspection conditions move into repair.
- Maintenance records follow the `OPEN`, `IN_PROGRESS`, and `COMPLETED` workflow.
- An asset cannot be retired while it is assigned or has active maintenance.
- Retired assets cannot be assigned again.
- Important lifecycle operations are recorded in the asset history.

---

## Database Design

The application uses PostgreSQL as its relational database.

### Main Database Entities

| Table | Purpose |
|---|---|
| `assets` | Stores IT asset information and current status |
| `employees` | Stores employee information |
| `assignments` | Tracks asset allocation and return records |
| `maintenance_records` | Stores maintenance and repair information |
| `asset_events` | Maintains asset lifecycle history |

### Conceptual Entity Relationship Diagram

The following diagram shows the main logical relationships between the application's database entities. It is a conceptual overview, not a substitute for the exact PostgreSQL DDL.

```mermaid
erDiagram
    ASSETS ||--o{ ASSIGNMENTS : has
    EMPLOYEES ||--o{ ASSIGNMENTS : receives
    ASSETS ||--o{ MAINTENANCE_RECORDS : undergoes
    ASSETS ||--o{ ASSET_EVENTS : generates

    ASSETS {
        int id PK
        string asset_code
        string asset_name
        string category
        string brand
        string model
        string serial_number
        date purchase_date
        decimal purchase_cost
        string status
        string asset_condition
        text notes
    }

    EMPLOYEES {
        int id PK
    }

    ASSIGNMENTS {
        int id PK
        int asset_id FK
        int employee_id FK
    }

    MAINTENANCE_RECORDS {
        int id PK
        int asset_id FK
        string maintenance_type
        text issue_description
        string maintenance_status
    }

    ASSET_EVENTS {
        int id PK
        int asset_id FK
    }
```

**Relationship overview**

- One asset can have multiple assignment records over time.
- One employee can receive multiple asset assignments over time.
- One asset can have multiple maintenance records.
- One asset can generate multiple lifecycle history events.

**Note:** The diagram shows the core entities and known relationships. Confirm the remaining columns, primary keys, foreign keys, data types, and constraints against the actual PostgreSQL schema before treating it as the final database specification.

### Database Integrity

The application implements business-level validation and database consistency rules, including preventing multiple active assignments for the same asset.

---

## Backend API Modules

The backend exposes REST API endpoints organized by functional modules.

| Module | Responsibility |
|---|---|
| Assets | Asset creation, retrieval, and updates |
| Employees | Employee management |
| Assignments | Asset assignment and return |
| Inspections | Returned asset inspection |
| Maintenance | Maintenance record creation and status updates |
| Asset History | Lifecycle event retrieval |
| Dashboard | Asset statistics and summaries |
| Retirement | Asset retirement with validation |

The backend uses a route-controller-service structure to separate request handling from business logic and database operations.

---

## Project Structure

```text
it-asset-management/
│
├── backend/
│   ├── config/
│   │   └── db.js
│   │
│   ├── controllers/
│   │
│   ├── routes/
│   │
│   ├── services/
│   │
│   ├── server.js
│   ├── package.json
│   ├── package-lock.json
│   └── .gitignore
│
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── assets/
│   │   ├── components/
│   │   │   └── ui/
│   │   ├── lib/
│   │   ├── pages/
│   │   ├── services/
│   │   ├── App.jsx
│   │   ├── App.css
│   │   ├── index.css
│   │   └── main.jsx
│   │
│   ├── package.json
│   ├── package-lock.json
│   └── vite.config.js
│
├── .gitignore
└── README.md
```

---

## Installation and Setup

### Prerequisites

Install the following before running the project:

- Node.js and npm
- PostgreSQL
- Git

### 1. Clone the Repository

```bash
git clone https://github.com/YOUR_USERNAME/it-asset-lifecycle-management.git
cd it-asset-lifecycle-management
```

### 2. Backend Setup

```bash
cd backend
npm install
```

Create a `.env` file inside the backend folder:

```env
PORT=5000
DB_USER=your_database_username
DB_HOST=localhost
DB_NAME=it_asset_management
DB_PASSWORD=your_database_password
DB_PORT=5432
```

Replace the example values with your local PostgreSQL configuration.

Create the PostgreSQL database named `it_asset_management` and initialize its tables using your project's database schema.

Start the backend:

```bash
npm run dev
```

If your backend uses a different development script, use the script defined in `backend/package.json`.

Backend URL:

```text
http://localhost:5000
```

### 3. Frontend Setup

Open another terminal:

```bash
cd frontend
npm install
npm run dev
```

Frontend URL:

```text
http://localhost:5173
```

---

## Testing and Validation

The application has been functionally tested across its major modules.

Key validation scenarios include:

- Creating and retrieving assets.
- Managing employee records.
- Assigning available assets to active employees.
- Preventing duplicate active assignments.
- Processing asset returns.
- Inspecting returned assets.
- Creating and updating maintenance records.
- Tracking lifecycle history.
- Viewing dashboard information.
- Validating retirement restrictions.

Testing focuses on both successful operations and invalid business scenarios to help maintain data integrity.

---

## Future Scope

The application can be extended with the following improvements:

### 1. Authentication and Role-Based Access Control
Introduce secure login, administrator roles, employee access, and permission-based operations.

### 2. Email and Notification System
Send automated notifications for asset assignments, returns, maintenance schedules, and overdue assets.

### 3. QR Code and Barcode Integration
Generate unique QR codes or barcodes for assets to simplify identification and tracking.

### 4. Cloud Deployment
Deploy the frontend, backend, and PostgreSQL database to cloud infrastructure for centralized access.

### 5. Advanced Analytics and Reporting
Provide asset utilization reports, maintenance cost analysis, depreciation tracking, and lifecycle performance insights.

### 6. Preventive Maintenance Scheduling
Introduce scheduled maintenance reminders based on asset age, usage, and maintenance history.

### 7. Audit and Security Enhancements
Add detailed audit logs, stronger access controls, and improved security monitoring.

---

## Conclusion

The IT Asset Lifecycle Management System demonstrates how a full-stack web application can centralize IT asset operations through a React frontend, Node.js and Express backend, and PostgreSQL database.

By combining structured data management, business-rule validation, lifecycle tracking, and modular architecture, the application provides a foundation for efficient and reliable IT asset management.

---

**Technology:** React.js | Node.js | Express.js | PostgreSQL

**Project Type:** Full-Stack Web Application