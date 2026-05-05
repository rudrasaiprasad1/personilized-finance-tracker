import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Button } from './ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { toast } from 'sonner';
import {
  getUserSpaces,
  createSpace,
  updateSpace,
  addMemberToSpace,
  removeMemberFromSpace,
  getUsers,
  getUserById,
  ExpenseSpace,
} from '../lib/auth';
import { Plus, Users, Settings, Trash2, X } from 'lucide-react';
import { Badge } from './ui/badge';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from './ui/dialog';
import { Separator } from './ui/separator';

interface ManageSpacesProps {
  userId: string;
  onSpacesUpdate: () => void;
}

export function ManageSpaces({ userId, onSpacesUpdate }: ManageSpacesProps) {
  const userSpaces = getUserSpaces(userId);
  const [showCreateDialog, setShowCreateDialog] = useState(false);
  const [newSpaceName, setNewSpaceName] = useState('');
  const [newSpaceType, setNewSpaceType] = useState<'personal' | 'shared'>('shared');
  const [selectedSpace, setSelectedSpace] = useState<ExpenseSpace | null>(null);
  const [newMemberEmail, setNewMemberEmail] = useState('');
  const [newCategory, setNewCategory] = useState('');

  const handleCreateSpace = () => {
    if (!newSpaceName.trim()) {
      toast.error('Please enter a space name');
      return;
    }

    const result = createSpace(newSpaceName, newSpaceType, userId);

    if (result.success) {
      toast.success(result.message);
      setNewSpaceName('');
      setNewSpaceType('shared');
      setShowCreateDialog(false);
      onSpacesUpdate();
    } else {
      toast.error(result.message);
    }
  };

  const handleAddMember = (spaceId: string) => {
    if (!newMemberEmail.trim()) {
      toast.error('Please enter a member email');
      return;
    }

    const result = addMemberToSpace(spaceId, newMemberEmail, userId);

    if (result.success) {
      toast.success(result.message);
      setNewMemberEmail('');
      onSpacesUpdate();
      // Refresh selected space
      const updatedSpaces = getUserSpaces(userId);
      setSelectedSpace(updatedSpaces.find(s => s.id === spaceId) || null);
    } else {
      toast.error(result.message);
    }
  };

  const handleRemoveMember = (spaceId: string, memberId: string) => {
    const result = removeMemberFromSpace(spaceId, memberId, userId);

    if (result.success) {
      toast.success(result.message);
      onSpacesUpdate();
      // Refresh selected space
      const updatedSpaces = getUserSpaces(userId);
      setSelectedSpace(updatedSpaces.find(s => s.id === spaceId) || null);
    } else {
      toast.error(result.message);
    }
  };

  const handleAddCategory = (space: ExpenseSpace) => {
    if (!newCategory.trim()) {
      toast.error('Please enter a category name');
      return;
    }

    if (space.categories.includes(newCategory)) {
      toast.error('Category already exists');
      return;
    }

    const result = updateSpace(space.id, {
      categories: [...space.categories, newCategory],
    });

    if (result.success) {
      toast.success('Category added successfully');
      setNewCategory('');
      onSpacesUpdate();
      // Refresh selected space
      const updatedSpaces = getUserSpaces(userId);
      setSelectedSpace(updatedSpaces.find(s => s.id === space.id) || null);
    } else {
      toast.error(result.message);
    }
  };

  const handleRemoveCategory = (space: ExpenseSpace, category: string) => {
    const result = updateSpace(space.id, {
      categories: space.categories.filter(c => c !== category),
    });

    if (result.success) {
      toast.success('Category removed successfully');
      onSpacesUpdate();
      // Refresh selected space
      const updatedSpaces = getUserSpaces(userId);
      setSelectedSpace(updatedSpaces.find(s => s.id === space.id) || null);
    } else {
      toast.error(result.message);
    }
  };

  const isAdmin = (space: ExpenseSpace) => space.adminId === userId;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl mb-2">Expense Spaces</h1>
          <p className="text-gray-600">Manage your personal and shared expense spaces</p>
        </div>
        <Dialog open={showCreateDialog} onOpenChange={setShowCreateDialog}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="w-4 h-4 mr-2" />
              Create Space
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Create New Space</DialogTitle>
              <DialogDescription>
                Create a new expense space for personal or shared tracking
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="space-name">Space Name</Label>
                <Input
                  id="space-name"
                  placeholder="e.g., Family, Home, Personal"
                  value={newSpaceName}
                  onChange={(e) => setNewSpaceName(e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="space-type">Type</Label>
                <Select value={newSpaceType} onValueChange={(value: 'personal' | 'shared') => setNewSpaceType(value)}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="personal">Personal</SelectItem>
                    <SelectItem value="shared">Shared / Group</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <Button onClick={handleCreateSpace} className="w-full">
                Create Space
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {userSpaces.map((space) => (
          <Card key={space.id} className={selectedSpace?.id === space.id ? 'ring-2 ring-blue-500' : ''}>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <CardTitle>{space.name}</CardTitle>
                  <Badge variant={space.type === 'personal' ? 'default' : 'secondary'}>
                    {space.type}
                  </Badge>
                  {isAdmin(space) && <Badge>Admin</Badge>}
                </div>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setSelectedSpace(selectedSpace?.id === space.id ? null : space)}
                >
                  <Settings className="w-4 h-4" />
                </Button>
              </div>
              <CardDescription>
                {space.members.length} member{space.members.length !== 1 ? 's' : ''} · {space.categories.length} categories
              </CardDescription>
            </CardHeader>
            {selectedSpace?.id === space.id && (
              <CardContent className="space-y-6">
                {/* Members Section */}
                <div>
                  <div className="flex items-center gap-2 mb-3">
                    <Users className="w-4 h-4" />
                    <h3 className="font-medium">Members</h3>
                  </div>
                  <div className="space-y-2 mb-3">
                    {space.members.map((memberId) => {
                      const member = getUserById(memberId);
                      return member ? (
                        <div key={memberId} className="flex items-center justify-between p-2 border rounded">
                          <div>
                            <p className="text-sm">{member.name}</p>
                            <p className="text-xs text-gray-600">{member.email}</p>
                          </div>
                          <div className="flex items-center gap-2">
                            {memberId === space.adminId && <Badge variant="outline">Admin</Badge>}
                            {isAdmin(space) && memberId !== space.adminId && (
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => handleRemoveMember(space.id, memberId)}
                              >
                                <Trash2 className="w-4 h-4 text-red-500" />
                              </Button>
                            )}
                          </div>
                        </div>
                      ) : null;
                    })}
                  </div>
                  {isAdmin(space) && (
                    <div className="flex gap-2">
                      <Input
                        placeholder="Member email"
                        value={newMemberEmail}
                        onChange={(e) => setNewMemberEmail(e.target.value)}
                      />
                      <Button onClick={() => handleAddMember(space.id)} size="sm">
                        Add
                      </Button>
                    </div>
                  )}
                </div>

                <Separator />

                {/* Categories Section */}
                <div>
                  <h3 className="font-medium mb-3">Categories</h3>
                  <div className="flex flex-wrap gap-2 mb-3">
                    {space.categories.map((category) => (
                      <Badge key={category} variant="secondary" className="flex items-center gap-1">
                        {category}
                        {isAdmin(space) && (
                          <button
                            onClick={() => handleRemoveCategory(space, category)}
                            className="ml-1 hover:text-red-500"
                          >
                            <X className="w-3 h-3" />
                          </button>
                        )}
                      </Badge>
                    ))}
                  </div>
                  {isAdmin(space) && (
                    <div className="flex gap-2">
                      <Input
                        placeholder="New category"
                        value={newCategory}
                        onChange={(e) => setNewCategory(e.target.value)}
                      />
                      <Button onClick={() => handleAddCategory(space)} size="sm">
                        Add
                      </Button>
                    </div>
                  )}
                </div>
              </CardContent>
            )}
          </Card>
        ))}
      </div>

      {userSpaces.length === 0 && (
        <Card>
          <CardContent className="py-12 text-center text-gray-500">
            <Users className="w-12 h-12 mx-auto mb-4 text-gray-400" />
            <p>No expense spaces yet. Create your first space to get started!</p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
