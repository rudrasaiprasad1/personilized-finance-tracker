import { useState, useMemo } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Button } from './ui/button';
import { Textarea } from './ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Badge } from './ui/badge';
import { Separator } from './ui/separator';
import { toast } from 'sonner';
import {
  getParties,
  getPartyTransactionsByPartyId,
  createPartyTransaction,
  deleteParty,
  Party,
  PartyTransaction,
} from '../lib/auth';
import { 
  ArrowLeft, 
  Plus, 
  TrendingUp, 
  TrendingDown, 
  Calendar,
  Trash2,
  AlertTriangle,
} from 'lucide-react';
import { cn } from './ui/utils';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from './ui/alert-dialog';

interface PartyDetailProps {
  partyId: string;
  userId: string;
  onBack: () => void;
  onPartyDeleted: () => void;
}

export function PartyDetail({ partyId, userId, onBack, onPartyDeleted }: PartyDetailProps) {
  const party = getParties().find(p => p.id === partyId);
  const [transactions, setTransactions] = useState<PartyTransaction[]>(
    getPartyTransactionsByPartyId(partyId)
  );
  
  const [showAddTransaction, setShowAddTransaction] = useState(false);
  const [transactionType, setTransactionType] = useState<'given' | 'taken'>('given');
  const [amount, setAmount] = useState('');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [notes, setNotes] = useState('');
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);

  const balances = useMemo(() => {
    const totalGiven = transactions
      .filter(t => t.type === 'given')
      .reduce((sum, t) => sum + t.amount, 0);
    const totalTaken = transactions
      .filter(t => t.type === 'taken')
      .reduce((sum, t) => sum + t.amount, 0);
    const netBalance = totalGiven - totalTaken;

    return { totalGiven, totalTaken, netBalance };
  }, [transactions]);

  const transactionsWithRunningBalance = useMemo(() => {
    const sorted = [...transactions].sort(
      (a, b) => new Date(a.transactionDate).getTime() - new Date(b.transactionDate).getTime()
    );

    let runningBalance = 0;
    return sorted.map(transaction => {
      if (transaction.type === 'given') {
        runningBalance += transaction.amount;
      } else {
        runningBalance -= transaction.amount;
      }
      return {
        ...transaction,
        runningBalance,
      };
    });
  }, [transactions]);

  if (!party) {
    return (
      <div className="space-y-6">
        <Card>
          <CardContent className="py-12 text-center">
            <p className="text-gray-600">Party not found</p>
            <Button onClick={onBack} className="mt-4">Go Back</Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  const handleAddTransaction = (e: React.FormEvent) => {
    e.preventDefault();

    if (!amount || parseFloat(amount) <= 0) {
      toast.error('Please enter a valid amount');
      return;
    }

    const result = createPartyTransaction({
      partyId,
      type: transactionType,
      amount: parseFloat(amount),
      transactionDate: date,
      notes: notes.trim(),
      createdAt: new Date().toISOString(),
    });

    if (result.success) {
      toast.success(result.message);
      setTransactions(getPartyTransactionsByPartyId(partyId));
      setAmount('');
      setNotes('');
      setDate(new Date().toISOString().split('T')[0]);
      setShowAddTransaction(false);
    } else {
      toast.error(result.message);
    }
  };

  const handleDeleteParty = () => {
    const result = deleteParty(partyId, userId);

    if (result.success) {
      toast.success(result.message);
      onPartyDeleted();
    } else {
      toast.error(result.message);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="sm" onClick={onBack}>
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back
          </Button>
          <div>
            <h1 className="text-3xl mb-1">{party.partyName}</h1>
            {party.partyInfo && <p className="text-gray-600">{party.partyInfo}</p>}
          </div>
        </div>
        <Button variant="destructive" size="sm" onClick={() => setShowDeleteDialog(true)}>
          <Trash2 className="w-4 h-4 mr-2" />
          Delete Party
        </Button>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card>
          <CardHeader className="pb-3">
            <CardDescription>Total Given</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex items-center justify-between">
              <div className="text-2xl text-green-600">${balances.totalGiven.toFixed(2)}</div>
              <TrendingUp className="w-5 h-5 text-green-600" />
            </div>
            <p className="text-xs text-gray-600 mt-1">Money you gave</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardDescription>Total Taken</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex items-center justify-between">
              <div className="text-2xl text-red-600">${balances.totalTaken.toFixed(2)}</div>
              <TrendingDown className="w-5 h-5 text-red-600" />
            </div>
            <p className="text-xs text-gray-600 mt-1">Money you received</p>
          </CardContent>
        </Card>

        <Card className={cn(
          balances.netBalance > 0 ? "border-green-200 bg-green-50" : 
          balances.netBalance < 0 ? "border-red-200 bg-red-50" : ""
        )}>
          <CardHeader className="pb-3">
            <CardDescription>Net Balance</CardDescription>
          </CardHeader>
          <CardContent>
            <div className={cn(
              "text-2xl",
              balances.netBalance > 0 ? "text-green-600" : 
              balances.netBalance < 0 ? "text-red-600" : ""
            )}>
              ${Math.abs(balances.netBalance).toFixed(2)}
            </div>
            <p className="text-xs text-gray-600 mt-1">
              {balances.netBalance > 0 && "They owe you"}
              {balances.netBalance < 0 && "You owe them"}
              {balances.netBalance === 0 && "All settled"}
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Add Transaction Section */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>Add Transaction</CardTitle>
              <CardDescription>Record a new transaction for this party</CardDescription>
            </div>
            {!showAddTransaction && (
              <Button onClick={() => setShowAddTransaction(true)}>
                <Plus className="w-4 h-4 mr-2" />
                New Transaction
              </Button>
            )}
          </div>
        </CardHeader>
        {showAddTransaction && (
          <CardContent>
            <form onSubmit={handleAddTransaction} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="type">Transaction Type *</Label>
                  <Select value={transactionType} onValueChange={(v: 'given' | 'taken') => setTransactionType(v)}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="given">Given (Money Out)</SelectItem>
                      <SelectItem value="taken">Taken (Money In)</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="amount">Amount *</Label>
                  <Input
                    id="amount"
                    type="number"
                    step="0.01"
                    placeholder="0.00"
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                    required
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="date">Date *</Label>
                <Input
                  id="date"
                  type="date"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="notes">Notes (Optional)</Label>
                <Textarea
                  id="notes"
                  placeholder="Add any additional details..."
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  rows={2}
                />
              </div>

              <div className="flex gap-3">
                <Button type="submit">Add Transaction</Button>
                <Button type="button" variant="outline" onClick={() => setShowAddTransaction(false)}>
                  Cancel
                </Button>
              </div>
            </form>
          </CardContent>
        )}
      </Card>

      {/* Transactions List */}
      <Card>
        <CardHeader>
          <CardTitle>Transaction History</CardTitle>
          <CardDescription>
            {transactions.length} transaction{transactions.length !== 1 ? 's' : ''} recorded
          </CardDescription>
        </CardHeader>
        <CardContent>
          {transactionsWithRunningBalance.length > 0 ? (
            <div className="space-y-3">
              {transactionsWithRunningBalance.reverse().map((transaction) => (
                <div 
                  key={transaction.id} 
                  className="flex items-center justify-between p-4 border rounded-lg"
                >
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <Badge variant={transaction.type === 'given' ? 'default' : 'secondary'}>
                        {transaction.type === 'given' ? 'Given' : 'Taken'}
                      </Badge>
                      <span className={cn(
                        "text-lg",
                        transaction.type === 'given' ? 'text-green-600' : 'text-red-600'
                      )}>
                        {transaction.type === 'given' ? '+' : '-'}${transaction.amount.toFixed(2)}
                      </span>
                    </div>
                    {transaction.notes && (
                      <p className="text-sm text-gray-600 mb-1">{transaction.notes}</p>
                    )}
                    <div className="flex items-center gap-4 text-xs text-gray-500">
                      <div className="flex items-center gap-1">
                        <Calendar className="w-3 h-3" />
                        {new Date(transaction.transactionDate).toLocaleDateString()}
                      </div>
                      <div>
                        Running Balance: 
                        <span className={cn(
                          "ml-1 font-medium",
                          transaction.runningBalance > 0 ? "text-green-600" : 
                          transaction.runningBalance < 0 ? "text-red-600" : ""
                        )}>
                          ${transaction.runningBalance.toFixed(2)}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-12 text-gray-500">
              <p>No transactions yet. Add your first transaction above!</p>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={showDeleteDialog} onOpenChange={setShowDeleteDialog}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle className="flex items-center gap-2">
              <AlertTriangle className="w-5 h-5 text-red-600" />
              Delete Party
            </AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete "{party.partyName}"? This action cannot be undone and will 
              remove all associated transactions.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleDeleteParty} className="bg-red-600 hover:bg-red-700">
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
