import React, { useState } from 'react';
import { Trophy, Crown, Medal, Star, TrendingUp, Flame, Zap, Award, Target, Users } from 'lucide-react';

const LeaderboardPage = () => {
    const [timeFilter, setTimeFilter] = useState('week');

    const leaderboardData = [
        {
            rank: 1,
            name: "Alex Thompson",
            avatar: "AT",
            color: "from-yellow-400 via-orange-500 to-red-500",
            points: 12450,
            swaps: 45,
            rating: 5.0,
            streak: 28,
            badge: "Legend",
            change: "+2"
        },
        {
            rank: 2,
            name: "Sarah Chen",
            avatar: "SC",
            color: "from-purple-400 via-pink-500 to-rose-500",
            points: 11200,
            swaps: 38,
            rating: 4.9,
            streak: 21,
            badge: "Master",
            change: "0"
        },
        {
            rank: 3,
            name: "Marcus Johnson",
            avatar: "MJ",
            color: "from-blue-400 via-cyan-500 to-teal-500",
            points: 10800,
            swaps: 42,
            rating: 5.0,
            streak: 19,
            badge: "Expert",
            change: "+1"
        },
        {
            rank: 4,
            name: "Emma Rodriguez",
            avatar: "ER",
            color: "from-green-400 via-emerald-500 to-teal-500",
            points: 9500,
            swaps: 35,
            rating: 4.8,
            streak: 15,
            badge: "Pro",
            change: "-1"
        },
        {
            rank: 5,
            name: "David Park",
            avatar: "DP",
            color: "from-indigo-400 via-purple-500 to-pink-500",
            points: 8900,
            swaps: 31,
            rating: 4.9,
            streak: 12,
            badge: "Pro",
            change: "+3"
        },
        {
            rank: 6,
            name: "Lisa Wang",
            avatar: "LW",
            color: "from-pink-400 via-rose-500 to-red-500",
            points: 8200,
            swaps: 28,
            rating: 4.7,
            streak: 10,
            badge: "Advanced",
            change: "0"
        },
        {
            rank: 7,
            name: "Jordan Taylor",
            avatar: "JT",
            color: "from-cyan-400 via-blue-500 to-indigo-500",
            points: 7800,
            swaps: 26,
            rating: 4.8,
            streak: 8,
            badge: "Advanced",
            change: "+2"
        },
        {
            rank: 8,
            name: "You",
            avatar: "Y",
            color: "from-purple-500 via-pink-500 to-cyan-500",
            points: 7200,
            swaps: 24,
            rating: 4.6,
            streak: 12,
            badge: "Rising Star",
            change: "+1",
            isCurrentUser: true
        }
    ];

    const getRankIcon = (rank) => {
        switch (rank) {
            case 1:
                return <Crown className="text-yellow-400 animate-bounce" size={32} fill="currentColor" />;
            case 2:
                return <Medal className="text-gray-300" size={28} />;
            case 3:
                return <Medal className="text-orange-400" size={28} />;
            default:
                return <span className="text-2xl font-black text-purple-300">#{rank}</span>;
        }
    };

    return (
        <div className="space-y-8">
            {/* Header */}
            <div className="relative group">
                <div className="absolute inset-0 bg-gradient-to-r from-yellow-500 via-orange-500 to-red-500 rounded-3xl blur-3xl opacity-30 group-hover:opacity-50 transition-all animate-pulse"></div>
                <div className="relative bg-gradient-to-br from-yellow-500/20 to-orange-500/20 backdrop-blur-2xl rounded-3xl p-8 border-2 border-yellow-400/30">
                    <div className="flex items-center justify-between flex-wrap gap-6">
                        <div className="flex items-center gap-4">
                            <div className="relative">
                                <div className="absolute inset-0 bg-gradient-to-r from-yellow-500 to-orange-500 rounded-3xl blur-2xl opacity-75 animate-pulse"></div>
                                <div className="relative p-5 bg-gradient-to-r from-yellow-500 to-orange-500 rounded-3xl shadow-2xl">
                                    <Trophy className="text-white" size={48} />
                                </div>
                            </div>
                            <div>
                                <h1 className="text-5xl font-black bg-gradient-to-r from-yellow-400 via-orange-400 to-red-400 bg-clip-text text-transparent mb-2">
                                    Leaderboard
                                </h1>
                                <p className="text-purple-200 font-bold text-lg">Compete with the best skill swappers!</p>
                            </div>
                        </div>

                        {/* Time Filter */}
                        <div className="flex gap-3">
                            {['week', 'month', 'all-time'].map((filter) => (
                                <button
                                    key={filter}
                                    onClick={() => setTimeFilter(filter)}
                                    className={`relative px-6 py-3 rounded-xl font-bold transition-all transform hover:scale-110 ${timeFilter === filter
                                            ? 'bg-gradient-to-r from-yellow-600 to-orange-600 text-white shadow-xl'
                                            : 'bg-white/10 backdrop-blur-md text-white hover:bg-white/20 border-2 border-white/10'
                                        }`}
                                >
                                    {timeFilter === filter && (
                                        <div className="absolute inset-0 bg-gradient-to-r from-yellow-600 to-orange-600 rounded-xl blur-xl opacity-75 animate-pulse"></div>
                                    )}
                                    <span className="relative capitalize">{filter.replace('-', ' ')}</span>
                                </button>
                            ))}
                        </div>
                    </div>
                </div>
            </div>

            {/* Top 3 Podium */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                {leaderboardData.slice(0, 3).map((user, idx) => {
                    const heights = ['h-80', 'h-72', 'h-64'];
                    const orders = [1, 0, 2]; // 2nd, 1st, 3rd
                    const actualIdx = orders.indexOf(idx);

                    return (
                        <div
                            key={user.rank}
                            className={`${idx === 1 ? 'md:order-1' : idx === 0 ? 'md:order-2' : 'md:order-3'} animate-fadeInUp`}
                            style={{ animationDelay: `${idx * 0.1}s` }}
                        >
                            <div className="relative group">
                                <div className={`absolute inset-0 bg-gradient-to-r ${user.color} rounded-3xl blur-3xl opacity-50 group-hover:opacity-75 transition-all animate-pulse`}></div>
                                <div className={`relative bg-gradient-to-br from-white/15 to-white/5 backdrop-blur-2xl rounded-3xl p-6 border-2 border-white/30 ${heights[actualIdx]} flex flex-col items-center justify-center transform hover:scale-105 transition-all`}>
                                    {/* Rank Badge */}
                                    <div className="absolute -top-4 left-1/2 transform -translate-x-1/2">
                                        <div className={`relative p-3 bg-gradient-to-r ${user.color} rounded-2xl shadow-2xl`}>
                                            {getRankIcon(user.rank)}
                                        </div>
                                    </div>

                                    {/* Avatar */}
                                    <div className="relative mt-8 mb-4">
                                        <div className={`absolute inset-0 bg-gradient-to-br ${user.color} rounded-3xl blur-2xl opacity-75 animate-pulse`}></div>
                                        <div className={`relative w-24 h-24 bg-gradient-to-br ${user.color} rounded-3xl flex items-center justify-center text-white font-black text-3xl shadow-2xl transform group-hover:scale-110 group-hover:rotate-12 transition-all`}>
                                            {user.avatar}
                                        </div>
                                    </div>

                                    <h3 className="text-2xl font-black text-white mb-2">{user.name}</h3>
                                    <div className={`px-4 py-2 bg-gradient-to-r ${user.color} rounded-xl mb-4`}>
                                        <span className="text-white font-black text-sm">{user.badge}</span>
                                    </div>

                                    {/* Stats */}
                                    <div className="w-full space-y-3">
                                        <div className="flex items-center justify-between bg-white/10 backdrop-blur-md rounded-xl px-4 py-3">
                                            <span className="text-purple-300 font-bold text-sm flex items-center gap-2">
                                                <Zap size={16} className="text-yellow-400" />
                                                Points
                                            </span>
                                            <span className="text-white font-black text-lg">{user.points.toLocaleString()}</span>
                                        </div>
                                        <div className="flex items-center justify-between bg-white/10 backdrop-blur-md rounded-xl px-4 py-3">
                                            <span className="text-purple-300 font-bold text-sm flex items-center gap-2">
                                                <Flame size={16} className="text-orange-400" />
                                                Streak
                                            </span>
                                            <span className="text-white font-black">{user.streak} days</span>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    );
                })}
            </div>

            {/* Full Leaderboard */}
            <div className="relative group">
                <div className="absolute inset-0 bg-gradient-to-r from-purple-600 to-pink-600 rounded-3xl blur-3xl opacity-20 group-hover:opacity-30 transition-all"></div>
                <div className="relative bg-gradient-to-br from-white/10 to-white/5 backdrop-blur-2xl rounded-3xl border-2 border-white/20 overflow-hidden">
                    <div className="p-6 bg-gradient-to-r from-white/10 to-white/5 border-b-2 border-white/20">
                        <h2 className="text-2xl font-black text-white flex items-center gap-3">
                            <Users className="text-purple-400" />
                            All Rankings
                        </h2>
                    </div>

                    <div className="divide-y-2 divide-white/10">
                        {leaderboardData.map((user, idx) => (
                            <div
                                key={user.rank}
                                className={`p-6 hover:bg-white/10 transition-all animate-fadeInUp ${user.isCurrentUser ? 'bg-gradient-to-r from-purple-500/20 to-pink-500/20 border-l-4 border-purple-400' : ''
                                    }`}
                                style={{ animationDelay: `${idx * 0.05}s` }}
                            >
                                <div className="flex items-center justify-between flex-wrap gap-4">
                                    <div className="flex items-center gap-6 flex-1">
                                        {/* Rank */}
                                        <div className="w-16 text-center">
                                            {getRankIcon(user.rank)}
                                        </div>

                                        {/* Avatar & Info */}
                                        <div className="flex items-center gap-4 flex-1">
                                            <div className="relative">
                                                <div className={`absolute inset-0 bg-gradient-to-br ${user.color} rounded-2xl blur-xl opacity-75`}></div>
                                                <div className={`relative w-16 h-16 bg-gradient-to-br ${user.color} rounded-2xl flex items-center justify-center text-white font-black text-xl shadow-2xl`}>
                                                    {user.avatar}
                                                </div>
                                            </div>
                                            <div>
                                                <h3 className="text-xl font-black text-white mb-1 flex items-center gap-2">
                                                    {user.name}
                                                    {user.isCurrentUser && (
                                                        <span className="px-3 py-1 bg-gradient-to-r from-purple-600 to-pink-600 rounded-lg text-xs">YOU</span>
                                                    )}
                                                </h3>
                                                <div className="flex items-center gap-3">
                                                    <span className={`px-3 py-1 bg-gradient-to-r ${user.color} rounded-lg text-white text-xs font-black`}>
                                                        {user.badge}
                                                    </span>
                                                    <div className="flex items-center gap-1">
                                                        <Star className="text-yellow-400 fill-yellow-400" size={14} />
                                                        <span className="text-yellow-400 font-bold text-sm">{user.rating}</span>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    </div>

                                    {/* Stats */}
                                    <div className="flex items-center gap-8">
                                        <div className="text-center">
                                            <div className="flex items-center gap-2 mb-1">
                                                <Zap className="text-yellow-400" size={18} />
                                                <span className="text-2xl font-black text-white">{user.points.toLocaleString()}</span>
                                            </div>
                                            <span className="text-xs text-purple-300 font-bold">Points</span>
                                        </div>
                                        <div className="text-center">
                                            <div className="flex items-center gap-2 mb-1">
                                                <Target className="text-green-400" size={18} />
                                                <span className="text-2xl font-black text-white">{user.swaps}</span>
                                            </div>
                                            <span className="text-xs text-purple-300 font-bold">Swaps</span>
                                        </div>
                                        <div className="text-center">
                                            <div className="flex items-center gap-2 mb-1">
                                                <Flame className="text-orange-400" size={18} />
                                                <span className="text-2xl font-black text-white">{user.streak}</span>
                                            </div>
                                            <span className="text-xs text-purple-300 font-bold">Streak</span>
                                        </div>

                                        {/* Rank Change */}
                                        <div className={`px-4 py-2 rounded-xl font-black ${user.change.startsWith('+')
                                                ? 'bg-green-500/20 text-green-400 border-2 border-green-400/30'
                                                : user.change === '0'
                                                    ? 'bg-gray-500/20 text-gray-400 border-2 border-gray-400/30'
                                                    : 'bg-red-500/20 text-red-400 border-2 border-red-400/30'
                                            }`}>
                                            {user.change !== '0' && (user.change.startsWith('+') ? '↑' : '↓')} {user.change}
                                        </div>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default LeaderboardPage;
