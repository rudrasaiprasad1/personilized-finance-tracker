// Mock authentication utilities
export interface User {
  id: string;
  email: string;
  name: string;
  password: string; // In production, never store plain passwords
}

export interface ExpenseSpace {
  id: string;
  name: string;
  type: 'personal' | 'shared';
  adminId: string;
  members: string[]; // user IDs
  categories: string[];
}

export interface Expense {
  id: string;
  userId: string;
  spaceId: string;
  amount: number;
  category: string;
  date: string;
  notes: string;
}

const STORAGE_KEYS = {
  USERS: 'finance_tracker_users',
  CURRENT_USER: 'finance_tracker_current_user',
  SPACES: 'finance_tracker_spaces',
  EXPENSES: 'finance_tracker_expenses',
};

const DEFAULT_CATEGORIES = ['Grocery', 'Dairy', 'Clothes', 'Utilities', 'Rent'];

// Get all users
export function getUsers(): User[] {
  const users = localStorage.getItem(STORAGE_KEYS.USERS);
  return users ? JSON.parse(users) : [];
}

// Save users
function saveUsers(users: User[]) {
  localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(users));
}

// Sign up
export function signup(email: string, password: string, name: string): { success: boolean; message: string; user?: User } {
  const users = getUsers();
  
  if (users.find(u => u.email === email)) {
    return { success: false, message: 'User already exists' };
  }

  const newUser: User = {
    id: `user_${Date.now()}`,
    email,
    password, // In production, hash this
    name,
  };

  users.push(newUser);
  saveUsers(users);

  // Create default personal space
  const spaces = getSpaces();
  spaces.push({
    id: `space_${Date.now()}`,
    name: 'Personal',
    type: 'personal',
    adminId: newUser.id,
    members: [newUser.id],
    categories: [...DEFAULT_CATEGORIES],
  });
  saveSpaces(spaces);

  return { success: true, message: 'Account created successfully', user: newUser };
}

// Login
export function login(email: string, password: string): { success: boolean; message: string; user?: User } {
  const users = getUsers();
  const user = users.find(u => u.email === email && u.password === password);

  if (!user) {
    return { success: false, message: 'Invalid email or password' };
  }

  localStorage.setItem(STORAGE_KEYS.CURRENT_USER, JSON.stringify(user));
  return { success: true, message: 'Login successful', user };
}

// Logout
export function logout() {
  localStorage.removeItem(STORAGE_KEYS.CURRENT_USER);
}

// Get current user
export function getCurrentUser(): User | null {
  const user = localStorage.getItem(STORAGE_KEYS.CURRENT_USER);
  return user ? JSON.parse(user) : null;
}

// Update user profile
export function updateUserProfile(userId: string, updates: Partial<User>): { success: boolean; message: string } {
  const users = getUsers();
  const index = users.findIndex(u => u.id === userId);

  if (index === -1) {
    return { success: false, message: 'User not found' };
  }

  users[index] = { ...users[index], ...updates };
  saveUsers(users);

  // Update current user in storage
  const currentUser = getCurrentUser();
  if (currentUser && currentUser.id === userId) {
    localStorage.setItem(STORAGE_KEYS.CURRENT_USER, JSON.stringify(users[index]));
  }

  return { success: true, message: 'Profile updated successfully' };
}

// Change password
export function changePassword(userId: string, oldPassword: string, newPassword: string): { success: boolean; message: string } {
  const users = getUsers();
  const user = users.find(u => u.id === userId);

  if (!user) {
    return { success: false, message: 'User not found' };
  }

  if (user.password !== oldPassword) {
    return { success: false, message: 'Incorrect current password' };
  }

  user.password = newPassword;
  saveUsers(users);

  return { success: true, message: 'Password changed successfully' };
}

// Expense Spaces
export function getSpaces(): ExpenseSpace[] {
  const spaces = localStorage.getItem(STORAGE_KEYS.SPACES);
  return spaces ? JSON.parse(spaces) : [];
}

