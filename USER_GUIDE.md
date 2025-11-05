# KYC Application - User Guide

A simple guide to understand how to use the KYC application.

---

## 📖 Table of Contents

1. [What is User vs Admin?](#what-is-user-vs-admin)
2. [How to Create a User Account](#how-to-create-a-user-account)
3. [How to Create an Admin Account](#how-to-create-an-admin-account)
4. [How to Create a Seller (KYC Submission)](#how-to-create-a-seller-kyc-submission)
5. [How Admin Manages Sellers](#how-admin-manages-sellers)

---

## 🔐 What is User vs Admin?

### **Regular User**
- Can register and create their own account
- Can fill and submit KYC forms
- Can login to the system
- **Cannot** see other people's KYC submissions
- **Cannot** approve or reject applications

### **Admin**
- Has all the powers of a regular user PLUS:
- Can see ALL KYC submissions from everyone
- Can approve or reject KYC applications
- Can manage system configurations
- Can view the Seller Dashboard

---

## 👤 How to Create a User Account

### Step-by-Step:

1. **Open the application** in your browser:
   - Go to: `http://localhost:3000`

2. **Click on "Register here"** link at the bottom of the sign-in page

3. **Fill out the 4-step registration form:**

   **Step 1: Create Account (Basic Info)**
   - Enter your full name
   - Enter your email OR phone number (at least one is required)
   - Create a password
   - Confirm your password
   - Select your gender
   - Click **"Next"**

   **Step 2: KYC Details**
   - Enter store name
   - Enter PAN card number (format: ABCDE1234F)
   - Enter name as on PAN card
   - Select date of birth
   - Select type of company (ltd, pvt, etc.)
   - Select business type (retail, wholesale, etc.)
   - Upload PAN card document (jpg, png, pdf - max 3MB)
   - Click **"Next"**

   **Step 3: GST Information**
   - Enter GST number (format: 27ABCDE1234F1Z5)
   - Enter trade name
   - Select GST type
   - Upload GST document
   - Enter address, pincode, country, state, city
   - Click **"Next"**

   **Step 4: Warehouse Information**
   - Enter GST Info ID (optional)
   - Enter warehouse name
   - Enter contact person name
   - Enter contact person mobile number
   - Enter warehouse address
   - Enter pincode, country, state, city
   - Click **"Submit"**

4. **Success!** Your account is created and KYC is submitted

5. **Login:**
   - You'll be redirected to the sign-in page
   - Enter your email/phone and password
   - Click "Sign In"

---

## 👨‍💼 How to Create an Admin Account

**Important:** Admin accounts cannot be created through the website. They must be created manually.

### Method 1: Register as User, Then Upgrade to Admin

1. **First, register a normal user account** (follow the steps above)

2. **Upgrade the user to admin** using the command line:

   Open Terminal and run:
   ```bash
   mysql -u root -p'@dmin123' kyc_database -e "UPDATE users SET role = 'admin' WHERE email = 'user-email@example.com';"
   ```

   Replace `user-email@example.com` with the actual email you registered with.

3. **Logout and login again** - You now have admin access!

### Method 2: Use the Existing Admin Account

We already have a test admin account:
- **Email:** `admin@test.com`
- **Password:** `admin123`

Just login with these credentials to access admin features.

---

## 🏪 How to Create a Seller (KYC Submission)

"Creating a Seller" means submitting a KYC application.

### Who Can Create Sellers?

**1. Regular Users** - Can create their own seller account by registering
**2. Admins** - Can create seller accounts for others

### As a Regular User:

Follow the steps in ["How to Create a User Account"](#how-to-create-a-user-account) - that process automatically creates your seller profile.

### As an Admin:

1. **Login as admin**:
   - Email: `admin@test.com`
   - Password: `admin123`

2. **Go to Seller Dashboard**:
   - You'll see the dashboard after login
   - URL: `http://localhost:3000/sellers`

3. **Click "Create Seller"** button (top right)

4. **Fill the 4-step form** (same as user registration):
   - Step 1: Account details
   - Step 2: KYC details
   - Step 3: GST info
   - Step 4: Warehouse info

5. **Submit** - The new seller will appear in your dashboard

---

## 🎛️ How Admin Manages Sellers

Once you're logged in as an admin, you can manage all sellers:

### View All Sellers

1. Login as admin
2. You'll see the **Seller Dashboard** with a list of all sellers
3. Each row shows:
   - Seller name
   - Contact details (email/phone)
   - Created date
   - Status (Pending/Approved/Rejected)
   - Live toggle switch

### Search Sellers

- Use the **search box** at the top to find sellers by name or email

### Change Seller Status

**Method 1: Using the Toggle Switch**
- Click the **green/red toggle** in the "Live" column
- Green = Approved
- Red = Pending/Rejected

**Method 2: Using the Actions Menu**
- Click the **⋮ (three dots)** in the "Action" column
- Select "View Details", "Edit", or "Delete"

### Approve/Reject Applications

1. Find the seller in the list
2. Look at the **"Status"** column:
   - 🟡 **Pending** - Waiting for approval
   - 🟢 **Approved** - Application accepted
   - 🔴 **Rejected** - Application denied

3. To change status:
   - Toggle the "Live" switch to approve
   - Or use the action menu for more options

### Filter and Pagination

- **Show dropdown** - Select how many sellers to display per page (10, 20, 50, 100)
- **Pagination** - Use page numbers at the bottom to navigate

---

## 🔧 Manage Configurations

As an admin, you can also manage system settings:

1. Login as admin
2. Click **"Configuration"** button (top right of dashboard)
3. You'll see a list of configuration settings
4. **Create new configuration:**
   - Click "Create" button
   - Enter Config Key (e.g., `type_of_company`)
   - Enter Config Value (comma-separated, e.g., `ltd, pvt, partnership`)
   - Click "Create"

5. **Edit existing configuration:**
   - Click the ✏️ (edit icon)
   - Update the values
   - Click "Update"

6. **Delete configuration:**
   - Click the 🗑️ (delete icon)
   - Confirm deletion

---

## 🎯 Quick Reference

### Test Accounts

**Admin Account:**
- Email: `admin@test.com`
- Password: `admin123`
- Access: Full admin dashboard

**Regular User Account:**
- Phone: `9876543210`
- Password: `test123`
- Access: Can submit KYC only

### Application URLs

- **Sign In:** http://localhost:3000
- **Register:** http://localhost:3000/create-account
- **Dashboard:** http://localhost:3000/sellers (admin only)
- **Configuration:** http://localhost:3000/configuration (admin only)

### Common Issues

**"User role 'user' is not authorized"**
- You're logged in as a regular user
- Only admins can access the dashboard
- Either logout and login as admin, or upgrade your account to admin

**"KYC details already submitted for this user"**
- Each user can only submit KYC once
- Either create a new account or ask admin to delete your KYC submission

**"PAN card number already registered"**
- Each PAN card can only be used once
- Use a different PAN card number
- Format: ABCDE1234F (5 letters + 4 numbers + 1 letter)

**"Register here" link doesn't work**
- Refresh the page
- Make sure frontend server is running on port 3000
- Check browser console for errors

---

## 📞 Need Help?

If you encounter any issues:
1. Check this guide first
2. Check the main README.md for technical setup
3. Check the browser console (F12) for error messages
4. Check the terminal/command line for server errors

---

## 📝 Summary Flow

```
Regular User Flow:
Register → Fill 4-step KYC form → Submit → Wait for admin approval → Login

Admin Flow:
Login → View Dashboard → See all sellers → Approve/Reject → Manage configurations

Creating Sellers:
User: Register yourself = Creates your seller profile
Admin: Click "Create Seller" button = Creates seller for someone else
```

---

**That's it! You now know how to use the KYC application.** 🎉
