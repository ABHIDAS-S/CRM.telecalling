import fs from "node:fs";

const out = "output/pdf/retail_billing_application_study_guide.pdf";
const W = 595, H = 842, L = 52, R = 543;
const pages = [];
let cmds = [];
let y = 790;
const esc = (s) => String(s).replaceAll("\\", "\\\\").replaceAll("(", "\\(").replaceAll(")", "\\)");
const rgb = (hex) => [0, 2, 4].map(i => (parseInt(hex.slice(i, i + 2), 16) / 255).toFixed(3)).join(" ");
const add = (text, x, yy, size = 10, font = "F1", color = "243244") => cmds.push(`BT /${font} ${size} Tf ${rgb(color)} rg 1 0 0 1 ${x} ${yy} Tm (${esc(text)}) Tj ET`);
const line = (x1, y1, x2, y2, color = "CBD5E1", width = 0.5) => cmds.push(`${rgb(color)} RG ${width} w ${x1} ${y1} m ${x2} ${y2} l S`);
function wrap(text, max = 88) {
  const words = text.split(/\s+/); const lines = []; let current = "";
  for (const word of words) { const next = current ? `${current} ${word}` : word; if (next.length > max) { if (current) lines.push(current); current = word; } else current = next; }
  if (current) lines.push(current); return lines;
}
function ensure(n = 20) { if (y < 60 + n) finish(); }
function heading(text, level = 1) { ensure(30); const size = level === 1 ? 15 : 11.5; add(text, L, y, size, "F2", level === 1 ? "0F3B63" : "1E3A5F"); y -= level === 1 ? 25 : 19; }
function body(text) { for (const l of wrap(text)) { ensure(14); add(l, L, y, 9.5); y -= 14; } y -= 3; }
function bullet(text) { const lines = wrap(text, 80); ensure(lines.length * 14 + 4); add("-", L, y, 10, "F2", "0F3B63"); lines.forEach((l, i) => { add(l, L + 13, y, 9.4); y -= 14; }); y -= 1; }
function smallBox(title, text, x, width, color) { const top = y; const lines = wrap(text, Math.floor(width / 5.7)); const height = 27 + lines.length * 12; cmds.push(`${rgb(color)} rg ${x} ${top-height} ${width} ${height} re f`); cmds.push(`${rgb("BFDBFE")} RG 0.5 w ${x} ${top-height} ${width} ${height} re S`); add(title, x + 8, top - 13, 9.5, "F2", "0F3B63"); lines.forEach((l, i) => add(l, x + 8, top - 27 - i * 12, 8.5, "F1", "243244")); return height; }
function finish() { if (!cmds.length) return; line(L, 38, R, 38); add("Retail Billing Application - V1 Study Guide", L, 24, 8, "F1", "64748B"); add(`Page ${pages.length + 1}`, R - 34, 24, 8, "F1", "64748B"); pages.push(cmds.join("\n")); cmds = []; y = 790; }

add("Retail Billing Application", L, y, 23, "F2", "0F172A"); y -= 28;
add("V1 study guide based on the shared Notion technical reference", L, y, 10.5, "F1", "475569"); y -= 28;
const h1 = smallBox("Goal", "Build a scalable retail billing application for retail, textile, grocery, electronics, and wholesale businesses.", L, 158, "EFF6FF");
const h2 = smallBox("Stack", "React + Vite, Node.js + Express, MongoDB + Mongoose.", L + 166, 145, "EFF6FF");
const h3 = smallBox("V1 approach", "Keep it focused. Delay advanced ERP features until billing and stock are stable.", L + 319, 172, "EFF6FF"); y -= Math.max(h1,h2,h3) + 16;
heading("1. The architecture to understand first");
body("User login -> Company membership -> Branch access -> Company masters and branch transactions.");
bullet("One user can belong to multiple companies. CompanyUser stores the role and assigned branch access for each company.");
bullet("A company has multiple branches. Admins access all branches; regular users work only in assigned branches.");
bullet("Catalog masters are company-wide. Inventory and transactions are always scoped to the selected branch.");
bullet("Every protected API must validate both company context and branch authorization.");
heading("2. Master-data scope");
bullet("Company-wide: categories, brands, tax configurations, price levels, item master, parties, and units.");
bullet("Branch-wise: ItemStock, invoice ownership and numbering settings, plus branch availability of payment accounts.");
bullet("Application-wide: users and login identity. CompanyUser links each user to a company and branches.");
heading("3. Inventory is the most important technical rule");
bullet("ItemMaster is the shared product catalog. It must not hold current_stock or opening_stock.");
bullet("ItemStock belongs to one company, one branch, and one item. It keeps opening_stock and fast current_stock.");
bullet("ItemLedger records signed stock-in and stock-out history. ItemMonthlyBalance stores monthly totals for reporting.");
bullet("Sales, purchases, edits, corrections, returns, and cancellations must update ItemStock, ItemLedger, and monthly totals in one MongoDB transaction using atomic $inc changes.");
finish();

