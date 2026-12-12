# TaskFlow — MERN Task & Productivity Manager

A full-stack task manager with user registration/login, JWT authentication, protected API routes, CRUD task operations, completion status, search and filters.

## Tech stack
- Frontend: React, Vite, React Router, Axios
- Backend: Node.js, Express
- Database: MongoDB, Mongoose
- Authentication: JSON Web Tokens (JWT), bcrypt password hashing

## Prerequisites
Install Node.js (LTS) and MongoDB Community Server, or create a MongoDB Atlas database.

## 1. Configure the backend
```bash
cd backend
npm install
```
Copy `.env.example` to `.env` and set your MongoDB connection string and a long random JWT secret.
```bash
npm run dev
```
The API runs at `http://localhost:5000`.

## 2. Configure the frontend
Open a second terminal:
```bash
cd frontend
npm install
npm run dev
```
Open the local URL printed by Vite (normally `http://localhost:5173`).

## API endpoints
| Method | Endpoint | Purpose | Auth |
|---|---|---|---|
| POST | `/api/auth/register` | Create account | No |
| POST | `/api/auth/login` | Log in | No |
| GET | `/api/tasks` | List own tasks; supports `status` and `search` query params | Yes |
| POST | `/api/tasks` | Create task | Yes |
| PUT | `/api/tasks/:id` | Update own task | Yes |
| DELETE | `/api/tasks/:id` | Delete own task | Yes |

## Notes
- The frontend stores the JWT in `localStorage` for this learning project. For a production application, prefer secure, HTTP-only cookies and add rate limiting, stronger validation, CSRF protections where applicable, and security headers.
- Each task is associated with its owner. API queries enforce ownership so users cannot access or modify another user's tasks by changing an ID.
- Do not commit your real `.env` file or secrets to GitHub.
