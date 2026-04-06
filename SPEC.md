# FinTrack SaaS - Personal Finance Platform

## Vision
A subscription-based personal finance platform for Kenyans - multi-user, cloud-hosted, with M-Pesa integration and financial statement generation.

---

## SaaS Architecture

### Tech Stack
- **Frontend:** React + Vercel
- **Backend:** Supabase (Auth + Database + Storage)
- **Payments:** M-Pesa STK Push (via Daraja API)

### User Tiers

| Tier | Price | Features |
|------|-------|----------|
| **Free** | KES 0 | 50 transactions, basic reports |
| **Pro** | KES 499/mo | Unlimited transactions, full statements, export |
| **Business** | KES 1,499/mo | Multiple accounts, team features, invoices |

---

## Core Features

### 1. User Accounts
- Email/password signup + Google OAuth
- Profile with name, phone (for M-Pesa)
- Dashboard per user (isolated data)

### 2. Transaction Management
- Add income/expense manually
- **M-Pesa SMS Integration** (future: auto-read SMS)
- Categories: Salary, Business, Rent, Food, Transport, etc.
- Recurring transactions (subscription payments)

### 3. Financial Statements (Auto-generated)
- Income Statement (monthly/quarterly)
- Balance Sheet (assets - liabilities)
- Cash Flow Report
- PDF export for Pro/Business

### 4. Assets & Liabilities
- Track bank accounts, investments, property
- Track loans, credit, Fuliza
- Net worth calculation

### 5. Budgets & Goals
- Set monthly budgets per category
- Savings goals with progress tracking
- Alerts when approaching limits

### 6. Reports & Analytics
- Spending trends (charts)
- Income vs expenses comparison
- Category breakdown pie charts
- Net worth over time

---

## Database Schema (Supabase)

### users
- id, email, name, phone, created_at, tier, subscription_status

### transactions
- id, user_id, type, amount, category, description, date, created_at

### assets
- id, user_id, name, category, value, created_at

### liabilities
- id, user_id, name, category, value, created_at

### budgets
- id, user_id, category, limit_amount, month

---

## Monetization

### Revenue Streams
1. **Monthly Subscriptions** - Recurring revenue
2. **One-time Fees** - PDF report generation
3. **White-label** - Custom versions for businesses

### Pricing Psychology
- Free tier: Lead generation
- Pro: Best value for individuals
- Business: Recurring clients/accountants

---

## Growth Strategy

1. **Launch Free** → Build user base
2. **Add M-Pesa** → Kenyan-specific value
3. **Word of mouth** → Referrals
4. **Accountants** → Business tier for client management

---

## Next Steps

1. Set up Supabase project
2. Build auth flow
3. Deploy MVP with Free tier
4. Add M-Pesa payment integration
5. Launch & iterate

---

## Timeline Estimate
- **Week 1:** Auth + basic dashboard
- **Week 2:** Transactions + categories
- **Week 3:** Assets/Liabilities + statements
- **Week 4:** Reports + export features
- **Week 5:** M-Pesa integration
- **Week 6:** Payment gateway + launch

---

Want me to start building the SaaS version now? I can set up Supabase and build the multi-user system.