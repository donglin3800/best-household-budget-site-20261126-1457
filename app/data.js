// Hearth Ledger — all figures for the Elmwood household, November 2026.
// Income $6,850. Outflow $5,214 (spending $4,014 + $1,200 moved to savings).
// Saved this month $1,636. Category spent sums to the outflow exactly.
export const HOUSEHOLD = {
  name: "Elmwood household",
  members: "Maya & Tom Elmwood, with Lily (9) and Sam (6)",
  month: "November 2026",
  currency: "USD"
};

export const CATEGORIES = [
  { id: "housing",    label: "Housing",       colour: "#1e4d3b", budget: 1850, spent: 1850 },
  { id: "groceries",  label: "Groceries",     colour: "#2f7d5b", budget: 720,  spent: 664 },
  { id: "utilities",  label: "Utilities",     colour: "#3a8ea5", budget: 310,  spent: 287 },
  { id: "transport",  label: "Transport",     colour: "#e8a33d", budget: 385,  spent: 342 },
  { id: "dining",     label: "Dining out",    colour: "#d96c47", budget: 260,  spent: 238 },
  { id: "health",     label: "Health",        colour: "#7a5ea8", budget: 180,  spent: 146 },
  { id: "kids",       label: "Kids & school", colour: "#c25b7a", budget: 340,  spent: 312 },
  { id: "fun",        label: "Fun & treats",  colour: "#8a9a3b", budget: 200,  spent: 175 },
  { id: "savings",    label: "To savings",    colour: "#b98a2f", budget: 1200, spent: 1200 }
];

// Spending in earlier months, for the month switcher on the Budget page
// and the trend chart on Reports. Each month's category figures sum to spent.
export const MONTHS = {
  "2026-11": { label: "November 2026", income: 6850, spent: 5214,
    byCategory: { housing: 1850, groceries: 664, utilities: 287, transport: 342, dining: 238, health: 146, kids: 312, fun: 175, savings: 1200 } },
  "2026-10": { label: "October 2026", income: 6850, spent: 5095,
    byCategory: { housing: 1850, groceries: 631, utilities: 264, transport: 318, dining: 271, health: 198, kids: 289, fun: 174, savings: 1100 } },
  "2026-09": { label: "September 2026", income: 6800, spent: 5010,
    byCategory: { housing: 1850, groceries: 598, utilities: 251, transport: 296, dining: 244, health: 132, kids: 341, fun: 198, savings: 1100 } },
  "2026-08": { label: "August 2026", income: 6900, spent: 5340,
    byCategory: { housing: 1850, groceries: 702, utilities: 289, transport: 371, dining: 312, health: 121, kids: 395, fun: 200, savings: 1100 } },
  "2026-07": { label: "July 2026", income: 6850, spent: 5120,
    byCategory: { housing: 1850, groceries: 645, utilities: 272, transport: 330, dining: 258, health: 167, kids: 303, fun: 195, savings: 1100 } },
  "2026-06": { label: "June 2026", income: 6700, spent: 4980,
    byCategory: { housing: 1850, groceries: 612, utilities: 258, transport: 305, dining: 236, health: 144, kids: 288, fun: 187, savings: 1100 } }
};

export const MONTH_ORDER = ["2026-06", "2026-07", "2026-08", "2026-09", "2026-10", "2026-11"];

