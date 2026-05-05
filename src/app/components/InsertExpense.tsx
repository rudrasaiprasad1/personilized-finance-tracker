import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Button } from './ui/button';
import { Textarea } from './ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { toast } from 'sonner';
import { createExpense, getUserSpaces, ExpenseSpace } from '../lib/auth';
import { PlusCircle, Calendar } from 'lucide-react';

interface InsertExpenseProps {
  userId: string;
  onExpenseAdded: () => void;
}

export function InsertExpense({ userId, onExpenseAdded }: InsertExpenseProps) {
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState('');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [notes, setNotes] = useState('');
  const [spaceId, setSpaceId] = useState('');

  const userSpaces = getUserSpaces(userId);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!spaceId) {
      toast.error('Please select an expense space');
      return;
    }

    if (!category) {
      toast.error('Please select a category');
      return;
    }

    const result = createExpense({
      userId,
      spaceId,
      amount: parseFloat(amount),
      category,
      date,
      notes,
    });

    if (result.success) {
      toast.success(result.message);
      setAmount('');
      setCategory('');
      setDate(new Date().toISOString().split('T')[0]);
      setNotes('');
      onExpenseAdded();
    } else {
      toast.error(result.message);
    }
  };

  const selectedSpace = userSpaces.find(s => s.id === spaceId);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl mb-2">Add Expense</h1>
        <p className="text-gray-600">Record a new expense transaction</p>
      </div>

      <Card className="max-w-2xl">
        <CardHeader>
          <div className="flex items-center gap-2">
            <PlusCircle className="w-5 h-5" />
            <CardTitle>New Expense</CardTitle>
          </div>
          <CardDescription>Fill in the details to track your expense</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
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

              <div className="space-y-2">
                <Label htmlFor="date">Date *</Label>
                <div className="relative">
                  <Input
                    id="date"
                    type="date"
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                    required
                  />
                  <Calendar className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
                </div>
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="space">Expense Space *</Label>
              <Select value={spaceId} onValueChange={setSpaceId}>
                <SelectTrigger>
                  <SelectValue placeholder="Select a space" />
                </SelectTrigger>
                <SelectContent>
                  {userSpaces.map((space) => (
                    <SelectItem key={space.id} value={space.id}>
                      {space.name} ({space.type})
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="category">Category *</Label>
              <Select value={category} onValueChange={setCategory} disabled={!spaceId}>
                <SelectTrigger>
                  <SelectValue placeholder={spaceId ? "Select a category" : "Select a space first"} />
                </SelectTrigger>
                <SelectContent>
                  {selectedSpace?.categories.map((cat) => (
                    <SelectItem key={cat} value={cat}>
                      {cat}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="notes">Notes / Description</Label>
              <Textarea
                id="notes"
                placeholder="Add any additional details..."
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                rows={3}
              />
            </div>

            <Button type="submit" className="w-full">
              Add Expense
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
