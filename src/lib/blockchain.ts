// Mock blockchain implementation for e-voting dApp
// In a production app, this would interact with a real blockchain like Ethereum

export interface WalletConnection {
  address: string;
  connected: boolean;
}

export interface BlockchainTransaction {
  hash: string;
  blockNumber: number;
  timestamp: number;
  from: string;
  to: string;
  value: string;
}

class BlockchainService {
  private connectedWallet: WalletConnection | null = null;
  private mockBlockNumber = 1000000;
  private mockTransactions: BlockchainTransaction[] = [];

  // Simulate wallet connection
  async connectWallet(): Promise<WalletConnection> {
    return new Promise((resolve) => {
      setTimeout(() => {
        // Generate a mock wallet address
        const address = '0x' + Array.from({ length: 40 }, () =>
          Math.floor(Math.random() * 16).toString(16)
        ).join('');

        this.connectedWallet = { address, connected: true };
        resolve(this.connectedWallet);
      }, 1000);
    });
  }

  // Disconnect wallet
  disconnectWallet(): void {
    this.connectedWallet = null;
  }

  // Get current wallet connection
  getWallet(): WalletConnection | null {
    return this.connectedWallet;
  }

  // Check if wallet is connected
  isConnected(): boolean {
    return this.connectedWallet?.connected || false;
  }

  // Cast vote on blockchain
  async castVote(
    electionId: string,
    candidateId: string,
    voterAddress: string
  ): Promise<BlockchainTransaction> {
    if (!this.isConnected()) {
      throw new Error('Wallet not connected');
    }

    return new Promise((resolve, reject) => {
      setTimeout(() => {
        try {
          // Simulate blockchain transaction
          const txHash = '0x' + Array.from({ length: 64 }, () =>
            Math.floor(Math.random() * 16).toString(16)
          ).join('');

          this.mockBlockNumber++;

          const transaction: BlockchainTransaction = {
            hash: txHash,
            blockNumber: this.mockBlockNumber,
            timestamp: Date.now(),
            from: voterAddress,
            to: '0xVotingContract',
            value: `vote:${electionId}:${candidateId}`
          };

          this.mockTransactions.push(transaction);
          resolve(transaction);
        } catch (error) {
          reject(new Error('Transaction failed'));
        }
      }, 2000); // Simulate network delay
    });
  }

  // Verify transaction on blockchain
  async verifyTransaction(txHash: string): Promise<boolean> {
    return new Promise((resolve) => {
      setTimeout(() => {
        const tx = this.mockTransactions.find(t => t.hash === txHash);
        resolve(!!tx);
      }, 500);
    });
  }

  // Get transaction details
  async getTransaction(txHash: string): Promise<BlockchainTransaction | null> {
    return new Promise((resolve) => {
      setTimeout(() => {
        const tx = this.mockTransactions.find(t => t.hash === txHash);
        resolve(tx || null);
      }, 500);
    });
  }

  // Get current block number
  getCurrentBlockNumber(): number {
    return this.mockBlockNumber;
  }

  // Format address for display
  formatAddress(address: string): string {
    if (address.length < 10) return address;
    return `${address.slice(0, 6)}...${address.slice(-4)}`;
  }
}

export const blockchain = new BlockchainService();
