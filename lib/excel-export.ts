import ExcelJS from "exceljs";

interface ExpenseData {
  date: string;
  category: string;
  vendor: string;
  paymentMethod: string;
  amount: string;
  notes: string | null;
}

interface IncomeData {
  date: string;
  category: string;
  client: string;
  paymentMethod: string;
  amount: string;
  notes: string | null;
}

interface AssetData {
  name: string;
  acquisitionDate: string;
  value: string;
  type: string;
  notes: string | null;
}

export async function generateFinancialExport(
  expenses: ExpenseData[],
  incomes: IncomeData[],
  assets: AssetData[]
): Promise<Buffer> {
  const workbook = new ExcelJS.Workbook();

  workbook.creator = "Business Finance Tracker";
  workbook.created = new Date();
  workbook.modified = new Date();

  // Expenses Sheet
  const expensesSheet = workbook.addWorksheet("Expenses", {
    properties: { tabColor: { argb: "FF0000" } },
  });

  expensesSheet.columns = [
    { header: "Date", key: "date", width: 12 },
    { header: "Category", key: "category", width: 20 },
    { header: "Vendor", key: "vendor", width: 25 },
    { header: "Payment Method", key: "paymentMethod", width: 18 },
    { header: "Amount", key: "amount", width: 15 },
    { header: "Notes", key: "notes", width: 40 },
  ];

  // Style header row
  expensesSheet.getRow(1).font = { bold: true, size: 12 };
  expensesSheet.getRow(1).fill = {
    type: "pattern",
    pattern: "solid",
    fgColor: { argb: "FFE2E2E2" },
  };
  expensesSheet.getRow(1).alignment = { vertical: "middle", horizontal: "center" };

  // Add data
  expenses.forEach((expense) => {
    expensesSheet.addRow({
      date: expense.date,
      category: expense.category,
      vendor: expense.vendor,
      paymentMethod: expense.paymentMethod,
      amount: parseFloat(expense.amount),
      notes: expense.notes || "",
    });
  });

  // Format amount column as currency
  expensesSheet.getColumn("amount").numFmt = "$#,##0.00";

  // Add total row
  const expenseTotal = expenses.reduce((sum, e) => sum + parseFloat(e.amount), 0);
  const totalRow = expensesSheet.addRow({
    date: "",
    category: "",
    vendor: "",
    paymentMethod: "TOTAL",
    amount: expenseTotal,
    notes: "",
  });
  totalRow.font = { bold: true };
  totalRow.fill = {
    type: "pattern",
    pattern: "solid",
    fgColor: { argb: "FFFFF2CC" },
  };

  // Incomes Sheet
  const incomesSheet = workbook.addWorksheet("Incomes", {
    properties: { tabColor: { argb: "00FF00" } },
  });

  incomesSheet.columns = [
    { header: "Date", key: "date", width: 12 },
    { header: "Category", key: "category", width: 20 },
    { header: "Client", key: "client", width: 25 },
    { header: "Payment Method", key: "paymentMethod", width: 18 },
    { header: "Amount", key: "amount", width: 15 },
    { header: "Notes", key: "notes", width: 40 },
  ];

  // Style header row
  incomesSheet.getRow(1).font = { bold: true, size: 12 };
  incomesSheet.getRow(1).fill = {
    type: "pattern",
    pattern: "solid",
    fgColor: { argb: "FFE2E2E2" },
  };
  incomesSheet.getRow(1).alignment = { vertical: "middle", horizontal: "center" };

  // Add data
  incomes.forEach((income) => {
    incomesSheet.addRow({
      date: income.date,
      category: income.category,
      client: income.client,
      paymentMethod: income.paymentMethod,
      amount: parseFloat(income.amount),
      notes: income.notes || "",
    });
  });

  // Format amount column as currency
  incomesSheet.getColumn("amount").numFmt = "$#,##0.00";

  // Add total row
  const incomeTotal = incomes.reduce((sum, i) => sum + parseFloat(i.amount), 0);
  const incomeTotalRow = incomesSheet.addRow({
    date: "",
    category: "",
    client: "",
    paymentMethod: "TOTAL",
    amount: incomeTotal,
    notes: "",
  });
  incomeTotalRow.font = { bold: true };
  incomeTotalRow.fill = {
    type: "pattern",
    pattern: "solid",
    fgColor: { argb: "FFFFC7CE" },
  };

  // Assets Sheet
  const assetsSheet = workbook.addWorksheet("Assets", {
    properties: { tabColor: { argb: "0000FF" } },
  });

  assetsSheet.columns = [
    { header: "Name", key: "name", width: 30 },
    { header: "Acquisition Date", key: "acquisitionDate", width: 18 },
    { header: "Value", key: "value", width: 15 },
    { header: "Type", key: "type", width: 20 },
    { header: "Notes", key: "notes", width: 40 },
  ];

  // Style header row
  assetsSheet.getRow(1).font = { bold: true, size: 12 };
  assetsSheet.getRow(1).fill = {
    type: "pattern",
    pattern: "solid",
    fgColor: { argb: "FFE2E2E2" },
  };
  assetsSheet.getRow(1).alignment = { vertical: "middle", horizontal: "center" };

  // Add data
  assets.forEach((asset) => {
    assetsSheet.addRow({
      name: asset.name,
      acquisitionDate: asset.acquisitionDate,
      value: parseFloat(asset.value),
      type: asset.type,
      notes: asset.notes || "",
    });
  });

  // Format value column as currency
  assetsSheet.getColumn("value").numFmt = "$#,##0.00";

  // Add total row
  const assetTotal = assets.reduce((sum, a) => sum + parseFloat(a.value), 0);
  const assetTotalRow = assetsSheet.addRow({
    name: "",
    acquisitionDate: "",
    value: assetTotal,
    type: "TOTAL VALUE",
    notes: "",
  });
  assetTotalRow.font = { bold: true };
  assetTotalRow.fill = {
    type: "pattern",
    pattern: "solid",
    fgColor: { argb: "FFC6EFCE" },
  };

  // Summary Sheet
  const summarySheet = workbook.addWorksheet("Summary", {
    properties: { tabColor: { argb: "FFFF00" } },
  });

  summarySheet.columns = [
    { header: "Metric", key: "metric", width: 25 },
    { header: "Amount", key: "amount", width: 20 },
  ];

  summarySheet.getRow(1).font = { bold: true, size: 14 };
  summarySheet.getRow(1).fill = {
    type: "pattern",
    pattern: "solid",
    fgColor: { argb: "FF4472C4" },
  };
  summarySheet.getRow(1).alignment = { vertical: "middle", horizontal: "center" };

  const netProfit = incomeTotal - expenseTotal;

  summarySheet.addRow({ metric: "Total Income", amount: incomeTotal });
  summarySheet.addRow({ metric: "Total Expenses", amount: expenseTotal });
  summarySheet.addRow({ metric: "Net Profit/Loss", amount: netProfit });
  summarySheet.addRow({ metric: "Total Assets", amount: assetTotal });

  summarySheet.getColumn("amount").numFmt = "$#,##0.00";

  // Bold all metric names
  summarySheet.getColumn("metric").eachCell((cell, rowNumber) => {
    if (rowNumber > 1) {
      cell.font = { bold: true };
    }
  });

  // Generate buffer
  const buffer = await workbook.xlsx.writeBuffer();
  return Buffer.from(buffer);
}
