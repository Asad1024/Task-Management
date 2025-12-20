# 🚀 Setup Instructions

Follow these simple steps to run the Task Management application on your local machine.

## Prerequisites
- Node.js 18+ installed
- MySQL installed and running
- Git installed

---

## Step 1: Clone the Repository
```bash
git clone https://github.com/Asad1024/Task-Management.git
cd Task-Management
```

**Install root dependencies (to run both frontend and backend together):**
```bash
npm install
```

---

## Step 2: Setup MySQL Database

Open MySQL Workbench or MySQL command line and run these commands:

```sql
CREATE DATABASE task_management;

USE task_management;

CREATE TABLE User (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  email VARCHAR(255) NOT NULL UNIQUE,
  password VARCHAR(255) NOT NULL,
  createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
  updatedAt DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

CREATE TABLE Task (
  id INT AUTO_INCREMENT PRIMARY KEY,
  title VARCHAR(255) NOT NULL,
  description TEXT,
  completed BOOLEAN DEFAULT FALSE,
  status ENUM('pending', 'in-progress', 'completed') DEFAULT 'pending',
  dueDate DATETIME,
  userId INT NOT NULL,
  createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
  updatedAt DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (userId) REFERENCES User(id) ON DELETE CASCADE
);
```

---

## Step 3: Setup Backend

```bash
cd backend
npm install
```

Create a file named `.env` in the `backend` folder with this content:

```env
DATABASE_URL=mysql://root:YOUR_PASSWORD@localhost:3306/task_management
JWT_SECRET=1b611df601b0d212c132268166207476a39fe856e3fd5082872bf904c952b135
PORT=5000
NODE_ENV=development
FRONTEND_URL=http://localhost:3000
```

**⚠️ Important:** Replace `YOUR_PASSWORD` with your MySQL root password.

**If your password has special characters**, encode them:
- `@` becomes `%40`
- `#` becomes `%23`
- Example: `Asad@12345` → `Asad%4012345`

Start the backend server:

```bash
npm run dev
```

You should see: `✅ Server running on port 5000`

---

## Step 4: Setup Frontend

Open a **new terminal** (keep backend running), then:

```bash
cd Task-Management/frontend
npm install
```

Create a file named `.env.local` in the `frontend` folder with this content:

```env
NEXT_PUBLIC_API_URL=http://localhost:5000/api
```

Start the frontend:

```bash
npm run dev
```

---

## Step 5: Open the Application

Open your browser and go to:

**http://localhost:3000**

🎉 **Done!** You can now:
1. Register a new account
2. Login
3. Create and manage tasks

---

## 🚀 Quick Start (Run Both at Once)

After completing steps 1-4, you can run both backend and frontend together from the root directory:

```bash
npm run dev
```

This will start both servers in one terminal!

---

## Common Issues

### Backend won't start
- ✅ Make sure MySQL is running
- ✅ Check if database `task_management` exists
- ✅ Verify your password in the `.env` file

### Frontend can't connect
- ✅ Make sure backend is running on port 5000
- ✅ Check `.env.local` has the correct API URL

### Port already in use
- Backend: Change `PORT=5000` to another port in `backend/.env`
- Frontend: It will automatically suggest another port

---

**Need more help?** Check the main README.md file for detailed documentation.
