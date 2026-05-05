# AI-Powered Personal Finance Dashboard

Full-stack web application for personal finance management with AI-driven insights, analytics, and expense tracking.

## Features

- JWT-based authentication and authorization
- Transaction management (add, view, delete)
- Financial analytics: income/expense tracking, category breakdown, monthly comparison, spending trends
- AI-powered insights via OpenAI API
- Responsive UI with theme support
- Protected routes and secure password hashing

## Tech Stack

### Frontend
- **React 19.2** - Modern UI library with hooks
- **Vite 8.0** - Lightning-fast build tool
- **React Router 7.14** - Client-side routing
- **Recharts 3.8** - Interactive charts and visualizations
- **ESLint** - Code quality and linting

### Backend
- **Node.js + Express 5.2** - Scalable server framework
- **JWT (jsonwebtoken)** - Secure authentication
- **bcryptjs** - Password hashing and security
- **OpenAI API** - AI-powered financial insights
- **CORS** - Cross-origin resource sharing
- **Morgan** - HTTP request logging
- **dotenv** - Environment variable management

## Prerequisites

- Node.js 16.0 or higher
- npm 8.0 or higher
- OpenAI API Key (optional, for AI insights)

## Setup

1. Clone and install dependencies:
   ```bash
   git clone <repo-url>
   cd ai-personal-finance-dashboard
   cd backend && npm install && cd ../frontend && npm install
   ```

2. Configure backend `.env`:
   ```env
   PORT=4000
   JWT_SECRET=your-secret-key
   OPENAI_API_KEY=your-api-key
   ```

3. Start servers:
   ```bash
   # Terminal 1: Backend
   cd backend && npm run dev

   # Terminal 2: Frontend
   cd frontend && npm run dev
   ```

4. Build for production:
   ```bash
   cd frontend && npm run build
   cd ../backend && npm start
   ```

## Project Structure

```
backend/
  ├── data/
  │   ├── users.json
  │   └── transactions.json
  ├── server.js
  └── package.json

frontend/
  ├── src/
  │   ├── components/
  │   ├── pages/
  │   ├── context/
  │   ├── utils/
  │   ├── App.jsx
  │   └── main.jsx
  ├── vite.config.js
  └── package.json
```

## API Endpoints

**Auth**
- `POST /api/auth/register` - Register user
- `POST /api/auth/login` - Login user
- `POST /api/auth/logout` - Logout user

**Transactions**
- `GET /api/transactions` - List all
- `POST /api/transactions` - Create
- `GET /api/transactions/:id` - Get single
- `PUT /api/transactions/:id` - Update
- `DELETE /api/transactions/:id` - Delete

**Insights**
- `GET /api/insights` - Get AI insights

## Scripts

```bash
# Frontend
npm run dev      # Start dev server
npm run build    # Build for production
npm run lint     # Run linter

# Backend
npm run start    # Start server
npm run dev      # Start dev server
```

## Notes

- Uses JSON files for data storage (consider database for production)
- Passwords hashed with bcryptjs
- JWT for authentication
- CORS enabled
- OpenAI API integration for insights