// Every November transaction. Expenses sum to each category's spent above;
// income sums to $6,850. id, date, description, category, amount, kind, note.
export const TRANSACTIONS = [
  { id: 1,  date: "2026-11-01", desc: "Monthly rent — 14 Oak Lane", cat: "housing", amount: 1750.00, kind: "expense", note: "Bank transfer to landlord" },
  { id: 2,  date: "2026-11-02", desc: "GreenMart weekly shop", cat: "groceries", amount: 86.40, kind: "expense", note: "Fruit, bread, milk, chicken" },
  { id: 3,  date: "2026-11-02", desc: "Bus passes — Maya & Tom", cat: "transport", amount: 72.00, kind: "expense", note: "Monthly passes" },
  { id: 4,  date: "2026-11-03", desc: "Salary — Maya, Elmwood Clinic", cat: "income", amount: 4200.00, kind: "income", note: "Monthly pay, after tax" },
  { id: 5,  date: "2026-11-03", desc: "School lunch plan — Lily & Sam", cat: "kids", amount: 62.00, kind: "expense", note: "November lunches" },
  { id: 6,  date: "2026-11-03", desc: "Fuel — Elmwood Garage", cat: "transport", amount: 42.50, kind: "expense", note: "Unleaded, 31 litres" },
  { id: 7,  date: "2026-11-04", desc: "Electricity — City Power", cat: "utilities", amount: 118.40, kind: "expense", note: "October usage" },
  { id: 8,  date: "2026-11-05", desc: "Home insurance — SafeHouse", cat: "housing", amount: 100.00, kind: "expense", note: "Monthly premium" },
  { id: 9,  date: "2026-11-05", desc: "Pizza night — Tony's", cat: "dining", amount: 32.40, kind: "expense", note: "Two pizzas, Friday treat" },
  { id: 10, date: "2026-11-06", desc: "Elmwood Market", cat: "groceries", amount: 74.25, kind: "expense", note: "Vegetables and eggs" },
  { id: 11, date: "2026-11-06", desc: "Pharmacy — cough medicine", cat: "health", amount: 28.40, kind: "expense", note: "For Sam" },
  { id: 12, date: "2026-11-07", desc: "Water — City Water", cat: "utilities", amount: 46.80, kind: "expense", note: "Quarterly bill, part 1" },
  { id: 13, date: "2026-11-07", desc: "Cinema — family film", cat: "fun", amount: 36.00, kind: "expense", note: "Four tickets, Saturday" },
  { id: 14, date: "2026-11-08", desc: "Metro top-up", cat: "transport", amount: 54.75, kind: "expense", note: "Maya's travel card" },
  { id: 15, date: "2026-11-08", desc: "Café — Sunday brunch", cat: "dining", amount: 18.75, kind: "expense", note: "Coffee and pastries" },
  { id: 16, date: "2026-11-09", desc: "GreenMart weekly shop", cat: "groceries", amount: 92.10, kind: "expense", note: "Includes nappies for Sam" },
  { id: 17, date: "2026-11-09", desc: "School books — Lily", cat: "kids", amount: 48.50, kind: "expense", note: "Workbooks, term 2" },
  { id: 18, date: "2026-11-10", desc: "Internet — FastNet", cat: "utilities", amount: 79.00, kind: "expense", note: "Fibre, monthly" },
  { id: 19, date: "2026-11-10", desc: "Dentist — Tom check-up", cat: "health", amount: 85.00, kind: "expense", note: "Six-month check" },
  { id: 20, date: "2026-11-11", desc: "Fuel — Elmwood Garage", cat: "transport", amount: 38.75, kind: "expense", note: "Unleaded, 28 litres" },
  { id: 21, date: "2026-11-12", desc: "Takeaway — Noodle House", cat: "dining", amount: 41.20, kind: "expense", note: "Thursday, no cooking" },
  { id: 22, date: "2026-11-12", desc: "StreamBox subscription", cat: "fun", amount: 15.99, kind: "expense", note: "Monthly streaming" },
  { id: 23, date: "2026-11-13", desc: "Costco bulk shop", cat: "groceries", amount: 118.75, kind: "expense", note: "Rice, oil, frozen food" },
  { id: 24, date: "2026-11-14", desc: "School trip — Lily", cat: "kids", amount: 95.00, kind: "expense", note: "Museum trip, term 2" },
  { id: 25, date: "2026-11-14", desc: "Parking — city centre", cat: "transport", amount: 50.00, kind: "expense", note: "Weekend parking" },
  { id: 26, date: "2026-11-15", desc: "Salary — Tom, Elmwood Builders", cat: "income", amount: 2450.00, kind: "income", note: "Fortnightly pay" },
  { id: 27, date: "2026-11-15", desc: "Transfer to savings", cat: "savings", amount: 1200.00, kind: "expense", note: "Automatic, payday rule" },
  { id: 28, date: "2026-11-15", desc: "Board game — Family Games", cat: "fun", amount: 42.50, kind: "expense", note: "Birthday gift for Lily" },
  { id: 29, date: "2026-11-16", desc: "Elmwood Market", cat: "groceries", amount: 68.90, kind: "expense", note: "Vegetables and cheese" },
  { id: 30, date: "2026-11-17", desc: "Restaurant — The Oak Table", cat: "dining", amount: 68.90, kind: "expense", note: "Anniversary dinner" },
  { id: 31, date: "2026-11-18", desc: "Gas — City Gas", cat: "utilities", amount: 28.90, kind: "expense", note: "Monthly" },
  { id: 32, date: "2026-11-19", desc: "Fuel — Elmwood Garage", cat: "transport", amount: 44.20, kind: "expense", note: "Unleaded, 32 litres" },
  { id: 33, date: "2026-11-19", desc: "Pharmacy — vitamins", cat: "health", amount: 19.85, kind: "expense", note: "Winter vitamins" },
  { id: 34, date: "2026-11-20", desc: "GreenMart weekly shop", cat: "groceries", amount: 81.30, kind: "expense", note: "Weekly shop" },
  { id: 35, date: "2026-11-20", desc: "Bank interest — savings account", cat: "income", amount: 28.00, kind: "income", note: "Monthly interest" },
  { id: 36, date: "2026-11-20", desc: "Kids' shoes — Sam", cat: "kids", amount: 74.25, kind: "expense", note: "Winter boots" },
  { id: 38, date: "2026-11-22", desc: "Mobile — family plan share", cat: "utilities", amount: 13.90, kind: "expense", note: "Tom's line" },
  { id: 39, date: "2026-11-22", desc: "Concert tickets — local hall", cat: "fun", amount: 58.00, kind: "expense", note: "Two tickets, December show" },
  { id: 40, date: "2026-11-23", desc: "Café — with friends", cat: "dining", amount: 22.15, kind: "expense", note: "Coffee and cake" },
  { id: 41, date: "2026-11-24", desc: "Costco bulk shop", cat: "groceries", amount: 96.45, kind: "expense", note: "Pantry top-up" },
  { id: 42, date: "2026-11-24", desc: "Refund — returned jacket", cat: "income", amount: 172.00, kind: "income", note: "Wrong size, GreenMart" },
  { id: 43, date: "2026-11-25", desc: "After-school club — Sam", cat: "kids", amount: 32.25, kind: "expense", note: "Football club, November" },
  { id: 44, date: "2026-11-26", desc: "Fuel — Elmwood Garage", cat: "transport", amount: 39.80, kind: "expense", note: "Unleaded, 29 litres" },
  { id: 45, date: "2026-11-27", desc: "Takeaway — Noodle House", cat: "dining", amount: 54.60, kind: "expense", note: "Friday, no cooking" },
  { id: 46, date: "2026-11-28", desc: "Elmwood Market", cat: "groceries", amount: 45.85, kind: "expense", note: "Weekend market" },
  { id: 47, date: "2026-11-28", desc: "Books & magazines", cat: "fun", amount: 22.51, kind: "expense", note: "Bedtime stories" },
  { id: 48, date: "2026-11-26", desc: "First-aid kit refill", cat: "health", amount: 12.75, kind: "expense", note: "Plasters and bandages" }
];