export function saveSpaces(spaces: ExpenseSpace[]) {
  localStorage.setItem(STORAGE_KEYS.SPACES, JSON.stringify(spaces));
}

export function getUserSpaces(userId: string): ExpenseSpace[] {
  const spaces = getSpaces();
  return spaces.filter(s => s.members.includes(userId));
}

export function createSpace(name: string, type: 'personal' | 'shared', adminId: string): { success: boolean; message: string; space?: ExpenseSpace } {
  const spaces = getSpaces();
  
  const newSpace: ExpenseSpace = {
    id: `space_${Date.now()}`,
    name,
    type,
    adminId,
    members: [adminId],
    categories: [...DEFAULT_CATEGORIES],
  };

  spaces.push(newSpace);
  saveSpaces(spaces);

  return { success: true, message: 'Space created successfully', space: newSpace };
}

export function updateSpace(spaceId: string, updates: Partial<ExpenseSpace>): { success: boolean; message: string } {
  const spaces = getSpaces();
  const index = spaces.findIndex(s => s.id === spaceId);

  if (index === -1) {
    return { success: false, message: 'Space not found' };
  }

  spaces[index] = { ...spaces[index], ...updates };
  saveSpaces(spaces);

  return { success: true, message: 'Space updated successfully' };
}

export function addMemberToSpace(spaceId: string, userEmail: string, currentUserId: string): { success: boolean; message: string } {
  const spaces = getSpaces();
  const space = spaces.find(s => s.id === spaceId);

  if (!space) {
    return { success: false, message: 'Space not found' };
  }

  if (space.adminId !== currentUserId) {
    return { success: false, message: 'Only admin can add members' };
  }

  const users = getUsers();
  const userToAdd = users.find(u => u.email === userEmail);

  if (!userToAdd) {
    return { success: false, message: 'User not found' };
  }

  if (space.members.includes(userToAdd.id)) {
    return { success: false, message: 'User is already a member' };
  }

  space.members.push(userToAdd.id);
  saveSpaces(spaces);

  return { success: true, message: 'Member added successfully' };
}

export function removeMemberFromSpace(spaceId: string, memberId: string, currentUserId: string): { success: boolean; message: string } {
  const spaces = getSpaces();
  const space = spaces.find(s => s.id === spaceId);

  if (!space) {
    return { success: false, message: 'Space not found' };
  }

  if (space.adminId !== currentUserId) {
    return { success: false, message: 'Only admin can remove members' };
  }

  if (memberId === space.adminId) {
    return { success: false, message: 'Cannot remove admin from space' };
  }

  space.members = space.members.filter(m => m !== memberId);
  saveSpaces(spaces);

  return { success: true, message: 'Member removed successfully' };
}

// Expenses
export function getExpenses(): Expense[] {
  const expenses = localStorage.getItem(STORAGE_KEYS.EXPENSES);
  return expenses ? JSON.parse(expenses) : [];
}

export function saveExpenses(expenses: Expense[]) {
  localStorage.setItem(STORAGE_KEYS.EXPENSES, JSON.stringify(expenses));
}

export function getUserExpenses(userId: string): Expense[] {
  const expenses = getExpenses();
  const userSpaces = getUserSpaces(userId);
  const spaceIds = userSpaces.map(s => s.id);
  
  return expenses.filter(e => spaceIds.includes(e.spaceId));
}

export function createExpense(expense: Omit<Expense, 'id'>): { success: boolean; message: string; expense?: Expense } {
  const expenses = getExpenses();
  
  const newExpense: Expense = {
    ...expense,
    id: `expense_${Date.now()}`,
  };

  expenses.push(newExpense);
  saveExpenses(expenses);

  return { success: true, message: 'Expense added successfully', expense: newExpense };
}

export function getUserById(userId: string): User | undefined {
  const users = getUsers();
  return users.find(u => u.id === userId);
}
