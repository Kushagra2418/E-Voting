import { User, CheckCircle2 } from 'lucide-react';
import { Candidate } from '../lib/store';

interface CandidateCardProps {
  candidate: Candidate;
  selected: boolean;
  onSelect: (candidateId: string) => void;
  disabled: boolean;
  totalVotes: number;
}

export default function CandidateCard({
  candidate,
  selected,
  onSelect,
  disabled,
  totalVotes
}: CandidateCardProps) {
  const votePercentage = totalVotes > 0
    ? ((candidate.vote_count / totalVotes) * 100).toFixed(1)
    : '0.0';

  return (
    <button
      onClick={() => !disabled && onSelect(candidate.id)}
      disabled={disabled}
      className={`relative w-full p-6 rounded-2xl border-2 transition-all transform hover:scale-[1.02] ${
        selected
          ? 'border-blue-500 bg-blue-50 shadow-lg shadow-blue-500/20'
          : 'border-gray-200 bg-white hover:border-blue-300 hover:shadow-md'
      } ${disabled ? 'opacity-60 cursor-not-allowed hover:scale-100' : 'cursor-pointer'}`}
    >
      {selected && (
        <div className="absolute top-4 right-4">
          <CheckCircle2 className="w-6 h-6 text-blue-600" />
        </div>
      )}

      <div className="flex flex-col items-center text-center">
        <div className={`w-24 h-24 rounded-full flex items-center justify-center mb-4 ${
          selected ? 'bg-blue-100' : 'bg-gradient-to-br from-gray-100 to-gray-200'
        }`}>
          <User className={`w-12 h-12 ${selected ? 'text-blue-600' : 'text-gray-600'}`} />
        </div>

        <h3 className="text-xl font-bold text-gray-900 mb-2">{candidate.name}</h3>
        <p className="text-sm text-gray-600 mb-4 line-clamp-3">{candidate.description}</p>

        <div className="w-full mt-2">
          <div className="flex justify-between items-center mb-2">
            <span className="text-xs font-medium text-gray-600">Votes</span>
            <span className="text-xs font-bold text-gray-900">
              {candidate.vote_count} ({votePercentage}%)
            </span>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-2 overflow-hidden">
            <div
              className="bg-gradient-to-r from-blue-500 to-blue-600 h-2 rounded-full transition-all duration-500"
              style={{ width: `${votePercentage}%` }}
            ></div>
          </div>
        </div>
      </div>
    </button>
  );
}
