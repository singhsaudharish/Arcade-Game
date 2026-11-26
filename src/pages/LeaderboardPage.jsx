
import React from "react";
import { Trophy, Medal, Crown, Gamepad2 } from "lucide-react";

const LeaderboardPage = () => {
  const players = [
    { rank: 1, name: "NEON_MASTER", level: 25, xp: 12500, icon: "👑" },
    { rank: 2, name: "CYBER_NINJA", level: 21, xp: 10800, icon: "🥈" },
    { rank: 3, name: "SHADOW_GAMER", level: 18, xp: 9200, icon: "🥉" },
    { rank: 4, name: "PIXEL_HUNTER", level: 15, xp: 7800, icon: "🎮" },
    { rank: 5, name: "ARCADE_KING", level: 12, xp: 6500, icon: "⚡" },
  ];

  return (
    <div className="min-h-screen px-4 py-16">
      <div className="max-w-5xl mx-auto">

        <div className="text-center mb-12">
          <Trophy className="w-16 h-16 mx-auto text-yellow-400 mb-4" />

          <h1 className="font-orbitron text-3xl md:text-5xl font-black text-white">
            GLOBAL <span className="text-neon-cyan">LEADERBOARD</span>
          </h1>

          <p className="text-gray-400 mt-3">
            The ultimate champions of ARCADE ZONE.
          </p>
        </div>

        <div className="glass-cyber border border-cyber-border rounded-2xl p-5 md:p-8">
          <div className="flex items-center gap-2 mb-6">
            <Medal className="text-neon-cyan" />
            <h2 className="font-orbitron text-lg font-bold text-white">
              TOP PLAYERS
            </h2>
          </div>

          <div className="space-y-3">
            {players.map((player) => (
              <div
                key={player.rank}
                className="flex items-center gap-3 md:gap-5 p-4 rounded-xl bg-cyber-navy/70 border border-cyber-border hover:border-neon-cyan transition"
              >
                <span className="font-orbitron font-black text-lg text-neon-cyan w-7">
                  #{player.rank}
                </span>

                <span className="text-2xl">{player.icon}</span>

                <div className="flex-1 min-w-0">
                  <h3 className="font-orbitron font-bold text-white text-sm truncate">
                    {player.name}
                  </h3>
                  <p className="text-xs text-gray-400">
                    Level {player.level}
                  </p>
                </div>

                <div className="text-right">
                  <p className="text-neon-green font-bold">
                    {player.xp.toLocaleString()} XP
                  </p>
                  <p className="text-xs text-gray-500">Total XP</p>
                </div>

                {player.rank === 1 && (
                  <Crown className="hidden sm:block text-yellow-400 w-6 h-6" />
                )}
              </div>
            ))}
          </div>

          <div className="mt-6 text-center text-xs text-gray-500">
            <Gamepad2 className="inline w-4 h-4 mr-1" />
            Demo leaderboard — sample player data
          </div>
        </div>
      </div>
    </div>
  );
};

export default LeaderboardPage;
