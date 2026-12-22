export const EXECUTIVE_SERIES = {
  Daily: [
    { label: "Mon", sales: 42000, purchase: 28000, production: 3100 },
    { label: "Tue", sales: 51000, purchase: 33000, production: 3450 },
    { label: "Wed", sales: 48000, purchase: 29500, production: 3320 },
    { label: "Thu", sales: 61500, purchase: 39000, production: 3890 },
    { label: "Fri", sales: 58000, purchase: 36000, production: 3740 },
    { label: "Sat", sales: 46000, purchase: 27000, production: 2980 },
  ],
  Weekly: [
    { label: "W1", sales: 245000, purchase: 162000, production: 18400 },
    { label: "W2", sales: 278000, purchase: 181000, production: 20100 },
    { label: "W3", sales: 264000, purchase: 174000, production: 19600 },
    { label: "W4", sales: 312000, purchase: 198000, production: 22400 },
  ],
  Monthly: [
    { label: "Apr", sales: 890000, purchase: 580000, production: 64000 },
    { label: "May", sales: 960000, purchase: 615000, production: 69500 },
    { label: "Jun", sales: 1040000, purchase: 660000, production: 74200 },
    { label: "Jul", sales: 995000, purchase: 630000, production: 71800 },
    { label: "Aug", sales: 1120000, purchase: 710000, production: 79400 },
    { label: "Sep", sales: 1185000, purchase: 745000, production: 83600 },
  ],
  Yearly: [
    { label: "FY22", sales: 8400000, purchase: 5600000, production: 610000 },
    { label: "FY23", sales: 9650000, purchase: 6250000, production: 695000 },
    { label: "FY24", sales: 10900000, purchase: 6980000, production: 780000 },
    { label: "FY25", sales: 12450000, purchase: 7820000, production: 865000 },
  ],
};

export const EXPENSE_DISTRIBUTION = [
  { label: "Raw Material", value: 4850000 },
  { label: "Payroll & OT", value: 2150000 },
  { label: "Power & Dyeing", value: 980000 },
  { label: "Logistics", value: 540000 },
  { label: "Admin & Overheads", value: 420000 },
];

export const PIPELINE_FUNNEL = [
  { label: "Inquiries & Quotes", value: 1450000 },
  { label: "Confirmed Orders", value: 1185000 },
  { label: "In Production", value: 940000 },
  { label: "Dispatched / Invoiced", value: 820000 },
];

