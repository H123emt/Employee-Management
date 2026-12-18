# Employee Management System

A full-stack Human Resource and Employee Management System built with the MERN stack. It supports role-based access control (`Super Admin`, `HR Admin`, `Department Manager`, and `Employee`) and covers employee records, departments, attendance tracking, leave approvals, payroll with PDF payslips, recruitment, performance reviews, and analytics.

## Tech Stack

### Frontend
- **React.js** (Vite)
- **Tailwind CSS**
- **Redux Toolkit**
- **React Router**
- **Axios**
- **Recharts**
- **Lucide React** & **React Hot Toast**

### Backend
- **Node.js** & **Express.js**
- **MongoDB** & **Mongoose**
- **JWT** (HTTP-only cookies) & **bcryptjs**
- **Zod** (validation)
- **Multer** (file uploads)
- **PDFKit** (payslip generation)

## Project Structure

```text
├── backend/    # Express REST API, Mongoose models, auth & services
└── frontend/   # React + Vite SPA, Redux store, Tailwind UI
```

## Running Locally

```bash
# Backend
cd backend
npm install
npm run seed
npm run dev

# Frontend
cd frontend
npm install
npm run dev
```
