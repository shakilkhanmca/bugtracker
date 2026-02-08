# BugTracker Quick Start Guide

## 🚀 How to Run the Application

### Prerequisites
- ✅ MySQL running on port 3306
- ✅ Java installed
- ✅ Node.js installed

### Step 1: Start Backend (Spring Boot)

**Option A: Using IntelliJ**
1. Open IntelliJ IDEA
2. Open the `bugtracker-backend` folder as a project
3. Navigate to `src/main/java/com/bugtracker/BugTrackerApplication.java`
4. Right-click → **Run 'BugTrackerApplication.main()'**
5. Wait for console to show: `Started BugTrackerApplication in X seconds`

**Option B: Using Command Line** (if Maven is in PATH)
```bash
cd bugtracker-backend
mvn spring-boot:run
```

Backend will start on: **http://localhost:8080**

---

### Step 2: Start Frontend (React + Vite)

Open a **new** PowerShell window:

```powershell
cd C:\Users\91822\OneDrive\Desktop\bugtracker\bugtracker-frontend
npm install     # First time only
npm run dev
```

Frontend will start on: **http://localhost:5173**

---

### Step 3: Access the Application

1. Open browser: **http://localhost:5173**
2. Click "Register" to create an account
3. Login with your credentials
4. You're ready to create projects and tickets!

---

## 📋 Common Issues

### "Cannot connect to backend"
- ❌ Backend is not running
- ✅ Start backend first (Step 1)
- ✅ Verify at: http://localhost:8080/api/projects

### "npm: command not found"
- ❌ Node.js not installed
- ✅ Download from: https://nodejs.org/

### "MySQL connection error"
- ❌ MySQL is not running
- ✅ Start MySQL service
- ✅ Check credentials: root/root in application.properties

---

## 🎯 Features Available

Once running, you can:
- ✅ Create/manage projects
- ✅ Create tickets with priority and status
- ✅ Assign tickets to team members
- ✅ Drag-and-drop on Kanban board (auto-saves!)
- ✅ Add comments to tickets
- ✅ Filter by priority and search

---

## 🆘 Still Not Working?

Run the diagnostic script:
```
C:\Users\91822\OneDrive\Desktop\bugtracker\CHECK_STATUS.bat
```

This will tell you which service is not running.
