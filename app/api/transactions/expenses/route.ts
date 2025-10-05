import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { expenses } from "@/db/schema/expenses";
import { business } from "@/db/schema/business";
import { auth } from "@/lib/auth";
import { headers } from "next/headers";
import { z } from "zod";
import { eq } from "drizzle-orm";

const expenseSchema = z.object({
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  category: z.string().min(1),
  vendor: z.string().min(1),
  paymentMethod: z.string().min(1),
  amount: z.number().positive(),
  notes: z.string().optional(),
});

export async function POST(request: NextRequest) {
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
        { error: "Business not found. Please complete business setup." },
        { status: 404 }
      );
    }

    const body = await request.json();
    const validatedData = expenseSchema.parse(body);

    const expenseId = crypto.randomUUID();

    await db.insert(expenses).values({
      id: expenseId,
      date: validatedData.date,
      category: validatedData.category,
      vendor: validatedData.vendor,
      paymentMethod: validatedData.paymentMethod,
      amount: validatedData.amount.toString(),
      notes: validatedData.notes || null,
      businessId: userBusiness.id,
      createdAt: new Date(),
      updatedAt: new Date(),
    });

    return NextResponse.json(
      { success: true, expenseId },
      { status: 201 }
    );
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: "Invalid expense data", details: error.issues },
        { status: 400 }
      );
    }

    console.error("Expense creation error:", error);
    return NextResponse.json(
      { error: "Failed to create expense" },
      { status: 500 }
    );
  }
}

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
      return NextResponse.json({ expenses: [] });
    }

    const userExpenses = await db.query.expenses.findMany({
      where: eq(expenses.businessId, userBusiness.id),
      orderBy: (expenses, { desc }) => [desc(expenses.date)],
    });

    return NextResponse.json({ expenses: userExpenses });
  } catch (error) {
    console.error("Expenses fetch error:", error);
    return NextResponse.json(
      { error: "Failed to fetch expenses" },
      { status: 500 }
    );
  }
}