export const SALES_TRANSACTIONS = [
  { docNo: "INV-2601", date: "2026-04-08", period: "Apr", branch: "AGFP", buyer: "H&M", style: "HM-TS-401", category: "Knits", qty: 24500, amount: 147000, stage: "Dispatched / Invoiced", status: "Completed" },
  { docNo: "INV-2602", date: "2026-04-18", period: "Apr", branch: "AGF", buyer: "Zara", style: "ZR-SH-118", category: "Woven", qty: 18200, amount: 163800, stage: "Dispatched / Invoiced", status: "Completed" },
  { docNo: "ORD-2603", date: "2026-05-04", period: "May", branch: "AGFM", buyer: "Marks & Spencer", style: "MS-PL-209", category: "Knits", qty: 31000, amount: 217000, stage: "In Production", status: "Active" },
  { docNo: "ORD-2604", date: "2026-05-19", period: "May", branch: "PSE", buyer: "Next", style: "NX-DN-884", category: "Denim", qty: 14800, amount: 177600, stage: "Confirmed Orders", status: "Confirmed" },
  { docNo: "ORD-2605", date: "2026-06-06", period: "Jun", branch: "AGFP", buyer: "Target", style: "TG-HD-512", category: "Knits", qty: 42000, amount: 252000, stage: "In Production", status: "Active" },
  { docNo: "ORD-2606", date: "2026-06-21", period: "Jun", branch: "AGF", buyer: "H&M", style: "HM-JK-903", category: "Outerwear", qty: 12500, amount: 187500, stage: "Confirmed Orders", status: "Confirmed" },
  { docNo: "ORD-2607", date: "2026-07-09", period: "Jul", branch: "AGFM", buyer: "Zara", style: "ZR-DR-332", category: "Woven", qty: 27400, amount: 246600, stage: "In Production", status: "Active" },
  { docNo: "QUO-2608", date: "2026-07-24", period: "Jul", branch: "PSE", buyer: "Marks & Spencer", style: "MS-SW-614", category: "Knits", qty: 19600, amount: 156800, stage: "Inquiries & Quotes", status: "Pending" },
  { docNo: "ORD-2609", date: "2026-08-11", period: "Aug", branch: "AGFP", buyer: "Next", style: "NX-TR-701", category: "Woven", qty: 29800, amount: 238400, stage: "Confirmed Orders", status: "Confirmed" },
  { docNo: "INV-2610", date: "2026-08-26", period: "Aug", branch: "AGF", buyer: "Target", style: "TG-JN-440", category: "Denim", qty: 35200, amount: 316800, stage: "Dispatched / Invoiced", status: "Completed" },
  { docNo: "ORD-2611", date: "2026-09-07", period: "Sep", branch: "AGFM", buyer: "H&M", style: "HM-CR-105", category: "Knits", qty: 46000, amount: 299000, stage: "In Production", status: "Active" },
  { docNo: "QUO-2612", date: "2026-09-22", period: "Sep", branch: "PSE", buyer: "Zara", style: "ZR-CT-810", category: "Outerwear", qty: 16400, amount: 262400, stage: "Inquiries & Quotes", status: "Pending" },
  { docNo: "INV-2613", date: "2026-04-28", period: "Apr", branch: "AGFP", buyer: "Gap", style: "GP-TS-221", category: "Knits", qty: 28400, amount: 170400, stage: "Dispatched / Invoiced", status: "Completed" },
  { docNo: "ORD-2614", date: "2026-05-27", period: "May", branch: "AGF", buyer: "Primark", style: "PM-HD-319", category: "Knits", qty: 52000, amount: 260000, stage: "In Production", status: "Active" },
  { docNo: "ORD-2615", date: "2026-06-29", period: "Jun", branch: "AGFM", buyer: "Next", style: "NX-SH-504", category: "Woven", qty: 22100, amount: 198900, stage: "Confirmed Orders", status: "Confirmed" },
  { docNo: "INV-2616", date: "2026-07-30", period: "Jul", branch: "PSE", buyer: "Gap", style: "GP-DN-611", category: "Denim", qty: 19300, amount: 231600, stage: "Dispatched / Invoiced", status: "Completed" },
  { docNo: "ORD-2617", date: "2026-08-29", period: "Aug", branch: "AGFP", buyer: "Primark", style: "PM-PL-712", category: "Knits", qty: 48500, amount: 242500, stage: "In Production", status: "Active" },
  { docNo: "QUO-2618", date: "2026-09-25", period: "Sep", branch: "AGF", buyer: "Target", style: "TG-JK-820", category: "Outerwear", qty: 14900, amount: 223500, stage: "Inquiries & Quotes", status: "Pending" },
];

