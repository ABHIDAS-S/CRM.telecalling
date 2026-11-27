from reportlab.lib import colors
from reportlab.lib.enums import TA_CENTER
from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import ParagraphStyle, getSampleStyleSheet
from reportlab.lib.units import mm
from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer, Table, TableStyle, PageBreak

OUT = r"C:\Users\abhid\OneDrive\Desktop\CRM.Telecalling\output\pdf\retail_billing_application_study_guide.pdf"

styles = getSampleStyleSheet()
styles.add(ParagraphStyle(name="TitleCustom", parent=styles["Title"], fontName="Helvetica-Bold", fontSize=22, leading=27, textColor=colors.HexColor("#0F172A"), spaceAfter=7))
styles.add(ParagraphStyle(name="SubTitle", parent=styles["Normal"], fontName="Helvetica", fontSize=10.5, leading=15, textColor=colors.HexColor("#475569"), spaceAfter=15))
styles.add(ParagraphStyle(name="H1Custom", parent=styles["Heading1"], fontName="Helvetica-Bold", fontSize=14, leading=18, textColor=colors.HexColor("#0F3B63"), spaceBefore=10, spaceAfter=6))
styles.add(ParagraphStyle(name="H2Custom", parent=styles["Heading2"], fontName="Helvetica-Bold", fontSize=11.5, leading=15, textColor=colors.HexColor("#1E3A5F"), spaceBefore=7, spaceAfter=4))
styles.add(ParagraphStyle(name="BodyCustom", parent=styles["BodyText"], fontName="Helvetica", fontSize=9.5, leading=13.5, textColor=colors.HexColor("#243244"), spaceAfter=5))
styles.add(ParagraphStyle(name="BulletCustom", parent=styles["BodyText"], fontName="Helvetica", fontSize=9.3, leading=13.2, leftIndent=12, firstLineIndent=-8, textColor=colors.HexColor("#243244"), spaceAfter=2))
styles.add(ParagraphStyle(name="Footer", parent=styles["Normal"], fontName="Helvetica", fontSize=8, textColor=colors.HexColor("#64748B"), alignment=TA_CENTER))

def p(text, style="BodyCustom"):
    return Paragraph(text, styles[style])

def bullets(items):
    return [p("• " + item, "BulletCustom") for item in items]

def header_footer(canvas, doc):
    canvas.saveState()
    canvas.setStrokeColor(colors.HexColor("#CBD5E1"))
    canvas.line(18 * mm, 14 * mm, 192 * mm, 14 * mm)
    canvas.setFont("Helvetica", 8)
    canvas.setFillColor(colors.HexColor("#64748B"))
    canvas.drawString(18 * mm, 9.5 * mm, "Retail Billing Application - V1 Study Guide")
    canvas.drawRightString(192 * mm, 9.5 * mm, f"Page {doc.page}")
    canvas.restoreState()

doc = SimpleDocTemplate(OUT, pagesize=A4, rightMargin=18*mm, leftMargin=18*mm, topMargin=16*mm, bottomMargin=20*mm)
story = []
story += [p("Retail Billing Application", "TitleCustom"), p("V1 study guide based on the shared Notion technical reference", "SubTitle")]

summary = Table([[p("<b>Goal</b><br/>Build a scalable billing application for retail, textile, grocery, electronics, and wholesale businesses.", "BodyCustom"),
                  p("<b>Stack</b><br/>React + Vite, Node.js + Express, MongoDB + Mongoose.", "BodyCustom"),
                  p("<b>V1 approach</b><br/>Keep it focused. Avoid advanced ERP features until the core billing and stock flow is stable.", "BodyCustom")]], colWidths=[56*mm, 48*mm, 60*mm])
