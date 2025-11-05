# KYC (Know Your Customer) Web Application

A full-stack MERN application for managing KYC (Know Your Customer) submissions with multi-step forms, user authentication, and admin dashboard.

## 📋 Table of Contents

- [Features](#features)
- [Tech Stack](#tech-stack)
- [Project Structure](#project-structure)
- [Prerequisites](#prerequisites)
- [Installation & Setup](#installation--setup)
- [Environment Variables](#environment-variables)
- [Database Setup](#database-setup)
- [Running the Application](#running-the-application)
- [API Documentation](#api-documentation)
- [Features Overview](#features-overview)
- [Screenshots](#screenshots)

## ✨ Features

### Core Requirements
- ✅ **User Authentication & Authorization**
  - JWT-based authentication
  - Secure password hashing with bcrypt
  - Protected routes for authenticated users

- ✅ **KYC Form Management**
  - Multi-step form with 4 stages:
    1. **Create Account** - Basic user information
    2. **KYC Details** - Business and PAN card information
    3. **GST Info** - GST registration details
    4. **Warehouse Info** - Warehouse and contact information
  - Form validation using Formik and Yup
  - Document upload (PAN card, GST certificate)

- ✅ **State Management**
  - Redux Toolkit for global state management
  - Organized slices for auth, KYC, and configuration

- ✅ **Backend & Database**
  - RESTful API built with Express.js
  - MySQL database with Sequelize ORM
  - Proper relational database schema
  - Secure data storage

- ✅ **Dashboard & Data Display**
  - Admin dashboard to view all KYC submissions
  - Search, filter, and pagination
  - Status management (Pending/Approved/Rejected)
  - Toggle live status

- ✅ **UI/UX**
  - Responsive design with Material-UI
  - Clean and intuitive interface
  - Real-time validation and error handling
  - Toast notifications for user feedback

### Bonus Features
- ✅ Pagination, sorting, and filtering on dashboard
- ✅ Progress tracker for multi-step form
- ✅ Configuration management module
- ✅ File upload with validation (max 3MB, .jpg/.jpeg/.png/.pdf)

## 🛠 Tech Stack

### Frontend
- **React 18** - UI library
- **Vite** - Build tool and dev server
- **Redux Toolkit** - State management
- **React Router v6** - Routing
- **Material-UI (MUI)** - Component library
- **Formik & Yup** - Form handling and validation
- **Axios** - HTTP client
- **React Toastify** - Notifications

### Backend
- **Node.js** - Runtime environment
- **Express.js** - Web framework
- **MySQL** - Database
- **Sequelize** - ORM
- **JWT** - Authentication
- **bcryptjs** - Password hashing
- **Multer** - File upload handling
- **Express Validator** - Input validation

## 📁 Project Structure

```
KYC/
├── backend/
│   ├── config/
│   │   └── database.js          # Database configuration
│   ├── controllers/
│   │   ├── authController.js    # Authentication logic
│   │   ├── kycController.js     # KYC operations
│   │   └── configController.js  # Configuration management
│   ├── middlewares/
│   │   ├── auth.js              # JWT authentication middleware
│   │   └── upload.js            # File upload middleware
│   ├── models/
│   │   ├── User.js              # User model
│   │   ├── KYCDetails.js        # KYC details model
│   │   ├── Warehouse.js         # Warehouse model
│   │   ├── Configuration.js     # Configuration model
│   │   └── index.js             # Model exports
│   ├── routes/
│   │   ├── authRoutes.js        # Auth endpoints
│   │   ├── kycRoutes.js         # KYC endpoints
│   │   └── configRoutes.js      # Config endpoints
│   ├── uploads/                 # Uploaded files directory
│   ├── .env                     # Environment variables
│   ├── .env.example             # Example env file
│   ├── database-schema.sql      # SQL schema (reference)
│   ├── package.json
│   └── server.js                # Entry point
│
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── components/
│   │   │   └── common/
│   │   │       └── PrivateRoute.jsx  # Protected route wrapper
│   │   ├── pages/
│   │   │   ├── SignIn.jsx           # Login page
│   │   │   ├── CreateAccount.jsx    # Multi-step KYC form
│   │   │   ├── SellerDashboard.jsx  # Admin dashboard
│   │   │   └── Configuration.jsx     # Config management
│   │   ├── redux/
│   │   │   ├── slices/
│   │   │   │   ├── authSlice.js     # Auth state
│   │   │   │   ├── kycSlice.js      # KYC state
│   │   │   │   └── configSlice.js   # Config state
│   │   │   └── store.js             # Redux store
│   │   ├── App.jsx                  # Main app component
│   │   └── main.jsx                 # Entry point
│   ├── index.html
│   ├── vite.config.js
│   └── package.json
│
└── README.md
```

## 📦 Prerequisites

Before you begin, ensure you have the following installed:

- **Node.js** (v16 or higher)
- **npm** or **yarn**
- **MySQL** (v8.0 or higher)
- **Git**

## 🚀 Installation & Setup

### 1. Clone the Repository

```bash
git clone <repository-url>
cd KYC
```

### 2. Backend Setup

```bash
# Navigate to backend directory
cd backend

# Install dependencies
npm install

# Create .env file (copy from .env.example)
cp .env.example .env

# Edit .env file with your database credentials
```

### 3. Frontend Setup

```bash
# Navigate to frontend directory
cd ../frontend

# Install dependencies
npm install
```

## 🔐 Environment Variables

### Backend (.env)

Create a `.env` file in the `backend` directory:

```env
# Server Configuration
PORT=5000
NODE_ENV=development

# Database Configuration
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=your_mysql_password
DB_NAME=kyc_database
DB_PORT=3306

# JWT Configuration
JWT_SECRET=your_super_secret_jwt_key_change_this_in_production
JWT_EXPIRE=7d

# File Upload
MAX_FILE_SIZE=3145728
```

## 🗄 Database Setup

### Option 1: Automatic Setup (Recommended)

The application uses Sequelize ORM which will automatically create tables when you start the server.

1. Create the database:

```sql
CREATE DATABASE kyc_database;
```

2. Start the backend server - Sequelize will auto-create tables

### Option 2: Manual Setup

If you prefer to manually create tables, use the provided SQL script:

```bash
mysql -u root -p < backend/database-schema.sql
```

## 🏃‍♂️ Running the Application

### Start Backend Server

```bash
cd backend
npm run dev
```

Backend will run on: `http://localhost:5000`

### Start Frontend Development Server

```bash
cd frontend
npm run dev
```

Frontend will run on: `http://localhost:3000`

## 📡 API Documentation

### Authentication Endpoints

#### Register User
```
POST /api/auth/register
Body: {
  "fullName": "string",
  "email": "string (optional)",
  "phoneNumber": "string (optional)",
  "password": "string",
  "gender": "Female | Male"
}
```

#### Login
```
POST /api/auth/login
Body: {
  "emailOrPhone": "string",
  "password": "string"
}
```

#### Get Current User
```
GET /api/auth/me
Headers: Authorization: Bearer <token>
```

### KYC Endpoints

#### Submit KYC
```
POST /api/kyc/submit
Headers:
  - Authorization: Bearer <token>
  - Content-Type: multipart/form-data
Body: FormData with all KYC fields + file uploads
```

#### Get All KYC Submissions (Admin)
```
GET /api/kyc/all?page=1&limit=10&search=&status=
Headers: Authorization: Bearer <token>
```

#### Get KYC by ID
```
GET /api/kyc/:id
Headers: Authorization: Bearer <token>
```

#### Update KYC Status
```
PUT /api/kyc/:id/status
Headers: Authorization: Bearer <token>
Body: { "status": "Pending | Approved | Rejected" }
```

### Configuration Endpoints

#### Get All Configurations
```
GET /api/config?page=1&limit=10&search=
Headers: Authorization: Bearer <token>
```

#### Create Configuration
```
POST /api/config
Headers: Authorization: Bearer <token>
Body: {
  "configKey": "string",
  "configValue": "string (comma-separated)"
}
```

#### Update Configuration
```
PUT /api/config/:id
Headers: Authorization: Bearer <token>
Body: {
  "configKey": "string",
  "configValue": "string"
}
```

#### Delete Configuration
```
DELETE /api/config/:id
Headers: Authorization: Bearer <token>
```

## 🎯 Features Overview

### 1. User Authentication
- Secure registration and login
- JWT token-based authentication
- Password encryption with bcrypt
- Persistent login state

### 2. Multi-Step KYC Form
The KYC submission process is divided into 4 steps:

**Step 1: Create Account**
- Full Name
- Email or Phone Number
- Password & Confirmation
- Gender Selection

**Step 2: KYC Details**
- Store Name
- PAN Card Number (with regex validation)
- Name on PAN Card
- Date of Birth
- Type of Company (dropdown from config)
- Business Type (static dropdown)
- PAN Card Document Upload

**Step 3: GST Info**
- GST Number (with regex validation)
- Trade Name
- GST Type
- GST Document Upload
- Address, Pincode, Country, State, City

**Step 4: Warehouse Info**
- GST Info ID (from previous step)
- Warehouse Name
- Contact Person Name & Mobile
- Address, Pincode, Country, State, City

### 3. Admin Dashboard
- View all KYC submissions
- Search by name or email
- Filter by status
- Pagination support
- Toggle approval status
- View detailed submission information

### 4. Configuration Management
- Create, read, update, delete configurations
- Manage dropdown values for forms
- Dynamic form field population
- Search and pagination

## 🎨 UI Components

### Pages
1. **Sign In** - User login with email/phone and password
2. **Create Account** - Multi-step KYC form with progress indicator
3. **Seller Dashboard** - List of all sellers with status management
4. **Configuration** - Admin panel for managing app configurations

### Features
- Material-UI components for consistent design
- Responsive layout for mobile and desktop
- Form validation with real-time feedback
- Toast notifications for user actions
- File upload with drag-and-drop support
- Loading states and error handling

## 🔒 Security Features

- Password hashing using bcryptjs
- JWT token authentication
- Protected API routes
- Input validation and sanitization
- File upload size and type restrictions
- SQL injection prevention (Sequelize ORM)
- XSS protection

## 📝 Database Schema

### Users Table
- id, fullName, email, phoneNumber, password, gender, role, isActive

### KYC Details Table
- id, userId, storeName, panCardNumber, nameOnPanCard, dateOfBirth
- typeOfCompany, businessType, panCardDocument
- gstNumber, tradeName, gstType, gstDocument
- gstAddress, gstPincode, gstCountry, gstState, gstCity
- status, submissionDate

### Warehouses Table
- id, kycId, gstInfoId, warehouseName
- contactPersonName, contactPersonMobile
- address, pincode, country, state, city

### Configurations Table
- id, configKey, configValue

## 🧪 Testing the Application

### Test User Flow:
1. Navigate to `http://localhost:3000`
2. You'll be redirected to Sign In page
3. Click on "Create Seller" to register a new user
4. Complete all 4 steps of the KYC form
5. After submission, you'll be redirected to the Seller Dashboard
6. View all submissions, change status, search, and filter

### Test Admin Features:
1. Create configurations in the Configuration page
2. Toggle seller status in the dashboard
3. Search and filter sellers

## 🐛 Troubleshooting

### Database Connection Issues
- Ensure MySQL is running
- Check database credentials in `.env`
- Verify database exists: `SHOW DATABASES;`

### Port Already in Use
```bash
# Kill process on port 5000
lsof -ti:5000 | xargs kill -9

# Kill process on port 3000
lsof -ti:3000 | xargs kill -9
```

### File Upload Issues
- Check `backend/uploads` directory exists
- Verify file size is under 3MB
- Ensure file type is .jpg, .jpeg, .png, or .pdf

## 📄 License

This project is created for assessment purposes.

## 👤 Author

Developed by: Faizan Vhora
GitHub: [@Faizan-Vhora](https://github.com/Faizan-Vhora)

## 🙏 Acknowledgments

- Material-UI for the component library
- Redux Toolkit for state management
- Formik & Yup for form handling
- Express.js and Sequelize communities

---

**Note**: This is a demonstration project created as part of a technical assessment for full-stack development skills.
