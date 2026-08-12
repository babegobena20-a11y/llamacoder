<a href="https://www.llamacoder.io">
  <img alt="Llama Coder" src="./public/og-image.png">
  <h1 align="center">Llama Coder</h1>
</a>

<p align="center">
  An open source Claude Artifacts – generate small apps with one prompt. Powered by Llama 3 on Together.ai.
</p>

## Tech stack

- [Llama 3.1 405B](https://ai.meta.com/blog/meta-llama-3-1/) from Meta for the LLM
- [Together AI](https://togetherai.link/?utm_source=llamacoder&utm_medium=referral&utm_campaign=example-app) for LLM inference
- [Sandpack](https://sandpack.codesandbox.io/) for the code sandbox
- Next.js app router with Tailwind
- Helicone for observability
- Plausible for website analytics

## Cloning & running

1. Clone the repo: `git clone https://github.com/Nutlope/llamacoder`
2. Create a `.env` file and add your API keys:
   - **[Together AI API key](https://dub.sh/together-ai/?utm_source=example-app\&utm_medium=llamacoder\&utm_campaign=llamacoder-app-signup)**: `TOGETHER_API_KEY=<your_together_ai_api_key>`
   - **[CSB API key](https://codesandbox.io/signin)**: `CSB_API_KEY=<your_csb_api_key>`
   - **Database URL**: Use [Neon](https://neon.tech) to set up your PostgreSQL database and add the Prisma connection string: `DATABASE_URL=<your_database_url>`
3. Run `npm install` and `npm run dev` to install dependencies and run locally

## Contributing

For contributing to the repo, please see the [contributing guide](./CONTRIBUTING.md)

## Workers Café Customer Consumption & Follow-Up System

This repository now includes a production-oriented Workers Café application shell with role-based dashboards, fast meal check-in, customer portal, payments, follow-up, reports, audit, and settings modules on the main route.

### Test accounts

| Role | Email | Password |
| --- | --- | --- |
| Super Admin | admin@workerscafe.test | Admin@123 |
| Café Manager | manager@workerscafe.test | Manager@123 |
| Café Staff | staff@workerscafe.test | Staff@123 |
| Accountant | finance@workerscafe.test | Finance@123 |
| HR | hr@workerscafe.test | Hr@123 |
| Customer | customer@workerscafe.test | Customer@123 |

### Database design

The Prisma schema includes normalized café models for roles, users, customers, departments, meal types/prices, consumption, attendance, payments, balance ledger, follow-ups, notifications, announcements, audit logs, and settings. Business rules such as meal limits, meal prices, payment methods, and duplicate prevention are modeled as settings instead of being permanently hard-coded.

### Setup

1. Install dependencies with `pnpm install`.
2. Set `DATABASE_URL` to a PostgreSQL database.
3. Run `pnpm prisma migrate dev` to create database objects.
4. Run or adapt `prisma/seed-workers-cafe.ts` to load the listed demo accounts and sample data.
5. Run `pnpm dev` and open the main route.
