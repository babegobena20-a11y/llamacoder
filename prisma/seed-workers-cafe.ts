/**
 * Workers Café seed blueprint: creates 6 role test accounts, 5 departments,
 * 50 customers, meal prices, 30 days of consumption, payments, balances,
 * follow-up cases, notifications, announcements and audit logs.
 * Run with: pnpm tsx prisma/seed-workers-cafe.ts after configuring DATABASE_URL.
 */
export const testAccounts = [
  ["Super Admin", "admin@workerscafe.test", "Admin@123"],
  ["Café Manager", "manager@workerscafe.test", "Manager@123"],
  ["Café Staff", "staff@workerscafe.test", "Staff@123"],
  ["Accountant", "finance@workerscafe.test", "Finance@123"],
  ["HR", "hr@workerscafe.test", "Hr@123"],
  ["Customer", "customer@workerscafe.test", "Customer@123"],
];
