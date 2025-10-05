import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { expenses } from "@/db/schema/expenses";
import { incomes } from "@/db/schema/incomes";
import { assets } from "@/db/schema/assets";
import { business } from "@/db/schema/business";
import { auth } from "@/lib/auth";
import { headers } from "next/headers";
import { eq } from "drizzle-orm";
import { generateFinancialExport } from "@/lib/excel-export";

export async function GET() {
  try {
    const session = await auth.api.getSession({
      headers: await headers(),
    });

    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    // Get user's business
    const userBusiness = await db.query.business.findFirst({
      where: eq(business.userId, session.user.id),
    });

    if (!userBusiness) {
      return NextResponse.json(
        { error: "Business not found" },
        { status: 404 }
      );
    }

    // Fetch all financial data
    const [userExpenses, userIncomes, userAssets] = await Promise.all([
      db.query.expenses.findMany({
        where: eq(expenses.businessId, userBusiness.id),
        orderBy: (expenses, { desc }) => [desc(expenses.date)],
      }),
      db.query.incomes.findMany({
        where: eq(incomes.businessId, userBusiness.id),
        orderBy: (incomes, { desc }) => [desc(incomes.date)],
      }),
      db.query.assets.findMany({
        where: eq(assets.businessId, userBusiness.id),
        orderBy: (assets, { desc }) => [desc(assets.acquisitionDate)],
      }),
    ]);

    // Generate Excel file
    const excelBuffer = await generateFinancialExport(
      userExpenses,
      userIncomes,
      userAssets
    );

    // Create filename with current date
    const filename = `financial-report-${new Date().toISOString().split("T")[0]}.xlsx`;

    // Return file as download
    return new NextResponse(new Uint8Array(excelBuffer), {
      status: 200,
      headers: {
        "Content-Type":
          "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
        "Content-Disposition": `attachment; filename="${filename}"`,
        "Content-Length": excelBuffer.length.toString(),
      },
    });
  } catch (error) {
    console.error("Excel export error:", error);
    return NextResponse.json(
      { error: "Failed to generate Excel export" },
      { status: 500 }
    );
  }
}
