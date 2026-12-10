import { Award, CheckCircle2, Gift, Medal, Trophy } from 'lucide-react';
import { useEcoSort } from '../context/EcoSortContext';
import { DEMO_LEADERBOARD } from '../data/demoData';

export function EcoRewardsPage() {
  const {
    totalEcoPoints,
    verifiedPoints,
    demoPoints,
    challenges,
    pointsLedger,
    rewardsCatalog,
    redeemReward,
    advanceSegregationChallenge,
    scans,
    listings,
    reports,
    quizBestScore,
    currentUser,
    navigate,
  } = useEcoSort();

  const badges = [
    {
      name: 'First AI Identification',
      earned: scans.length > 0,
      desc: 'Identified waste with EcoSort AI Scanner',
    },
    {
      name: 'Quiz Achiever',
      earned: (quizBestScore ?? 0) >= 70,
      desc: 'Scored 70%+ on the Recycling Quiz',
    },
    {
      name: 'Circular Giver',
      earned: listings.some((l) => !l.isDemoSeed),
      desc: 'Published a reuse listing on EcoExchange',
    },
    {
      name: 'Civic Steward',
      earned: reports.some((r) => !r.isDemoSeed),
      desc: 'Submitted a community waste report',
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div>
          <h1 className="font-heading text-2xl sm:text-3xl font-bold text-[#174D38]">
            EcoRewards & Challenges
          </h1>
          <p className="text-sm text-[#465E51] mt-1">
            Complete sorting challenges, unlock badges, and explore demo redemption rewards.
          </p>
        </div>
        <button
          type="button"
          onClick={() => navigate('quiz')}
          className="px-4 py-2.5 rounded-xl bg-[#174D38] text-white text-xs sm:text-sm font-semibold cursor-pointer shrink-0"
        >
          Take Recycling Quiz
        </button>
      </div>

      {/* Points Breakdown Banner */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-[#174D38] text-white rounded-2xl p-5">
          <p className="text-xs text-[#A9C8A5] font-medium">Total Eco Points</p>
          <p className="font-heading text-3xl font-bold mt-1 tabular-nums">
            {totalEcoPoints}
          </p>
          <p className="text-[11px] text-[#D7E6D5] mt-1">
            Combined balance across verified & demo entries
          </p>
        </div>
        <div className="bg-white border border-[#DCE5D9] rounded-2xl p-5">
          <p className="text-xs text-[#556B5E] font-medium">Verified Session Activity</p>
          <p className="font-heading text-3xl font-bold text-[#27845A] mt-1 tabular-nums">
            {verifiedPoints}
          </p>
          <p className="text-[11px] text-[#556B5E] mt-1">
            Earned from scans, quizzes & reports this session
          </p>
        </div>
        <div className="bg-white border border-[#DCE5D9] rounded-2xl p-5">
          <p className="text-xs text-[#556B5E] font-medium">Demo Seed / Pending</p>
          <p className="font-heading text-3xl font-bold text-[#174D38] mt-1 tabular-nums">
            {demoPoints}
          </p>
          <p className="text-[11px] text-[#556B5E] mt-1">
            Illustrative baseline points in Demo Mode
          </p>
        </div>
      </div>

      {/* Challenges + Badges */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 bg-white border border-[#DCE5D9] rounded-2xl p-6 space-y-4">
          <h2 className="font-heading text-lg font-bold text-[#174D38]">
            Daily & Weekly Challenges
          </h2>
          <div className="space-y-3.5">
            {challenges.map((ch) => {
              const pct = Math.round((ch.progress / ch.target) * 100);
              return (
                <div
                  key={ch.id}
                  className="p-4 rounded-xl bg-[#F7F8F1] border border-[#DCE5D9] space-y-2.5"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <span className="text-[11px] font-semibold text-[#27845A]">
                        {ch.cadence} · +{ch.pointsReward} pts
                      </span>
                      <h3 className="font-heading text-sm font-bold text-[#174D38]">
                        {ch.title}
                      </h3>
                      <p className="text-xs text-[#465E51] mt-0.5">
                        {ch.description}
                      </p>
                    </div>
                    {ch.completed ? (
                      <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#27845A] shrink-0">
                        <CheckCircle2 className="w-4 h-4" />
                        Done
                      </span>
                    ) : ch.id === 'chg-1' ? (
                      <button
                        type="button"
                        onClick={advanceSegregationChallenge}
                        className="px-3 py-1.5 rounded-lg bg-[#174D38] text-white text-xs font-semibold shrink-0 cursor-pointer"
                      >
                        Log Progress
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() =>
                          navigate(ch.id === 'chg-2' ? 'scanner' : 'quiz')
                        }
                        className="px-3 py-1.5 rounded-lg bg-white border border-[#DCE5D9] text-[#174D38] text-xs font-semibold shrink-0 cursor-pointer"
                      >
                        Go
                      </button>
                    )}
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="flex-1 h-2 rounded-full bg-white border border-[#DCE5D9] overflow-hidden">
                      <div
                        className="h-full bg-[#27845A] transition-all"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                    <span className="text-xs font-semibold text-[#174D38] tabular-nums">
                      {ch.progress}/{ch.target}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Badges & Leaderboard */}
        <div className="lg:col-span-5 space-y-6">
          <div className="bg-white border border-[#DCE5D9] rounded-2xl p-5 space-y-3">
            <h2 className="font-heading text-base font-bold text-[#174D38] flex items-center gap-2">
              <Medal className="w-4 h-4 text-[#27845A]" />
              <span>Achievement Badges</span>
            </h2>
            <div className="grid grid-cols-2 gap-2.5">
              {badges.map((b) => (
                <div
                  key={b.name}
                  className={`p-3 rounded-xl border ${
                    b.earned
                      ? 'bg-[#A9C8A5]/25 border-[#27845A]'
                      : 'bg-[#F7F8F1] border-[#DCE5D9] opacity-65'
                  }`}
                >
                  <p className="text-xs font-bold text-[#174D38]">{b.name}</p>
                  <p className="text-[11px] text-[#465E51] mt-0.5">{b.desc}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-white border border-[#DCE5D9] rounded-2xl p-5 space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="font-heading text-base font-bold text-[#174D38] flex items-center gap-2">
                <Trophy className="w-4 h-4 text-[#27845A]" />
                <span>Community Leaderboard</span>
              </h2>
              <span className="text-[11px] text-[#556B5E]">Demo Peers</span>
            </div>
            <div className="space-y-2">
              {DEMO_LEADERBOARD.map((row) => (
                <div
                  key={row.rank}
                  className="flex items-center justify-between p-2.5 rounded-xl bg-[#F7F8F1] text-xs"
                >
                  <div>
                    <span className="font-bold text-[#174D38] tabular-nums mr-2">
                      #{row.rank}
                    </span>
                    <span className="font-semibold">{row.name}</span>
                  </div>
                  <span className="font-bold text-[#27845A] tabular-nums">
                    {row.points} pts
                  </span>
                </div>
              ))}
              <div className="flex items-center justify-between p-2.5 rounded-xl bg-[#174D38] text-white text-xs">
                <span>You ({currentUser?.name ?? 'Demo User'})</span>
                <span className="font-bold tabular-nums">{totalEcoPoints} pts</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Reward Catalog & Points Ledger */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-6 bg-white border border-[#DCE5D9] rounded-2xl p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-heading text-lg font-bold text-[#174D38] flex items-center gap-2">
              <Gift className="w-5 h-5 text-[#27845A]" />
              <span>Demo Reward Catalog</span>
            </h2>
            <span className="text-xs text-[#556B5E]">Illustrative Demo Rewards</span>
          </div>

          <div className="space-y-3">
            {rewardsCatalog.map((rw) => (
              <div
                key={rw.id}
                className="p-4 rounded-xl bg-[#F7F8F1] border border-[#DCE5D9] flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div>
                  <p className="text-[11px] font-semibold text-[#27845A]">
                    {rw.partner} · {rw.pointsCost} pts
                  </p>
                  <p className="text-sm font-bold text-[#174D38]">{rw.title}</p>
                  <p className="text-xs text-[#465E51] mt-0.5">{rw.description}</p>
                </div>
                <button
                  type="button"
                  disabled={rw.redeemed || totalEcoPoints < rw.pointsCost}
                  onClick={() => redeemReward(rw.id)}
                  className="px-4 py-2 rounded-xl bg-[#174D38] hover:bg-[#27845A] disabled:opacity-45 text-white text-xs font-semibold shrink-0 cursor-pointer"
                >
                  {rw.redeemed ? 'Redeemed' : 'Redeem'}
                </button>
              </div>
            ))}
          </div>
        </div>

        <div className="lg:col-span-6 bg-white border border-[#DCE5D9] rounded-2xl p-6 space-y-4">
          <h2 className="font-heading text-lg font-bold text-[#174D38] flex items-center gap-2">
            <Award className="w-5 h-5 text-[#27845A]" />
            <span>Eco Points Ledger</span>
          </h2>
          <div className="space-y-2 max-h-80 overflow-y-auto">
            {pointsLedger.map((entry) => (
              <div
                key={entry.id}
                className="flex items-center justify-between gap-3 p-3 rounded-xl bg-[#F7F8F1] border border-[#E8EFE6] text-xs"
              >
                <div>
                  <p className="font-semibold text-[#1E3028]">{entry.action}</p>
                  <p className="text-[11px] text-[#556B5E] mt-0.5">
                    Status: {entry.status}
                  </p>
                </div>
                <span
                  className={`font-bold tabular-nums shrink-0 ${
                    entry.points >= 0 ? 'text-[#27845A]' : 'text-rose-700'
                  }`}
                >
                  {entry.points >= 0 ? `+${entry.points}` : entry.points} pts
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