export const BILLS = [
  { id: "rent",      name: "Rent — 14 Oak Lane",      amount: 1750.00, due: "2026-11-01", autopay: true,  paid: true,  note: "Bank transfer" },
  { id: "electric",  name: "Electricity — City Power", amount: 118.40, due: "2026-11-04", autopay: true,  paid: true,  note: "Direct debit" },
  { id: "insurance", name: "Home insurance — SafeHouse", amount: 100.00, due: "2026-11-05", autopay: true,  paid: true,  note: "Monthly premium" },
  { id: "water",     name: "Water — City Water",       amount: 46.80,  due: "2026-11-07", autopay: false, paid: true,  note: "Paid by card" },
  { id: "internet",  name: "Internet — FastNet",       amount: 79.00,  due: "2026-11-10", autopay: true,  paid: true,  note: "Direct debit" },
  { id: "stream",    name: "StreamBox subscription",   amount: 15.99,  due: "2026-11-12", autopay: true,  paid: true,  note: "Card on file" },
  { id: "gas",       name: "Gas — City Gas",           amount: 28.90,  due: "2026-11-18", autopay: false, paid: true,  note: "Paid by card" },
  { id: "mobile",    name: "Mobile — family plan",     amount: 13.90,  due: "2026-11-22", autopay: true,  paid: true,  note: "Direct debit" },
  { id: "gym",       name: "Gym — Elmwood Fitness",    amount: 45.00,  due: "2026-12-01", autopay: true,  paid: false, note: "Next: 1 December" },
  { id: "lunch",     name: "School lunch plan",        amount: 62.00,  due: "2026-12-05", autopay: false, paid: false, note: "Next: 5 December" }
];

export const GOALS = [
  { id: "emergency", name: "Emergency fund",    target: 8000,  saved: 5240, note: "Six months of essentials, for peace of mind" },
  { id: "holiday",   name: "Family holiday",    target: 2400,  saved: 1150, note: "A week by the sea next summer" },
  { id: "car",       name: "New family car",    target: 12000, saved: 3800, note: "Replace the old hatchback in 2027" },
  { id: "christmas", name: "Christmas 2026",    target: 900,   saved: 640,  note: "Presents, food and the tree" }
];

export const TIPS = [
  { title: "Groceries are $56 under budget", body: "You spent $664 of a $720 grocery budget. The two Costco bulk shops saved about $40 against weekly prices — keep the monthly bulk run." },
  { title: "Dining out is creeping up", body: "Dining was $238 this month, up from $236 in June but $271 in October. One takeaway a week, not two, keeps it under $200." },
  { title: "Your savings rate is 24%", body: "$1,636 of $6,850 income stayed in the household this month. At this rate the emergency fund is full by March 2027." }
];
