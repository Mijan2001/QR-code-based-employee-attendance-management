# QR-Code-Based Employee Attendance Management System

A full-stack **Employee Attendance, Performance & Payroll Management System** built with **React**, **Node.js**, and **Express.js**. Employees scan a QR code to navigate to the authentication portal for check-in and check-out, while the system automatically calculates daily working hours, tracks employee performance, visualizes attendance metrics with bar charts, and exports salary sheets to Excel.

---

## Key Features

### QR-Code Check-In & Check-Out Flow
* **QR Scan to Login:** Employees scan the designated QR code to open the login page and record their check-in timestamp.
* **QR Scan to Logout:** Employees scan the QR code again at the end of their shift to log in and record their check-out timestamp.
* **Automated Daily Working Hours:** Calculates net daily working hours automatically from check-in and check-out records.

### Admin Dashboard & Analytics
* **Performance Overview:** Admins can inspect employee attendance consistency, working hours, and overall punctuality/performance metrics.
* **Interactive Bar Charts:** Visualizes working hours and attendance/performance comparisons across employees or periods.
* **Excel Salary Sheet Export:** Generates downloadable **Excel (`.xlsx`)** salary sheets based on calculated working hours and pay rules.

---

## Tech Stack

* **Frontend:** React, Chart/Bar Chart Library, Axios / Fetch API
* **Backend:** Node.js, Express.js
* **Database:** Relational or Document Database (configured via environment variables)
* **QR & Reporting:** QR Code generation/scanning flow, Excel spreadsheet export (e.g., `xlsx` / `exceljs`)

---

## Project Structure

```text
QR-code-based-employee-attendance-management/
├── backend/                # Node.js + Express REST API
│   ├── controllers/        # Auth, QR attendance, analytics & salary export logic
│   ├── models/             # User, Attendance & Payroll schemas/models
│   ├── routes/             # API route definitions
│   ├── middleware/         # Authentication & role authorization middleware
│   ├── utils/              # Working-hour calculation & Excel generation helpers
│   └── server.js           # Express application entry point
├── frontend/               # React client application
│   ├── src/
│   │   ├── components/     # QR scanner/display, charts, tables & UI components
│   │   ├── pages/          # Login, QR Check-In/Out, Employee & Admin views
│   │   ├── services/       # API client services
│   │   └── App.jsx         # Root component and routing
│   └── package.json
└── README.md
