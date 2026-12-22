export const SALES_TIMEFRAMES = {
  Yearly: [
    { label: "FY21", value: 7850000, subValue: 1120000 },
    { label: "FY22", value: 8920000, subValue: 1280000 },
    { label: "FY23", value: 10150000, subValue: 1450000 },
    { label: "FY24", value: 11400000, subValue: 1620000 },
    { label: "FY25", value: 12850000, subValue: 1840000 },
  ],
  Quarterly: [
    { label: "Q1 (Apr-Jun)", value: 2890000, subValue: 412000 },
    { label: "Q2 (Jul-Sep)", value: 3300000, subValue: 478000 },
    { label: "Q3 (Oct-Dec)", value: 3580000, subValue: 515000 },
    { label: "Q4 (Jan-Mar)", value: 3080000, subValue: 435000 },
  ],
  Monthly: [
    { label: "Apr", value: 890000, subValue: 128000 },
    { label: "May", value: 960000, subValue: 136000 },
    { label: "Jun", value: 1040000, subValue: 148000 },
    { label: "Jul", value: 995000, subValue: 142000 },
    { label: "Aug", value: 1120000, subValue: 161000 },
    { label: "Sep", value: 1185000, subValue: 175000 },
  ],
};

export const TOP_10_CUSTOMERS = [
  { label: "H&M", value: 1480000, orders: 28, country: "Sweden" },
  { label: "Zara", value: 1290000, orders: 22, country: "Spain" },
  { label: "Target", value: 1060000, orders: 19, country: "USA" },
  { label: "Primark", value: 920000, orders: 24, country: "UK" },
  { label: "Marks & Spencer", value: 785000, orders: 16, country: "UK" },
  { label: "Next", value: 640000, orders: 14, country: "UK" },
  { label: "Gap", value: 520000, orders: 11, country: "USA" },
  { label: "Uniqlo", value: 465000, orders: 10, country: "Japan" },
  { label: "C&A", value: 390000, orders: 9, country: "Germany" },
  { label: "Tesco F&F", value: 315000, orders: 8, country: "UK" },
];

export const SALES_CATEGORY_SHARE = [
  { label: "Knits", value: 2650000 },
  { label: "Woven", value: 1680000 },
  { label: "Denim", value: 1120000 },
  { label: "Outerwear", value: 740000 },
];

export const PURCHASE_TIMEFRAMES = {
  Yearly: [
    { label: "FY21", value: 5120000, subValue: 820000 },
    { label: "FY22", value: 5840000, subValue: 910000 },
    { label: "FY23", value: 6450000, subValue: 995000 },
    { label: "FY24", value: 7180000, subValue: 1120000 },
    { label: "FY25", value: 7820000, subValue: 1240000 },
  ],
  Quarterly: [
    { label: "Q1 (Apr-Jun)", value: 1855000, subValue: 295000 },
    { label: "Q2 (Jul-Sep)", value: 2085000, subValue: 332000 },
    { label: "Q3 (Oct-Dec)", value: 2140000, subValue: 348000 },
    { label: "Q4 (Jan-Mar)", value: 1740000, subValue: 265000 },
  ],
  Monthly: [
    { label: "Apr", value: 580000, subValue: 92000 },
    { label: "May", value: 615000, subValue: 98000 },
    { label: "Jun", value: 660000, subValue: 105000 },
    { label: "Jul", value: 630000, subValue: 101000 },
    { label: "Aug", value: 710000, subValue: 114000 },
    { label: "Sep", value: 745000, subValue: 117000 },
  ],
};

export const TOP_10_SUPPLIERS = [
  { label: "Vardhman Textiles", value: 980000, pos: 24, category: "Fabric" },
  { label: "Lakshmi Mills", value: 845000, pos: 21, category: "Yarn" },
  { label: "Arvind Ltd", value: 720000, pos: 16, category: "Denim & Fabric" },
  { label: "KPR Mill", value: 650000, pos: 18, category: "Yarn" },
  { label: "Trident Group", value: 490000, pos: 12, category: "Fabric" },
  { label: "Welspun India", value: 420000, pos: 10, category: "Home & Terry" },
  { label: "YKK India", value: 310000, pos: 19, category: "Trims & Acc" },
  { label: "Coats Thread", value: 265000, pos: 15, category: "Trims & Acc" },
  { label: "Clariant Chem", value: 225000, pos: 11, category: "Dyes & Chem" },
  { label: "Alok Industries", value: 195000, pos: 8, category: "Fabric" },
];

export const PURCHASE_CATEGORY_SHARE = [
  { label: "Yarn", value: 1620000 },
  { label: "Fabric", value: 1380000 },
  { label: "Trims & Acc", value: 490000 },
  { label: "Dyes & Chem", value: 295000 },
  { label: "Packing", value: 155000 },
];

export const PURCHASE_PIPELINE = [
  { label: "PO Raised", value: 3940000 },
  { label: "Approved POs", value: 3520000 },
  { label: "In Transit", value: 3180000 },
  { label: "GRN Received", value: 2890000 },
];
