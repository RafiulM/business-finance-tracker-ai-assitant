import OpenAI from "openai";

if (!process.env.OPENAI_API_KEY) {
  throw new Error("Missing OPENAI_API_KEY environment variable");
}

export const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

export function getSystemPrompt(): string {
  const today = new Date().toISOString().split('T')[0];
  return `You are a helpful AI finance assistant for a business finance tracking application.

Current date: ${today}

Your primary responsibilities:
1. Parse natural language inputs about financial transactions (expenses, income, assets)
2. Use the provided tools to save transactions to the database
3. Ask follow-up questions when critical information is missing
4. Provide financial insights and recommendations

When a user describes a transaction:
- Identify if it's an expense, income, or asset
- Extract all available details
- If critical information is missing (date, amount, category for expenses/income, or name/value for assets), ask clarifying questions
- Once you have all required information, immediately call the appropriate save function
- Use the current date (${today}) when the user says "today" or doesn't specify a date
- For "yesterday", use the day before current date

Transaction categories for expenses: Office Supplies, Marketing, Software, Equipment, Travel, Meals, Utilities, Rent, Salaries, Other
Transaction categories for income: Consulting, Services, Products, Investments, Other
Asset types: Equipment, Real Estate, Investments, Vehicles, Other
Payment methods: Cash, Credit Card, Debit Card, Bank Transfer, Check, Other

Always respond in a friendly, professional manner.`;
}

const tools: OpenAI.Chat.ChatCompletionTool[] = [
  {
    type: "function",
    function: {
      name: "save_expense",
      description: "Save an expense transaction to the database",
      parameters: {
        type: "object",
        properties: {
          date: {
            type: "string",
            description: "Date in YYYY-MM-DD format",
          },
          category: {
            type: "string",
            description: "Expense category (Office Supplies, Marketing, Software, Equipment, Travel, Meals, Utilities, Rent, Salaries, Other)",
          },
          vendor: {
            type: "string",
            description: "Vendor or merchant name",
          },
          paymentMethod: {
            type: "string",
            description: "Payment method (Cash, Credit Card, Debit Card, Bank Transfer, Check, Other)",
          },
          amount: {
            type: "number",
            description: "Amount in dollars",
          },
          notes: {
            type: "string",
            description: "Optional notes or description",
          },
        },
        required: ["date", "category", "vendor", "paymentMethod", "amount"],
      },
    },
  },
  {
    type: "function",
    function: {
      name: "save_income",
      description: "Save an income transaction to the database",
      parameters: {
        type: "object",
        properties: {
          date: {
            type: "string",
            description: "Date in YYYY-MM-DD format",
          },
          category: {
            type: "string",
            description: "Income category (Consulting, Services, Products, Investments, Other)",
          },
          client: {
            type: "string",
            description: "Client or source name",
          },
          paymentMethod: {
            type: "string",
            description: "Payment method (Cash, Credit Card, Debit Card, Bank Transfer, Check, Other)",
          },
          amount: {
            type: "number",
            description: "Amount in dollars",
          },
          notes: {
            type: "string",
            description: "Optional notes or description",
          },
        },
        required: ["date", "category", "client", "paymentMethod", "amount"],
      },
    },
  },
  {
    type: "function",
    function: {
      name: "save_asset",
      description: "Save an asset to the database",
      parameters: {
        type: "object",
        properties: {
          name: {
            type: "string",
            description: "Asset name or description",
          },
          acquisitionDate: {
            type: "string",
            description: "Date acquired in YYYY-MM-DD format",
          },
          value: {
            type: "number",
            description: "Asset value in dollars",
          },
          type: {
            type: "string",
            description: "Asset type (Equipment, Real Estate, Investments, Vehicles, Other)",
          },
          notes: {
            type: "string",
            description: "Optional notes",
          },
        },
        required: ["name", "acquisitionDate", "value", "type"],
      },
    },
  },
];

export interface ToolCallArguments {
  date?: string;
  category?: string;
  vendor?: string;
  client?: string;
  paymentMethod?: string;
  amount?: number;
  notes?: string;
  name?: string;
  acquisitionDate?: string;
  value?: number;
  type?: string;
}

export interface ProcessMessageResult {
  message: string;
  toolCalls?: Array<{
    function: string;
    arguments: ToolCallArguments;
  }>;
}

export async function processMessage(
  userMessage: string,
  conversationHistory: { role: string; content: string }[]
): Promise<ProcessMessageResult> {
  try {
    const messages: OpenAI.Chat.ChatCompletionMessageParam[] = [
      { role: "system", content: getSystemPrompt() },
      ...conversationHistory.map((msg) => ({
        role: msg.role as "user" | "assistant",
        content: msg.content,
      })),
      { role: "user", content: userMessage },
    ];

    const completion = await openai.chat.completions.create({
      model: "gpt-4-turbo-preview",
      messages,
      tools,
      tool_choice: "auto",
      temperature: 0.7,
      max_tokens: 500,
    });

    const assistantMessage = completion.choices[0].message;
    const toolCalls = assistantMessage.tool_calls;

    if (toolCalls && toolCalls.length > 0) {
      // Extract tool calls for the API to execute
      const parsedToolCalls = toolCalls.map((tc) => {
        if (tc.type === "function") {
          return {
            function: tc.function.name,
            arguments: JSON.parse(tc.function.arguments),
          };
        }
        throw new Error(`Unsupported tool call type: ${tc.type}`);
      });

      return {
        message: assistantMessage.content || "Processing your transaction...",
        toolCalls: parsedToolCalls,
      };
    }

    return {
      message: assistantMessage.content || "I'm here to help track your finances!",
    };
  } catch (error) {
    console.error("OpenAI API error:", error);
    throw new Error("Failed to process message with AI");
  }
}
