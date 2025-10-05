import { FinancialOverview } from "@//components/financial-overview"
import { FinancialChart } from "@//components/financial-chart"
import { ExportButton } from "@//components/export-button"
import { TransactionsTable } from "@//components/transactions-table"

export default function Page() {
  return (
    <div className="@container/main flex flex-1 flex-col gap-2">
      <div className="flex flex-col gap-4 py-4 md:gap-6 md:py-6">
        <div className="px-4 lg:px-6 flex justify-between items-center">
          <h1 className="text-2xl font-bold">Dashboard</h1>
          <ExportButton />
        </div>
        <FinancialOverview />
        <div className="px-4 lg:px-6">
          <FinancialChart />
        </div>
        <TransactionsTable />
      </div>
    </div>
  )
}