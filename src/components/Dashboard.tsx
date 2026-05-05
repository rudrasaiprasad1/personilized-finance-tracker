import { useMemo } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { getUserExpenses, getUserSpaces } from '../lib/auth';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { DollarSign, TrendingUp, CreditCard, PieChart } from 'lucide-react';

interface DashboardProps {
  userId: string;
}

export function Dashboard({ userId }: DashboardProps) {
  const expenses = getUserExpenses(userId);
  const userSpaces = getUserSpaces(userId);

  const stats = useMemo(() => {
    const currentMonth = new Date().toISOString().substring(0, 7);
    const monthlyExpenses = expenses.filter(e => e.date.startsWith(currentMonth));
    const totalAmount = expenses.reduce((sum, e) => sum + e.amount, 0);
    const monthlyAmount = monthlyExpenses.reduce((sum, e) => sum + e.amount, 0);

    const categoryTotals: { [key: string]: number } = {};
    expenses.forEach(e => {
      if (!categoryTotals[e.category]) {
        categoryTotals[e.category] = 0;
      }
      categoryTotals[e.category] += e.amount;
    });
    const topCategory = Object.entries(categoryTotals).sort(([, a], [, b]) => b - a)[0];

    return {
      totalExpenses: totalAmount,
      monthlyExpenses: monthlyAmount,
      transactionCount: expenses.length,
      topCategory: topCategory ? topCategory[0] : 'N/A',
    };
  }, [expenses]);

  const recentExpenses = useMemo(() => {
    return expenses
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
      .slice(0, 5);
  }, [expenses]);

  const monthlyData = useMemo(() => {
    const data: { [key: string]: number } = {};
    expenses.forEach(e => {
      const month = e.date.substring(0, 7);
      if (!data[month]) {
        data[month] = 0;
      }
      data[month] += e.amount;
    });
    return Object.entries(data)
      .sort(([a], [b]) => a.localeCompare(b))
      .slice(-6)
      .map(([month, total]) => ({ month, total }));
  }, [expenses]);

  const getSpaceName = (spaceId: string) => {
    return userSpaces.find(s => s.id === spaceId)?.name || 'Unknown';
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl mb-2">Dashboard</h1>
        <p className="text-gray-600">Overview of your financial activity</p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardDescription>Total Expenses</CardDescription>
            <DollarSign className="w-4 h-4 text-gray-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl">${stats.totalExpenses.toFixed(2)}</div>
            <p className="text-xs text-gray-600 mt-1">All time</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardDescription>This Month</CardDescription>
            <TrendingUp className="w-4 h-4 text-gray-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl">${stats.monthlyExpenses.toFixed(2)}</div>
            <p className="text-xs text-gray-600 mt-1">Current month</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardDescription>Transactions</CardDescription>
            <CreditCard className="w-4 h-4 text-gray-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl">{stats.transactionCount}</div>
            <p className="text-xs text-gray-600 mt-1">Total recorded</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardDescription>Top Category</CardDescription>
            <PieChart className="w-4 h-4 text-gray-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl">{stats.topCategory}</div>
            <p className="text-xs text-gray-600 mt-1">Most expenses</p>
          </CardContent>
        </Card>
      </div>

      {/* Chart */}
      <Card>
        <CardHeader>
          <CardTitle>Spending Trend (Last 6 Months)</CardTitle>
        </CardHeader>
        <CardContent>
          {monthlyData.length > 0 ? (
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={monthlyData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="month" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Bar dataKey="total" fill="#0088FE" name="Amount ($)" />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-[300px] flex items-center justify-center text-gray-500">
              No expense data available yet
            </div>
          )}
        </CardContent>
      </Card>

      {/* Recent Transactions */}
      <Card>
        <CardHeader>
          <CardTitle>Recent Transactions</CardTitle>
          <CardDescription>Your latest 5 expenses</CardDescription>
        </CardHeader>
        <CardContent>
          {recentExpenses.length > 0 ? (
            <div className="space-y-4">
              {recentExpenses.map((expense) => (
                <div key={expense.id} className="flex items-center justify-between border-b pb-3 last:border-0">
                  <div>
                    <p className="font-medium">{expense.category}</p>
                    <p className="text-sm text-gray-600">{getSpaceName(expense.spaceId)}</p>
                    <p className="text-xs text-gray-500">{new Date(expense.date).toLocaleDateString()}</p>
                  </div>
                  <div className="text-lg">${expense.amount.toFixed(2)}</div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-8 text-gray-500">
              No transactions yet. Start tracking your expenses!
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