export const EXPENSE_TRANSACTIONS = [
  { voucher: "EXP-501", date: "2026-04-12", branch: "AGFP", costHead: "Raw Material", vendor: "Lakshmi Mills", desc: "30s Combed Cotton Yarn", amount: 92500 },
  { voucher: "EXP-502", date: "2026-04-20", branch: "AGF", costHead: "Raw Material", vendor: "Vardhman Textiles", desc: "Single Jersey Fabric", amount: 113600 },
  { voucher: "EXP-503", date: "2026-05-05", branch: "AGFM", costHead: "Payroll & OT", vendor: "Monthly Payroll", desc: "May Sewing & Finishing Wages", amount: 485000 },
  { voucher: "EXP-504", date: "2026-05-14", branch: "PSE", costHead: "Power & Dyeing", vendor: "TANGEDCO & Dyeing", desc: "Boiler & ETP Power Charges", amount: 128000 },
  { voucher: "EXP-505", date: "2026-06-03", branch: "AGFP", costHead: "Logistics", vendor: "Maersk Logistics", desc: "FOB Container Freight", amount: 84500 },
  { voucher: "EXP-506", date: "2026-06-18", branch: "AGF", costHead: "Raw Material", vendor: "Arvind Ltd", desc: "10oz Stretch Denim", amount: 172000 },
  { voucher: "EXP-507", date: "2026-07-08", branch: "AGFM", costHead: "Admin & Overheads", vendor: "Facility & IT", desc: "ERP Licenses & Maintenance", amount: 64000 },
  { voucher: "EXP-508", date: "2026-07-22", branch: "PSE", costHead: "Payroll & OT", vendor: "Monthly Payroll", desc: "July Production OT & PF", amount: 512000 },
  { voucher: "EXP-509", date: "2026-08-10", branch: "AGFP", costHead: "Raw Material", vendor: "KPR Mill", desc: "40s Hosiery Yarn", amount: 152880 },
  { voucher: "EXP-510", date: "2026-08-19", branch: "AGF", costHead: "Power & Dyeing", vendor: "Clariant Chemicals", desc: "Reactive Dyes & Softeners", amount: 134400 },
  { voucher: "EXP-511", date: "2026-09-04", branch: "AGFM", costHead: "Logistics", vendor: "DHL Global", desc: "Air Freight Sample & Urgent", amount: 71200 },
  { voucher: "EXP-512", date: "2026-09-16", branch: "PSE", costHead: "Admin & Overheads", vendor: "Compliance & Audit", desc: "BSCI & SEDEX Certification", amount: 58000 },
  { voucher: "EXP-513", date: "2026-09-24", branch: "AGFP", costHead: "Raw Material", vendor: "YKK India", desc: "Zippers & Metal Trims", amount: 54400 },
  { voucher: "EXP-514", date: "2026-09-28", branch: "AGF", costHead: "Payroll & OT", vendor: "Monthly Payroll", desc: "Sep Staff & Operator Salary", amount: 498000 },
];

