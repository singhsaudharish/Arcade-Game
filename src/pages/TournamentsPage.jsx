
import React from "react";
import {
  Trophy,
  CalendarDays,
  Users,
  Gamepad2,
  Zap,
  Clock
} from "lucide-react";

const tournaments = [
  {
    id: 1,
    title: "NEON CYBER CHAMPIONSHIP",
    game: "Neon Cyber Runner",
    prize: "5,000 XP",
    players: "128 Players",
    status: "LIVE",
    color: "border-neon-cyan",
    icon: "🏃"
  },
  {
    id: 2,
    title: "SPACE DEFENDER BATTLE",
    game: "Neon Space Defender",
    prize: "3,000 XP",
    players: "64 Players",
    status: "UPCOMING",
    color: "border-neon-purple",
    icon: "🚀"
  },
  {
    id: 3,
    title: "CYBER BRICK CHALLENGE",
    game: "Cyber Brick Breaker",
    prize: "2,000 XP",
    players: "32 Players",
    status: "UPCOMING",
    color: "border-neon-pink",
    icon: "🧱"
  }
];

const TournamentsPage = () => {
  return (
    <div className="min-h-screen px-4 py-16">
      <div className="max-w-6xl mx-auto">

        {/* Header */}
        <div className="text-center mb-14">
          <Trophy className="w-16 h-16 mx-auto text-yellow-400 mb-4" />

          <h1 className="font-orbitron text-3xl md:text-5xl font-black text-white">
            ARCADE <span className="text-neon-purple">TOURNAMENTS</span>
          </h1>

          <p className="text-gray-400 mt-3">
            Compete against players and become an arcade champion.
          </p>
        </div>

        {/* Tournament Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {tournaments.map((tournament) => (
            <div
              key={tournament.id}
              className={`glass-cyber rounded-2xl border ${tournament.color} p-6 hover:-translate-y-2 transition duration-300`}
            >
              <div className="flex justify-between items-center mb-5">
                <span className="text-4xl">{tournament.icon}</span>

                <span
                  className={`text-xs font-bold px-3 py-1 rounded-full ${
                    tournament.status === "LIVE"
                      ? "bg-neon-green/20 text-neon-green"
                      : "bg-neon-purple/20 text-neon-purple"
                  }`}
                >
                  {tournament.status}
                </span>
              </div>

              <h2 className="font-orbitron text-lg font-bold text-white mb-2">
                {tournament.title}
              </h2>

              <p className="text-sm text-gray-400 mb-6">
                {tournament.game}
              </p>

              <div className="space-y-3 border-t border-cyber-border pt-5">
                <div className="flex justify-between text-sm">
                  <span className="text-gray-400 flex items-center gap-2">
                    <Trophy size={15} /> Prize
                  </span>
                  <span className="text-neon-green font-bold">
                    {tournament.prize}
                  </span>
                </div>

                <div className="flex justify-between text-sm">
                  <span className="text-gray-400 flex items-center gap-2">
                    <Users size={15} /> Participants
                  </span>
                  <span className="text-white font-bold">
                    {tournament.players}
                  </span>
                </div>

                <div className="flex justify-between text-sm">
                  <span className="text-gray-400 flex items-center gap-2">
                    <CalendarDays size={15} /> Schedule
                  </span>
                  <span className="text-white">Coming Soon</span>
                </div>
              </div>

              <button
                type="button"
                disabled
                className="w-full mt-6 py-3 rounded-lg bg-neon-cyan/10 border border-neon-cyan/40 text-neon-cyan font-orbitron text-xs font-bold opacity-70 cursor-not-allowed"
              >
                <Clock className="inline w-4 h-4 mr-2" />
                REGISTRATION COMING SOON
              </button>
            </div>
          ))}
        </div>

        {/* Bottom Banner */}
        <div className="mt-12 p-7 text-center rounded-2xl glass-cyber border border-cyber-border">
          <Zap className="w-8 h-8 mx-auto text-neon-cyan mb-3" />

          <h2 className="font-orbitron text-xl font-bold text-white">
            READY TO COMPETE?
          </h2>

          <p className="text-gray-400 text-sm mt-2">
            More exciting tournaments are coming to ARCADE ZONE.
          </p>
        </div>

      </div>
    </div>
  );
};

export default TournamentsPage;
