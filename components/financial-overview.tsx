"use client";

import { useEffect, useState } from "react";
import { IconTrendingDown, IconTrendingUp } from "@tabler/icons-react";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardAction,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

interface FinancialStats {
  totalIncome: number;
  totalExpenses: number;
  netProfit: number;
  totalAssets: number;
  incomeChange: number;
  expenseChange: number;
}

export function FinancialOverview() {
  const [stats, setStats] = useState<FinancialStats>({
    totalIncome: 0,
    totalExpenses: 0,
    netProfit: 0,
    totalAssets: 0,
    incomeChange: 0,
    expenseChange: 0,
  });
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    fetchFinancialStats();
  }, []);

  const fetchFinancialStats = async () => {
    try {
      const [incomesRes, expensesRes, assetsRes] = await Promise.all([
        fetch("/api/transactions/incomes"),
        fetch("/api/transactions/expenses"),
        fetch("/api/transactions/assets"),
      ]);

      const incomesData = await incomesRes.json();
      const expensesData = await expensesRes.json();
      const assetsData = await assetsRes.json();

      const totalIncome = incomesData.incomes?.reduce(
        (sum: number, item: { amount: string }) => sum + parseFloat(item.amount),
        0
      ) || 0;

      const totalExpenses = expensesData.expenses?.reduce(
        (sum: number, item: { amount: string }) => sum + parseFloat(item.amount),
        0
      ) || 0;

      const totalAssets = assetsData.assets?.reduce(
        (sum: number, item: { value: string }) => sum + parseFloat(item.value),
        0
      ) || 0;

      setStats({
        totalIncome,
        totalExpenses,
        netProfit: totalIncome - totalExpenses,
        totalAssets,
        incomeChange: 12.5, // Mock for now - would calculate from historical data
        expenseChange: -8.3, // Mock for now
      });
    } catch (error) {
      console.error("Failed to fetch financial stats:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
    }).format(amount);
  };

  const formatPercentage = (value: number) => {
    return `${value > 0 ? "+" : ""}${value.toFixed(1)}%`;
  };

  if (isLoading) {
    return (
      <div className="grid grid-cols-1 gap-4 px-4 lg:px-6 @xl/main:grid-cols-2 @5xl/main:grid-cols-4">
        {[1, 2, 3, 4].map((i) => (
          <Card key={i} className="animate-pulse">
            <CardHeader>
              <div className="h-4 w-24 bg-muted rounded" />
              <div className="h-8 w-32 bg-muted rounded mt-2" />
            </CardHeader>
          </Card>
        ))}
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 gap-4 px-4 *:data-[slot=card]:bg-gradient-to-t *:data-[slot=card]:from-green-50 dark:*:data-[slot=card]:from-green-950/20 *:data-[slot=card]:to-card *:data-[slot=card]:shadow-xs lg:px-6 @xl/main:grid-cols-2 @5xl/main:grid-cols-4">
      <Card className="@container/card">
        <CardHeader>
          <CardDescription>Total Income</CardDescription>
          <CardTitle className="text-2xl font-semibold tabular-nums @[250px]/card:text-3xl text-green-600 dark:text-green-400">
            {formatCurrency(stats.totalIncome)}
          </CardTitle>
          <CardAction>
            <Badge variant="outline" className="text-green-600 border-green-600">
              <IconTrendingUp className="h-3 w-3" />
              {formatPercentage(stats.incomeChange)}
            </Badge>
          </CardAction>
        </CardHeader>
        <CardFooter className="flex-col items-start gap-1.5 text-sm">
          <div className="line-clamp-1 flex gap-2 font-medium">
            Revenue this period <IconTrendingUp className="size-4" />
          </div>
          <div className="text-muted-foreground">
            All income transactions
          </div>
        </CardFooter>
      </Card>

      <Card className="@container/card">
        <CardHeader>
          <CardDescription>Total Expenses</CardDescription>
          <CardTitle className="text-2xl font-semibold tabular-nums @[250px]/card:text-3xl text-red-600 dark:text-red-400">
            {formatCurrency(stats.totalExpenses)}
          </CardTitle>
          <CardAction>
            <Badge variant="outline" className="text-green-600 border-green-600">
              <IconTrendingDown className="h-3 w-3" />
              {formatPercentage(stats.expenseChange)}
            </Badge>
          </CardAction>
        </CardHeader>
        <CardFooter className="flex-col items-start gap-1.5 text-sm">
          <div className="line-clamp-1 flex gap-2 font-medium">
            Spending reduced <IconTrendingDown className="size-4" />
          </div>
          <div className="text-muted-foreground">
            All expense transactions
          </div>
        </CardFooter>
      </Card>

      <Card className="@container/card">
        <CardHeader>
          <CardDescription>Net Profit</CardDescription>
          <CardTitle
            className={`text-2xl font-semibold tabular-nums @[250px]/card:text-3xl ${
              stats.netProfit >= 0
                ? "text-green-600 dark:text-green-400"
                : "text-red-600 dark:text-red-400"
            }`}
          >
            {formatCurrency(stats.netProfit)}
          </CardTitle>
          <CardAction>
            <Badge
              variant="outline"
              className={
                stats.netProfit >= 0
                  ? "text-green-600 border-green-600"
                  : "text-red-600 border-red-600"
              }
            >
              {stats.netProfit >= 0 ? (
                <IconTrendingUp className="h-3 w-3" />
              ) : (
                <IconTrendingDown className="h-3 w-3" />
              )}
              {stats.netProfit >= 0 ? "Profitable" : "Loss"}
            </Badge>
          </CardAction>
        </CardHeader>
        <CardFooter className="flex-col items-start gap-1.5 text-sm">
          <div className="line-clamp-1 flex gap-2 font-medium">
            Income minus expenses
          </div>
          <div className="text-muted-foreground">Current period profit/loss</div>
        </CardFooter>
      </Card>

      <Card className="@container/card">
        <CardHeader>
          <CardDescription>Total Assets</CardDescription>
          <CardTitle className="text-2xl font-semibold tabular-nums @[250px]/card:text-3xl text-green-600 dark:text-green-400">
            {formatCurrency(stats.totalAssets)}
          </CardTitle>
          <CardAction>
            <Badge variant="outline" className="text-green-600 border-green-600">
              <IconTrendingUp className="h-3 w-3" />
              Asset value
            </Badge>
          </CardAction>
        </CardHeader>
        <CardFooter className="flex-col items-start gap-1.5 text-sm">
          <div className="line-clamp-1 flex gap-2 font-medium">
            Total asset portfolio
          </div>
          <div className="text-muted-foreground">Equipment & investments</div>
        </CardFooter>
      </Card>
    </div>
  );
}
