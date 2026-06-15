import React, { useState } from 'react';
import { MessageSquare, ThumbsUp, MessageCircle, Eye, TrendingUp, Plus, Search, Filter, Star, Flame, Award, Users, ChevronRight } from 'lucide-react';

const CommunityForumPage = () => {
    const [selectedCategory, setSelectedCategory] = useState('all');
    const [sortBy, setSortBy] = useState('trending');

    const categories = [
        { id: 'all', name: 'All Topics', icon: '🌍', color: 'from-purple-500 to-pink-500' },
        { id: 'tech', name: 'Technology', icon: '💻', color: 'from-blue-500 to-cyan-500' },
        { id: 'music', name: 'Music & Arts', icon: '🎵', color: 'from-pink-500 to-rose-500' },
        { id: 'business', name: 'Business', icon: '💼', color: 'from-green-500 to-emerald-500' },
        { id: 'fitness', name: 'Health & Fitness', icon: '💪', color: 'from-orange-500 to-red-500' },
        { id: 'language', name: 'Languages', icon: '🌐', color: 'from-indigo-500 to-purple-500' }
    ];

    const discussions = [
        {
            id: 1,
            title: "Best practices for teaching React to beginners?",
            author: {
                name: "Alex Kim",
                avatar: "AK",
                color: "from-blue-400 via-cyan-500 to-teal-500",
                badge: "Expert"
            },
            category: 'tech',
            content: "I've been teaching React for a while now, and I'm curious what approaches work best for complete beginners...",
            likes: 45,
            replies: 23,
            views: 892,
            timeAgo: "2 hours ago",
            trending: true,
            tags: ['React', 'Teaching', 'Web Development']
        },
        {
            id: 2,
            title: "How do you stay motivated during long learning journeys?",
            author: {
                name: "Sarah Chen",
                avatar: "SC",
                color: "from-purple-400 via-pink-500 to-rose-500",
                badge: "Top Teacher"
            },
            category: 'all',
            content: "Learning guitar has been challenging. What strategies do you use to maintain motivation?",
            likes: 67,
            replies: 34,
            views: 1245,
            timeAgo: "5 hours ago",
            trending: true,
            tags: ['Motivation', 'Learning', 'Tips']
        },
        {
            id: 3,
            title: "Effective techniques for learning a new language quickly",
            author: {
                name: "Emma Rodriguez",
                avatar: "ER",
                color: "from-green-400 via-emerald-500 to-teal-500",
                badge: "Polyglot"
            },
            category: 'language',
            content: "I've learned 5 languages using these methods. Happy to share what worked for me!",
            likes: 89,
            replies: 56,
            views: 2103,
            timeAgo: "1 day ago",
            trending: true,
            tags: ['Languages', 'Learning Methods', 'Tips']
        },
        {
            id: 4,
            title: "Music theory resources for self-learners?",
            author: {
                name: "Marcus Johnson",
                avatar: "MJ",
                color: "from-pink-400 via-rose-500 to-red-500",
                badge: "Music Pro"
            },
            category: 'music',
            content: "Looking for comprehensive music theory resources that are beginner-friendly...",
            likes: 34,
            replies: 18,
            views: 567,
            timeAgo: "3 hours ago",
            trending: false,
            tags: ['Music Theory', 'Resources', 'Self-Learning']
        },
        {
            id: 5,
            title: "Starting a side business while learning new skills",
            author: {
                name: "Lisa Wang",
                avatar: "LW",
                color: "from-yellow-400 via-orange-500 to-red-500",
                badge: "Entrepreneur"
            },
            category: 'business',
            content: "Has anyone successfully monetized their skill swap journey? Share your stories!",
            likes: 52,
            replies: 29,
            views: 945,
            timeAgo: "6 hours ago",
            trending: false,
            tags: ['Business', 'Entrepreneurship', 'Monetization']
        },
        {
            id: 6,
            title: "Balancing fitness training with a busy schedule",
            author: {
                name: "Jordan Taylor",
                avatar: "JT",
                color: "from-orange-400 via-red-500 to-pink-500",
                badge: "Fitness Coach"
            },
            category: 'fitness',
            content: "Tips for maintaining a consistent workout routine when you're learning new skills...",
            likes: 41,
            replies: 22,
            views: 678,
            timeAgo: "8 hours ago",
            trending: false,
            tags: ['Fitness', 'Time Management', 'Balance']
        }
    ];

    const filteredDiscussions = selectedCategory === 'all'
        ? discussions
        : discussions.filter(d => d.category === selectedCategory);

    const sortedDiscussions = [...filteredDiscussions].sort((a, b) => {
        if (sortBy === 'trending') return b.likes - a.likes;
        if (sortBy === 'recent') return 0; // Already sorted by time
        if (sortBy === 'popular') return b.views - a.views;
        return 0;
    });

    return (
        <div className="space-y-8">
            {/* Header */}
            <div className="relative group">
                <div className="absolute inset-0 bg-gradient-to-r from-purple-600 via-pink-600 to-cyan-600 rounded-3xl blur-3xl opacity-30 group-hover:opacity-50 transition-all animate-pulse"></div>
                <div className="relative bg-gradient-to-br from-purple-500/20 to-pink-500/20 backdrop-blur-2xl rounded-3xl p-8 border-2 border-purple-400/30">
                    <div className="flex items-center justify-between flex-wrap gap-6">
                        <div className="flex items-center gap-4">
                            <div className="relative">
                                <div className="absolute inset-0 bg-gradient-to-r from-purple-600 to-pink-600 rounded-3xl blur-2xl opacity-75 animate-pulse"></div>
                                <div className="relative p-5 bg-gradient-to-r from-purple-600 to-pink-600 rounded-3xl shadow-2xl">
                                    <MessageSquare className="text-white" size={48} />
                                </div>
                            </div>
                            <div>
                                <h1 className="text-5xl font-black bg-gradient-to-r from-purple-400 via-pink-400 to-cyan-400 bg-clip-text text-transparent mb-2">
                                    Community Forum
                                </h1>
                                <p className="text-purple-200 font-bold text-lg">Connect, discuss, and learn together</p>
                            </div>
                        </div>

                        {/* New Discussion Button */}
                        <button className="relative px-8 py-4 bg-gradient-to-r from-purple-600 via-pink-600 to-cyan-600 text-white rounded-2xl font-black hover:shadow-2xl transition-all transform hover:scale-110 text-lg overflow-hidden group/btn">
                            <div className="absolute inset-0 bg-gradient-to-r from-white/0 via-white/30 to-white/0 transform -translate-x-full group-hover/btn:translate-x-full transition-transform duration-1000"></div>
                            <span className="relative flex items-center gap-2">
                                <Plus size={24} />
                                New Discussion
                            </span>
                        </button>
                    </div>
                </div>
            </div>

            {/* Search & Filters */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Search */}
                <div className="relative group">
                    <div className="absolute inset-0 bg-gradient-to-r from-blue-500 to-cyan-500 rounded-2xl blur-xl opacity-30 group-hover:opacity-50 transition-all"></div>
                    <div className="relative flex items-center">
                        <Search className="absolute left-6 text-purple-300 group-hover:scale-125 transition-all" size={24} />
                        <input
                            type="text"
                            placeholder="Search discussions..."
                            className="w-full pl-16 pr-6 py-5 bg-gradient-to-r from-white/10 to-white/5 backdrop-blur-2xl rounded-2xl border-2 border-white/20 focus:outline-none focus:ring-4 focus:ring-purple-500/50 focus:border-purple-400 text-lg text-white placeholder-purple-300 shadow-xl font-semibold transition-all"
                        />
                    </div>
                </div>

                {/* Sort */}
                <div className="flex gap-3">
                    {['trending', 'recent', 'popular'].map((sort) => (
                        <button
                            key={sort}
                            onClick={() => setSortBy(sort)}
                            className={`relative flex-1 px-6 py-5 rounded-2xl font-bold transition-all transform hover:scale-105 ${sortBy === sort
                                    ? 'bg-gradient-to-r from-purple-600 to-pink-600 text-white shadow-xl'
                                    : 'bg-white/10 backdrop-blur-md text-white hover:bg-white/20 border-2 border-white/10'
                                }`}
                        >
                            {sortBy === sort && (
                                <div className="absolute inset-0 bg-gradient-to-r from-purple-600 to-pink-600 rounded-2xl blur-xl opacity-75 animate-pulse"></div>
                            )}
                            <span className="relative capitalize flex items-center justify-center gap-2">
                                {sort === 'trending' && <TrendingUp size={18} />}
                                {sort === 'recent' && <MessageCircle size={18} />}
                                {sort === 'popular' && <Eye size={18} />}
                                {sort}
                            </span>
                        </button>
                    ))}
                </div>
            </div>

            {/* Categories */}
            <div className="flex gap-3 overflow-x-auto pb-2 scrollbar-hide">
                {categories.map((cat, idx) => (
                    <button
                        key={cat.id}
                        onClick={() => setSelectedCategory(cat.id)}
                        className={`relative px-6 py-4 rounded-2xl font-bold transition-all transform hover:scale-110 flex items-center gap-2 flex-shrink-0 whitespace-nowrap ${selectedCategory === cat.id
                                ? `bg-gradient-to-r ${cat.color} text-white shadow-2xl`
                                : 'bg-white/10 backdrop-blur-md text-white hover:bg-white/20 border-2 border-white/10'
                            }`}
                    >
                        {selectedCategory === cat.id && (
                            <div className={`absolute inset-0 bg-gradient-to-r ${cat.color} rounded-2xl blur-xl opacity-75 animate-pulse`}></div>
                        )}
                        <span className="relative text-2xl">{cat.icon}</span>
                        <span className="relative">{cat.name}</span>
                    </button>
                ))}
            </div>

            {/* Discussions List */}
            <div className="space-y-4">
                {sortedDiscussions.map((discussion, idx) => (
                    <div
                        key={discussion.id}
                        className="group relative animate-fadeInUp cursor-pointer"
                        style={{ animationDelay: `${idx * 0.05}s` }}
                    >
                        <div className={`absolute inset-0 bg-gradient-to-r ${discussion.author.color} rounded-3xl blur-2xl opacity-0 group-hover:opacity-40 transition-all duration-500`}></div>

                        <div className="relative bg-gradient-to-br from-white/10 to-white/5 backdrop-blur-2xl rounded-3xl p-6 border-2 border-white/20 hover:border-white/40 transition-all">
                            <div className="flex items-start gap-6">
                                {/* Author Avatar */}
                                <div className="relative flex-shrink-0">
                                    <div className={`absolute inset-0 bg-gradient-to-br ${discussion.author.color} rounded-2xl blur-xl opacity-75`}></div>
                                    <div className={`relative w-16 h-16 bg-gradient-to-br ${discussion.author.color} rounded-2xl flex items-center justify-center text-white font-black text-xl shadow-2xl transform group-hover:scale-110 group-hover:rotate-12 transition-all`}>
                                        {discussion.author.avatar}
                                    </div>
                                </div>

                                {/* Content */}
                                <div className="flex-1 min-w-0">
                                    {/* Header */}
                                    <div className="flex items-start justify-between gap-4 mb-3">
                                        <div className="flex-1">
                                            <div className="flex items-center gap-3 mb-2">
                                                <h3 className="text-2xl font-black text-white group-hover:text-transparent group-hover:bg-gradient-to-r group-hover:from-purple-400 group-hover:to-pink-400 group-hover:bg-clip-text transition-all">
                                                    {discussion.title}
                                                </h3>
                                                {discussion.trending && (
                                                    <div className="relative">
                                                        <div className="absolute inset-0 bg-gradient-to-r from-orange-500 to-red-500 rounded-lg blur-md animate-pulse"></div>
                                                        <div className="relative px-3 py-1 bg-gradient-to-r from-orange-500 to-red-500 rounded-lg flex items-center gap-1">
                                                            <Flame size={14} className="text-white" />
                                                            <span className="text-white text-xs font-black">TRENDING</span>
                                                        </div>
                                                    </div>
                                                )}
                                            </div>
                                            <div className="flex items-center gap-3 mb-2">
                                                <span className="text-purple-200 font-bold">{discussion.author.name}</span>
                                                <span className={`px-3 py-1 bg-gradient-to-r ${discussion.author.color} rounded-lg text-white text-xs font-black`}>
                                                    {discussion.author.badge}
                                                </span>
                                                <span className="text-purple-300 text-sm font-bold">{discussion.timeAgo}</span>
                                            </div>
                                        </div>
                                    </div>

                                    {/* Preview */}
                                    <p className="text-purple-200 mb-4 leading-relaxed font-medium">{discussion.content}</p>

                                    {/* Tags */}
                                    <div className="flex flex-wrap gap-2 mb-4">
                                        {discussion.tags.map((tag, i) => (
                                            <span
                                                key={i}
                                                className="px-3 py-1.5 bg-white/10 backdrop-blur-md text-purple-300 rounded-lg text-xs font-bold border border-white/20 hover:bg-white/20 transition-all cursor-pointer"
                                            >
                                                #{tag}
                                            </span>
                                        ))}
                                    </div>

                                    {/* Stats & Actions */}
                                    <div className="flex items-center justify-between flex-wrap gap-4">
                                        <div className="flex items-center gap-6">
                                            <button className="flex items-center gap-2 text-purple-300 hover:text-pink-400 transition-all group/like">
                                                <ThumbsUp size={20} className="group-hover/like:scale-125 transition-all" />
                                                <span className="font-black">{discussion.likes}</span>
                                            </button>
                                            <div className="flex items-center gap-2 text-purple-300">
                                                <MessageCircle size={20} />
                                                <span className="font-black">{discussion.replies}</span>
                                            </div>
                                            <div className="flex items-center gap-2 text-purple-300">
                                                <Eye size={20} />
                                                <span className="font-black">{discussion.views}</span>
                                            </div>
                                        </div>

                                        <button className="relative px-6 py-3 bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-500 hover:to-pink-500 text-white rounded-xl font-bold transition-all transform hover:scale-110 flex items-center gap-2 overflow-hidden group/btn">
                                            <div className="absolute inset-0 bg-gradient-to-r from-white/0 via-white/30 to-white/0 transform -translate-x-full group-hover/btn:translate-x-full transition-transform duration-1000"></div>
                                            <span className="relative flex items-center gap-2">
                                                View Discussion
                                                <ChevronRight size={18} />
                                            </span>
                                        </button>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                ))}
            </div>

            {/* Load More */}
            <div className="text-center">
                <button className="relative px-12 py-5 bg-gradient-to-r from-white/10 to-white/5 backdrop-blur-md hover:from-white/20 hover:to-white/10 text-white rounded-2xl font-black transition-all transform hover:scale-110 border-2 border-white/20 text-lg overflow-hidden group">
                    <div className="absolute inset-0 bg-gradient-to-r from-white/0 via-white/20 to-white/0 transform -translate-x-full group-hover:translate-x-full transition-transform duration-1000"></div>
                    <span className="relative">Load More Discussions</span>
                </button>
            </div>
        </div>
    );
};

export default CommunityForumPage;
