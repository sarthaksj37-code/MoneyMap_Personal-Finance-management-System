# MoneyMap — Frontend & Backend API Integration Contract

> **Status:** DRAFT / PENDING BACKEND CONFIRMATION  
> **Last Updated:** 2026-10-15  
> **Frontend Stack:** React, Vite, React Router, Recharts, Lucide Icons  
> **Backend Stack:** Node.js / Express (or similar) + Database (to be confirmed)  
> 
> *Note: This document serves as the coordination agreement between frontend and backend developers. All endpoints, parameters, and payloads marked as **`TO BE PROVIDED BY BACKEND DEVELOPER`** are unconfirmed placeholders and must be verified before replacing mock services.*

---

## 1. General Architecture & Standards

- **Base URL:** Configured in `VITE_API_BASE_URL` (centralized in `Frontend/src/services/apiConfig.js`).
- **Data Format:** All requests and responses must use `application/json; charset=utf-8`.
- **Date Format:** ISO 8601 strings (`YYYY-MM-DD` or `YYYY-MM-DDTHH:mm:ss.sssZ`).
- **Currency/Amounts:** Numeric format (e.g. `640` or `14500.50`), never pre-formatted display strings like `"₹640"`.
- **Authentication Header Convention:** `Authorization: Bearer <token>` (TO BE CONFIRMED BY BACKEND DEVELOPER).

---

## 2. Authentication

### 2.1 Sign Up / Register
- **Status:** TO BE PROVIDED BY BACKEND DEVELOPER
- **HTTP Method:** `POST`
- **Endpoint:** `TO BE PROVIDED BY BACKEND DEVELOPER` (Suggested: `/api/auth/register`)
- **Authentication Required:** No
- **Request Body:**
```json
{
  "fullName": "Rahul Sharma",
  "email": "rahul@email.com",
  "password": "Password123!"
}
```
- **Response Body (Expected):**
```json
{
  "token": "jwt_token_string",
  "user": {
    "id": "usr-001",
    "name": "Rahul",
    "fullName": "Rahul Sharma",
    "email": "rahul@email.com",
    "avatar": "RS"
  }
}
```

### 2.2 Sign In / Login
- **Status:** TO BE PROVIDED BY BACKEND DEVELOPER
- **HTTP Method:** `POST`
- **Endpoint:** `TO BE PROVIDED BY BACKEND DEVELOPER` (Suggested: `/api/auth/login`)
- **Authentication Required:** No
- **Request Body:**
```json
{
  "email": "rahul@email.com",
  "password": "Password123!"
}
```
- **Response Body (Expected):**
```json
{
  "token": "jwt_token_string",
  "user": {
    "id": "usr-001",
    "name": "Rahul",
    "fullName": "Rahul Sharma",
    "email": "rahul@email.com",
    "avatar": "RS"
  }
}
```

---

## 3. User Information

### 3.1 Get Current User Profile
- **Status:** TO BE PROVIDED BY BACKEND DEVELOPER
- **HTTP Method:** `GET`
- **Endpoint:** `TO BE PROVIDED BY BACKEND DEVELOPER` (Suggested: `/api/user/profile` or `/api/auth/me`)
- **Authentication Required:** Yes (Bearer Token)
- **Request Body:** None
- **Response Body (Expected):**
```json
{
  "id": "usr-001",
  "name": "Sarthak",
  "fullName": "Sarthak Jain",
  "email": "sarthak@email.com",
  "avatar": "SJ"
}
```

---

## 4. Dashboard Summary

### 4.1 Get Dashboard Aggregates & Trends
- **Status:** TO BE PROVIDED BY BACKEND DEVELOPER
- **HTTP Method:** `GET`
- **Endpoint:** `TO BE PROVIDED BY BACKEND DEVELOPER` (Suggested: `/api/dashboard/summary`)
- **Authentication Required:** Yes (Bearer Token)
- **Request Query Parameters:** (e.g. `?month=2026-09` or `?timeframe=monthly` — TO BE CONFIRMED)
- **Response Body (Expected):**
```json
{
  "summary": {
    "totalBalance": 42500,
    "balanceChange": "+2.4%",
    "monthlyIncome": 68000,
    "incomeChange": "+12%",
    "monthlyExpenses": 32600,
    "expenseChange": "+4.1%",
    "savingsThisMonth": 35400,
    "savingsRate": "52%"
  },
  "lineChartData": [
    { "name": "Apr", "income": 40000, "expense": 24000 },
    { "name": "May", "income": 30000, "expense": 13980 },
    { "name": "Jun", "income": 40000, "expense": 38000 },
    { "name": "Jul", "income": 27800, "expense": 39080 },
    { "name": "Aug", "income": 58900, "expense": 48000 },
    { "name": "Sep", "income": 68000, "expense": 32600 }
  ],
  "categorySpending": [
    { "name": "Housing", "value": 14500, "color": "#6B46FF" },
    { "name": "Shopping", "value": 5400, "color": "#EF4444" },
    { "name": "Food & Dining", "value": 6200, "color": "#F59E0B" },
    { "name": "Transport", "value": 3150, "color": "#3B82F6" },
    { "name": "Entertainment", "value": 1800, "color": "#EC4899" }
  ],
  "budgetOverview": {
    "totalBudget": 40000,
    "totalSpent": 32600,
    "daysLeft": 9,
    "categories": [
      { "name": "Food & Dining", "spent": 6200, "total": 8000, "color": "#F59E0B", "warning": false },
      { "name": "Shopping", "spent": 5400, "total": 5000, "color": "#EF4444", "warning": true },
      { "name": "Housing", "spent": 14500, "total": 15000, "color": "#6B46FF", "warning": false }
    ]
  }
}
```

