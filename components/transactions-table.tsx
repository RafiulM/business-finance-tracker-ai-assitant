"use client";

import { useEffect, useState } from "react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

interface Transaction {
  id: string;
  type: "expense" | "income" | "asset";
  date: string;
  category?: string;
  vendor?: string;
  client?: string;
  name?: string;
  amount?: string;
  value?: string;
  paymentMethod?: string;
  notes?: string | null;
}

export function TransactionsTable() {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [filter, setFilter] = useState<"all" | "expense" | "income" | "asset">("all");

  useEffect(() => {
    fetchTransactions();
  }, []);

  const fetchTransactions = async () => {
    try {
      const [expensesRes, incomesRes, assetsRes] = await Promise.all([
        fetch("/api/transactions/expenses"),
        fetch("/api/transactions/incomes"),
        fetch("/api/transactions/assets"),
      ]);

      const expensesData = await expensesRes.json();
      const incomesData = await incomesRes.json();
      const assetsData = await assetsRes.json();

      const expenses = (expensesData.expenses || []) as Omit<Transaction, "type">[];
      const incomes = (incomesData.incomes || []) as Omit<Transaction, "type">[];
      const assetsData_ = (assetsData.assets || []) as Omit<Transaction, "type" | "date">[];

      const allTransactions: Transaction[] = [
        ...expenses.map((e) => ({
          ...e,
          type: "expense" as const,
        })),
        ...incomes.map((i) => ({
          ...i,
          type: "income" as const,
        })),
        ...assetsData_.map((a) => ({
          ...a,
          type: "asset" as const,
          date: (a as { acquisitionDate?: string }).acquisitionDate || "",
        })),
      ];

      // Sort by date descending
      allTransactions.sort((a, b) => b.date.localeCompare(a.date));

      setTransactions(allTransactions);
    } catch (error) {
      console.error("Failed to fetch transactions:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const filteredTransactions = transactions.filter((t) =>
    filter === "all" ? true : t.type === filter
  );

  const formatCurrency = (amount: string | undefined) => {
    if (!amount) return "-";
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
    }).format(parseFloat(amount));
  };

  const formatDate = (dateStr: string) => {
    return new Date(dateStr).toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  };

  if (isLoading) {
    return (
      <Card className="px-4 lg:px-6">
        <CardHeader>
          <CardTitle>Recent Transactions</CardTitle>
          <CardDescription>Loading transactions...</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-12 bg-muted rounded animate-pulse" />
            ))}
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="px-4 lg:px-6">
      <CardHeader className="flex flex-row items-center justify-between">
        <div>
          <CardTitle>Recent Transactions</CardTitle>
          <CardDescription>
            {filteredTransactions.length} transaction(s) found
          </CardDescription>
        </div>
        <Select value={filter} onValueChange={(v) => setFilter(v as typeof filter)}>
          <SelectTrigger className="w-[180px]">
            <SelectValue placeholder="Filter by type" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Transactions</SelectItem>
            <SelectItem value="expense">Expenses Only</SelectItem>
            <SelectItem value="income">Income Only</SelectItem>
            <SelectItem value="asset">Assets Only</SelectItem>
          </SelectContent>
        </Select>
      </CardHeader>
      <CardContent>
        {filteredTransactions.length === 0 ? (
          <div className="text-center py-12 text-muted-foreground">
            <p className="text-lg font-medium">No transactions yet</p>
            <p className="text-sm mt-2">
              Start by adding transactions through the chat interface above!
            </p>
          </div>
        ) : (
          <div className="rounded-md border overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Date</TableHead>
                  <TableHead>Type</TableHead>
                  <TableHead>Description</TableHead>
                  <TableHead>Category</TableHead>
                  <TableHead>Payment</TableHead>
                  <TableHead className="text-right">Amount</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredTransactions.map((transaction) => (
                  <TableRow key={transaction.id}>
                    <TableCell className="whitespace-nowrap">
                      {formatDate(transaction.date)}
                    </TableCell>
                    <TableCell>
                      <Badge
                        variant={
                          transaction.type === "income"
                            ? "default"
                            : transaction.type === "expense"
                            ? "destructive"
                            : "secondary"
                        }
                        className={
                          transaction.type === "income"
                            ? "bg-green-600 hover:bg-green-700"
                            : ""
                        }
                      >
                        {transaction.type}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      {transaction.vendor ||
                        transaction.client ||
                        transaction.name ||
                        "-"}
                    </TableCell>
                    <TableCell>{transaction.category || "-"}</TableCell>
                    <TableCell>{transaction.paymentMethod || "-"}</TableCell>
                    <TableCell
                      className={`text-right font-medium ${
                        transaction.type === "income"
                          ? "text-green-600"
                          : transaction.type === "expense"
                          ? "text-red-600"
                          : "text-blue-600"
                      }`}
                    >
                      {formatCurrency(transaction.amount || transaction.value)}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