heading("4. Recommended build order");
const steps = [
  ["1", "Authentication and company / branch switching", "Secure login, active user checks, selected company context, and branch authorization middleware."],
  ["2", "Company, branch, and CompanyUser", "Create Company, Main Branch, admin membership, Cash Account, and Retail price level atomically."],
  ["3", "Masters", "Category, brand, tax, price level, party, payment account, and item screens with company scoping."],
  ["4", "Opening stock and inventory", "Create ItemStock records and ledger entries. Decide negative-stock behavior before sales development."],
  ["5", "Sales billing", "Invoice header and lines, price levels, tax calculation, stock deduction, payment recording, and invoice snapshots."],
  ["6", "Payments and party ledger", "Receipts, payments, outstanding balance, credit-limit warning, and payment account balances."],
  ["7", "Reports and print", "Sales, stock, party ledger, branch reports, audit views, and invoice printing."],
];
cmds.push(`${rgb("0F3B63")} rg ${L} ${y-18} ${R-L} 18 re f`); add("PHASE", L+5, y-13, 8.5, "F2", "FFFFFF"); add("MODULE", L+43, y-13, 8.5, "F2", "FFFFFF"); add("OUTCOME", L+195, y-13, 8.5, "F2", "FFFFFF"); y -= 23;
for (const [n, mod, result] of steps) { const moduleLines = wrap(mod, 25); const resultLines = wrap(result, 48); const rowH = Math.max(30, moduleLines.length*12 + 9, resultLines.length*12 + 9); cmds.push(`${rgb("F8FAFC")} rg ${L} ${y-rowH} ${R-L} ${rowH} re f`); line(L, y-rowH, R, y-rowH); add(n, L+8, y-14, 9.5, "F2", "0F3B63"); moduleLines.forEach((t,i)=>add(t,L+43,y-14-i*12,9,"F2","243244")); resultLines.forEach((t,i)=>add(t,L+195,y-14-i*12,8.8)); y -= rowH; }
finish();
heading("5. Questions to resolve before coding transactions");
[
  "What is the invoice numbering format, and is it unique per branch and financial year?",
  "How should walk-in customers, saved customers, split payments, discounts, and credit sales work?",
  "Are sales returns, purchase returns, invoice cancellation, and stock adjustments part of V1?",
  "Is negative stock allowed, warned, or blocked?",
  "Does V1 need branch-to-branch stock transfer, cashier/accountant roles, or only admin and user?",
  "What GST place-of-supply rules determine CGST/SGST versus IGST?",
  "What audit trail, backup, invoice-print, and data-migration requirements are needed before production?",
].forEach(bullet);
heading("6. Practical checklist for your next discussion");
[
  "Confirm the Notion document is the reference for master data and inventory decisions.",
  "Ask your friend to define invoice, payment, return, and cancellation flows next.",
  "Agree on authorization middleware before building master or transaction APIs.",
  "Build and test each module independently before connecting it to billing and stock movement.",
  "Do not add complex ERP modules until the core billing, stock, and payment flows are reliable.",
].forEach(bullet);
finish();

const objs = [];
const addObj = (s) => { objs.push(s); return objs.length; };
const catalog = addObj("<< /Type /Catalog /Pages 2 0 R >>");
const pagesObj = addObj("");
const fontRegular = addObj("<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>");
const fontBold = addObj("<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold >>");
const pageIds = [];
for (const stream of pages) { const content = addObj(`<< /Length ${Buffer.byteLength(stream, "latin1")} >>\nstream\n${stream}\nendstream`); pageIds.push(addObj(`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${W} ${H}] /Resources << /Font << /F1 ${fontRegular} 0 R /F2 ${fontBold} 0 R >> >> /Contents ${content} 0 R >>`)); }
objs[pagesObj - 1] = `<< /Type /Pages /Kids [${pageIds.map(id => `${id} 0 R`).join(" ")}] /Count ${pageIds.length} >>`;
let pdf = "%PDF-1.4\n%\xE2\xE3\xCF\xD3\n"; const offsets = [0];
objs.forEach((obj, i) => { offsets[i+1] = Buffer.byteLength(pdf, "latin1"); pdf += `${i+1} 0 obj\n${obj}\nendobj\n`; });
const xref = Buffer.byteLength(pdf, "latin1"); pdf += `xref\n0 ${objs.length+1}\n0000000000 65535 f \n`; for (let i=1;i<=objs.length;i++) pdf += `${String(offsets[i]).padStart(10,"0")} 00000 n \n`; pdf += `trailer\n<< /Size ${objs.length+1} /Root ${catalog} 0 R >>\nstartxref\n${xref}\n%%EOF\n`;
fs.writeFileSync(out, Buffer.from(pdf, "latin1"));