export const EMPLOYEE_MASTER_ROWS = [
  { empId: "EMP-101", name: "Karthik Raja", dept: "Sewing", branch: "AGFP", gender: "Male", joinDate: "2022-03-14", basic: 14500, hra: 4350, ot: 2200, pf: 1740, esi: 560, net: 18750, status: "Present", shift: "Shift A" },
  { empId: "EMP-102", name: "Priya Dharshini", dept: "Finishing", branch: "AGFM", gender: "Female", joinDate: "2021-07-01", basic: 13800, hra: 4140, ot: 1400, pf: 1656, esi: 520, net: 17164, status: "Present", shift: "Shift A" },
  { empId: "EMP-103", name: "Senthil Kumar", dept: "Cutting", branch: "AGF", gender: "Male", joinDate: "2020-11-19", basic: 16200, hra: 4860, ot: 1850, pf: 1944, esi: 610, net: 20356, status: "Late", shift: "Shift A" },
  { empId: "EMP-104", name: "Anitha Devi", dept: "Packing & QA", branch: "PSE", gender: "Female", joinDate: "2023-02-10", basic: 12900, hra: 3870, ot: 900, pf: 1548, esi: 480, net: 15642, status: "Present", shift: "Shift B" },
  { empId: "EMP-105", name: "Murugan S", dept: "Maintenance", branch: "AGFP", gender: "Male", joinDate: "2019-06-25", basic: 19500, hra: 5850, ot: 2800, pf: 2340, esi: 0, net: 25810, status: "Present", shift: "General" },
  { empId: "EMP-106", name: "Kavitha M", dept: "Staff & Admin", branch: "AGF", gender: "Female", joinDate: "2022-09-05", basic: 24000, hra: 7200, ot: 0, pf: 2880, esi: 0, net: 28320, status: "Absent", shift: "General" },
  { empId: "EMP-107", name: "Arun Prakash", dept: "Sewing", branch: "AGFP", gender: "Male", joinDate: "2024-01-12", basic: 14000, hra: 4200, ot: 1950, pf: 1680, esi: 540, net: 17930, status: "Present", shift: "Shift B" },
  { empId: "EMP-108", name: "Divya Bharathi", dept: "Finishing", branch: "AGFM", gender: "Female", joinDate: "2023-08-22", basic: 13500, hra: 4050, ot: 1100, pf: 1620, esi: 505, net: 16525, status: "Early Out", shift: "Shift A" },
  { empId: "EMP-109", name: "Vigneshwaran R", dept: "Sewing", branch: "AGFP", gender: "Male", joinDate: "2021-04-18", basic: 14800, hra: 4440, ot: 2100, pf: 1776, esi: 575, net: 18989, status: "Present", shift: "Shift A" },
  { empId: "EMP-110", name: "Meenakshi Sundaram", dept: "Cutting", branch: "AGF", gender: "Female", joinDate: "2022-01-09", basic: 15500, hra: 4650, ot: 1200, pf: 1860, esi: 590, net: 18900, status: "Present", shift: "Shift A" },
  { empId: "EMP-111", name: "Prakash Raj", dept: "Packing & QA", branch: "PSE", gender: "Male", joinDate: "2020-05-14", basic: 13200, hra: 3960, ot: 1500, pf: 1584, esi: 495, net: 16581, status: "Present", shift: "Shift B" },
  { empId: "EMP-112", name: "Revathi K", dept: "Sewing", branch: "AGFM", gender: "Female", joinDate: "2023-06-30", basic: 13900, hra: 4170, ot: 1750, pf: 1668, esi: 530, net: 17622, status: "Present", shift: "Shift A" },
  { empId: "EMP-113", name: "Balaji N", dept: "Maintenance", branch: "AGF", gender: "Male", joinDate: "2018-10-03", basic: 21000, hra: 6300, ot: 2400, pf: 2520, esi: 0, net: 27180, status: "Present", shift: "General" },
  { empId: "EMP-114", name: "Sangeetha P", dept: "Finishing", branch: "PSE", gender: "Female", joinDate: "2024-02-15", basic: 12800, hra: 3840, ot: 950, pf: 1536, esi: 475, net: 15579, status: "Absent", shift: "Shift B" },
  { empId: "EMP-115", name: "Dinesh Kumar", dept: "Sewing", branch: "AGFP", gender: "Male", joinDate: "2021-12-01", basic: 14400, hra: 4320, ot: 2050, pf: 1728, esi: 555, net: 18487, status: "Present", shift: "Shift A" },
  { empId: "EMP-116", name: "Lakshmi Narayanan", dept: "Staff & Admin", branch: "AGFP", gender: "Male", joinDate: "2019-09-11", basic: 28000, hra: 8400, ot: 0, pf: 3360, esi: 0, net: 33040, status: "Present", shift: "General" },
  { empId: "EMP-117", name: "Nandhini V", dept: "Packing & QA", branch: "AGFM", gender: "Female", joinDate: "2022-07-19", basic: 13100, hra: 3930, ot: 1100, pf: 1572, esi: 490, net: 16068, status: "Late", shift: "Shift A" },
  { empId: "EMP-118", name: "Saravanan M", dept: "Cutting", branch: "PSE", gender: "Male", joinDate: "2020-03-27", basic: 15900, hra: 4770, ot: 1650, pf: 1908, esi: 600, net: 19812, status: "Present", shift: "Shift B" },
  { empId: "EMP-119", name: "Deepika S", dept: "Sewing", branch: "AGF", gender: "Female", joinDate: "2023-11-08", basic: 13600, hra: 4080, ot: 1800, pf: 1632, esi: 515, net: 17333, status: "Present", shift: "Shift A" },
  { empId: "EMP-120", name: "Rajeshwari T", dept: "Finishing", branch: "AGFP", gender: "Female", joinDate: "2021-05-23", basic: 14100, hra: 4230, ot: 1300, pf: 1692, esi: 545, net: 17393, status: "Present", shift: "Shift A" },
];
