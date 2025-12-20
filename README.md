# 📋 Task Management Application

A modern, full-stack task management application built with **Next.js**, **Express.js**, **MySQL**, and **TypeScript**.

---

## 🚀 Quick Start

**Want to run this app?** See [SETUP.md](SETUP.md) for easy step-by-step instructions.

---

## ✨ Features

- 🔐 **User Authentication** - Secure JWT-based authentication
- ✅ **Task Management** - Create, read, update, and delete tasks
- 🎨 **Modern UI** - Beautiful gradient design with Tailwind CSS
- 📱 **Fully Responsive** - Works perfectly on desktop, tablet, and mobile devices
- 🌙 **Dark Mode** - Toggle between light and dark themes with persistent preference
- 🔄 **Real-time Updates** - Instant UI updates
- 🎯 **Status Tracking** - Pending, In Progress, and Completed states
- 📅 **Due Dates** - Set and track task deadlines
- 🔔 **Toast Notifications** - Real-time feedback for all actions
- ✨ **Smooth Animations** - Polished user experience with transitions

---

## 🛠️ Tech Stack

### Frontend
- **Next.js 15** - React framework with App Router
- **TypeScript** - Type-safe code
- **Tailwind CSS** - Styling with dark mode support
- **React Hook Form** - Form handling and validation
- **Zod** - Schema validation
- **Axios** - API requests
- **React Toastify** - Toast notifications
- **Heroicons** - Beautiful icons

### Backend
- **Express.js** - REST API server
- **TypeScript** - Type-safe backend
- **Sequelize** - ORM for MySQL
- **MySQL** - Database
- **JWT** - Authentication tokens
- **bcryptjs** - Password hashing
- **Zod** - Request validation
- **CORS** - Cross-origin resource sharing

---

## 📦 Project Structure

```
Task-Management/
├── backend/
│   ├── src/
│   │   ├── server.ts           # Express server entry
│   │   ├── lib/
│   │   │   ├── auth.ts         # JWT auth logic
│   │   │   ├── db.ts           # Database connection
│   │   │   └── middleware.ts   # Express middleware
│   │   ├── models/
│   │   │   ├── User.ts         # User model
│   │   │   └── Task.ts         # Task model
│   │   ├── routes/
│   │   │   ├── auth.ts         # Auth endpoints
│   │   │   └── tasks.ts        # Task CRUD endpoints
│   │   └── scripts/
│   │       └── sync-database.ts # DB sync script
│   ├── .env                    # Backend environment vars
│   └── package.json
│
├── frontend/
│   ├── src/
│   │   ├── app/
│   │   │   ├── page.tsx        # Landing page
│   │   │   ├── layout.tsx      # Root layout with providers
│   │   │   ├── icon.tsx        # App favicon
│   │   │   ├── auth/
│   │   │   │   ├── login/      # Login page
│   │   │   │   └── register/   # Register page
│   │   │   ├── dashboard/      # Main dashboard
│   │   │   └── tasks/
│   │   │       ├── create/     # Create task page
│   │   │       └── [id]/       # Edit task page
│   │   ├── components/         # Reusable components
│   │   │   ├── Button.tsx
│   │   │   ├── Input.tsx
│   │   │   ├── TaskCard.tsx
│   │   │   ├── ThemeToggle.tsx
│   │   │   └── ...
│   │   ├── contexts/
│   │   │   └── ThemeContext.tsx # Dark mode context
│   │   ├── lib/
│   │   │   ├── api.ts          # API client
│   │   │   └── validations.ts  # Zod schemas
│   │   └── services/
│   │       ├── auth.ts         # Auth service
│   │       └── tasks.ts        # Task service
│   ├── .env.local              # Frontend environment vars
│   └── package.json
│
├── .gitignore
└── README.md                   # This file
```

---

## 🔧 Environment Variables

### Backend (`backend/.env`)
```env
DATABASE_URL=mysql://root:YOUR_PASSWORD@localhost:3306/task_management
JWT_SECRET=your-secret-key-32-chars-long
PORT=5000
NODE_ENV=development
FRONTEND_URL=http://localhost:3000
```

### Frontend (`frontend/.env.local`)
```env
NEXT_PUBLIC_API_URL=http://localhost:5000/api
```

---

## 🧪 Database Management

### View Database
```sql
USE task_management;

SELECT * FROM User;
SELECT * FROM Task;
```

### Clear All Data
```sql
USE task_management;

DELETE FROM Task;
DELETE FROM User;
```

---

## 🐛 Troubleshooting

### Backend won't start
1. Check MySQL is running
2. Verify `.env` file exists with correct credentials
3. Make sure database exists: `CREATE DATABASE task_management;`

### Frontend can't connect
1. Check backend is running on port 5000
2. Verify `NEXT_PUBLIC_API_URL` in frontend `.env.local`

### Database errors
1. Check MySQL password in `DATABASE_URL`
2. For special characters in password, encode them:
   - `@` becomes `%40`
   - `#` becomes `%23`

### Dark Mode
- Theme preference is saved in browser localStorage
- Toggle using the sun/moon icon in the top-right corner
- Automatically detects system preference on first visit

---

## 🎨 UI Features

- **Responsive Design** - Mobile-first approach that works on all devices
- **Dark Mode** - System preference detection with manual toggle
- **Smooth Animations** - Polished transitions and hover effects
- **Toast Notifications** - Real-time feedback for all actions
- **Loading States** - Visual feedback during API calls
- **Form Validation** - Client-side validation with helpful error messages
- **Confirmation Modals** - Safe deletion with confirmation dialogs

---

## 👨‍💻 Author

**Asad Shah**
- GitHub: [@Asad1024](https://github.com/Asad1024)
- Repository: [Task-Management](https://github.com/Asad1024/Task-Management)

---

## ⭐ Show Your Support

Give a ⭐ if this project helped you!

---

**Happy Task Managing! 🎉**

