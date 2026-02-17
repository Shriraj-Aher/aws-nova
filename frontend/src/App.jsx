import React, { useState, useEffect } from 'react';
import { apiService } from './api';
import ConnectForm from './components/ConnectForm';
import Dashboard from './components/Dashboard';
import ChatInterface from './components/ChatInterface';
import { LayoutDashboard, LogOut, Terminal } from 'lucide-react';

function App() {
  const [roleArn, setRoleArn] = useState(localStorage.getItem('nova_role_arn') || null);
  const [dashboardData, setDashboardData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [view, setView] = useState('dashboard'); // dashboard | chat

  useEffect(() => {
    if (roleArn) {
      loadDashboard();
    }
  }, [roleArn]);

  const loadDashboard = async () => {
    setLoading(true);
    try {
      const { data } = await apiService.getDashboardData(roleArn);
      setDashboardData(data);
    } catch (err) {
      console.error("Failed to load dashboard", err);
      // If error, maybe role is invalid
      if (err.response && err.response.status === 401) {
        handleDisconnect();
      }
    } finally {
      setLoading(false);
    }
  };

  const handleConnect = (arn) => {
    setRoleArn(arn);
    localStorage.setItem('nova_role_arn', arn);
  };

  const handleDisconnect = () => {
    setRoleArn(null);
    setDashboardData(null);
    localStorage.removeItem('nova_role_arn');
  };

  if (!roleArn) {
    return (
      <div className="min-h-screen bg-slate-900 flex flex-col items-center justify-center p-4">
        <div className="mb-8 text-center space-y-2">
          <div className="flex justify-center mb-4">
            <div className="w-16 h-16 bg-indigo-600 rounded-2xl flex items-center justify-center shadow-lg shadow-indigo-500/30">
              <Terminal className="w-8 h-8 text-white" />
            </div>
          </div>
          <h1 className="text-4xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 to-emerald-400">
            AWS Nova Studio
          </h1>
          <p className="text-slate-400">Your AI-Powered AWS Command Center</p>
        </div>
        <ConnectForm onConnect={handleConnect} />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-900 text-slate-200">
      {/* Navbar */}
      <nav className="border-b border-slate-700 bg-slate-900/80 backdrop-blur-md sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center space-x-3">
              <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center">
                <Terminal className="w-5 h-5 text-white" />
              </div>
              <span className="font-bold text-xl tracking-tight text-white">Nova Studio</span>
            </div>
            <div className="flex items-center space-x-4">
              <button
                onClick={handleDisconnect}
                className="text-sm text-slate-400 hover:text-white transition-colors flex items-center space-x-1"
              >
                <LogOut className="w-4 h-4" />
                <span>Disconnect</span>
              </button>
            </div>
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 lg:px-8 py-8 space-y-8">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h2 className="text-2xl font-bold text-white">Dashboard</h2>
            <p className="text-slate-400">Overview of your connected AWS account</p>
          </div>
          <div className="flex bg-slate-800 p-1 rounded-lg border border-slate-700">
            <button
              onClick={() => setView('dashboard')}
              className={`px-4 py-2 rounded-md text-sm font-medium transition-all ${view === 'dashboard' ? 'bg-indigo-600 text-white shadow-lg' : 'text-slate-400 hover:text-white'}`}
            >
              Overview
            </button>
            <button
              onClick={() => setView('chat')}
              className={`px-4 py-2 rounded-md text-sm font-medium transition-all ${view === 'chat' ? 'bg-indigo-600 text-white shadow-lg' : 'text-slate-400 hover:text-white'}`}
            >
              Nova Chat
            </button>
          </div>
        </div>

        {loading && !dashboardData ? (
          <div className="flex justify-center py-20">
            <div className="w-10 h-10 border-4 border-indigo-500/30 border-t-indigo-500 rounded-full animate-spin"></div>
          </div>
        ) : (
          <div className="space-y-8 animate-fade-in">
            {view === 'dashboard' && <Dashboard data={dashboardData} />}
            {/* We always render ChatInterface but hide it to preserve state if desired, or conditionally render. 
                Conditional render is better for MVP simplicity unless we want to keep chat history. 
                Let's keep it simple. */}
            {view === 'chat' && <ChatInterface contextData={dashboardData} />}
          </div>
        )}
      </main>
    </div>
  );
}

export default App;
