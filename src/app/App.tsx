import { useState, useEffect } from 'react';
import { Login } from './components/Login';
import { Signup } from './components/Signup';
import { Dashboard } from './components/Dashboard';
import { Profile } from './components/Profile';
import { InsertExpense } from './components/InsertExpense';
import { TrackExpense } from './components/TrackExpense';
import { ManageSpaces } from './components/ManageSpaces';
import { PartiesList } from './components/PartiesList';
import { AddParty } from './components/AddParty';
import { PartyDetail } from './components/PartyDetail';
import { getCurrentUser, logout, User } from './lib/auth';
import { Button } from './components/ui/button';
import { Toaster } from './components/ui/sonner';
import {
  LayoutDashboard,
  UserCircle,
  PlusCircle,
  Receipt,
  FolderOpen,
  LogOut,
  Menu,
  X,
  Users,
  UserPlus,
} from 'lucide-react';
import { cn } from './components/ui/utils';
import { Separator } from './components/ui/separator';

type Page = 'dashboard' | 'profile' | 'insert-expense' | 'track-expense' | 'manage-spaces' | 'parties-list' | 'add-party' | 'party-detail';

export default function App() {
  const [authMode, setAuthMode] = useState<'login' | 'signup'>('login');
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [currentPage, setCurrentPage] = useState<Page>('dashboard');
  const [selectedPartyId, setSelectedPartyId] = useState<string | null>(null);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [refreshKey, setRefreshKey] = useState(0);

  useEffect(() => {
    const user = getCurrentUser();
    setCurrentUser(user);
  }, []);

  const handleLoginSuccess = () => {
    const user = getCurrentUser();
    setCurrentUser(user);
    setCurrentPage('dashboard');
  };

  const handleLogout = () => {
    logout();
    setCurrentUser(null);
    setCurrentPage('dashboard');
  };

  const handleDataUpdate = () => {
    setRefreshKey((prev) => prev + 1);
  };

  const handlePartySelect = (partyId: string) => {
    setSelectedPartyId(partyId);
    setCurrentPage('party-detail');
  };

  const handlePartyCreated = (partyId: string) => {
    setSelectedPartyId(partyId);
    setCurrentPage('party-detail');
    handleDataUpdate();
  };

  const handleBackToPartiesList = () => {
    setSelectedPartyId(null);
    setCurrentPage('parties-list');
    handleDataUpdate();
  };

  if (!currentUser) {
    return (
      <>
        {authMode === 'login' ? (
          <Login onLoginSuccess={handleLoginSuccess} onSwitchToSignup={() => setAuthMode('signup')} />
        ) : (
          <Signup onSignupSuccess={handleLoginSuccess} onSwitchToLogin={() => setAuthMode('login')} />
        )}
        <Toaster />
      </>
    );
  }

  const navItems = [
    { id: 'dashboard' as Page, label: 'Dashboard', icon: LayoutDashboard },
    { id: 'insert-expense' as Page, label: 'Add Expense', icon: PlusCircle },
    { id: 'track-expense' as Page, label: 'Track Expenses', icon: Receipt },
    { id: 'manage-spaces' as Page, label: 'Expense Spaces', icon: FolderOpen },
    { id: 'profile' as Page, label: 'Profile', icon: UserCircle },
  ];

  const partyNavItems = [
    { id: 'parties-list' as Page, label: 'Parties List', icon: Users },
    { id: 'add-party' as Page, label: 'Add New Party', icon: UserPlus },
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Mobile Menu Button */}
      <div className="lg:hidden fixed top-4 left-4 z-50">
        <Button
          variant="outline"
          size="sm"
          onClick={() => setSidebarOpen(!sidebarOpen)}
          className="bg-white"
        >
          {sidebarOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
        </Button>
      </div>

      {/* Sidebar */}
      <aside
        className={cn(
          'fixed left-0 top-0 h-full w-64 bg-white border-r border-gray-200 p-6 z-40 transition-transform duration-300 lg:translate-x-0 overflow-y-auto',
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        )}
      >
        <div className="mb-8">
          <h1 className="text-2xl mb-1">Finance Tracker</h1>
          <p className="text-sm text-gray-600">Welcome, {currentUser.name}</p>
        </div>

        <nav className="space-y-2 mb-6">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                onClick={() => {
                  setCurrentPage(item.id);
                  setSidebarOpen(false);
                }}
                className={cn(
                  'w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-colors',
                  currentPage === item.id
                    ? 'bg-blue-50 text-blue-600'
                    : 'text-gray-700 hover:bg-gray-100'
                )}
              >
                <Icon className="w-5 h-5" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        <Separator className="my-4" />
        
        <div className="mb-2">
          <p className="text-xs text-gray-500 px-4 mb-2">PARTIES</p>
        </div>

        <nav className="space-y-2">
          {partyNavItems.map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                onClick={() => {
                  setCurrentPage(item.id);
                  setSidebarOpen(false);
                }}
                className={cn(
                  'w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-colors',
                  currentPage === item.id
                    ? 'bg-blue-50 text-blue-600'
                    : 'text-gray-700 hover:bg-gray-100'
                )}
              >
                <Icon className="w-5 h-5" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="absolute bottom-6 left-6 right-6">
          <Button
            variant="outline"
            className="w-full"
            onClick={handleLogout}
          >
            <LogOut className="w-4 h-4 mr-2" />
            Logout
          </Button>
        </div>
      </aside>

      {/* Overlay for mobile */}
      {sidebarOpen && (
        <div
          className="lg:hidden fixed inset-0 bg-black/50 z-30"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Main Content */}
      <main className="lg:ml-64 p-4 lg:p-8">
        <div className="max-w-7xl mx-auto">
          {currentPage === 'dashboard' && <Dashboard key={refreshKey} userId={currentUser.id} />}
          {currentPage === 'profile' && <Profile user={currentUser} onProfileUpdate={handleLoginSuccess} />}
          {currentPage === 'insert-expense' && (
            <InsertExpense userId={currentUser.id} onExpenseAdded={handleDataUpdate} />
          )}
          {currentPage === 'track-expense' && <TrackExpense key={refreshKey} userId={currentUser.id} />}
          {currentPage === 'manage-spaces' && (
            <ManageSpaces key={refreshKey} userId={currentUser.id} onSpacesUpdate={handleDataUpdate} />
          )}
          {currentPage === 'parties-list' && (
            <PartiesList
              key={refreshKey}
              userId={currentUser.id}
              onPartySelect={handlePartySelect}
              onAddParty={() => setCurrentPage('add-party')}
            />
          )}
          {currentPage === 'add-party' && (
            <AddParty
              userId={currentUser.id}
              onPartyCreated={handlePartyCreated}
              onCancel={() => setCurrentPage('parties-list')}
            />
          )}
          {currentPage === 'party-detail' && selectedPartyId && (
            <PartyDetail
              key={refreshKey}
              partyId={selectedPartyId}
              userId={currentUser.id}
              onBack={handleBackToPartiesList}
              onPartyDeleted={handleBackToPartiesList}
            />
          )}
        </div>
      </main>

      <Toaster />
    </div>
  );
}