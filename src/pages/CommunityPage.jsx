
import React from "react";
import {
  Users,
  MessageCircle,
  Github,
  Youtube,
  Gamepad2,
  Heart,
  Trophy,
  ExternalLink
} from "lucide-react";
import { SITE_CONFIG } from "../config/site";

const CommunityPage = () => {
  const communities = [
    {
      title: "DISCORD COMMUNITY",
      description: "Connect with gamers, discuss games and share your achievements.",
      icon: MessageCircle,
      color: "text-indigo-400",
      border: "hover:border-indigo-400",
      link: SITE_CONFIG.socials.discord
    },
    {
      title: "GITHUB COMMUNITY",
      description: "Explore the project, contribute code and report issues.",
      icon: Github,
      color: "text-white",
      border: "hover:border-white",
      link: SITE_CONFIG.socials.github
    },
    {
      title: "YOUTUBE CHANNEL",
      description: "Watch gaming videos, updates and arcade highlights.",
      icon: Youtube,
      color: "text-red-400",
      border: "hover:border-red-400",
      link: SITE_CONFIG.socials.youtube
    }
  ];

  return (
    <div className="min-h-screen px-4 py-16">
      <div className="max-w-6xl mx-auto">

        {/* Header */}
        <div className="text-center mb-14">
          <Users className="w-16 h-16 mx-auto text-neon-cyan mb-4" />

          <h1 className="font-orbitron text-3xl md:text-5xl font-black text-white">
            ARCADE <span className="text-neon-pink">COMMUNITY</span>
          </h1>

          <p className="text-gray-400 mt-3 max-w-xl mx-auto">
            Meet fellow gamers, share experiences and become part of the ARCADE ZONE universe.
          </p>
        </div>

        {/* Community Stats */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-5 mb-12">
          {[
            { label: "GAMING PLATFORM", value: "ARCADE ZONE", icon: Gamepad2 },
            { label: "COMPETE", value: "PLAY TO WIN", icon: Trophy },
            { label: "COMMUNITY", value: "GAMERS UNITED", icon: Heart }
          ].map((item) => {
            const Icon = item.icon;

            return (
              <div
                key={item.label}
                className="glass-cyber border border-cyber-border rounded-xl p-6 text-center"
              >
                <Icon className="w-8 h-8 mx-auto text-neon-cyan mb-3" />
                <h3 className="font-orbitron font-bold text-white">
                  {item.value}
                </h3>
                <p className="text-xs text-gray-500 mt-2">
                  {item.label}
                </p>
              </div>
            );
          })}
        </div>

        {/* Community Links */}
        <h2 className="font-orbitron text-xl font-bold text-white mb-6">
          JOIN OUR NETWORK
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {communities.map((community) => {
            const Icon = community.icon;

            return (
              <a
                key={community.title}
                href={community.link}
                target="_blank"
                rel="noopener noreferrer"
                className={`glass-cyber border border-cyber-border ${community.border} rounded-2xl p-7 transition duration-300 hover:-translate-y-2`}
              >
                <Icon className={`w-10 h-10 ${community.color} mb-5`} />

                <h3 className="font-orbitron text-lg font-bold text-white mb-3">
                  {community.title}
                </h3>

                <p className="text-sm text-gray-400 leading-relaxed mb-6">
                  {community.description}
                </p>

                <span className="inline-flex items-center gap-2 text-neon-cyan text-xs font-bold">
                  VISIT COMMUNITY
                  <ExternalLink size={15} />
                </span>
              </a>
            );
          })}
        </div>

        {/* Footer Banner */}
        <div className="mt-12 glass-cyber border border-neon-cyan/30 rounded-2xl p-8 text-center">
          <Gamepad2 className="w-10 h-10 text-neon-cyan mx-auto mb-4" />

          <h2 className="font-orbitron text-xl md:text-2xl font-black text-white">
            PLAY. COMPETE. CONNECT.
          </h2>

          <p className="text-gray-400 text-sm mt-3">
            Your next gaming adventure starts here.
          </p>
        </div>

      </div>
    </div>
  );
};

export default CommunityPage;
