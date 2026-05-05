import { useState, useMemo } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Badge } from './ui/badge';
import { getUserParties, getPartyTransactionsByPartyId, Party } from '../lib/auth';
import { Users, Search, Plus, DollarSign, TrendingUp, TrendingDown } from 'lucide-react';
import { cn } from './ui/utils';

interface PartiesListProps {
  userId: string;
  onPartySelect: (partyId: string) => void;
  onAddParty: () => void;
}

export function PartiesList({ userId, onPartySelect, onAddParty }: PartiesListProps) {
  const parties = getUserParties(userId);
  const [searchQuery, setSearchQuery] = useState('');

  const partiesWithBalances = useMemo(() => {
    return parties.map((party) => {
      const transactions = getPartyTransactionsByPartyId(party.id);
      const totalGiven = transactions
        .filter(t => t.type === 'given')
        .reduce((sum, t) => sum + t.amount, 0);
      const totalTaken = transactions
        .filter(t => t.type === 'taken')
        .reduce((sum, t) => sum + t.amount, 0);
      const balance = totalGiven - totalTaken;

      return {
        ...party,
        totalGiven,
        totalTaken,
        balance,
        transactionCount: transactions.length,
      };
    });
  }, [parties]);

  const filteredParties = useMemo(() => {
    if (!searchQuery.trim()) return partiesWithBalances;
    
    const query = searchQuery.toLowerCase();
    return partiesWithBalances.filter(p => 
      p.partyName.toLowerCase().includes(query) || 
      p.partyInfo.toLowerCase().includes(query)
    );
  }, [partiesWithBalances, searchQuery]);

  const totalBalance = useMemo(() => {
    return partiesWithBalances.reduce((sum, p) => sum + p.balance, 0);
  }, [partiesWithBalances]);

  const totalGiven = useMemo(() => {
    return partiesWithBalances.reduce((sum, p) => sum + p.totalGiven, 0);
  }, [partiesWithBalances]);

  const totalTaken = useMemo(() => {
    return partiesWithBalances.reduce((sum, p) => sum + p.totalTaken, 0);
  }, [partiesWithBalances]);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl mb-2">Parties List</h1>
          <p className="text-gray-600">Track financial transactions with different parties</p>
        </div>
        <Button onClick={onAddParty}>
          <Plus className="w-4 h-4 mr-2" />
          Add New Party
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
              <div className="text-2xl">${totalGiven.toFixed(2)}</div>
              <TrendingUp className="w-5 h-5 text-green-600" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardDescription>Total Taken</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex items-center justify-between">
              <div className="text-2xl">${totalTaken.toFixed(2)}</div>
              <TrendingDown className="w-5 h-5 text-red-600" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardDescription>Net Balance</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex items-center justify-between">
              <div className={cn(
                "text-2xl",
                totalBalance > 0 ? "text-green-600" : totalBalance < 0 ? "text-red-600" : ""
              )}>
                ${totalBalance.toFixed(2)}
              </div>
              <DollarSign className="w-5 h-5 text-gray-600" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Search */}
      {parties.length > 0 && (
        <Card>
          <CardContent className="pt-6">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <Input
                placeholder="Search parties by name or info..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
              />
            </div>
          </CardContent>
        </Card>
      )}

      {/* Parties List */}
      {filteredParties.length > 0 ? (
        <div className="grid grid-cols-1 gap-4">
          {filteredParties.map((party) => (
            <Card 
              key={party.id} 
              className="hover:shadow-md transition-shadow cursor-pointer"
              onClick={() => onPartySelect(party.id)}
            >
              <CardContent className="p-6">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center">
                        <Users className="w-6 h-6 text-blue-600" />
                      </div>
                      <div>
                        <h3 className="text-xl mb-1">{party.partyName}</h3>
                        {party.partyInfo && (
                          <p className="text-sm text-gray-600">{party.partyInfo}</p>
                        )}
                      </div>
                    </div>
                    
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-4">
                      <div>
                        <p className="text-xs text-gray-600 mb-1">Total Given</p>
                        <p className="text-lg text-green-600">${party.totalGiven.toFixed(2)}</p>
                      </div>
                      <div>
                        <p className="text-xs text-gray-600 mb-1">Total Taken</p>
                        <p className="text-lg text-red-600">${party.totalTaken.toFixed(2)}</p>
                      </div>
                      <div>
                        <p className="text-xs text-gray-600 mb-1">Current Balance</p>
                        <p className={cn(
                          "text-lg",
                          party.balance > 0 ? "text-green-600" : party.balance < 0 ? "text-red-600" : ""
                        )}>
                          ${party.balance.toFixed(2)}
                        </p>
                      </div>
                      <div>
                        <p className="text-xs text-gray-600 mb-1">Transactions</p>
                        <p className="text-lg">{party.transactionCount}</p>
                      </div>
                    </div>
                  </div>
                  
                  {party.balance !== 0 && (
                    <Badge variant={party.balance > 0 ? "default" : "destructive"}>
                      {party.balance > 0 ? "To Receive" : "To Pay"}
                    </Badge>
                  )}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : parties.length === 0 ? (
        <Card>
          <CardContent className="py-16 text-center">
            <Users className="w-16 h-16 mx-auto mb-4 text-gray-400" />
            <h3 className="text-xl mb-2">No parties added yet</h3>
            <p className="text-gray-600 mb-6">Start tracking your financial transactions by creating your first party</p>
            <Button onClick={onAddParty}>
              <Plus className="w-4 h-4 mr-2" />
              Create New Party
            </Button>
          </CardContent>
        </Card>
      ) : (
        <Card>
          <CardContent className="py-12 text-center text-gray-500">
            <p>No parties found matching your search</p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
