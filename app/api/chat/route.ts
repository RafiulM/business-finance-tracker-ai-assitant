import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { headers } from "next/headers";
import { processMessage } from "@/lib/openai";
import { z } from "zod";
import { db } from "@/db";
import { business, expenses, incomes, assets } from "@/db/schema";
import { eq } from "drizzle-orm";

const chatRequestSchema = z.object({
  message: z.string().min(1),
  history: z
    .array(
      z.object({
        role: z.enum(["user", "assistant"]),
        content: z.string(),
      })
    )
    .optional()
    .default([]),
});

export async function POST(request: NextRequest) {
  try {
    // Get the session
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
        { error: "Business not found. Please complete setup first." },
        { status: 404 }
      );
    }

    const body = await request.json();
    const { message, history } = chatRequestSchema.parse(body);

    // Process the message with OpenAI
    const response = await processMessage(message, history);

    // Execute tool calls if any
    if (response.toolCalls && response.toolCalls.length > 0) {
      const results: SavedTransaction[] = [];

      for (const toolCall of response.toolCalls) {
        try {
          if (toolCall.function === "save_expense") {
            await db.insert(expenses).values({
              businessId: userBusiness.id,
              date: toolCall.arguments.date!,
              category: toolCall.arguments.category!,
              vendor: toolCall.arguments.vendor!,
              paymentMethod: toolCall.arguments.paymentMethod!,
              amount: toolCall.arguments.amount!.toString(),
              notes: toolCall.arguments.notes || null,
            });
            results.push({
              type: "expense" as const,
              amount: toolCall.arguments.amount,
              vendor: toolCall.arguments.vendor,
              category: toolCall.arguments.category,
              date: toolCall.arguments.date,
            });
          } else if (toolCall.function === "save_income") {
            await db.insert(incomes).values({
              businessId: userBusiness.id,
              date: toolCall.arguments.date!,
              category: toolCall.arguments.category!,
              client: toolCall.arguments.client!,
              paymentMethod: toolCall.arguments.paymentMethod!,
              amount: toolCall.arguments.amount!.toString(),
              notes: toolCall.arguments.notes || null,
            });
            results.push({
              type: "income" as const,
              amount: toolCall.arguments.amount,
              client: toolCall.arguments.client,
              category: toolCall.arguments.category,
              date: toolCall.arguments.date,
            });
          } else if (toolCall.function === "save_asset") {
            await db.insert(assets).values({
              businessId: userBusiness.id,
              name: toolCall.arguments.name!,
              acquisitionDate: toolCall.arguments.acquisitionDate!,
              value: toolCall.arguments.value!.toString(),
              type: toolCall.arguments.type!,
              notes: toolCall.arguments.notes || null,
            });
            results.push({
              type: "asset" as const,
              name: toolCall.arguments.name,
              value: toolCall.arguments.value,
              acquisitionDate: toolCall.arguments.acquisitionDate,
            });
          }
        } catch (dbError) {
          console.error("Database error executing tool call:", dbError);
          throw new Error("Failed to save transaction to database");
        }
      }

      // Create a confirmation message
      const confirmationMessage = generateConfirmationMessage(results);

      return NextResponse.json({
        message: confirmationMessage,
        saved: true,
        transactions: results,
      });
    }

    return NextResponse.json({
      message: response.message,
      saved: false,
    });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: "Invalid request data", details: error.issues },
        { status: 400 }
      );
    }

    console.error("Chat API error:", error);
    return NextResponse.json(
      { error: "Failed to process message" },
      { status: 500 }
    );
  }
}

interface SavedTransaction {
  type: "expense" | "income" | "asset";
  amount?: number;
  vendor?: string;
  client?: string;
  category?: string;
  date?: string;
  name?: string;
  value?: number;
  acquisitionDate?: string;
}

function generateConfirmationMessage(transactions: SavedTransaction[]): string {
  if (transactions.length === 0) return "No transactions to save.";

  const messages = transactions.map((t) => {
    if (t.type === "expense") {
      return `✅ Saved expense: $${t.amount} spent at ${t.vendor} for ${t.category} on ${t.date}`;
    } else if (t.type === "income") {
      return `✅ Saved income: $${t.amount} received from ${t.client} for ${t.category} on ${t.date}`;
    } else if (t.type === "asset") {
      return `✅ Saved asset: ${t.name} valued at $${t.value} acquired on ${t.acquisitionDate}`;
    }
    return "";
  });

  return messages.join("\n");
}
