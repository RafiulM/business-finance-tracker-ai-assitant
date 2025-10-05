# Project Requirements Document

# Project Requirements Document

## 1. Project Overview

This business finance tracker is a web application that helps a single user manage all financial aspects of one business—expenses, income, and assets/investments—through a conversational AI assistant powered by GPT-4.1. Instead of filling out rigid forms, the user types natural-language statements (e.g., “I spent $200 on office supplies yesterday”), and the AI asks follow-up questions if needed, then stores each record in a PostgreSQL database. A green-themed dashboard presents line charts, bar charts, and tables so the user can immediately see spending trends, income patterns, and asset valuations.

The primary goal is to simplify bookkeeping by combining chat-style data entry, automated data parsing, and interactive visualizations in one place. Success is measured by:

1.  Accurate capture of all financial records with required fields (date, category, vendor/client, payment method, amount, notes).
2.  Fast AI responses (<1 second).
3.  Intuitive dashboard rendering (<300ms per chart).
4.  Reliable Excel export of filtered records.

## 2. In-Scope vs. Out-of-Scope

**In-Scope (Version 1.0)**

*   User authentication (single account per business)
*   Business initialization (name, fiscal start date, currency)
*   Chat-style interface for manual entry of expenses, income, assets/investments
*   AI-driven validation and follow-ups to ensure complete records
*   PostgreSQL database with clear schema for expenses, incomes, assets
*   Interactive dashboard with line charts, bar charts, data tables (green theme)
*   AI insights: budget forecasts, cash-flow predictions, anomaly alerts, tax summaries
*   Excel (.xlsx) export of all or filtered records

**Out-of-Scope (Planned Later)**

*   Multi-user accounts or role-based access
*   CSV uploads or direct bank/API integrations
*   PDF report generation
*   Third-party accounting tool integrations (e.g., QuickBooks)
*   Voice-command data entry
*   Asset allocation pie charts (potential in future)

## 3. User Flow

When a new user opens the app, they see a sign-in/sign-up screen. After creating credentials, they enter basic business details—business name, fiscal start date, preferred currency—so all records tie back to this business profile. Once setup is complete, the user lands in the chat interface.

In the chat window, the user types things like “I earned $1,500 consulting fee on 2024-05-10.” The AI checks for missing details (category, payment method, notes) and asks follow-ups. After confirmation, the back end parses the message into structured fields and inserts a new record into the PostgreSQL database. At any time, the user can click the “Dashboard” tab to see interactive line charts (income vs. expenses over time), bar charts (category-level breakdown), and tables. The “Export” button lets them download the current view as an Excel file. The user can also ask the AI for forecasts or anomaly alerts directly in chat.

## 4. Core Features

*   **Authentication & Business Setup**

    *   Simple sign-up/sign-in (email & password)
    *   Business profile form (name, fiscal start, currency)

*   **Chat-Based Data Entry**

    *   Natural-language parsing of expense, income, asset statements
    *   AI follow-up questions for missing fields (date, category, vendor/client, payment method, amount, notes)
    *   Message history with context retention

*   **Database & Schema**

    *   PostgreSQL with three core tables:

        *   `expenses` (id, date, category, vendor, payment_method, amount, notes)
        *   `incomes` (id, date, category, client, payment_method, amount, notes)
        *   `assets` (id, name, acquisition_date, value, type, notes)

    *   Indexes on date and category for fast querying

*   **Interactive Dashboard**

    *   Line charts for cash-flow over time
    *   Bar charts for expense/income by category
    *   Data tables with sorting and date-range filtering

*   **AI-Driven Insights & Alerts**

    *   Budget forecasting (next quarter)
    *   Cash-flow predictions (monthly)
    *   Anomaly detection (large or unusual transactions)
    *   Periodic tax summaries (deductible expenses, estimated liability)

*   **Excel Export**

    *   Export filtered or full data sets to `.xlsx`
    *   Separate sheets for expenses, incomes, assets
    *   Built-in summary pivot tables

*   **Theming & Accessibility**

    *   Green-primary color palette
    *   Responsive design and sufficient contrast for readability

## 5. Tech Stack & Tools

*   **Frontend**

    *   Next.js (React framework)
    *   TypeScript (strong typing)
    *   Tailwind CSS (utility-first styling)
    *   Shadcn UI (prebuilt components)

*   **Backend**

    *   Node.js with Next.js API routes
    *   PostgreSQL (relational database)
    *   Drizzle ORM (Type-safe database access and migrations)

*   **AI & NLP**

    *   OpenAI GPT-4.1 API for natural-language understanding and response

*   **Deployment & Dev Tools**

    *   Docker + Docker Compose (containerization)
    *   GitHub repo based on CodeGuide Starter Fullstack (recommended)
    *   VS Code with ESLint and Prettier integrations

## 6. Non-Functional Requirements

*   **Performance**

    *   Chat response time <1 second (excluding network latency)
    *   Dashboard charts load <300ms for up to 1,000 records

*   **Security**

    *   HTTPS for all client–server communication
    *   Password hashing (bcrypt) and secure session cookies
    *   CSRF protection on API routes

*   **Usability**

    *   Mobile-responsive layouts
    *   Keyboard-accessible chat interface
    *   Tooltips on chart data points

*   **Reliability & Availability**

    *   99.5% uptime SLAs for production
    *   Automated backups of PostgreSQL database nightly

## 7. Constraints & Assumptions

*   GPT-4.1 API access is available at sufficient throughput and rate limits.
*   Only one user account per business; no multi-tenant or role management.
*   Manual data entry only; no bank or CSV imports in v1.
*   Hosting environment supports Docker, Node.js, and Postgres.
*   Excel export libraries (e.g., `xlsx`) can handle up to 10,000 rows without crashes.

## 8. Known Issues & Potential Pitfalls

*   **Ambiguous Inputs**

    *   User phrases may lack key details. Mitigation: AI asks follow-up questions until validation passes.

*   **AI Rate Limits / Errors**

    *   If GPT-4.1 is unavailable, fallback: show an error toast and prompt user to retry.

*   **Large Data Volumes**

    *   Rendering thousands of rows/charts can slow UI. Mitigation: implement pagination or virtual scrolling.

*   **Time-Zone Handling**

    *   Dates entered without timezone may misalign. Mitigation: force all dates in ISO format (YYYY-MM-DD) and store in UTC.

*   **Data Integrity**

    *   Partial or failed writes. Mitigation: wrap DB inserts in transactions; return clear error messages to user.

*End of Project Requirements Document*


---
**Document Details**
- **Project ID**: ec473bf4-ddb2-4ff4-8740-6df58f387758
- **Document ID**: e47842ac-0479-4217-bc72-2086e68c7ced
- **Type**: custom
- **Custom Type**: project_requirements_document
- **Status**: completed
- **Generated On**: 2025-10-04T10:12:16.729Z
- **Last Updated**: 2025-10-04T10:26:24.813Z
