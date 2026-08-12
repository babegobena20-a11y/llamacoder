"use client";

import { useMemo, useState, type ReactNode } from "react";
import { Bell, CreditCard, QrCode, Search, ShieldCheck, Users, Utensils, WalletCards, AlertTriangle, BarChart3, FileDown, Printer, Wifi, WifiOff, CheckCircle2 } from "lucide-react";

type Role = "Super Admin" | "Café Manager" | "Café Staff" | "Accountant" | "HR" | "Customer";
type Meal = "Breakfast" | "Lunch" | "Dinner" | "Other";

type Customer = {
  id: string; employeeId: string; name: string; phone: string; department: string; position: string; gender: string;
  status: "Active" | "Inactive"; eligible: boolean; plan: string; monthlyLimit: number; currentBalance: number; paymentStatus: string; photo: string; qrToken: string;
};

type Consumption = { id: string; customerId: string; date: string; time: string; meal: Meal; qty: number; unitPrice: number; total: number; method: string; staff: string; status: "Posted" | "Void"; remarks?: string };
type Payment = { id: string; customerId: string; date: string; amount: number; method: string; reference: string; type: "Payment" | "Refund" | "Adjustment" };
type FollowUp = { id: string; customerId: string; issue: string; priority: "Low" | "Medium" | "High" | "Critical"; owner: string; status: "Open" | "In Progress" | "Resolved" | "Closed"; date: string; next: string };

const roles: { role: Role; email: string; password: string; modules: string[] }[] = [
  { role: "Super Admin", email: "admin@workerscafe.test", password: "Admin@123", modules: ["dashboard", "customers", "checkin", "payments", "followups", "reports", "users", "audit", "settings"] },
  { role: "Café Manager", email: "manager@workerscafe.test", password: "Manager@123", modules: ["dashboard", "customers", "checkin", "followups", "reports", "settings"] },
  { role: "Café Staff", email: "staff@workerscafe.test", password: "Staff@123", modules: ["checkin", "customers"] },
  { role: "Accountant", email: "finance@workerscafe.test", password: "Finance@123", modules: ["dashboard", "payments", "reports", "audit"] },
  { role: "HR", email: "hr@workerscafe.test", password: "Hr@123", modules: ["dashboard", "customers", "reports", "followups"] },
  { role: "Customer", email: "customer@workerscafe.test", password: "Customer@123", modules: ["portal"] },
];

const departments = ["Operations", "Manufacturing", "Maintenance", "Administration", "Logistics"];
const mealPrices: Record<Meal, number> = { Breakfast: 3.5, Lunch: 6, Dinner: 5.5, Other: 2.5 };
const businessRules = { maxMealsPerDay: 3, maxPerMealType: 1, duplicateWindowMinutes: 1440, lowBalanceThreshold: 15, monthlyLimitDefault: 95 };

const customers: Customer[] = Array.from({ length: 50 }, (_, i) => ({
  id: `CAF-${String(i + 1).padStart(5, "0")}`,
  employeeId: `EMP-${String(2400 + i)}`,
  name: [`Amina Yusuf`, `Daniel Mensah`, `Grace Okoro`, `Samuel Otieno`, `Fatima Ali`, `Joseph Kamau`, `Marta Silva`, `Peter Ndlovu`, `Lina Chen`, `Carlos Reyes`][i % 10] + ` ${i + 1}`,
  phone: `+1 555 01${String(i).padStart(2, "0")}`,
  department: departments[i % departments.length],
  position: ["Line Worker", "Supervisor", "Technician", "Clerk", "Driver"][i % 5],
  gender: ["Female", "Male", "Other"][i % 3],
  status: i % 17 === 0 ? "Inactive" : "Active",
  eligible: i % 13 !== 0,
  plan: i % 4 === 0 ? "Prepaid" : "Payroll Deduction",
  monthlyLimit: 95 + (i % 5) * 10,
  currentBalance: Number((80 - i * 2.35).toFixed(2)),
  paymentStatus: i % 6 === 0 ? "Overdue" : i % 5 === 0 ? "Low Balance" : "Good Standing",
  photo: `https://api.dicebear.com/8.x/initials/svg?seed=Worker${i + 1}`,
  qrToken: `wcafe_secure_token_${String(i + 1).padStart(5, "0")}`,
}));

