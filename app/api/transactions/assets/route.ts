import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { assets } from "@/db/schema/assets";
import { business } from "@/db/schema/business";
import { auth } from "@/lib/auth";
import { headers } from "next/headers";
import { z } from "zod";
import { eq } from "drizzle-orm";

const assetSchema = z.object({
  name: z.string().min(1),
  acquisitionDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  value: z.number().positive(),
  type: z.string().min(1),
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
    const validatedData = assetSchema.parse(body);

    const assetId = crypto.randomUUID();

    await db.insert(assets).values({
      id: assetId,
      name: validatedData.name,
      acquisitionDate: validatedData.acquisitionDate,
      value: validatedData.value.toString(),
      type: validatedData.type,
      notes: validatedData.notes || null,
      businessId: userBusiness.id,
      createdAt: new Date(),
      updatedAt: new Date(),
    });

    return NextResponse.json({ success: true, assetId }, { status: 201 });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: "Invalid asset data", details: error.issues },
        { status: 400 }
      );
    }

    console.error("Asset creation error:", error);
    return NextResponse.json(
      { error: "Failed to create asset" },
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
      return NextResponse.json({ assets: [] });
    }

    const userAssets = await db.query.assets.findMany({
      where: eq(assets.businessId, userBusiness.id),
      orderBy: (assets, { desc }) => [desc(assets.acquisitionDate)],
    });

    return NextResponse.json({ assets: userAssets });
  } catch (error) {
    console.error("Assets fetch error:", error);
    return NextResponse.json(
      { error: "Failed to fetch assets" },
      { status: 500 }
    );
  }
}