---

## 5. Transactions (CRUD)

### 5.1 List Transactions
- **Status:** TO BE PROVIDED BY BACKEND DEVELOPER
- **HTTP Method:** `GET`
- **Endpoint:** `TO BE PROVIDED BY BACKEND DEVELOPER` (Suggested: `/api/transactions`)
- **Authentication Required:** Yes (Bearer Token)
- **Query Parameters (Optional):**
  - `type`: `all` | `expense` | `income`
  - `category`: string (e.g. `Food & Dining`)
  - `limit`: number (e.g. `7` for dashboard recent items)
  - `startDate`, `endDate`: string
- **Response Body (Expected):**
```json
[
  {
    "id": "txn-001",
    "title": "Swiggy",
    "description": "Food delivery",
    "type": "expense",
    "amount": 640,
    "category": "Food & Dining",
    "date": "2026-09-27",
    "paymentMethod": "UPI"
  }
]
```

### 5.2 Create Transaction
- **Status:** TO BE PROVIDED BY BACKEND DEVELOPER
- **HTTP Method:** `POST`
- **Endpoint:** `TO BE PROVIDED BY BACKEND DEVELOPER` (Suggested: `/api/transactions`)
- **Authentication Required:** Yes (Bearer Token)
- **Request Body:**
```json
{
  "title": "Swiggy",
  "description": "Dinner order",
  "type": "expense",
  "amount": 450,
  "category": "Food & Dining",
  "date": "2026-10-15",
  "paymentMethod": "UPI"
}
```
- **Response Body (Expected):** Created transaction object with generated `id`.

### 5.3 Update Transaction
- **Status:** TO BE PROVIDED BY BACKEND DEVELOPER
- **HTTP Method:** `PUT` or `PATCH`
- **Endpoint:** `TO BE PROVIDED BY BACKEND DEVELOPER` (Suggested: `/api/transactions/:id`)
- **Authentication Required:** Yes (Bearer Token)
- **Request Body:** Fields to update (e.g. `amount`, `category`, `paymentMethod`, etc.).
- **Response Body (Expected):** Updated transaction object.

### 5.4 Delete Transaction
- **Status:** TO BE PROVIDED BY BACKEND DEVELOPER
- **HTTP Method:** `DELETE`
- **Endpoint:** `TO BE PROVIDED BY BACKEND DEVELOPER` (Suggested: `/api/transactions/:id`)
- **Authentication Required:** Yes (Bearer Token)
- **Request Body:** None
- **Response Body (Expected):** `{ "success": true, "message": "Transaction deleted" }`

---

## 6. Budget Retrieval and Updates

### 6.1 Get User Budget
- **Status:** TO BE PROVIDED BY BACKEND DEVELOPER
- **HTTP Method:** `GET`
- **Endpoint:** `TO BE PROVIDED BY BACKEND DEVELOPER` (Suggested: `/api/budgets/current`)
- **Authentication Required:** Yes (Bearer Token)
- **Response Body (Expected):**
```json
{
  "month": "2026-10",
  "totalBudget": 40000,
  "categories": [
    { "category": "Food & Dining", "monthlyLimit": 8000 },
    { "category": "Shopping", "monthlyLimit": 5000 },
    { "category": "Housing", "monthlyLimit": 15000 }
  ]
}
```

### 6.2 Update User Budget
- **Status:** TO BE PROVIDED BY BACKEND DEVELOPER
- **HTTP Method:** `PUT`
- **Endpoint:** `TO BE PROVIDED BY BACKEND DEVELOPER` (Suggested: `/api/budgets/current`)
- **Authentication Required:** Yes (Bearer Token)
- **Request Body:**
```json
{
  "totalBudget": 45000,
  "categories": [
    { "category": "Food & Dining", "monthlyLimit": 9000 }
  ]
}
```
- **Response Body (Expected):** Updated budget object.

