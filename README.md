# SmartStock – Inventory & Order Management System

SmartStock is a full-stack inventory and order management application built to help businesses manage products, customers, orders, and stock efficiently.

The application provides a dashboard with business statistics, inventory insights, sales reports, and order tracking through a responsive user interface.

## Features

### 1. Dashboard
- Total products, customers, and orders.
- Total revenue and products sold.
- Order statistics by status.
- Monthly revenue charts.
- Best-selling and least-selling product analysis.
- Recent orders overview.

### 2. Product Management
- Add, view, update, and delete products.
- Product search and filtering.
- Inventory quantity tracking.
- Product price and category management.

### 3. Customer Management
- Add, view, update, and delete customers.
- Search customers.
- View customer statistics.

### 4. Order Management
- Create orders with multiple products.
- Select customers and products.
- Calculate order totals automatically.
- Track order status: PLACED, SHIPPED, DELIVERED, CANCELLED.
- View order details.
- Delete orders.
- Automatically deduct stock when an order is created.
- Restore stock when an order is cancelled or deleted.

### 5. Inventory Management
- Monitor available stock.
- Identify low-stock products.
- Track out-of-stock products.
- View category-wise inventory distribution.
- Calculate inventory value.

### 6. Reports
- Sales reports.
- Revenue reports.
- Product sales reports.
- Inventory valuation reports.
- CSV export.

### 7. Settings
- Configure application name.
- Set low-stock threshold.
- Configure default order status.
- Save settings in browser local storage.

## Technology Stack

**Backend**
- Java
- Spring Boot
- Spring Data JPA
- Hibernate
- Oracle SQL
- Maven
- REST APIs

**Frontend**
- React.js
- Vite
- JavaScript
- Bootstrap
- Bootstrap Icons
- Recharts
- CSS

**Development Tools**
- Eclipse IDE
- VS Code
- Postman
- Docker

## Project Structure

```text
SmartStock/
├── backend/
│   └── src/
│       └── main/
│           ├── java/
│           └── resources/
│
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── hooks/
│   │   ├── utils/
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── package.json
│   └── index.html
│
└── README.md
```

## Installation and Setup

### Prerequisites

- Java JDK
- Maven
- Node.js and npm
- Oracle Database
- Eclipse IDE or another Java IDE

### 1. Clone the Repository

```bash
git clone https://github.com/0ToCode/SmartStock.git
cd smartstock
```

### 2. Configure the Database

Create/configure your Oracle database and update the backend database configuration.

Set your database credentials securely using environment variables.

Do not upload passwords or sensitive database credentials to GitHub.

### 3. Run the Backend

Open the backend project in Eclipse.

Configure the required database environment variable and run the Spring Boot main application class.

Backend URL:

```text
http://localhost:8081
```

### 4. Run the Frontend

Open a terminal:

```bash
cd frontend
npm install
npm run dev
```

Frontend URL:

```text
http://localhost:5173
```

## API Modules

| Module | Endpoint |
|---|---|
| Products | `/api/products` |
| Customers | `/api/customers` |
| Orders | `/api/orders` |
| Inventory | `/api/inventory` |

## Application Highlights

- Full-stack application with React and Spring Boot.
- REST API integration.
- Oracle database integration.
- Transactional order processing.
- Automatic inventory updates.
- Interactive charts and reports.
- Responsive user interface.
- Reusable React components and custom hooks.

## Future Enhancements

- User authentication and authorization.
- Role-based access control.
- Cloud deployment.
- Automated email notifications.
- Advanced analytics.

## Author

**Mrityunjay Patel**

Java Full Stack Developer | Java | Spring Boot | React | Oracle SQL