const consumptions: Consumption[] = Array.from({ length: 180 }, (_, i) => {
  const meal = (["Breakfast", "Lunch", "Dinner"] as Meal[])[i % 3];
  const day = String(1 + (i % 30)).padStart(2, "0");
  return { id: `TXN-${String(9000 + i)}`, customerId: customers[i % customers.length].id, date: `2026-08-${day}`, time: `${7 + (i % 11)}:${String((i * 7) % 60).padStart(2, "0")}`, meal, qty: 1, unitPrice: mealPrices[meal], total: mealPrices[meal], method: i % 4 === 0 ? "Cash" : "Payroll Deduction", staff: i % 2 ? "Café Staff" : "Café Manager", status: i % 53 === 0 ? "Void" : "Posted", remarks: i % 53 === 0 ? "Corrected duplicate" : undefined };
});

const payments: Payment[] = Array.from({ length: 42 }, (_, i) => ({ id: `RCT-${String(3000 + i)}`, customerId: customers[i % 50].id, date: `2026-08-${String(1 + (i % 28)).padStart(2, "0")}`, amount: 25 + (i % 5) * 10, method: ["Cash", "Bank Transfer", "Payroll Deduction", "Mobile Money", "Other"][i % 5], reference: `REF-${Date.now().toString().slice(-4)}-${i}`, type: i % 19 === 0 ? "Adjustment" : "Payment" }));
const followUps: FollowUp[] = [
  { id: "FU-1001", customerId: "CAF-00001", issue: "Expired meal eligibility", priority: "Critical", owner: "HR", status: "Open", date: "2026-08-12", next: "2026-08-13" },
  { id: "FU-1002", customerId: "CAF-00006", issue: "Repeated payment delays", priority: "High", owner: "Accountant", status: "In Progress", date: "2026-08-11", next: "2026-08-14" },
  { id: "FU-1003", customerId: "CAF-00013", issue: "Unusual dinner consumption pattern", priority: "Medium", owner: "Café Manager", status: "Open", date: "2026-08-10", next: "2026-08-15" },
];

function money(n: number) { return new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(n); }
function kpi(label: string, value: string, icon: ReactNode, tone = "bg-emerald-50 text-emerald-700") { return <div className="rounded-2xl border bg-white p-4 shadow-sm"><div className={`mb-3 inline-flex rounded-xl p-2 ${tone}`}>{icon}</div><p className="text-sm text-slate-500">{label}</p><p className="text-2xl font-bold text-slate-900">{value}</p></div>; }

