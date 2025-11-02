import { useState, useEffect } from 'react';
import { BarChart3, TrendingUp, Users, Award } from 'lucide-react';
import { votingStore, Candidate } from '../lib/store';

interface ResultsDashboardProps {
  electionId: string;
}

export default function ResultsDashboard({ electionId }: ResultsDashboardProps) {
  const [candidates, setCandidates] = useState<Candidate[]>([]);
  const [totalVotes, setTotalVotes] = useState(0);

  useEffect(() => {
    loadResults();
    const interval = setInterval(loadResults, 5000);

    const unsubscribe = votingStore.subscribe(() => {
      loadResults();
    });

    return () => {
      clearInterval(interval);
      unsubscribe();
    };
  }, [electionId]);

  const loadResults = () => {
    const data = votingStore.getCandidates(electionId);
    const sortedData = [...data].sort((a, b) => b.vote_count - a.vote_count);
    setCandidates(sortedData);
    setTotalVotes(sortedData.reduce((sum, c) => sum + c.vote_count, 0));
  };

  const winner = candidates[0];
  const maxVotes = Math.max(...candidates.map(c => c.vote_count), 1);

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-gradient-to-br from-blue-50 to-blue-100 rounded-2xl p-6 border border-blue-200">
          <div className="flex items-center justify-between mb-2">
            <Users className="w-8 h-8 text-blue-600" />
            <TrendingUp className="w-5 h-5 text-blue-500" />
          </div>
          <div className="text-3xl font-bold text-gray-900 mb-1">{totalVotes}</div>
          <div className="text-sm text-gray-600 font-medium">Total Votes Cast</div>
        </div>

        <div className="bg-gradient-to-br from-emerald-50 to-emerald-100 rounded-2xl p-6 border border-emerald-200">
          <div className="flex items-center justify-between mb-2">
            <BarChart3 className="w-8 h-8 text-emerald-600" />
            <TrendingUp className="w-5 h-5 text-emerald-500" />
          </div>
          <div className="text-3xl font-bold text-gray-900 mb-1">{candidates.length}</div>
          <div className="text-sm text-gray-600 font-medium">Total Candidates</div>
        </div>

        <div className="bg-gradient-to-br from-amber-50 to-amber-100 rounded-2xl p-6 border border-amber-200">
          <div className="flex items-center justify-between mb-2">
            <Award className="w-8 h-8 text-amber-600" />
            <TrendingUp className="w-5 h-5 text-amber-500" />
          </div>
          <div className="text-3xl font-bold text-gray-900 mb-1">
            {winner ? `${((winner.vote_count / totalVotes) * 100).toFixed(1)}%` : '0%'}
          </div>
          <div className="text-sm text-gray-600 font-medium">Leading Candidate</div>
        </div>
      </div>

      <div className="bg-white rounded-2xl border-2 border-gray-200 overflow-hidden">
        <div className="bg-gradient-to-r from-gray-50 to-gray-100 px-6 py-4 border-b border-gray-200">
          <h3 className="text-lg font-bold text-gray-900 flex items-center gap-2">
            <BarChart3 className="w-5 h-5" />
            Live Results
          </h3>
        </div>

        <div className="p-6 space-y-4">
          {candidates.map((candidate, index) => {
            const percentage = totalVotes > 0
              ? ((candidate.vote_count / totalVotes) * 100).toFixed(1)
              : '0.0';
            const barWidth = totalVotes > 0
              ? (candidate.vote_count / maxVotes) * 100
              : 0;

            return (
              <div key={candidate.id} className="space-y-2">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    {index === 0 && candidate.vote_count > 0 && (
                      <Award className="w-5 h-5 text-amber-500" />
                    )}
                    <span className="font-semibold text-gray-900">
                      {index + 1}. {candidate.name}
                    </span>
                  </div>
                  <div className="flex items-center gap-4">
                    <span className="text-sm font-medium text-gray-600">
                      {candidate.vote_count} votes
                    </span>
                    <span className="text-sm font-bold text-gray-900 min-w-[50px] text-right">
                      {percentage}%
                    </span>
                  </div>
                </div>
                <div className="relative w-full bg-gray-100 rounded-full h-3 overflow-hidden">
                  <div
                    className={`h-3 rounded-full transition-all duration-500 ${
                      index === 0 && candidate.vote_count > 0
                        ? 'bg-gradient-to-r from-amber-400 to-amber-500'
                        : 'bg-gradient-to-r from-blue-500 to-blue-600'
                    }`}
                    style={{ width: `${barWidth}%` }}
                  ></div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {winner && winner.vote_count > 0 && (
        <div className="bg-gradient-to-r from-amber-50 to-yellow-50 border-2 border-amber-300 rounded-2xl p-8 text-center">
          <Award className="w-16 h-16 text-amber-500 mx-auto mb-4" />
          <h3 className="text-2xl font-bold text-gray-900 mb-2">Current Leader</h3>
          <p className="text-xl text-gray-700 font-semibold">{winner.name}</p>
          <p className="text-sm text-gray-600 mt-2">
            Leading with {winner.vote_count} votes ({((winner.vote_count / totalVotes) * 100).toFixed(1)}%)
          </p>
        </div>
      )}
    </div>
  );
}
