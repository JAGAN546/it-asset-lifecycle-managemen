# IT Asset Lifecycle Management System

A full-stack web application for managing company IT assets and tracking their lifecycle, from registration and assignment to return, inspection, maintenance, and retirement.

The application helps organizations maintain asset records, manage employee assignments, monitor asset conditions, and track asset history through a centralized system.

---

## 1. Project Overview

The IT Asset Lifecycle Management System is designed to simplify the management of organizational IT assets such as laptops, desktops, monitors, and other equipment.

It provides a centralized interface for managing assets and their lifecycle while maintaining structured records in a PostgreSQL database.

### Key Features

- **Asset Management:** Add, view, update, and manage IT assets.
- **Employee Management:** Maintain employee information and employment status.
- **Asset Assignment:** Assign available assets to active employees.
- **Asset Return:** Record asset returns and update their lifecycle status.
- **Asset Inspection:** Inspect returned assets and update their condition.
- **Maintenance Management:** Track assets requiring repair and maintenance.
- **Lifecycle History:** Maintain records of important asset activities.
- **Dashboard:** View asset-related information and summaries.
- **Asset Retirement:** Retire assets that are no longer suitable for use.

---

## 2. Technology Stack

| Layer | Technologies |
|---|---|
| Frontend | React.js, JavaScript, Vite |
| UI and Styling | Tailwind CSS, shadcn/ui, Lucide React |
| Backend | Node.js, Express.js |
| API | REST API |
| Database | PostgreSQL |
| Database Connectivity | Node.js `pg` package |
| Development Tools | VS Code, npm, Postman, pgAdmin 4 |
| Version Control | Git and GitHub |

---

## 3. System Architecture

The application follows a layered architecture that separates the frontend, backend, and database responsibilities.

```mermaid
flowchart TD
    A[User / Administrator]
    B[React Frontend]
    C[API Service Layer]
    D[Express.js Backend]
    E[Routes]
    F[Controllers]
    G[Services and Business Logic]
    H[(PostgreSQL Database)]

    A --> B
    B --> C
    C -->|HTTP Requests| D
    D --> E
    E --> F
    F --> G
    G --> H
    H --> G
    G --> F
    F -->|JSON Response| D
    D --> C
    C --> B
```

### Architecture Components

1. **Frontend:** Provides the user interface for asset and employee management.
2. **API Service Layer:** Handles communication between the frontend and backend.
3. **Backend:** Processes HTTP requests through Express.js.
4. **Routes:** Direct incoming requests to the appropriate controllers.
5. **Controllers:** Handle request processing and responses.
6. **Services:** Implement application logic and business rules.
7. **Database:** PostgreSQL stores asset, employee, and assignment information.

---

## 4. Application Data Flow

The application follows this general request-response flow:

```mermaid
flowchart TD
    A[User Performs an Action]
    B[React Component]
    C[Frontend API Service]
    D[HTTP Request]
    E[Express Route]
    F[Controller]
    G[Input Validation and Business Rules]
    H[Service Layer]
    I[(PostgreSQL Database)]
    J[JSON Response]
    K[Frontend Updates UI]

    A --> B
    B --> C
    C --> D
    D --> E
    E --> F
    F --> G
    G --> H
    H --> I
    I --> H
    H --> J
    J --> K
```

### Example: Creating an Asset

1. The administrator enters asset information in the React interface.
2. The frontend sends a POST request to the backend API.
3. Express.js receives the request.
4. The controller processes the request.
5. The backend validates the provided information.
6. The database stores the asset record.
7. The backend returns a JSON response.
8. The frontend displays the result.

---

## 5. Asset Lifecycle Workflow

Assets move through different statuses depending on their usage and condition.

```mermaid
flowchart TD
    A[Register New Asset]
    B[AVAILABLE]
    C[Assign to Employee]
    D[ASSIGNED]
    E[Return Asset]
    F[RETURNED]
    G[Inspect Asset]
    H{Asset Condition?}
    I[AVAILABLE]
    J[IN_REPAIR]
    K[Complete Maintenance]
    L[RETIRED]

    A --> B
    B --> C
    C --> D
    D --> E
    E --> F
    F --> G
    G --> H
    H -->|GOOD / FAIR| I
    H -->|POOR| J
    J --> K
    K --> I
    I --> L
```

### Asset Statuses

| Status | Description |
|---|---|
| AVAILABLE | Asset is available for assignment. |
| ASSIGNED | Asset is currently assigned to an employee. |
| RETURNED | Asset has been returned and is awaiting inspection or processing. |
| IN_REPAIR | Asset requires maintenance or repair. |
| RETIRED | Asset has been permanently removed from active use. |

---

## 6. Database Design

The database uses PostgreSQL to store application information.

The SQL definitions supplied for this project contain three tables:

- `assets`
- `employees`
- `assignments`

### 6.1 Entity Relationship Diagram (ERD)

The following diagram represents the relationships defined by the supplied foreign keys.

```mermaid
erDiagram
    ASSETS ||--o{ ASSIGNMENTS : has
    EMPLOYEES ||--o{ ASSIGNMENTS : receives

    ASSETS {
        int id PK
        varchar asset_code UK
        varchar asset_name
        varchar category
        varchar brand
        varchar model
        varchar serial_number UK
        date purchase_date
        numeric purchase_cost
        varchar status
        varchar asset_condition
        text notes
        timestamp created_at
        timestamp updated_at
    }

    EMPLOYEES {
        int id PK
        varchar employee_code UK
        varchar full_name
        varchar email UK
        varchar department
        varchar job_title
        varchar phone
        varchar employment_status
        timestamp created_at
        timestamp updated_at
    }

    ASSIGNMENTS {
        int id PK
        int asset_id FK
        int employee_id FK
        timestamp assigned_at
        date expected_return_date
        timestamp returned_at
        text assignment_notes
        timestamp created_at
    }
```