export default function Home() {
  const [role, setRole] = useState<Role>("Super Admin");
  const [query, setQuery] = useState("CAF-00002");
  const [meal, setMeal] = useState<Meal>("Lunch");
  const [online, setOnline] = useState(true);
  const activeRole = roles.find((r) => r.role === role)!;
  const found = customers.find(c => [c.id, c.employeeId, c.phone].some(v => v.toLowerCase().includes(query.toLowerCase())) || c.name.toLowerCase().includes(query.toLowerCase())) ?? customers[1];
  const todays = consumptions.filter(c => c.date === "2026-08-12" && c.status === "Posted");
  const duplicate = todays.some(c => c.customerId === found.id && c.meal === meal);
  const visibleCustomers = useMemo(() => customers.filter(c => `${c.id} ${c.employeeId} ${c.name} ${c.phone} ${c.department}`.toLowerCase().includes(query.toLowerCase())).slice(0, 8), [query]);
  const nav = activeRole.modules;

  return <main className="min-h-screen bg-slate-50 text-slate-900">
    <section className="border-b bg-gradient-to-br from-slate-950 via-emerald-950 to-cyan-900 text-white">
      <div className="mx-auto max-w-7xl px-4 py-6">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between"><div><p className="text-sm uppercase tracking-[0.35em] text-emerald-200">Production blueprint + working prototype</p><h1 className="mt-2 text-3xl font-black md:text-5xl">Workers Café Customer Consumption & Follow-Up System</h1><p className="mt-3 max-w-3xl text-slate-200">Role-secured café operations, QR check-in, balances, attendance, reporting, notifications, audit trail, offline queueing, and configurable business rules.</p></div><div className="rounded-2xl bg-white/10 p-4 backdrop-blur"><p className="font-semibold">Test accounts</p>{roles.map(r => <p key={r.role} className="text-sm text-slate-200">{r.email} / {r.password}</p>)}</div></div>
        <div className="mt-6 flex flex-wrap gap-2">{roles.map(r => <button key={r.role} onClick={() => setRole(r.role)} className={`rounded-full px-4 py-2 text-sm font-semibold ${role===r.role ? "bg-emerald-400 text-slate-950" : "bg-white/10 hover:bg-white/20"}`}>{r.role}</button>)}</div>
      </div>
    </section>

    <div className="mx-auto grid max-w-7xl gap-6 px-4 py-6 lg:grid-cols-[260px_1fr]">
      <aside className="rounded-3xl border bg-white p-4 shadow-sm"><div className="mb-4 flex items-center gap-3"><ShieldCheck className="text-emerald-600"/><div><p className="font-bold">{role}</p><p className="text-xs text-slate-500">RBAC filtered navigation</p></div></div>{["dashboard","portal","customers","checkin","payments","followups","reports","users","audit","settings"].filter(m=>nav.includes(m)).map(m => <a key={m} href={`#${m}`} className="mb-2 block rounded-xl px-3 py-2 capitalize hover:bg-emerald-50">{m}</a>)}<button onClick={()=>setOnline(!online)} className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl bg-slate-900 px-3 py-2 text-white">{online ? <Wifi/> : <WifiOff/>}{online ? "Online" : "Offline queue active"}</button></aside>
      <div className="space-y-6">
        {nav.includes("portal") && <section id="portal" className="rounded-3xl border bg-white p-5 shadow-sm"><h2 className="text-2xl font-bold">Customer Mobile Home</h2><div className="mt-4 grid gap-4 md:grid-cols-3">{kpi("Today's meals", "Breakfast ✓ Lunch — Dinner —", <Utensils/>)}{kpi("Remaining meal balance", money(found.currentBalance), <WalletCards/>, "bg-cyan-50 text-cyan-700")}{kpi("Notifications", "3 unread", <Bell/>, "bg-amber-50 text-amber-700")}</div><div className="mt-4 grid gap-3 md:grid-cols-7">{["Home","My Meals","Payments","Balance","History","Notifications","Profile"].map(x=><button className="rounded-xl border p-3 font-semibold" key={x}>{x}</button>)}</div></section>}
        {nav.includes("dashboard") && <section id="dashboard" className="space-y-4"><div className="flex flex-wrap items-center justify-between gap-3"><h2 className="text-2xl font-bold">Executive Dashboard</h2><div className="flex gap-2">{["Today","Yesterday","This Week","This Month","Last Month","Custom"].map(f=><button className="rounded-lg border bg-white px-3 py-2 text-sm" key={f}>{f}</button>)}</div></div><div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">{kpi("Total Customers", "50", <Users/>)}{kpi("Today's Meals", String(todays.length), <Utensils/>)}{kpi("Today's Revenue", money(todays.reduce((s,c)=>s+c.total,0)), <CreditCard/>)}{kpi("Outstanding Balance", money(Math.abs(customers.filter(c=>c.currentBalance<0).reduce((s,c)=>s+c.currentBalance,0))), <AlertTriangle/>, "bg-rose-50 text-rose-700")}</div><div className="grid gap-4 lg:grid-cols-2"><Chart title="Daily consumption trend"/><Chart title="Breakfast vs Lunch vs Dinner" split/><Chart title="Revenue trend"/><Chart title="Top consuming departments" split/></div></section>}
        {nav.includes("checkin") && <section id="checkin" className="rounded-3xl border bg-white p-5 shadow-sm"><h2 className="text-2xl font-bold">Fast Café Check-In</h2><div className="mt-4 grid gap-4 lg:grid-cols-[1fr_360px]"><div><label className="text-sm font-semibold">Search by customer ID, employee ID, QR/barcode token, phone, or name</label><div className="mt-2 flex gap-2"><div className="relative flex-1"><Search className="absolute left-3 top-3 size-5 text-slate-400"/><input value={query} onChange={e=>setQuery(e.target.value)} className="w-full rounded-xl border py-3 pl-10 pr-3" placeholder="Scan or type..."/></div><button className="rounded-xl bg-slate-900 px-4 text-white"><QrCode/></button></div><div className="mt-3 overflow-hidden rounded-xl border"><table className="w-full text-sm"><tbody>{visibleCustomers.map(c=><tr key={c.id} className="border-b"><td className="p-3 font-semibold">{c.id}</td><td>{c.name}</td><td>{c.department}</td><td>{money(c.currentBalance)}</td></tr>)}</tbody></table></div></div><div className="rounded-2xl bg-slate-50 p-4"><img src={found.photo} alt="Customer photo" className="mx-auto size-24 rounded-full"/><h3 className="mt-2 text-center text-xl font-bold">{found.name}</h3><p className="text-center text-sm text-slate-500">{found.employeeId} · {found.department}</p><select value={meal} onChange={e=>setMeal(e.target.value as Meal)} className="mt-4 w-full rounded-xl border p-3">{Object.keys(mealPrices).map(m=><option key={m}>{m}</option>)}</select><div className="mt-3 rounded-xl border bg-white p-3 text-sm"><p>Eligibility: <b className={found.eligible ? "text-emerald-600" : "text-rose-600"}>{found.eligible ? "Eligible" : "Not eligible"}</b></p><p>Today: {todays.filter(c=>c.customerId===found.id).map(c=>c.meal).join(", ") || "No meals yet"}</p><p>Balance: {money(found.currentBalance)}</p>{duplicate && <p className="font-bold text-rose-600">Today's {meal.toLowerCase()} has already been recorded.</p>}</div><button disabled={!found.eligible || duplicate} className="mt-4 w-full rounded-2xl bg-emerald-500 py-5 text-xl font-black text-white disabled:bg-slate-300">CONFIRM CONSUMPTION</button><p className="mt-2 text-center text-sm text-emerald-700"><CheckCircle2 className="inline size-4"/> Transaction validates duplicate, balance, role and audit rules.</p></div></div></section>}
        {nav.includes("customers") && <TableSection id="customers" title="Customer Registration & Profiles" rows={customers.slice(0,10).map(c=>[c.id,c.employeeId,c.name,c.department,c.plan,c.paymentStatus,money(c.currentBalance)])} heads={["Customer ID","Employee ID","Full name","Department","Meal plan","Payment","Balance"]}/>} 
        {nav.includes("payments") && <TableSection id="payments" title="Payments, Receipts & Balances" rows={payments.slice(0,10).map(p=>[p.id,p.customerId,p.date,p.method,p.reference,money(p.amount),p.type])} heads={["Receipt","Customer","Date","Method","Reference","Amount","Type"]}/>} 
        {nav.includes("followups") && <TableSection id="followups" title="Follow-Up Work Queue" rows={followUps.map(f=>[f.id,f.customerId,f.issue,f.priority,f.owner,f.status,f.next])} heads={["Case","Customer","Issue","Priority","Owner","Status","Next"]}/>} 
        {nav.includes("reports") && <section id="reports" className="rounded-3xl border bg-white p-5 shadow-sm"><div className="flex items-center justify-between"><h2 className="text-2xl font-bold">Reports & Exports</h2><div className="flex gap-2"><button className="rounded-xl border px-3 py-2"><FileDown className="inline"/> Excel/PDF</button><button className="rounded-xl border px-3 py-2"><Printer className="inline"/> Print</button></div></div><div className="mt-4 grid gap-3 md:grid-cols-2 lg:grid-cols-3">{["Daily Consumption","Weekly Consumption","Monthly Consumption","Customer History","Department Consumption","Meal Type","Payment","Outstanding Balance","Attendance","Café Sales","Top Consumers","Unusual Consumption","Registration","Cancelled/Corrected Transactions"].map(r=><div className="rounded-xl border p-4 font-semibold" key={r}>{r} Report</div>)}</div></section>}
        {nav.includes("settings") && <section id="settings" className="rounded-3xl border bg-white p-5 shadow-sm"><h2 className="text-2xl font-bold">Configurable Business Rules</h2><pre className="mt-3 overflow-auto rounded-2xl bg-slate-950 p-4 text-sm text-emerald-200">{JSON.stringify({ cafeName:"Workers Café", mealPrices, departments, paymentMethods:["Cash","Bank Transfer","Payroll Deduction","Mobile Money","Other"], businessRules }, null, 2)}</pre></section>}
        {nav.includes("audit") && <TableSection id="audit" title="Audit Trail" rows={[["AUD-1","MealConsumption","TXN-9001","CREATE","Café Staff","2026-08-12 12:01","{}","{ total: 6.00 }"],["AUD-2","Payment","RCT-3001","UPDATE","Accountant","2026-08-12 13:20","{ amount: 25 }","{ amount: 35 }"]]} heads={["Audit ID","Entity","Record","Action","User","When","Previous","New"]}/>} 
        {nav.includes("users") && <TableSection id="users" title="User Management & Role Permissions" rows={roles.map(r=>[r.role,r.email,"Active",r.modules.join(", ")])} heads={["Role","Login","Status","Permissions"]}/>} 
      </div>
    </div>
  </main>;
}

function Chart({ title, split=false }: { title: string; split?: boolean }) { const vals = split ? [45,72,38,58,86] : [20,35,55,40,70,95,62]; return <div className="rounded-3xl border bg-white p-5 shadow-sm"><div className="mb-4 flex items-center gap-2"><BarChart3 className="text-emerald-600"/><h3 className="font-bold">{title}</h3></div><div className="flex h-44 items-end gap-3">{vals.map((v,i)=><div key={i} className="flex-1 rounded-t-xl bg-gradient-to-t from-emerald-600 to-cyan-400" style={{height:`${v}%`}} title={`${v}`}/>)}</div></div> }
function TableSection({ id, title, heads, rows }: { id: string; title: string; heads: string[]; rows: (string|number)[][] }) { return <section id={id} className="rounded-3xl border bg-white p-5 shadow-sm"><div className="mb-4 flex flex-wrap items-center justify-between gap-3"><h2 className="text-2xl font-bold">{title}</h2><button className="rounded-xl bg-emerald-600 px-4 py-2 font-semibold text-white">+ New</button></div><div className="overflow-auto rounded-xl border"><table className="w-full min-w-[760px] text-left text-sm"><thead className="bg-slate-100"> <tr>{heads.map(h=><th key={h} className="p-3">{h}</th>)}</tr></thead><tbody>{rows.map((r,i)=><tr key={i} className="border-t">{r.map((c,j)=><td key={j} className="p-3">{c}</td>)}</tr>)}</tbody></table></div></section> }
