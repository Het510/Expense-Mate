<div align="center">

# 💰 ExpenseMate
### Personal Expense Tracker & Fintech Management System
**"Track Smart. Save More."**

[![React Native](https://img.shields.io/badge/React_Native-Expo_SDK_58-blue?logo=react)](https://expo.dev)
[![Node.js](https://img.shields.io/badge/Backend-Node.js_Express-green?logo=node.js)](https://nodejs.org)
[![MongoDB](https://img.shields.io/badge/Database-MongoDB_Atlas-brightgreen?logo=mongodb)](https://mongodb.com)
[![JWT](https://img.shields.io/badge/Auth-JWT_Bcrypt-orange?logo=jsonwebtokens)](https://jwt.io)
[![EAS Build](https://img.shields.io/badge/Build-Android_APK_(EAS)-success?logo=android)](https://expo.dev/eas)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)

<br/>

<img src="frontend/assets/branding/logo.png" alt="ExpenseMate Logo" width="500" />

> A complete, enterprise-grade fintech personal expense tracker built with React Native Expo (SDK 58) and a secure Node.js, Express, and MongoDB Atlas backend.

</div>

---

## 📥 Download & Builds

| Platform | Build Type | Link |
|---|---|---|
| **Android** | Installable APK (EAS Build) | [Download Android APK](https://expo.dev/accounts/het510/projects/expensemate/builds/70c61d6b-bc05-4e3f-a9d0-4b4c08df92ac) |
| **iOS** | Simulator Build (EAS Build) | [View iOS Build](https://expo.dev/accounts/het510/projects/expensemate/builds/4c095ff3-a0e8-46ac-a990-66e0fc4da18d) |

> **Android Installation:** Open the Android APK link above on your Android device (or scan the QR code on the Expo build page) to download and install ExpenseMate directly.

---

## 🎨 Brand Identity

ExpenseMate combines modern financial management with an intuitive, minimalist design language:

| Asset | File Path | Dimensions | Description |
|---|---|---|---|
| **Master Logo** | `frontend/assets/branding/logo.png` | 900x240 | Horizontal lockup with logo mark, wordmark, and tagline |
| **Vector Logo** | `frontend/assets/branding/logo.svg` | Vector | Scalable vector logo for web and marketing |
| **Vector Mark** | `frontend/assets/branding/logo-mark.svg` | Vector | Modern wallet silhouette combined with an upward financial growth curve |
| **Official App Icon** | `frontend/assets/icon.png` | 1024x1024 | Master application icon for iOS and Android |
| **Adaptive Foreground** | `frontend/assets/adaptive-icon.png` | 1024x1024 | Android adaptive icon with centered safe-zone graphic & transparency |
| **Adaptive Background** | `frontend/assets/branding/adaptive-icon-background.png` | 1024x1024 | Midnight Navy & Deep Indigo gradient background |
| **Launch Splash Screen** | `frontend/assets/splash.png` | 1284x2778 | High-resolution launch screen with centered logo & brand tagline |
| **Favicon** | `frontend/assets/favicon.png` | 64x64 | Web, preview, and notification favicon |

### Brand Color Palette
- **Midnight Navy (`#172554`)**: Primary background and header tones representing stability and security.
- **Deep Indigo (`#263B9B` / `#1E3A8A`)**: Accent surface gradients and interactive elements.
- **Emerald Green (`#16A36A` / `#10B981`)**: Financial growth, income, wealth accumulation, and positive balances.
- **Coral Red (`#EF4444` / `#C62828`)**: Expenses, critical budget overruns, and alert badges.
- **Pure White (`#FFFFFF`)**: High-contrast typography and elevated card surfaces.

---

## ✨ Features & Architecture

### 1. 🔐 Enterprise Authentication
- **Secure Registration & Login**: Full validation, email uniqueness checks, and bcrypt password hashing.
- **JWT Authentication**: Token-based authentication with auto-refresh and AsyncStorage token persistence.
- **Password Security**: Dedicated **Change Password** and **Forgot Password** flows.
- **Demo / Guest Mode**: Instant preview mode allowing full exploration of all features offline or without a local backend.

### 2. 🏠 Smart Dashboard
- **Personalized Greeting**: Dynamic morning/afternoon/evening greetings.
- **Balance Visibility Toggle**: Tap the 👁️ eye icon on the Total Balance card to hide or reveal financial balances.
- **Income, Expense & Savings Summary**: Real-time monthly calculations derived from transaction data.
- **Monthly Spending Chart**: Interactive chart depicting spending patterns.
- **Recent Transactions & Budget Quick View**: Instant overview of your latest financial activity.

### 3. 💸 Transaction Management
- **Full CRUD Support**: Add, view, edit, and delete transactions in real time.
- **Payment Method Tagging**: Track payment channels: `UPI`, `Credit Card`, `Debit Card`, `Cash`, and `Net Banking`.
- **Flexible Sorting**: Sort transactions by **Newest**, **Oldest**, **Highest Amount (₹)**, or **Lowest Amount (₹)**.
- **Search & Filtering**: Filter by Type (Income/Expense), Category, and Date Presets (Today, Last 7 Days, This Month).

### 4. 💼 Smart Budget Warning System
- **Category-Wise Budgets**: Set monthly spending targets for individual categories (Food, Shopping, Bills, etc.).
- **Visual Progress Bars**: Color-coded progress indicators.
- **80% Warning Badge**: Alerts users when spending reaches 80% of a category budget.
- **Exceeded Alert (>100%)**: Clear visual warning when budgets are exceeded.

### 5. 📈 Financial Analytics & Smart Insights
- **Monthly Income & Expense Comparison**: 12-month bar charts comparing cash flow.
- **Category Breakdown Pie Chart**: Proportional donut/pie distribution of monthly expenses.
- **Month-over-Month Comparison**: Calculates percentage increases/decreases in income, expenses, and net savings.
- **Smart Spending Insights**: Automated detection of highest spending categories and savings opportunities.

### 6. 🎯 Savings Goals
- Create target-oriented goals (Emergency Fund, New Phone, Vacation, Laptop).
- Set target dates and target amounts.
- Track current savings progress with real-time percentage indicators.
- Quick **"Contribute"** modal to deposit funds toward any goal.

### 7. 🔄 Recurring Transactions
- Manage automated recurring schedules (Salary, Rent, Subscriptions, Utilities).
- Daily, weekly, and monthly frequencies.
- Pause or resume recurring items with a single switch.
- Duplicate prevention mechanism to prevent repeated charges.

### 8. 🩺 Financial Health Score
- Proprietary 0–100 wellness indicator derived from savings rate, budget discipline, and spending consistency.
- Factor breakdown and actionable financial tips.
- Clear disclaimer indicating app-generated metrics.

### 9. 📄 Reports & Export
- **CSV Spreadsheet Export**: Export transaction records as formatted CSV spreadsheets.
- **Financial Summary Report**: Export structured JSON financial performance summaries.

### 10. 🌓 Dark Mode & Appearance
- Switch seamlessly between **Light Mode**, **Dark Mode**, and **System Default**.
- Persists theme preferences across application restarts.

---

## 📁 Project Structure

```
Expense-Tracker/
├── backend/
│   ├── config/
│   │   └── db.js                    # MongoDB Atlas connection
│   ├── controllers/
│   │   ├── authController.js        # Auth, profile, password management
│   │   ├── budgetController.js      # Budgets CRUD & spending calculations
│   │   ├── dashboardController.js   # Analytics, insights, comparisons
│   │   ├── goalController.js        # Savings goals & contributions
│   │   ├── recurringController.js   # Recurring transaction processor
│   │   └── transactionController.js # Transaction CRUD & CSV export
│   ├── middleware/
│   │   ├── auth.js                  # JWT protection middleware
│   │   └── validate.js              # Express-validator error handler
│   ├── models/
│   │   ├── Budget.js                # Budget schema
│   │   ├── Goal.js                  # Savings goal schema
│   │   ├── RecurringTransaction.js  # Recurring schedule schema
│   │   ├── Transaction.js           # Transaction schema
│   │   └── User.js                  # User schema with bcrypt
│   ├── routes/                      # Express route definitions
│   ├── server.js                    # Main server entrypoint
│   └── package.json
│
├── frontend/
│   ├── assets/
│   │   ├── branding/                # Generated brand identity assets
│   │   │   ├── logo.svg
│   │   │   ├── logo-mark.svg
│   │   │   ├── logo.png
│   │   │   └── adaptive-icon-background.png
│   │   ├── icon.png                 # App icon (1024x1024)
│   │   ├── adaptive-icon.png        # Android adaptive foreground (1024x1024)
│   │   ├── splash.png               # Splash screen (1284x2778)
│   │   └── favicon.png              # Favicon (64x64)
│   ├── src/
│   │   ├── components/              # Reusable UI components
│   │   ├── context/
│   │   │   ├── AuthContext.js       # Auth state & demo mode
│   │   │   └── ThemeContext.js      # Light / Dark mode provider
│   │   ├── navigation/
│   │   │   └── AppNavigator.js      # Navigation stacks & tabs
│   │   ├── screens/
│   │   │   ├── Analytics/           # Analytics & Financial Health screens
│   │   │   ├── Auth/                # Splash, Login, Register, Forgot/Change Password
│   │   │   ├── Budget/              # Budget Manager & Savings Goals
│   │   │   ├── Dashboard/           # Home dashboard & balance card
│   │   │   ├── Profile/             # Profile, settings, theme, export
│   │   │   └── Transactions/        # Transaction list, Add, Edit, Recurring
│   │   ├── services/
│   │   │   ├── api.js               # Axios instance with ENV configuration
│   │   │   ├── apiService.js        # API service layer with graceful offline fallback
│   │   │   └── mockData.js          # Persistent mock data store
│   │   └── utils/
│   │       └── theme.js             # Colors, typography, spacing tokens
│   ├── app.json                     # Expo configuration
│   ├── eas.json                     # EAS Build APK profile
│   └── package.json
│
├── .env.example                     # Environment variables template
└── README.md
```

---

## 🚀 Local Development Setup

### 1. Prerequisites
- **Node.js**: v18.0.0 or later
- **npm** or **pnpm**
- **Expo Go App**: Installed on your physical Android/iOS phone (SDK 58 compatible)

### 2. Backend Setup
```bash
# Navigate to backend directory
cd backend

# Install dependencies
npm install

# Create .env from template
cp .env.example .env

# Edit .env with your MongoDB Atlas URI and JWT Secret
# Then start the development server
npm run dev
```

### 3. Frontend Setup
```bash
# Navigate to frontend directory
cd frontend

# Install dependencies
npm install

# Start the Expo development server
npx expo start
```
- Open **Expo Go** on your device and scan the displayed QR code.
- Ensure your mobile device and PC are connected to the same Wi-Fi network.

---

## 🌐 Production Backend Deployment (Render + MongoDB Atlas)

### Step 1: Set Up MongoDB Atlas
1. Sign in to [MongoDB Atlas](https://www.mongodb.com/cloud/atlas).
2. Create a new cluster (Shared / Free tier M0).
3. Under **Database Access**, create a user with read/write permissions.
4. Under **Network Access**, add IP `0.0.0.0/0` (Allow access from anywhere).
5. Click **Connect** -> **Drivers** -> Copy the connection string:
   ```
   mongodb+srv://<username>:<password>@cluster0.xxxxx.mongodb.net/expensemate?retryWrites=true&w=majority
   ```

### Step 2: Deploy to Render
1. Push your repository to **GitHub**.
2. Sign in to [Render](https://render.com).
3. Click **New +** -> **Web Service** -> Connect your GitHub repository.
4. Configure the service:
   - **Name**: `expensemate-api`
   - **Root Directory**: `backend`
   - **Environment**: `Node`
   - **Build Command**: `npm install`
   - **Start Command**: `npm start`
5. Add the following **Environment Variables**:
   | Key | Value |
   |---|---|
   | `NODE_ENV` | `production` |
   | `PORT` | `10000` |
   | `MONGODB_URI` | `mongodb+srv://<user>:<password>@cluster0.xxxxx.mongodb.net/expensemate?retryWrites=true&w=majority` |
   | `JWT_SECRET` | *(Generate a secure 32+ character random string)* |
   | `JWT_EXPIRE` | `30d` |
   | `FRONTEND_URL` | `*` |
6. Click **Create Web Service**. Once deployed, Render will provide your public URL (e.g., `https://expensemate-api.onrender.com`).

---

## 📱 Building the Android APK (Expo EAS Build)

ExpenseMate is pre-configured with `eas.json` to generate an installable Android APK.

### Step 1: Install EAS CLI
```bash
npm install -g eas-cli
```

### Step 2: Log in to Expo
```bash
eas login
```

### Step 3: Configure Project (if needed)
```bash
cd frontend
eas build:configure
```

### Step 4: Build the Android APK
```bash
cd frontend
eas build --platform android --profile preview
```
- When prompted to generate an Android Keystore, choose **Yes** (EAS will automatically manage the signing credentials).
- EAS Build will compile the project in the cloud using the official app icon, splash screen, and production environment variables.
- Once complete, EAS will output a direct **APK download link** and QR code to install directly on any Android device!

---

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.
