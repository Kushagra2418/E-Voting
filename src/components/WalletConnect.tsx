import { useState } from 'react';
import { Wallet, LogOut } from 'lucide-react';
import { blockchain, WalletConnection } from '../lib/blockchain';

interface WalletConnectProps {
  onWalletChange: (wallet: WalletConnection | null) => void;
}

export default function WalletConnect({ onWalletChange }: WalletConnectProps) {
  const [wallet, setWallet] = useState<WalletConnection | null>(blockchain.getWallet());
  const [connecting, setConnecting] = useState(false);

  const handleConnect = async () => {
    setConnecting(true);
    try {
      const connection = await blockchain.connectWallet();
      setWallet(connection);
      onWalletChange(connection);
    } catch (error) {
      console.error('Failed to connect wallet:', error);
    } finally {
      setConnecting(false);
    }
  };

  const handleDisconnect = () => {
    blockchain.disconnectWallet();
    setWallet(null);
    onWalletChange(null);
  };

  if (wallet?.connected) {
    return (
      <div className="flex items-center gap-3 bg-gradient-to-r from-emerald-50 to-teal-50 px-4 py-2.5 rounded-xl border border-emerald-200">
        <div className="flex items-center gap-2">
          <div className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse"></div>
          <span className="text-sm font-medium text-gray-700">
            {blockchain.formatAddress(wallet.address)}
          </span>
        </div>
        <button
          onClick={handleDisconnect}
          className="p-1.5 hover:bg-red-100 rounded-lg transition-colors group"
          title="Disconnect Wallet"
        >
          <LogOut className="w-4 h-4 text-gray-600 group-hover:text-red-600 transition-colors" />
        </button>
      </div>
    );
  }

  return (
    <button
      onClick={handleConnect}
      disabled={connecting}
      className="flex items-center gap-2 bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white px-6 py-2.5 rounded-xl font-medium transition-all transform hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100 shadow-lg shadow-blue-500/30"
    >
      <Wallet className="w-5 h-5" />
      {connecting ? 'Connecting...' : 'Connect Wallet'}
    </button>
  );
}
