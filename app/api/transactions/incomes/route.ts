import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { incomes } from "@/db/schema/incomes";
import { business } from "@/db/schema/business";
import { auth } from "@/lib/auth";
import { headers } from "next/headers";
import { z } from "zod";
import { eq } from "drizzle-orm";

const incomeSchema = z.object({
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  category: z.string().min(1),
  client: z.string().min(1),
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
    const validatedData = incomeSchema.parse(body);

    const incomeId = crypto.randomUUID();

    await db.insert(incomes).values({
      id: incomeId,
      date: validatedData.date,
      category: validatedData.category,
      client: validatedData.client,
      paymentMethod: validatedData.paymentMethod,
      amount: validatedData.amount.toString(),
      notes: validatedData.notes || null,
      businessId: userBusiness.id,
      createdAt: new Date(),
      updatedAt: new Date(),
    });

    return NextResponse.json({ success: true, incomeId }, { status: 201 });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: "Invalid income data", details: error.issues },
        { status: 400 }
      );
    }

    console.error("Income creation error:", error);
    return NextResponse.json(
      { error: "Failed to create income" },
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

    const userBusiness = await db.query.business.findFirst({
      where: eq(business.userId, session.user.id),
    });

    if (!userBusiness) {
      return NextResponse.json({ incomes: [] });
    }

    const userIncomes = await db.query.incomes.findMany({
      where: eq(incomes.businessId, userBusiness.id),
      orderBy: (incomes, { desc }) => [desc(incomes.date)],
    });

    return NextResponse.json({ incomes: userIncomes });
  } catch (error) {
    console.error("Incomes fetch error:", error);
    return NextResponse.json(
      { error: "Failed to fetch incomes" },
      { status: 500 }
    );
  }
}
