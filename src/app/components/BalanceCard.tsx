import { Wallet, TrendingUp, TrendingDown } from "lucide-react";
import { Transaction } from "./TransactionForm";

interface BalanceCardProps {
  transactions: Transaction[];
}

export function BalanceCard({ transactions }: BalanceCardProps) {
  const totalIncome = transactions
    .filter((t) => t.type === "income")
    .reduce((sum, t) => sum + t.amount, 0);

  const totalExpenses = transactions
    .filter((t) => t.type === "expense")
    .reduce((sum, t) => sum + t.amount, 0);

  const balance = totalIncome - totalExpenses;

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
      {/* Total Balance */}
      <div className="bg-gradient-to-br from-blue-500 to-blue-600 text-white rounded-lg p-6 shadow-lg">
        <div className="flex items-center gap-2 mb-2">
          <Wallet className="w-5 h-5" />
          <p className="text-sm font-medium opacity-90">Total Balance</p>
        </div>
        <p className="text-3xl font-bold">${balance.toFixed(2)}</p>
      </div>

      {/* Total Income */}
      <div className="bg-gradient-to-br from-green-500 to-green-600 text-white rounded-lg p-6 shadow-lg">
        <div className="flex items-center gap-2 mb-2">
          <TrendingUp className="w-5 h-5" />
          <p className="text-sm font-medium opacity-90">Total Income</p>
        </div>
        <p className="text-3xl font-bold">${totalIncome.toFixed(2)}</p>
      </div>

      {/* Total Expenses */}
      <div className="bg-gradient-to-br from-red-500 to-red-600 text-white rounded-lg p-6 shadow-lg">
        <div className="flex items-center gap-2 mb-2">
          <TrendingDown className="w-5 h-5" />
          <p className="text-sm font-medium opacity-90">Total Expenses</p>
        </div>
        <p className="text-3xl font-bold">${totalExpenses.toFixed(2)}</p>
      </div>
    </div>
  );
}
