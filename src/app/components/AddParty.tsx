import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Button } from './ui/button';
import { Textarea } from './ui/textarea';
import { toast } from 'sonner';
import { createParty } from '../lib/auth';
import { UserPlus } from 'lucide-react';

interface AddPartyProps {
  userId: string;
  onPartyCreated: (partyId: string) => void;
  onCancel: () => void;
}

export function AddParty({ userId, onPartyCreated, onCancel }: AddPartyProps) {
  const [partyName, setPartyName] = useState('');
  const [partyInfo, setPartyInfo] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!partyName.trim()) {
      toast.error('Party name is required');
      return;
    }

    setLoading(true);

    const result = createParty({
      userId,
      partyName: partyName.trim(),
      partyInfo: partyInfo.trim(),
      createdAt: new Date().toISOString(),
    });

    if (result.success && result.party) {
      toast.success(result.message);
      onPartyCreated(result.party.id);
    } else {
      toast.error(result.message);
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl mb-2">Add New Party</h1>
        <p className="text-gray-600">Create a new party to track financial transactions</p>
      </div>

      <Card className="max-w-2xl">
        <CardHeader>
          <div className="flex items-center gap-2">
            <UserPlus className="w-5 h-5" />
            <CardTitle>Party Details</CardTitle>
          </div>
          <CardDescription>Enter the basic information for the new party</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="space-y-2">
              <Label htmlFor="partyName">Party Name *</Label>
              <Input
                id="partyName"
                placeholder="e.g., John Doe, ABC Company, Friend Group"
                value={partyName}
                onChange={(e) => setPartyName(e.target.value)}
                required
                autoFocus
              />
              <p className="text-xs text-gray-600">Enter the name of the person, company, or group</p>
            </div>

            <div className="space-y-2">
              <Label htmlFor="partyInfo">Party Info (Optional)</Label>
              <Textarea
                id="partyInfo"
                placeholder="Add any additional details or description..."
                value={partyInfo}
                onChange={(e) => setPartyInfo(e.target.value)}
                rows={4}
              />
              <p className="text-xs text-gray-600">Add notes, contact details, or any relevant information</p>
            </div>

            <div className="flex gap-3">
              <Button type="submit" disabled={loading}>
                {loading ? 'Creating...' : 'Create Party'}
              </Button>
              <Button type="button" variant="outline" onClick={onCancel}>
                Cancel
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
