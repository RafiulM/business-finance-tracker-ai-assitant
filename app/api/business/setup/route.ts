import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { business } from "@/db/schema/business";
import { auth } from "@/lib/auth";
import { headers } from "next/headers";
import { z } from "zod";

const businessSetupSchema = z.object({
  name: z.string().min(2),
  fiscalStartDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  currency: z.string().min(1),
});

export async function POST(request: NextRequest) {
  try {
    // Get the session
    const session = await auth.api.getSession({
      headers: await headers(),
    });

    if (!session?.user) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401 }
      );
    }

    const body = await request.json();
    const validatedData = businessSetupSchema.parse(body);

    // Generate a unique ID for the business
    const businessId = crypto.randomUUID();

    // Create the business record
    await db.insert(business).values({
      id: businessId,
      name: validatedData.name,
      fiscalStartDate: validatedData.fiscalStartDate,
      currency: validatedData.currency,
      userId: session.user.id,
      createdAt: new Date(),
      updatedAt: new Date(),
    });

    return NextResponse.json(
      { success: true, businessId },
      { status: 201 }
    );
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: "Invalid input data", details: error.issues },
        { status: 400 }
      );
    }

    console.error("Business setup error:", error);
    return NextResponse.json(
      { error: "Failed to set up business" },
      { status: 500 }
    );
  }
}

export async function GET(request: NextRequest) {
  try {
    // Get the session
    const session = await auth.api.getSession({
      headers: await headers(),
    });

    if (!session?.user) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401 }
      );
    }

    // Check if user already has a business
    const userBusiness = await db.query.business.findFirst({
      where: (business, { eq }) => eq(business.userId, session.user.id),
    });

    return NextResponse.json({
      hasBusiness: !!userBusiness,
      business: userBusiness,
    });
  } catch (error) {
    console.error("Business check error:", error);
    return NextResponse.json(
      { error: "Failed to check business status" },
      { status: 500 }
    );
  }
}