summary.setStyle(TableStyle([
    ("BACKGROUND", (0,0), (-1,-1), colors.HexColor("#EFF6FF")),
    ("BOX", (0,0), (-1,-1), 0.7, colors.HexColor("#BFDBFE")),
    ("INNERGRID", (0,0), (-1,-1), 0.5, colors.HexColor("#BFDBFE")),
    ("VALIGN", (0,0), (-1,-1), "TOP"),
    ("LEFTPADDING", (0,0), (-1,-1), 8), ("RIGHTPADDING", (0,0), (-1,-1), 8),
    ("TOPPADDING", (0,0), (-1,-1), 8), ("BOTTOMPADDING", (0,0), (-1,-1), 7),
]))
story += [summary, Spacer(1, 8)]

story += [p("1. The architecture to understand first", "H1Custom")]
arch = Table([
    [p("<b>User login</b>", "BodyCustom"), p("A single login can be a member of more than one company.", "BodyCustom")],
    [p("<b>Company membership</b>", "BodyCustom"), p("CompanyUser determines the role and permitted branches for that company.", "BodyCustom")],
    [p("<b>Branch access</b>", "BodyCustom"), p("Regular users work only in assigned branches; company admin can access all branches.", "BodyCustom")],
    [p("<b>Masters and transactions</b>", "BodyCustom"), p("Catalog masters are company-wide. Transactions and inventory are scoped to the chosen branch.", "BodyCustom")],
], colWidths=[47*mm, 117*mm])
arch.setStyle(TableStyle([
    ("BACKGROUND", (0,0), (0,-1), colors.HexColor("#E0F2FE")),
    ("BACKGROUND", (1,0), (1,-1), colors.HexColor("#FFFFFF")),
    ("GRID", (0,0), (-1,-1), 0.4, colors.HexColor("#CBD5E1")),
    ("VALIGN", (0,0), (-1,-1), "TOP"),
    ("LEFTPADDING", (0,0), (-1,-1), 7), ("RIGHTPADDING", (0,0), (-1,-1), 7),
    ("TOPPADDING", (0,0), (-1,-1), 5), ("BOTTOMPADDING", (0,0), (-1,-1), 5),
]))
story += [arch]

story += [p("Key rules", "H2Custom")]
story += bullets([
    "Every protected API must verify both the selected company and the user’s branch authorization.",
    "Each company gets a default Main Branch, default Cash Account, Retail price level, and one admin membership during company creation.",
    "Do not permanently delete records used by transactions. Mark them inactive instead.",
    "Invoices must preserve item name, selling price, tax, and total at the time of billing. Master changes must not rewrite old invoices."
])

story += [p("2. Master-data scope", "H1Custom")]
scope = Table([
    [p("<b>Company-wide</b>", "BodyCustom"), p("Categories, brands, taxes, price levels, item master, parties, and units (hardcoded constants).", "BodyCustom")],
    [p("<b>Branch-wise</b>", "BodyCustom"), p("ItemStock, transaction ownership, invoice numbering settings, and branch availability of payment accounts.", "BodyCustom")],
    [p("<b>Application-wide</b>", "BodyCustom"), p("Users and their login identity. CompanyUser links them to companies and branches.", "BodyCustom")],
], colWidths=[47*mm, 117*mm])
scope.setStyle(TableStyle([
    ("BACKGROUND", (0,0), (0,-1), colors.HexColor("#F0FDF4")),
    ("GRID", (0,0), (-1,-1), 0.4, colors.HexColor("#BBF7D0")),
    ("VALIGN", (0,0), (-1,-1), "TOP"),
    ("LEFTPADDING", (0,0), (-1,-1), 7), ("RIGHTPADDING", (0,0), (-1,-1), 7),
    ("TOPPADDING", (0,0), (-1,-1), 5), ("BOTTOMPADDING", (0,0), (-1,-1), 5),
]))
story += [scope]

story += [p("3. Inventory is the most important technical rule", "H1Custom")]
story += bullets([
    "ItemMaster is the shared catalog. It holds identity, unit, tax, MRP, purchase price, and company-wide selling prices.",
    "ItemStock is separate and belongs to one company, one branch, and one item. It stores opening_stock and fast current_stock.",
    "ItemLedger is the historical signed movement record: stock in, stock out, corrections, returns, and cancellations.",
    "ItemMonthlyBalance stores monthly stock-in, stock-out, and transaction counts for faster reports.",
    "Every stock-changing operation must update ItemStock, ItemLedger, and monthly totals in one MongoDB transaction using safe atomic updates such as $inc."
])

