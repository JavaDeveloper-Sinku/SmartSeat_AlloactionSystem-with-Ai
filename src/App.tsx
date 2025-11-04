import React from 'react';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import { DataProvider } from './contexts/DataContext';
import LoginPage from './components/auth/LoginPage';
import Dashboard from './components/dashboard/Dashboard';
import { GraduationCap, LogOut, User } from 'lucide-react';

function Sidebar() {
  const { user, logout } = useAuth();

  return (
    <aside className="w-60 bg-gradient-to-br from-blue-600 to-indigo-700 h-screen fixed left-0 top-0 flex flex-col justify-between text-white shadow-lg">
      {/* 🔹 Logo Section */}
      <div className="px-4 mt-4 flex flex-col items-center">
        <div className="flex items-center justify-center w-12 h-12 bg-white/10 rounded-full mb-2">
          <GraduationCap className="w-6 h-6 text-white" />
        </div>
        <h1 className="text-xl font-semibold">SmartSeat</h1>
        <p className="text-xs text-gray-200 mt-0.5">Exam System</p>
      </div>

      {/* 🔹 User Info */}
      <div className="px-4 mt-6">
        <div className="bg-white/10 rounded-md px-3 py-2 flex items-center gap-2">
          <div className="bg-white/20 p-1.5 rounded-full">
            <User className="w-4 h-4 text-white" />
          </div>
          <div className="flex flex-col leading-tight">
            <p className="font-medium text-xs">{user?.name}</p>
            <span className="text-[10px] bg-white/20 px-1.5 py-0.5 rounded-full">
              {user?.role}
            </span>
          </div>
        </div>
      </div>

      {/* 🔹 Logout */}
      <div className="px-4 pb-4">
        <button
          onClick={logout}
          className="flex items-center justify-center gap-1.5 w-full bg-white/10 hover:bg-white/20 text-white py-1.5 rounded-md transition-all text-sm"
        >
          <LogOut className="w-4 h-4" />
          Logout
        </button>
      </div>
    </aside>
  );
}

function AppContent() {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center">
        <div className="flex flex-col items-center space-y-2">
          <div className="animate-spin rounded-full h-10 w-10 border-2 border-blue-600 border-t-transparent"></div>
          <p className="text-gray-600 text-sm">Loading...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return <LoginPage />;
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex">
      <Sidebar />
      <main className="flex-1 ml-60 p-4">
        <div className="max-w-6xl mx-auto">
          <Dashboard />
        </div>
      </main>
    </div>
  );
}

function App() {
  return (
    <AuthProvider>
      <DataProvider>
        <AppContent />
      </DataProvider>
    </AuthProvider>
  );
}

export default App;