### 6.2 Database Tables

**1. Assets**

Stores information about company IT assets.

| Column | Description |
|---|---|
| id | Primary key |
| asset_code | Unique asset identification code |
| asset_name | Name of the asset |
| category | Asset category |
| brand | Manufacturer or brand |
| model | Asset model |
| serial_number | Unique serial number |
| purchase_date | Date of purchase |
| purchase_cost | Purchase price |
| status | Current lifecycle status |
| asset_condition | Current physical condition |
| notes | Additional information |
| created_at | Record creation timestamp |
| updated_at | Last update timestamp |

**2. Employees**

Stores employee information used for asset assignments.

| Column | Description |
|---|---|
| id | Primary key |
| employee_code | Unique employee code |
| full_name | Employee name |
| email | Unique employee email |
| department | Employee department |
| job_title | Employee job title |
| phone | Contact number |
| employment_status | ACTIVE or INACTIVE |
| created_at | Record creation timestamp |
| updated_at | Last update timestamp |

**3. Assignments**

Stores asset assignment and return information.

| Column | Description |
|---|---|
| id | Primary key |
| asset_id | Foreign key referencing assets |
| employee_id | Foreign key referencing employees |
| assigned_at | Assignment timestamp |
| expected_return_date | Expected return date |
| returned_at | Actual return timestamp |
| assignment_notes | Assignment-related notes |
| created_at | Record creation timestamp |

### 6.3 Database Constraints

The supplied SQL defines the following constraints:

- Primary keys for all three tables.
- Unique asset codes.
- Unique asset serial numbers.
- Unique employee codes.
- Unique employee email addresses.
- Foreign keys connecting assignments to assets and employees.
- Asset status validation using a CHECK constraint.
- Employee employment status validation using a CHECK constraint.
- Default asset status of `AVAILABLE`.
- Default employee status of `ACTIVE`.

---

## 7. Backend API Modules

The backend exposes REST API endpoints to support the application's operations.

The main functional modules include:

| Module | Purpose |
|---|---|
| Assets | Create, retrieve, and update assets |
| Employees | Manage employee records |
| Assignments | Assign and return assets |
| Inspection | Record returned asset conditions |
| Maintenance | Manage repair and maintenance activities |
| History | View asset lifecycle activities |
| Dashboard | Retrieve asset statistics |
| Retirement | Retire eligible assets |

---

## 8. Project Structure

The project is organized into separate frontend and backend directories.

```text
it-asset-management/
│
├── backend/
│   ├── config/
│   │   └── db.js
│   ├── controllers/
│   ├── routes/
│   ├── services/
│   ├── server.js
│   ├── package.json
│   └── package-lock.json
│
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   └── services/
│   │       └── api.js
│   ├── package.json
│   └── package-lock.json
│
├── .gitignore
└── README.md
```

---

## 9. Installation and Setup

### Prerequisites

Install the following:

- Node.js and npm
- PostgreSQL
- Git

### Step 1: Clone the Repository

```bash
git clone https://github.com/YOUR_USERNAME/it-asset-lifecycle-management.git
cd it-asset-lifecycle-management
```

Replace `YOUR_USERNAME` with your GitHub username.

### Step 2: Backend Setup

```bash
cd backend
npm install
```

Create a `.env` file inside the backend directory:

```env
PORT=5000
DB_USER=your_postgres_username
DB_HOST=localhost
DB_NAME=your_database_name
DB_PASSWORD=your_postgres_password
DB_PORT=5432
```

Create the PostgreSQL database and execute your table creation SQL in pgAdmin 4 or the PostgreSQL command-line interface.

Start the backend using the development script configured in `backend/package.json`:

```bash
npm run dev
```

### Step 3: Frontend Setup

Open another terminal:

```bash
cd frontend
npm install
npm run dev
```

### Step 4: Open the Application

Frontend:

```text
http://localhost:5173
```

Backend:

```text
http://localhost:5000
```

---

## 10. Testing and Validation

The application can be tested through its frontend and REST API endpoints.

Important test scenarios include:

- Creating an asset with valid information.
- Retrieving all assets.
- Updating asset information.
- Creating and managing employee records.
- Assigning an available asset to an active employee.
- Preventing assignment of an already-assigned asset.
- Returning an assigned asset.
- Inspecting a returned asset.
- Moving an asset into maintenance.
- Completing maintenance.
- Viewing lifecycle history.
- Retiring eligible assets.

API requests can be tested using Postman or another REST API client.

---

## 11. Future Scope

Potential improvements include:

1. **Authentication and Authorization:** Add secure login and role-based access control.
2. **QR Code and Barcode Integration:** Enable faster asset identification.
3. **Email Notifications:** Notify employees and administrators about assignments and return dates.
4. **Cloud Deployment:** Deploy the application using cloud infrastructure.
5. **Advanced Analytics:** Add reports and asset utilization analytics.
6. **Preventive Maintenance:** Introduce scheduled maintenance reminders.
7. **Audit Logging:** Improve traceability of important system operations.

---

## 12. Conclusion

The IT Asset Lifecycle Management System demonstrates the development of a full-stack application using React, Node.js, Express.js, and PostgreSQL.

It brings together frontend development, REST API integration, relational database management, and business logic to support the lifecycle management of company IT assets.

The project also demonstrates practical implementation of asset assignment, return workflows, status validation, and database relationships.

---

## Author

Developed as a full-stack application project.