story += [PageBreak()]
story += [p("4. Recommended build order", "H1Custom")]
steps = [
    ("1", "Authentication and company/branch switching", "Secure login, active-user checks, selected company context, and branch authorization middleware."),
    ("2", "Company, branch, and CompanyUser", "Create the company, default branch, admin membership, Cash Account, and Retail price level atomically."),
    ("3", "Masters", "Category, brand, tax, price level, party, payment account, and item screens with company scoping."),
    ("4", "Opening stock and inventory", "Create ItemStock records and ledger entries. Decide negative-stock behavior before sales development."),
    ("5", "Sales billing", "Invoice header and line items, price level selection, tax calculation, stock deduction, payment recording, and invoice snapshot fields."),
    ("6", "Payments and party ledger", "Receipts, payments, outstanding balance, credit-limit warning, and payment account balances."),
    ("7", "Reports and print", "Sales, stock, party ledger, branch reports, invoice PDF/print, and audits."),
]
step_rows = [[p("<b>Phase</b>", "BodyCustom"), p("<b>Module</b>", "BodyCustom"), p("<b>Outcome</b>", "BodyCustom")]] + [[p(n, "BodyCustom"), p(m, "BodyCustom"), p(o, "BodyCustom")] for n,m,o in steps]
table = Table(step_rows, colWidths=[16*mm, 48*mm, 100*mm], repeatRows=1)
table.setStyle(TableStyle([
    ("BACKGROUND", (0,0), (-1,0), colors.HexColor("#0F3B63")),
    ("TEXTCOLOR", (0,0), (-1,0), colors.white),
    ("BACKGROUND", (0,1), (-1,-1), colors.HexColor("#FFFFFF")),
    ("ROWBACKGROUNDS", (0,1), (-1,-1), [colors.HexColor("#FFFFFF"), colors.HexColor("#F8FAFC")]),
    ("GRID", (0,0), (-1,-1), 0.35, colors.HexColor("#CBD5E1")),
    ("VALIGN", (0,0), (-1,-1), "TOP"),
    ("LEFTPADDING", (0,0), (-1,-1), 6), ("RIGHTPADDING", (0,0), (-1,-1), 6),
    ("TOPPADDING", (0,0), (-1,-1), 5), ("BOTTOMPADDING", (0,0), (-1,-1), 5),
]))
story += [table]

story += [p("5. Questions to resolve before coding transactions", "H1Custom")]
questions = [
    "What is the invoice numbering format, and is it unique per branch and financial year?",
    "How should walk-in customers, saved customers, split payments, discounts, and credit sales work?",
    "Are sales returns, purchase returns, invoice cancellation, and stock adjustments part of V1?",
    "Is negative stock allowed, warned, or blocked?",
    "Is branch-to-branch stock transfer excluded from V1, or is it required now?",
    "What GST place-of-supply logic determines CGST/SGST versus IGST?",
    "Do cashier or accountant roles need separate permissions beyond admin and user?",
    "What audit trail, backup, invoice-print, and migration requirements are needed before production?",
]
story += bullets(questions)

story += [p("6. Practical checklist for your first discussion", "H1Custom")]
story += bullets([
    "Confirm that the Notion document is the reference for all master-data and inventory decisions.",
    "Ask your friend to define the invoice, payment, return, and cancellation flows next.",
    "Agree on branch authorization middleware before implementing any master or transaction endpoint.",
    "Build and test each module independently before connecting it to billing or stock movement.",
    "Do not add complex ERP modules until the core billing, stock, and payment flows are reliable."
])

story += [Spacer(1, 8), p("Prepared as a study aid from the shared V1 technical reference. It highlights the decisions already made and the transaction requirements still to be agreed.", "Footer")]
doc.build(story, onFirstPage=header_footer, onLaterPages=header_footer)
