<div align="center">

# 💰 ExpenseMate
### Personal Expense Tracker – Full Stack Mobile Application

[![React Native](https://img.shields.io/badge/React_Native-Expo-blue?logo=react)](https://expo.dev)
[![Node.js](https://img.shields.io/badge/Backend-Node.js_Express-green?logo=node.js)](https://nodejs.org)
[![MongoDB](https://img.shields.io/badge/Database-MongoDB_Atlas-brightgreen?logo=mongodb)](https://mongodb.com)
[![JWT](https://img.shields.io/badge/Auth-JWT-orange?logo=jsonwebtokens)](https://jwt.io)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)

> A complete, production-ready personal finance tracker built for Android with React Native and a Node.js + MongoDB backend.

</div>

---

## 📱 Screenshots

> _Screenshots section – add your screenshots here after running the app_

| Splash | Login | Register | Dashboard |
|--------|-------|----------|-----------|
| ![Splash](screenshots/splash.png) | ![Login](screenshots/login.png) | ![Register](screenshots/register.png) | ![Dashboard](screenshots/dashboard.png) |

| Transactions | Add Transaction | Analytics | Budget |
|------------|----------------|-----------|--------|
| ![Transactions](screenshots/transactions.png) | ![Add](screenshots/add.png) | ![Analytics](screenshots/analytics.png) | ![Budget](screenshots/budget.png) |

---

## ✨ Features

### 🔐 Authentication
- Secure user registration and login
- JWT-based authentication (30-day tokens)
- bcrypt password hashing (12 salt rounds)
- Persistent login with AsyncStorage
- Secure logout

### 🏠 Dashboard
- Real-time balance, income & expense totals
- Monthly summary with savings calculation
- Budget progress widget with overspend warning
- Recent transactions list
- Pull-to-refresh

### 💸 Transactions
- Add income & expense transactions
- 14 categories (5 income + 9 expense)
- Amount, description, date, and notes
- Edit and delete any transaction
- Full-text search across description, category, note
- Filter by type, category with filter chips
- Real-time summary (totals + count)

### 📊 Analytics
- Monthly income & expense bar charts
- Category-wise pie chart (top 8 categories)
- Year-over-year navigation
- Income vs Expense comparison with percentage bars
- Net savings display

### 💼 Budget Management
- Create monthly budgets per month/year
- Live spent vs budget tracking
- Progress bar with colour-coded status
- Overspend warning badge
- Edit and delete budgets

### 👤 Profile
- User account information
- Member since date
- Logout with confirmation
- App version info

---

## 🛠️ Technology Stack

### Frontend
| Technology | Version | Purpose |
|------------|---------|---------|
| React Native | 0.73.2 | Mobile framework |
| Expo | ~50.0.0 | Build & development toolchain |
| React Navigation | ^6.x | Navigation (Stack + Tabs) |
| React Native Paper | ^5.x | UI component library |
| React Native Chart Kit | ^6.x | Charts & graphs |
| Axios | ^1.6 | HTTP client |
| AsyncStorage | 1.21.0 | Persistent token storage |
| Expo Linear Gradient | ~12.7 | Gradient backgrounds |
| @expo/vector-icons | ^14.0 | Icons (Material Icons) |

### Backend
| Technology | Version | Purpose |
|------------|---------|---------|
| Node.js | ≥18.0 | JavaScript runtime |
| Express.js | ^4.18 | REST API framework |
| MongoDB Atlas | Cloud | Cloud NoSQL database |
| Mongoose | ^8.0 | MongoDB ODM |
| JWT (jsonwebtoken) | ^9.0 | Authentication tokens |
| bcryptjs | ^2.4 | Password hashing |
| express-validator | ^7.0 | Input validation |
| cors | ^2.8 | Cross-origin requests |
| morgan | ^1.10 | HTTP request logging |

---

## 📁 Project Structure

```
ExpenseMate/
├── backend/                          # Node.js Express API
│   ├── config/
│   │   └── db.js                     # MongoDB connection
│   ├── controllers/
│   │   ├── authController.js         # Register, login, profile
│   │   ├── transactionController.js  # CRUD transactions
│   │   ├── budgetController.js       # CRUD budgets
│   │   └── dashboardController.js    # Summary & analytics
│   ├── middleware/
│   │   ├── auth.js                   # JWT protect middleware
│   │   └── validate.js               # Validation error handler
│   ├── models/
│   │   ├── User.js                   # User schema
│   │   ├── Transaction.js            # Transaction schema
│   │   └── Budget.js                 # Budget schema
│   ├── routes/
│   │   ├── auth.js
│   │   ├── transactions.js
│   │   ├── budgets.js
│   │   └── dashboard.js
│   ├── server.js                     # Express entry point
│   ├── package.json
│   └── .env.example
│
├── mobile/                           # React Native Expo App
│   ├── src/
│   │   ├── screens/
│   │   │   ├── Auth/
│   │   │   │   ├── SplashScreen.js
│   │   │   │   ├── LoginScreen.js
│   │   │   │   └── RegisterScreen.js
│   │   │   ├── Dashboard/
│   │   │   │   └── DashboardScreen.js
│   │   │   ├── Transactions/
│   │   │   │   ├── TransactionListScreen.js
│   │   │   │   ├── AddTransactionScreen.js
│   │   │   │   └── EditTransactionScreen.js
│   │   │   ├── Analytics/
│   │   │   │   └── AnalyticsScreen.js
│   │   │   ├── Budget/
│   │   │   │   └── BudgetScreen.js
│   │   │   └── Profile/
│   │   │       └── ProfileScreen.js
│   │   ├── components/
│   │   │   └── TransactionItem.js
│   │   ├── navigation/
│   │   │   └── AppNavigator.js
│   │   ├── services/
│   │   │   ├── api.js                # Axios instance + interceptors
│   │   │   └── apiService.js         # API service functions
│   │   ├── context/
│   │   │   └── AuthContext.js        # Global auth state
│   │   ├── utils/
│   │   │   └── theme.js              # Colors, fonts, sizes
│   │   └── App.js
│   ├── assets/                       # App icons & splash
│   ├── app.json                      # Expo config
│   ├── eas.json                      # EAS Build config (APK)
│   ├── package.json
│   └── babel.config.js
│
├── render.yaml                       # Render deployment config
├── .gitignore
├── .env.example
└── README.md
```

---

## 🚀 Getting Started

### Prerequisites
- Node.js ≥ 18.0
- npm or yarn
- Expo CLI: `npm install -g expo-cli`
- MongoDB Atlas account
- Git

---

### 1. Clone the Repository

```bash
git clone https://github.com/Het510/Expense-Mate.git
cd Expense-Mate
```

---

### 2. Backend Setup

```bash
cd backend
npm install
```

Create your `.env` file:
```bash
cp .env.example .env
```

Fill in your `.env`:
```env
NODE_ENV=development
PORT=5000
MONGODB_URI=mongodb+srv://<username>:<password>@cluster0.xxxxx.mongodb.net/expensemate?retryWrites=true&w=majority
JWT_SECRET=your_super_secret_jwt_key_at_least_32_characters
JWT_EXPIRE=30d
```

Start the backend:
```bash
# Development (with auto-reload)
npm run dev

# Production
npm start
```

The API will be available at `http://localhost:5000`

**Test it:**
```bash
curl http://localhost:5000/
# → {"success":true,"message":"ExpenseMate API is running!","version":"1.0.0"}
```

---

### 3. Frontend Setup

```bash
cd mobile
npm install
```

Update the API URL in `src/services/api.js`:
```js
// For LOCAL development (replace with your machine's IP)
const BASE_URL = 'http://192.168.1.X:5000/api';

// For PRODUCTION (after deploying to Render)
const BASE_URL = 'https://your-app-name.onrender.com/api';
```

> ⚠️ **Important:** Use your actual local network IP address (not `localhost`) when testing on a physical device or emulator. Find it with `ipconfig` (Windows) or `ifconfig` (Mac/Linux).

Start the Expo development server:
```bash
npx expo start
```

Then:
- Press `a` to open in Android emulator
- Scan the QR code with the **Expo Go** app on your physical Android device

---

## 🌐 API Reference

### Base URL
- **Local:** `http://localhost:5000/api`
- **Production:** `https://expensemate-api.onrender.com/api`

### Authentication

| Method | Endpoint | Description |
|--------|----------|-------------|
| `POST` | `/auth/register` | Register new user |
| `POST` | `/auth/login` | Login user |
| `GET` | `/auth/profile` | Get user profile (🔒) |
| `PUT` | `/auth/profile` | Update profile (🔒) |

**Register:**
```json
POST /api/auth/register
{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "password123"
}
```

**Login:**
```json
POST /api/auth/login
{
  "email": "john@example.com",
  "password": "password123"
}
```

### Transactions (🔒 All Protected)

| Method | Endpoint | Description |
|--------|----------|-------------|
| `POST` | `/transactions` | Create transaction |
| `GET` | `/transactions` | Get all transactions |
| `GET` | `/transactions/:id` | Get single transaction |
| `PUT` | `/transactions/:id` | Update transaction |
| `DELETE` | `/transactions/:id` | Delete transaction |

**Query Params for GET /transactions:**
- `type` – `income` or `expense`
- `category` – filter by category
- `search` – text search
- `startDate` / `endDate` – date range
- `page` / `limit` – pagination

### Budgets (🔒 All Protected)

| Method | Endpoint | Description |
|--------|----------|-------------|
| `POST` | `/budgets` | Create budget |
| `GET` | `/budgets` | Get all budgets |
| `PUT` | `/budgets/:id` | Update budget |
| `DELETE` | `/budgets/:id` | Delete budget |

### Dashboard (🔒 All Protected)

| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/dashboard/summary` | Home dashboard data |
| `GET` | `/dashboard/analytics?year=2024` | Analytics data |

---

## 🏗️ Backend Deployment (Render)

1. **Push your code to GitHub** (without `.env`)

2. **Sign up at [render.com](https://render.com)**

3. **Create New Web Service:**
   - Connect your GitHub repo
   - Build Command: `cd backend && npm install`
   - Start Command: `cd backend && npm start`
   - Runtime: Node

4. **Set Environment Variables in Render Dashboard:**
   ```
   NODE_ENV=production
   MONGODB_URI=mongodb+srv://...
   JWT_SECRET=your_production_secret
   JWT_EXPIRE=30d
   PORT=10000
   ```

5. **Deploy** – Render will give you a URL like `https://expensemate-api.onrender.com`

6. **Update `mobile/src/services/api.js`** with your Render URL

---

## 📦 Generate Android APK

### Setup EAS Build

```bash
cd mobile

# Install EAS CLI
npm install -g eas-cli

# Login to Expo
eas login

# Configure EAS project
eas build:configure
```

Update `app.json` with your EAS project ID after running `eas build:configure`.

### Build APK (Preview Profile)

```bash
eas build --platform android --profile preview
```

This generates an installable `.apk` file (not `.aab`).

You will receive a download link on the [Expo Build Dashboard](https://expo.dev/builds).

> 💡 **Note:** The `preview` profile in `eas.json` is configured with `"buildType": "apk"` to generate an installable APK instead of an App Bundle.

---

## 🧮 Business Logic

| Formula | Description |
|---------|-------------|
| `Balance = Total Income - Total Expenses` | All-time net balance |
| `Monthly Savings = Monthly Income - Monthly Expenses` | Current month savings |
| `Remaining Budget = Monthly Budget - Monthly Expenses` | Budget left |
| `Budget % = (Spent / Budget) × 100` | Usage percentage |

All calculations use **live MongoDB data** — no hardcoded values.

---

## 🔒 Security Features

- ✅ Passwords hashed with bcrypt (12 salt rounds)
- ✅ JWT tokens with configurable expiry (default 30 days)
- ✅ All transaction/budget APIs are user-scoped (users can only access their own data)
- ✅ Input validation on all endpoints with `express-validator`
- ✅ CORS configured to allow mobile app requests
- ✅ `.env` files excluded from Git via `.gitignore`
- ✅ No sensitive data in code

---

## 💰 Income & Expense Categories

| Income | Expense |
|--------|---------|
| Salary | Food |
| Business | Shopping |
| Freelance | Transport |
| Investment | Education |
| Other Income | Entertainment |
| | Health |
| | Bills |
| | Rent |
| | Other |

---

## 🗄️ Database Models

### User
```
name, email, password (hashed), currency, isActive, createdAt, updatedAt
```

### Transaction
```
user, type (income/expense), amount, category, description, date, note, createdAt
```

### Budget
```
user, month, year, totalBudget, categoryBudgets[], notes, createdAt
```

---

## 🧪 Testing the Application

After setup, test these flows:

1. **Register** a new account → verify token is stored
2. **Login** with the same account
3. **Add transactions** (income + expense) in various categories
4. **Check dashboard** – verify balance, income/expense totals update
5. **Edit a transaction** – verify changes reflect immediately
6. **Delete a transaction** – verify it's removed
7. **Search** transactions by description
8. **Filter** by type and category
9. **View Analytics** – verify charts show real data
10. **Create a budget** – verify progress bar updates as you add expenses
11. **View Profile** – check user info
12. **Logout** – verify redirect to login screen

---

## 📋 Available Scripts

### Backend
```bash
npm run dev    # Development with nodemon (auto-reload)
npm start      # Production start
npm test       # Run tests
```

### Frontend
```bash
npx expo start              # Start Expo dev server
npx expo start --android    # Open Android emulator directly
npx expo start --ios        # Open iOS simulator (macOS only)
eas build --platform android --profile preview  # Build APK
```

---

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

---

## 📄 License

This project is licensed under the MIT License – see the [LICENSE](LICENSE) file for details.

---

## 👨‍💻 Author

**ExpenseMate** – College Assignment Project

- GitHub: [@Het510](https://github.com/Het510)
- Repository: [https://github.com/Het510/Expense-Mate](https://github.com/Het510/Expense-Mate)

---

<div align="center">

**Built with ❤️ using React Native, Node.js & MongoDB**

⭐ Star this repo if it helped you!

</div>
