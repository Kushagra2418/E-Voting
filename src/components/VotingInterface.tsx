import { useState, useEffect } from 'react';
import { Vote as VoteIcon, Loader2, AlertCircle, CheckCircle } from 'lucide-react';
import { votingStore, Candidate, Election } from '../lib/store';
import { blockchain } from '../lib/blockchain';
import CandidateCard from './CandidateCard';

interface VotingInterfaceProps {
  election: Election;
  walletAddress: string | null;
}

export default function VotingInterface({ election, walletAddress }: VotingInterfaceProps) {
  const [candidates, setCandidates] = useState<Candidate[]>([]);
  const [selectedCandidate, setSelectedCandidate] = useState<string | null>(null);
  const [voting, setVoting] = useState(false);
  const [hasVoted, setHasVoted] = useState(false);
  const [voteSuccess, setVoteSuccess] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadCandidates();
    if (walletAddress) {
      checkVotingStatus();
    }

    const unsubscribe = votingStore.subscribe(() => {
      loadCandidates();
      if (walletAddress) {
        checkVotingStatus();
      }
    });

    return unsubscribe;
  }, [election.id, walletAddress]);

  const loadCandidates = () => {
    setCandidates(votingStore.getCandidates(election.id));
  };

  const checkVotingStatus = () => {
    if (!walletAddress) return;
    setHasVoted(votingStore.hasVoted(walletAddress, election.id));
  };

  const handleVote = async () => {
    if (!selectedCandidate || !walletAddress) return;

    setVoting(true);
    setError(null);

    try {
      const tx = await blockchain.castVote(election.id, selectedCandidate, walletAddress);

      await votingStore.castVote(
        election.id,
        selectedCandidate,
        walletAddress,
        tx.hash,
        tx.blockNumber
      );

      setHasVoted(true);
      setVoteSuccess(true);

      setTimeout(() => {
        setVoteSuccess(false);
      }, 5000);
    } catch (err) {
      console.error('Error casting vote:', err);
      setError('Failed to cast vote. Please try again.');
    } finally {
      setVoting(false);
    }
  };

  const totalVotes = candidates.reduce((sum, c) => sum + c.vote_count, 0);

  if (!walletAddress) {
    return (
      <div className="bg-amber-50 border border-amber-200 rounded-2xl p-8 text-center">
        <AlertCircle className="w-12 h-12 text-amber-600 mx-auto mb-4" />
        <h3 className="text-xl font-bold text-gray-900 mb-2">Connect Your Wallet</h3>
        <p className="text-gray-600">
          Please connect your wallet to participate in this election
        </p>
      </div>
    );
  }

  if (hasVoted && !voteSuccess) {
    return (
      <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-8 text-center">
        <CheckCircle className="w-12 h-12 text-emerald-600 mx-auto mb-4" />
        <h3 className="text-xl font-bold text-gray-900 mb-2">Vote Recorded</h3>
        <p className="text-gray-600 mb-6">
          Your vote has been successfully recorded on the blockchain
        </p>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mt-8">
          {candidates.map(candidate => (
            <CandidateCard
              key={candidate.id}
              candidate={candidate}
              selected={false}
              onSelect={() => {}}
              disabled={true}
              totalVotes={totalVotes}
            />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {voteSuccess && (
        <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-4 flex items-center gap-3">
          <CheckCircle className="w-6 h-6 text-emerald-600 flex-shrink-0" />
          <div>
            <h4 className="font-semibold text-emerald-900">Vote Successful!</h4>
            <p className="text-sm text-emerald-700">Your vote has been recorded on the blockchain</p>
          </div>
        </div>
      )}

      {error && (
        <div className="bg-red-50 border border-red-200 rounded-xl p-4 flex items-center gap-3">
          <AlertCircle className="w-6 h-6 text-red-600 flex-shrink-0" />
          <div>
            <h4 className="font-semibold text-red-900">Error</h4>
            <p className="text-sm text-red-700">{error}</p>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {candidates.map(candidate => (
          <CandidateCard
            key={candidate.id}
            candidate={candidate}
            selected={selectedCandidate === candidate.id}
            onSelect={setSelectedCandidate}
            disabled={hasVoted || voting}
            totalVotes={totalVotes}
          />
        ))}
      </div>

      {!hasVoted && (
        <div className="flex justify-center pt-4">
          <button
            onClick={handleVote}
            disabled={!selectedCandidate || voting}
            className="flex items-center gap-3 bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white px-8 py-4 rounded-xl font-semibold text-lg transition-all transform hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100 shadow-xl shadow-blue-500/30"
          >
            {voting ? (
              <>
                <Loader2 className="w-6 h-6 animate-spin" />
                Processing Vote...
              </>
            ) : (
              <>
                <VoteIcon className="w-6 h-6" />
                Cast Vote
              </>
            )}
          </button>
        </div>
      )}
    </div>
  );
}
