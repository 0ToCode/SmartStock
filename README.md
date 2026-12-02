# SmartStock – Inventory & Order Management System

A full-stack inventory and order management application built using **Java, Spring Boot, React, and SQL**. SmartStock helps businesses manage products, customers, orders, inventory, and sales through a responsive dashboard.

## Live Demo

- **Frontend:** https://smart-stock-pcltdwslh-0-to-code.vercel.app/
- **Backend:** https://smartstock-backend-hdwn.onrender.com
- **GitHub:** https://github.com/0ToCode/SmartStock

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
- Automatically calculate order totals.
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
- REST APIs
- Maven

**Frontend**
- React.js
- Vite
- JavaScript
- Bootstrap
- Bootstrap Icons
- Recharts
- CSS

**Database**
- Oracle Database – Local development
- PostgreSQL (Neon) – Cloud deployment

**Deployment and Development Tools**
- Render – Backend hosting
- Vercel – Frontend hosting
- Docker
- Eclipse IDE
- VS Code
- Postman
- Git and GitHub

## Application Architecture

```text
                 USER
                   |
                   v
          React.js Frontend
             (Vercel)
                   |
             REST API Calls
                   |
                   v
          Spring Boot Backend
               (Render)
                   |
                   v
          Spring Data JPA
                   |
                   v
             Hibernate
                   |
                   v
         PostgreSQL Database
                (Neon)
```

## Project Structure

```text
SmartStock/
│
├── src/
│   └── main/
│       ├── java/com/smartstock/
│       │   ├── config/
│       │   ├── controller/
│       │   ├── service/
│       │   ├── repository/
│       │   ├── entity/
│       │   ├── dto/
│       │   └── ...
│       │
│       └── resources/
│           ├── application.properties
│           └── application-neon.properties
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
├── Dockerfile
├── pom.xml
└── README.md
```

## Installation and Setup

### Prerequisites
- Java JDK
- Maven
- Node.js and npm
- Oracle Database (for local development)
- Git

### 1. Clone the Repository

```bash
git clone https://github.com/0ToCode/SmartStock.git
cd SmartStock
```

### 2. Configure the Backend

Configure your local Oracle database connection in `application.properties`.

Set your database password using an environment variable named `DB_PASSWORD`.

For cloud deployment, configure the following environment variables:

- `SPRING_PROFILES_ACTIVE`
- `NEON_DB_URL`
- `NEON_DB_USERNAME`
- `NEON_DB_PASSWORD`

Never commit database credentials or secrets to GitHub.

### 3. Run the Backend

Run the Spring Boot main application class from Eclipse or use:

```bash
mvn spring-boot:run
```

Backend URL:

```text
http://localhost:8081
```

### 4. Run the Frontend

Open a new terminal:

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

## Key Technical Highlights

- Developed RESTful APIs using Spring Boot.
- Implemented database operations using Spring Data JPA and Hibernate.
- Integrated React frontend with Spring Boot backend.
- Implemented transactional order processing.
- Automated stock deduction and restoration during order operations.
- Created dashboard statistics and interactive reports.
- Configured CORS for frontend-backend communication.
- Deployed the frontend and backend using Vercel and Render.
- Integrated Neon PostgreSQL for cloud database hosting.

## Future Enhancements

- User authentication and authorization.
- Role-based access control.
- Automated email notifications.
- Advanced analytics and business insights.

## Author

**Mrityunjay Patel**

Aspiring Java Full Stack Developer

Java | Spring Boot | React | Oracle SQL | PostgreSQL

[GitHub](https://github.com/0ToCode)

---

If you find this project useful, consider giving the repository a star!
