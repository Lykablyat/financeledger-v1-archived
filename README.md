> [!WARNING]
> **ARCHIVED / ABANDONED (v1):** This v1 React Native prototype is archived and no longer maintained. It has been superseded by the commercial **Finance Ledger v2** release. For v2 information and updates, visit [https://byledger.github.io/ledger.dev](https://byledger.github.io/ledger.dev).

# Finance Ledger

<p align="center">
  <strong>A privacy-focused, 100% offline manual personal finance tracking application for Android.</strong>
</p>

<p align="center">
  <img src="./assets/icon.png" alt="Finance Ledger Icon" width="120" height="120" style="border-radius: 24px;" />
</p>

<p align="center">
  <img src="https://img.shields.io/badge/Platform-Android-green.svg" alt="Platform" />
  <img src="https://img.shields.io/badge/Framework-React%20Native%20%7C%20Expo-blue.svg" alt="Expo" />
  <img src="https://img.shields.io/badge/Language-TypeScript-blue.svg" alt="TypeScript" />
  <img src="https://img.shields.io/badge/Storage-100%25%20Offline%20Local-red.svg" alt="Offline" />
  <img src="https://img.shields.io/badge/UI%20Design-White%20%26%20Red%20%7C%20Black%20%26%20Red-crimson.svg" alt="Design" />
</p>

---

## 📑 Table of Contents
- [User Guide & Product Overview](#-user-guide--product-overview)
  - [Core Philosophy](#core-philosophy)
  - [Design Aesthetics](#design-aesthetics)
  - [Key Features](#key-features)
    - [1. Overview (Viewing Ledger)](#1-overview-viewing-ledger)
    - [2. New Entry Hub](#2-new-entry-hub)
    - [3. Interactive Calendar](#3-interactive-calendar)
    - [4. Monthly Budgets](#4-monthly-budgets)
    - [5. Settings, Currencies & Data Vault](#5-settings-currencies--data-vault)
- [Developer Guide & Architecture](#-developer-guide--architecture)
  - [Technology Stack](#technology-stack)
  - [Project Structure](#project-structure)
  - [Data Model & Store](#data-model--store)
  - [Getting Started](#getting-started)
  - [Compiling Standalone Android APK Locally](#compiling-standalone-android-apk-locally)
  - [Installing & Upgrading APK via ADB](#installing--upgrading-apk-via-adb)
- [Security & Privacy](#-security--privacy)

---

# 👤 User Guide & Product Overview

### Core Philosophy
**Finance Ledger** is built with three fundamental rules in mind:
1. **100% Offline & Private**: Zero cloud servers, zero analytics, zero bank logins, and zero data tracking. All ledger data lives exclusively on the user's physical device.
2. **Readability & Simplicity**: A focused, old-school minimalist interface designed for rapid daily bookkeeping without clutter or distracting animations.
3. **Comprehensive Manual Tracking**: Complete control over income, day-to-day expenses, subcategories, payment methods, multi-month financing installment debts, and monthly budget limits.

---

### Design Aesthetics
Finance Ledger uses a high-contrast dual palette focused on maximum legibility:
- **Primary Light Mode**: Crisp white canvas (`#FFFFFF`), bold charcoal typography (`#111827`), soft gray structural borders (`#E5E7EB`), and vivid crimson red accents (`#DC2626`).
- **Dark Mode**: Deep OLED black canvas (`#000000`), bright white typography (`#F9FAFB`), subtle dark gray borders (`#262626`), and crimson red highlights (`#EF4444`).

---

### Key Features

#### 1. Overview (Viewing Ledger)
- **Net Balance Summary**: Shows the current month's Net Cash Flow, total income, total expenses, and active financed debt.
- **Search Engine**: Real-time filtering by note, category name, subcategory, or transaction amount.
- **Segmented Filter Tabs**: Instant filtering between `All`, `Expenses`, `Incomes`, and `Financed` items.
- **Category Filter Pills**: Quick-filter by specific categories (e.g. Salary, Rent, Food & Dining).
- **Transaction Cards**: Clean row layout displaying category icon, title, payment account, date, and amount formatted with sign indicators (`+` / `-`).

#### 2. New Entry Hub
An all-in-one manual logging interface with 4 input modes:
- **Expense Mode**:
  - Quick amount preset chips (`+50`, `+100`, `+200`, `+500`, `+1000`, `+5000`).
  - Comprehensive category grid and contextual horizontal subcategory pills (e.g. *Coffee & Cafes*, *Groceries*, *Fuel*, *Rent*).
  - Payment method chips: `Cash`, `Bank / Debit Card`, `Credit Card`.
  - Date selector and optional note.
- **Income Mode**:
  - Dedicated income categories: *Salary*, *Allowance*, *Bonus*, *Advance*, and *Other Incomes*.
- **Financed Mode**:
  - Allows logging large purchases with installment payment plans (`2x`, `3x`, `6x`, `9x`, `12x`, `18x`, `24x`).
  - Automatically calculates monthly installments and generates scheduled payments across future months.
- **⚡ Quick Text Mode**:
  - Natural language parsing for lightning-fast entries (e.g., typing `"coffee 120"` or `"salary 50000"` instantly parses amount and matching category with a one-tap save).

#### 3. Interactive Calendar
- **Monthly Matrix**: Full calendar grid indicating income days (dark dots) and expense/installment due dates (red dots).
- **Day Schedule Drawer**: Tap any day to inspect the exact transactions and dues for that date.
- **One-Tap Installment Settlement**: Directly mark scheduled installment payments as paid with a single tap.

#### 4. Monthly Budgets
- **Category Spending Caps**: Set monthly budget thresholds per expense category.
- **Visual Progress Bars**: High-contrast indicator bars showing spent vs. limit with percentage tags.
- **Over-Budget Warnings**: Highlights categories exceeding their budget in red alert styling.
- **Spending Distribution**: Full breakdown of where expenses are allocated across all active categories.

#### 5. Settings, Currencies & Data Vault
- **Multi-Currency Support**: Choose from Turkish Lira (`₺`), US Dollar (`$`), Euro (`€`), British Pound (`£`), and custom currencies.
- **Appearance Switch**: Interactive toggle switch to swap between Light and Dark modes.
- **JSON Data Vault**:
  - **Export Backup**: Generates an encrypted/structured JSON snapshot of all transactions, budgets, categories, and settings to safely copy and store.
  - **Import Backup**: Restore existing backup JSON strings directly into the local database.
- **Safe Database Reset**: A confirmation alert requiring explicit confirmation before clearing local data, highlighting that the action is **UNRECOVERABLE** and advising a backup export first.

---

# 🛠 Developer Guide & Architecture

### Technology Stack
- **Runtime**: [React Native](https://reactnative.dev/) via [Expo SDK 52](https://expo.dev/)
- **Language**: [TypeScript](https://www.typescriptlang.org/) (Strict Mode)
- **State Management**: [Zustand](https://github.com/pmndrs/zustand) with offline persistence
- **Local Storage Engine**: [@react-native-async-storage/async-storage](https://github.com/react-native-async-storage/async-storage)
- **Iconography**: [lucide-react-native](https://lucide.dev/guide/packages/lucide-react-native)
- **Build System**: Android Gradle Toolchain with JDK 21

---

### Project Structure
```text
personalfinance/
├── .appdevrules               # Core product and design requirements
├── app.json                   # Expo configuration, permissions, and versionCode
├── package.json               # Dependencies and build scripts
├── tsconfig.json              # TypeScript compilation configuration
├── assets/                    # App icons, splash screens, and image assets
│   ├── icon.png               # Square White & Red app icon
│   └── android-icon-foreground.png # Adaptive icon foreground
├── src/
│   ├── components/            # Reusable UI components
│   │   ├── BottomNav.tsx      # 4-Tab navigation bar (Overview, New Entry, Calendar, Budget)
│   │   ├── Header.tsx         # Top brand bar, month navigator, settings trigger
│   │   ├── StatCard.tsx       # Net cash flow summary card
│   │   ├── TransactionCard.tsx# Minimalist transaction ledger row
│   │   ├── CategoryIcon.tsx   # Lucide icon resolver by category
│   │   └── SettingsModal.tsx  # Currency, theme switch, JSON backup vault, reset alert
│   ├── constants/             # Design tokens and default data
│   │   ├── theme.ts           # White & Red (Light) / Black & Red (Dark) palettes
│   │   ├── categories.ts      # Expense & Income categories with subcategories
│   │   └── currencies.ts      # Supported currency definitions
│   ├── screens/               # Application screens
│   │   ├── HomeScreen.tsx     # Overview viewing area & transaction search
│   │   ├── NewEntryScreen.tsx # Multi-mode manual transaction hub
│   │   ├── CalendarScreen.tsx # Monthly calendar with installment due dates
│   │   └── BudgetScreen.tsx   # Spending limits & distribution bars
│   ├── store/                 # Global state and persistence
│   │   └── useFinanceStore.ts # Zustand store with AsyncStorage engine
│   ├── types/                 # TypeScript interfaces and type definitions
│   │   └── index.ts           # Transaction, Category, Budget, and Settings types
│   └── utils/                 # Pure helper functions
│       ├── formatters.ts      # Currency and date formatting utilities
│       └── nlpParser.ts       # Natural language parser for quick text entries
└── App.tsx                    # Main entry point with SafeArea and tab routing
```

---

### Data Model & Store
All application state is managed by `useFinanceStore` in `src/store/useFinanceStore.ts` and automatically persisted to `AsyncStorage`:
- `transactions: Transaction[]`: Individual ledger records (income, expense, financed).
- `financedExpenses: FinancedExpense[]`: Multi-month loan/installment commitments with array of `InstallmentSchedule` items.
- `budgets: Budget[]`: Category limits keyed by `monthYear` (`YYYY-MM`).
- `categories: Category[]`: Monochromatic hierarchical categories with subcategory arrays.
- `settings: UserSettings`: Theme (`light` / `dark`), currency, sound, and haptic preferences.

---

### Getting Started

#### Prerequisites
- Node.js (>= 18.x)
- npm or yarn
- Android Studio with Android SDK (if compiling native builds locally)
- Java Development Kit (JDK 21)

#### Installation
```bash
# Clone the repository
git clone https://github.com/byLedger/financeledger-v1-archived.git
cd financeledger

# Install dependencies
npm install

# Start the Expo development server
npx expo start
```

---

### Compiling Standalone Android APK Locally

You can build the debug `.apk` file completely on your local machine using the native Gradle toolchain without cloud build queues:

```powershell
# 1. Generate the native android project if not already present
npx expo prebuild --platform android

# 2. Set environment variables (PowerShell)
$env:ANDROID_HOME = "$env:LOCALAPPDATA\Android\Sdk"
$env:JAVA_HOME = "C:\Program Files\Eclipse Adoptium\jdk-21.0.7.6-hotspot"

# 3. Compile the debug APK
cd android
.\gradlew.bat assembleDebug
```

The compiled APK will be output to:
`android/app/build/outputs/apk/debug/app-debug.apk`

---

### Installing & Upgrading APK via ADB

To install or upgrade the APK onto an active Android emulator or connected USB device in-place without data loss:

```bash
# In-place streamed install preserving application state
adb install -r android/app/build/outputs/apk/debug/app-debug.apk

# Launch the app
adb shell am start -n com.personalfinance.fintrack/.MainActivity
```

---

# 🔒 Security & Privacy

- **No Remote Telemetry**: The app does not make any outbound network requests.
- **Zero Third-Party SDK Trackers**: No advertising, analytics, or monitoring SDKs are included.
- **Local Data Portability**: Users fully own their financial data and can export/import raw JSON snapshots at any time.

---

## 📄 License
This project is open-source and available under the [MIT License](LICENSE).
