export interface Election {
  id: string;
  title: string;
  description: string;
  start_time: string;
  end_time: string;
  is_active: boolean;
  created_at: string;
  created_by: string;
}

export interface Candidate {
  id: string;
  election_id: string;
  name: string;
  description: string;
  image_url: string;
  vote_count: number;
  created_at: string;
}

export interface Vote {
  id: string;
  election_id: string;
  candidate_id: string;
  voter_address: string;
  transaction_hash: string;
  block_number: number;
  timestamp: string;
  verified: boolean;
}

export interface Voter {
  id: string;
  wallet_address: string;
  election_id: string;
  has_voted: boolean;
  registered_at: string;
  voted_at: string | null;
}

const generateId = () => Math.random().toString(36).substring(2, 15);

const SAMPLE_ELECTION: Election = {
  id: 'election-1',
  title: 'Presidential Election 2025',
  description: 'Vote for the next president of the Democratic Alliance. Your vote is secure, transparent, and verifiable on the blockchain.',
  start_time: new Date().toISOString(),
  end_time: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(),
  is_active: true,
  created_at: new Date().toISOString(),
  created_by: '0x0000000000000000000000000000000000000000'
};

const SAMPLE_CANDIDATES: Candidate[] = [
  {
    id: 'candidate-1',
    election_id: 'election-1',
    name: 'Alice Johnson',
    description: 'Experienced leader with 15 years in public service. Focused on transparency, innovation, and inclusive governance.',
    image_url: '',
    vote_count: 0,
    created_at: new Date().toISOString()
  },
  {
    id: 'candidate-2',
    election_id: 'election-1',
    name: 'Bob Martinez',
    description: 'Tech entrepreneur and community organizer. Advocates for digital transformation and youth empowerment.',
    image_url: '',
    vote_count: 0,
    created_at: new Date().toISOString()
  },
  {
    id: 'candidate-3',
    election_id: 'election-1',
    name: 'Carol Chen',
    description: 'Environmental scientist and policy expert. Champions sustainable development and climate action.',
    image_url: '',
    vote_count: 0,
    created_at: new Date().toISOString()
  },
  {
    id: 'candidate-4',
    election_id: 'election-1',
    name: 'David Okonkwo',
    description: 'Human rights lawyer and social justice advocate. Committed to equality, justice, and constitutional rights.',
    image_url: '',
    vote_count: 0,
    created_at: new Date().toISOString()
  }
];

class VotingStore {
  private election: Election = SAMPLE_ELECTION;
  private candidates: Candidate[] = [...SAMPLE_CANDIDATES];
  private votes: Vote[] = [];
  private voters: Voter[] = [];
  private listeners: (() => void)[] = [];

  subscribe(callback: () => void) {
    this.listeners.push(callback);
    return () => {
      this.listeners = this.listeners.filter(l => l !== callback);
    };
  }

  private notify() {
    this.listeners.forEach(listener => listener());
  }

  getElection(): Election {
    return this.election;
  }

  getCandidates(electionId: string): Candidate[] {
    return this.candidates.filter(c => c.election_id === electionId);
  }

  getVotes(electionId: string): Vote[] {
    return this.votes.filter(v => v.election_id === electionId);
  }

  getVoter(walletAddress: string, electionId: string): Voter | null {
    return this.voters.find(v =>
      v.wallet_address === walletAddress && v.election_id === electionId
    ) || null;
  }

  hasVoted(walletAddress: string, electionId: string): boolean {
    const voter = this.getVoter(walletAddress, electionId);
    return voter?.has_voted || false;
  }

  async castVote(
    electionId: string,
    candidateId: string,
    voterAddress: string,
    transactionHash: string,
    blockNumber: number
  ): Promise<void> {
    const existingVoter = this.getVoter(voterAddress, electionId);

    if (existingVoter?.has_voted) {
      throw new Error('Already voted');
    }

    const vote: Vote = {
      id: generateId(),
      election_id: electionId,
      candidate_id: candidateId,
      voter_address: voterAddress,
      transaction_hash: transactionHash,
      block_number: blockNumber,
      timestamp: new Date().toISOString(),
      verified: true
    };

    this.votes.push(vote);

    const candidate = this.candidates.find(c => c.id === candidateId);
    if (candidate) {
      candidate.vote_count++;
    }

    if (existingVoter) {
      existingVoter.has_voted = true;
      existingVoter.voted_at = new Date().toISOString();
    } else {
      this.voters.push({
        id: generateId(),
        wallet_address: voterAddress,
        election_id: electionId,
        has_voted: true,
        registered_at: new Date().toISOString(),
        voted_at: new Date().toISOString()
      });
    }

    this.notify();
  }
}

export const votingStore = new VotingStore();
