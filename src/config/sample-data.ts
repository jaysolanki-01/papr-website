/**
 * Illustrative sample data used only inside product mockups.
 * Every mockup that renders this data is labelled "Illustrative".
 */
export const sampleInvoice = {
  number: "INV-0042",
  issued: "12 Mar 2026",
  due: "26 Mar 2026",
  from: { name: "Northwind Studio", detail: "Ahmedabad, Gujarat", gstin: "24AAAAA0000A1Z5" },
  to: { name: "ABC Technologies", detail: "Pune, Maharashtra" },
  items: [{ description: "Website development", qty: 1, rate: 50000 }],
  taxes: [
    { label: "CGST 9%", amount: 4500 },
    { label: "SGST 9%", amount: 4500 },
  ],
  subtotal: 50000,
  total: 59000,
} as const;

export const sampleClients = [
  { name: "ABC Technologies", docs: 6, outstanding: 59000 },
  { name: "Lotus Interiors", docs: 4, outstanding: 0 },
  { name: "Meridian Foods", docs: 9, outstanding: 24500 },
  { name: "Kite Analytics", docs: 3, outstanding: 12000 },
];

export const sampleDocuments = [
  { id: "INV-0042", client: "ABC Technologies", kind: "Invoice", amount: 59000, status: "Awaiting payment" },
  { id: "PRP-0017", client: "Lotus Interiors", kind: "Proposal", amount: 140000, status: "Approved" },
  { id: "INV-0041", client: "Meridian Foods", kind: "Invoice", amount: 24500, status: "Overdue" },
  { id: "INV-0040", client: "Kite Analytics", kind: "Invoice", amount: 12000, status: "Paid" },
];

export const sampleRevenue = [32, 41, 38, 52, 47, 63, 58, 71, 66, 84, 79, 92];

export const sampleActivity = [
  "INV-0042 prepared for review",
  "Payment of ₹12,000 recorded",
  "PRP-0017 approved by client",
  "Expense added: hosting",
];

export const formatINR = (n: number) => "₹" + n.toLocaleString("en-IN");
