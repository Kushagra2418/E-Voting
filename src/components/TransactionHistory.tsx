import { useState, useEffect } from 'react';
import { Shield, ExternalLink, Clock, CheckCircle2 } from 'lucide-react';
import { votingStore, Vote } from '../lib/store';

interface TransactionHistoryProps {
  electionId: string;
  limit?: number;
}

export default function TransactionHistory({ electionId, limit = 10 }: TransactionHistoryProps) {
  const [transactions, setTransactions] = useState<Vote[]>([]);

  useEffect(() => {
    loadTransactions();
    const interval = setInterval(loadTransactions, 10000);

    const unsubscribe = votingStore.subscribe(() => {
      loadTransactions();
    });

    return () => {
      clearInterval(interval);
      unsubscribe();
    };
  }, [electionId]);

  const loadTransactions = () => {
    const data = votingStore.getVotes(electionId);
    const sortedData = [...data].sort((a, b) =>
      new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
    );
    setTransactions(sortedData.slice(0, limit));
  };

  const formatAddress = (address: string) => {
    if (address.length < 10) return address;
    return `${address.slice(0, 8)}...${address.slice(-6)}`;
  };

  const formatTime = (timestamp: string) => {
    const date = new Date(timestamp);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);

    if (diffMins < 1) return 'Just now';
    if (diffMins < 60) return `${diffMins} min ago`;
    const diffHours = Math.floor(diffMins / 60);
    if (diffHours < 24) return `${diffHours} hour${diffHours > 1 ? 's' : ''} ago`;
    const diffDays = Math.floor(diffHours / 24);
    return `${diffDays} day${diffDays > 1 ? 's' : ''} ago`;
  };

  return (
    <div className="bg-white rounded-2xl border-2 border-gray-200 overflow-hidden">
      <div className="bg-gradient-to-r from-gray-50 to-gray-100 px-6 py-4 border-b border-gray-200">
        <h3 className="text-lg font-bold text-gray-900 flex items-center gap-2">
          <Shield className="w-5 h-5" />
          Blockchain Transaction History
        </h3>
        <p className="text-sm text-gray-600 mt-1">
          All votes are permanently recorded and verifiable on the blockchain
        </p>
      </div>

      <div className="divide-y divide-gray-100">
        {transactions.length === 0 ? (
          <div className="p-8 text-center text-gray-500">
            No transactions yet. Be the first to vote!
          </div>
        ) : (
          transactions.map((tx) => (
            <div
              key={tx.id}
              className="p-4 hover:bg-gray-50 transition-colors"
            >
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-2">
                    {tx.verified && (
                      <CheckCircle2 className="w-4 h-4 text-emerald-500 flex-shrink-0" />
                    )}
                    <span className="text-sm font-mono text-gray-900 truncate">
                      {formatAddress(tx.transaction_hash)}
                    </span>
                    <button
                      onClick={() => window.open(`#tx-${tx.transaction_hash}`, '_blank')}
                      className="text-blue-600 hover:text-blue-700 transition-colors"
                      title="View transaction details"
                    >
                      <ExternalLink className="w-4 h-4" />
                    </button>
                  </div>

                  <div className="flex items-center gap-4 text-xs text-gray-600">
                    <span className="flex items-center gap-1">
                      <Clock className="w-3 h-3" />
                      {formatTime(tx.timestamp)}
                    </span>
                    <span>Block #{tx.block_number.toLocaleString()}</span>
                    <span className="truncate">
                      From: {formatAddress(tx.voter_address)}
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-2 flex-shrink-0">
                  {tx.verified ? (
                    <span className="px-3 py-1 bg-emerald-100 text-emerald-700 text-xs font-semibold rounded-full">
                      Verified
                    </span>
                  ) : (
                    <span className="px-3 py-1 bg-amber-100 text-amber-700 text-xs font-semibold rounded-full">
                      Pending
                    </span>
                  )}
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      {transactions.length > 0 && (
        <div className="bg-gray-50 px-6 py-3 border-t border-gray-200 text-center">
          <p className="text-xs text-gray-600">
            Showing last {Math.min(transactions.length, limit)} transactions
          </p>
        </div>
      )}
    </div>
  );
}