---

## 7. Split & Friends Data

### 7.1 Get Pending Splits & Balances
- **Status:** TO BE PROVIDED BY BACKEND DEVELOPER
- **HTTP Method:** `GET`
- **Endpoint:** `TO BE PROVIDED BY BACKEND DEVELOPER` (Suggested: `/api/splits/pending`)
- **Authentication Required:** Yes (Bearer Token)
- **Response Body (Expected):**
```json
[
  {
    "id": "split-001",
    "friendName": "Rahul Sharma",
    "description": "Dinner with Friends",
    "date": "2026-09-20",
    "amount": 300,
    "avatar": "RS",
    "status": "pending"
  }
]
```

### 7.2 Send Reminder for Pending Split
- **Status:** TO BE PROVIDED BY BACKEND DEVELOPER
- **HTTP Method:** `POST`
- **Endpoint:** `TO BE PROVIDED BY BACKEND DEVELOPER` (Suggested: `/api/splits/:id/remind`)
- **Authentication Required:** Yes (Bearer Token)
- **Response Body (Expected):** `{ "success": true, "message": "Reminder sent successfully" }`

---

## 8. Analytics Overview & Aggregations

### 8.1 Get Analytics Overview
- **Status:** TO BE PROVIDED BY BACKEND DEVELOPER
- **HTTP Method:** `GET`
- **Endpoint:** `TO BE PROVIDED BY BACKEND DEVELOPER` (Suggested: `/api/analytics/overview`)
- **Authentication Required:** Yes (Bearer Token)
- **Query Parameters (Optional):**
  - `period`: `7Days` | `30Days` | `thisMonth` | `lastMonth`
- **Response Body (Expected):**
```json
{
  "periodTitle": "September 2026",
  "totalSpent": 22840,
  "spentSubtext": "8.2% less than Aug",
  "spentTrend": "positive",
  "totalIncome": 34000,
  "incomeSubtext": "Pocket money + freelance",
  "netSavings": 11160,
  "savingsSubtext": "33% of total income",
  "dailyAverage": 761,
  "dailySubtext": "Across this month",
  "spendingOverTime": [
    { "name": "1 Sep", "amount": 2200 },
    { "name": "6 Sep", "amount": 2800 },
    { "name": "11 Sep", "amount": 3300 },
    { "name": "16 Sep", "amount": 2600 },
    { "name": "21 Sep", "amount": 5100 },
    { "name": "26 Sep", "amount": 3500 },
    { "name": "30 Sep", "amount": 3340 }
  ],
  "spendingByCategory": [
    { "name": "Food & Dining", "amount": 6200, "percentage": 27, "color": "#4F46E5" },
    { "name": "Hostel", "amount": 6800, "percentage": 30, "color": "#8B5CF6" },
    { "name": "Transport", "amount": 2880, "percentage": 13, "color": "#0EA5E9" },
    { "name": "Education", "amount": 2400, "percentage": 11, "color": "#10B981" },
    { "name": "Shopping", "amount": 1980, "percentage": 9, "color": "#F59E0B" },
    { "name": "Health", "amount": 1100, "percentage": 5, "color": "#F43F5E" },
    { "name": "Other", "amount": 1500, "percentage": 7, "color": "#9CA3AF" }
  ],
  "incomeVsExpenses": [
    { "month": "Apr", "income": 25000, "expense": 18000 },
    { "month": "May", "income": 33000, "expense": 20000 },
    { "month": "Jun", "income": 31000, "expense": 24000 },
    { "month": "Jul", "income": 38000, "expense": 20000 },
    { "month": "Aug", "income": 36000, "expense": 22000 },
    { "month": "Sep", "income": 34000, "expense": 23000 }
  ],
  "highestExpenses": [
    {
      "id": "hx-01",
      "title": "Hostel Fee",
      "category": "Hostel",
      "date": "21 Sep",
      "amount": 6800,
      "avatar": "HF",
      "avatarBg": "#EEF2FF",
      "avatarColor": "#4F46E5"
    }
  ]
}
```

---

## 9. Summary of Action Items for Backend Developer

1. [ ] Confirm authentication strategy (JWT Bearer Token vs httpOnly session cookies).
2. [ ] Confirm base URL and port for development (e.g. `http://localhost:5000/api`).
3. [ ] Confirm whether transaction models use `title` vs `name`, `description` vs `desc`, and `paymentMethod` vs `method`.
4. [ ] Implement CORS middleware allowing requests from `http://localhost:5173`.
5. [ ] Provide confirmed endpoints for Dashboard, Transactions, Analytics, and Auth.
