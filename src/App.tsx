import { useState, useEffect } from 'react';
import { Vote, BarChart3, History, Shield } from 'lucide-react';
import { votingStore, Election } from './lib/store';
import { WalletConnection } from './lib/blockchain';
import WalletConnect from './components/WalletConnect';
import VotingInterface from './components/VotingInterface';
import ResultsDashboard from './components/ResultsDashboard';
import TransactionHistory from './components/TransactionHistory';

type Tab = 'vote' | 'results' | 'transactions';

function App() {
  const [wallet, setWallet] = useState<WalletConnection | null>(null);
  const [election, setElection] = useState<Election | null>(null);
  const [activeTab, setActiveTab] = useState<Tab>('vote');

  useEffect(() => {
    setElection(votingStore.getElection());
  }, []);

  const tabs = [
    { id: 'vote' as Tab, label: 'Cast Vote', icon: Vote },
    { id: 'results' as Tab, label: 'Live Results', icon: BarChart3 },
    { id: 'transactions' as Tab, label: 'Blockchain History', icon: History }
  ];

  if (!election) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-slate-100 flex items-center justify-center p-4">
        <div className="bg-white rounded-2xl shadow-xl p-8 max-w-md text-center">
          <Shield className="w-16 h-16 text-gray-400 mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-gray-900 mb-2">No Active Elections</h2>
          <p className="text-gray-600">There are currently no active elections available.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-slate-100">
      <header className="bg-white border-b border-gray-200 shadow-sm sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="bg-gradient-to-br from-blue-600 to-blue-700 p-2.5 rounded-xl shadow-lg shadow-blue-500/30">
                <Shield className="w-7 h-7 text-white" />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-gray-900">BlockVote</h1>
                <p className="text-sm text-gray-600">Decentralized E-Voting System</p>
              </div>
            </div>
            <WalletConnect onWalletChange={setWallet} />
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="bg-white rounded-2xl shadow-xl border-2 border-gray-200 overflow-hidden mb-8">
          <div className="bg-gradient-to-r from-blue-600 to-blue-700 px-8 py-6 text-white">
            <h2 className="text-3xl font-bold mb-2">{election.title}</h2>
            <p className="text-blue-100 text-lg">{election.description}</p>
            <div className="flex items-center gap-6 mt-4 text-sm">
              <div className="flex items-center gap-2">
                <span className="font-semibold">Start:</span>
                <span className="text-blue-100">
                  {new Date(election.start_time).toLocaleDateString()}
                </span>
              </div>
              <div className="flex items-center gap-2">
                <span className="font-semibold">End:</span>
                <span className="text-blue-100">
                  {new Date(election.end_time).toLocaleDateString()}
                </span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 bg-emerald-400 rounded-full animate-pulse"></div>
                <span className="text-blue-100 font-medium">Active</span>
              </div>
            </div>
          </div>

          <div className="border-b border-gray-200 bg-gray-50">
            <nav className="flex -mb-px">
              {tabs.map((tab) => {
                const Icon = tab.icon;
                const isActive = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id)}
                    className={`flex items-center gap-2 px-8 py-4 font-semibold transition-all ${
                      isActive
                        ? 'border-b-2 border-blue-600 text-blue-700 bg-white'
                        : 'text-gray-600 hover:text-gray-900 hover:bg-gray-100'
                    }`}
                  >
                    <Icon className="w-5 h-5" />
                    {tab.label}
                  </button>
                );
              })}
            </nav>
          </div>

          <div className="p-8">
            {activeTab === 'vote' && (
              <VotingInterface
                election={election}
                walletAddress={wallet?.address || null}
              />
            )}
            {activeTab === 'results' && (
              <ResultsDashboard electionId={election.id} />
            )}
            {activeTab === 'transactions' && (
              <TransactionHistory electionId={election.id} limit={15} />
            )}
          </div>
        </div>

        <div className="bg-white rounded-2xl border-2 border-gray-200 p-6">
          <h3 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
            <Shield className="w-5 h-5 text-blue-600" />
            How It Works
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="text-center p-4">
              <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-3">
                <span className="text-xl font-bold text-blue-600">1</span>
              </div>
              <h4 className="font-semibold text-gray-900 mb-1">Connect Wallet</h4>
              <p className="text-sm text-gray-600">Link your blockchain wallet to participate</p>
            </div>
            <div className="text-center p-4">
              <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-3">
                <span className="text-xl font-bold text-blue-600">2</span>
              </div>
              <h4 className="font-semibold text-gray-900 mb-1">Choose Candidate</h4>
              <p className="text-sm text-gray-600">Review candidates and select your choice</p>
            </div>
            <div className="text-center p-4">
              <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-3">
                <span className="text-xl font-bold text-blue-600">3</span>
              </div>
              <h4 className="font-semibold text-gray-900 mb-1">Cast Vote</h4>
              <p className="text-sm text-gray-600">Vote is recorded on the blockchain</p>
            </div>
            <div className="text-center p-4">
              <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-3">
                <span className="text-xl font-bold text-blue-600">4</span>
              </div>
              <h4 className="font-semibold text-gray-900 mb-1">Verify</h4>
              <p className="text-sm text-gray-600">Transaction is transparent and verifiable</p>
            </div>
          </div>
        </div>
      </main>

      <footer className="bg-white border-t border-gray-200 mt-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex flex-col md:flex-row justify-between items-center gap-4">
            <div className="flex items-center gap-2 text-gray-600">
              <Shield className="w-5 h-5" />
              <span className="text-sm">Secured by blockchain technology</span>
            </div>
            <div className="text-sm text-gray-500">
              © 2025 BlockVote. Transparent. Secure. Democratic.
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}

export default App;
