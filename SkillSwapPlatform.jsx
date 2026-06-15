import React, { useState, useEffect, useCallback } from 'react';
import { Users, Search, Plus, X, MessageCircle, BookOpen, Award, Star, Calendar, Video, Clock, TrendingUp, Zap, Heart, Check, MapPin, Filter, Trophy, Target, Sparkles, Gift, Bell, Settings, LogOut, ChevronRight, Play, Pause, BarChart3, Globe, Flame, Rocket, PartyPopper, Crown, Brain, ArrowRight, Send, Loader } from 'lucide-react';
import { getUsers } from './src/api/users';
import { getMatches, createMatch } from './src/api/matches';
import { logout as apiLogout } from './src/api/auth';

const SkillSwapPlatform = ({ currentUserData, onLogout }) => {
  const [activeTab, setActiveTab] = useState('browse');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [showMatchModal, setShowMatchModal] = useState(false);
  const [selectedUser, setSelectedUser] = useState(null);
  const [filterMode, setFilterMode] = useState('all');
  const [showProfileMenu, setShowProfileMenu] = useState(false);
  const [animateSuccess, setAnimateSuccess] = useState(false);
  const [hoveredCard, setHoveredCard] = useState(null);
  const [particles, setParticles] = useState([]);
  const [showConfetti, setShowConfetti] = useState(false);
  const [mousePosition, setMousePosition] = useState({ x: 0, y: 0 });

  useEffect(() => {
    const handleMouseMove = (e) => {
      setMousePosition({ x: e.clientX, y: e.clientY });
    };
    window.addEventListener('mousemove', handleMouseMove);
    return () => window.removeEventListener('mousemove', handleMouseMove);
  }, []);

  useEffect(() => {
    // Generate floating particles
    const newParticles = Array.from({ length: 20 }, (_, i) => ({
      id: i,
      x: Math.random() * 100,
      y: Math.random() * 100,
      delay: Math.random() * 5,
      duration: 10 + Math.random() * 20
    }));
    setParticles(newParticles);
  }, []);

  const [users, setUsers] = useState([]);
  const [usersLoading, setUsersLoading] = useState(true);

  // Fetch users from API
  const fetchUsers = useCallback(async () => {
    try {
      setUsersLoading(true);
      const res = await getUsers({ search: searchTerm, category: selectedCategory === 'all' ? 'all' : selectedCategory, filter: filterMode });
      setUsers(res.data || []);
    } catch (err) {
      console.error('Failed to fetch users:', err);
    } finally {
      setUsersLoading(false);
    }
  }, [searchTerm, selectedCategory, filterMode]);

  useEffect(() => {
    const timer = setTimeout(fetchUsers, 300);
    return () => clearTimeout(timer);
  }, [fetchUsers]);

  // Real current user from auth
  const currentUser = {
    name: currentUserData?.name || 'You',
    offering: currentUserData?.skills_offer || [],
    seeking: currentUserData?.skills_want || [],
    swapPoints: currentUserData?.swap_points || 0,
    level: currentUserData?.level || 'New Swapper',
    tier: currentUserData?.tier || 'Bronze',
    nextTier: currentUserData?.tier === 'Bronze' ? 'Silver' : currentUserData?.tier === 'Silver' ? 'Gold' : 'Platinum',
    progressToNext: Math.min(((currentUserData?.swap_points || 0) % 1000) / 10, 100),
  };

  const [matches, setMatches] = useState([]);
  const [matchesLoading, setMatchesLoading] = useState(true);

  // Fetch matches from API
  useEffect(() => {
    getMatches()
      .then(res => setMatches(res.data || []))
      .catch(err => console.error('Failed to fetch matches:', err))
      .finally(() => setMatchesLoading(false));
  }, []);

  const [achievements] = useState([
    { icon: "🎯", title: "First Match", unlocked: true, color: "from-blue-500 to-cyan-500" },
    { icon: "🔥", title: "7 Day Streak", unlocked: true, color: "from-orange-500 to-red-500" },
    { icon: "⭐", title: "5 Star Rating", unlocked: true, color: "from-yellow-500 to-amber-500" },
    { icon: "🏆", title: "10 Swaps Complete", unlocked: false, color: "from-purple-500 to-pink-500" },
    { icon: "💎", title: "Premium Member", unlocked: false, color: "from-cyan-500 to-blue-500" },
    { icon: "🚀", title: "Fast Learner", unlocked: true, color: "from-green-500 to-emerald-500" },
    { icon: "👑", title: "Top Teacher", unlocked: false, color: "from-yellow-500 to-orange-500" },
    { icon: "🌟", title: "Community Star", unlocked: true, color: "from-pink-500 to-purple-500" }
  ]);

  const categories = ['all', '🎵 Music', '💻 Tech', '🎨 Art', '🌍 Language', '💪 Fitness', '💼 Business', '🍳 Cooking'];

  const filteredUsers = users.filter(user => {
    const offer = user.skills_offer || user.offering || [];
    const want = user.skills_want || user.seeking || [];
    const matchesSearch = user.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      offer.some(s => s.toLowerCase().includes(searchTerm.toLowerCase())) ||
      want.some(s => s.toLowerCase().includes(searchTerm.toLowerCase()));

    const matchesCategory = selectedCategory === 'all' ||
      offer.some(s => s.toLowerCase().includes(selectedCategory.toLowerCase().replace(/[^\w\s]/g, ''))) ||
      want.some(s => s.toLowerCase().includes(selectedCategory.toLowerCase().replace(/[^\w\s]/g, '')));

    const matchesFilter = filterMode === 'all' ||
      (filterMode === 'matches' && isMatch(user)) ||
      (filterMode === 'online' && user.online);

    return matchesSearch && matchesCategory && matchesFilter;
  });

  const isMatch = (user) => {
    const offer = user.skills_offer || user.offering || [];
    const want = user.skills_want || user.seeking || [];
    return currentUser.offering.some(skill => want.includes(skill)) &&
      currentUser.seeking.some(skill => offer.includes(skill));
  };

  const handleConnect = (user) => {
    setSelectedUser(user);
    setShowMatchModal(true);
  };

  const confirmMatch = async () => {
    if (selectedUser) {
      try {
        const res = await createMatch(selectedUser.id);
        setMatches(prev => [...prev, {
          id: res.data.id,
          partner_id: selectedUser.id,
          name: selectedUser.name,
          avatar: selectedUser.avatar,
          color: selectedUser.color,
          status: 'active',
          unread_count: 0,
          conversation_id: res.data.conversation_id,
          skills_offer: selectedUser.skills_offer || [],
          skills_want: selectedUser.skills_want || [],
        }]);
        setUsers(prev => prev.map(u => u.id === selectedUser.id ? { ...u, alreadyMatched: true } : u));
      } catch (err) {
        console.error('Match failed:', err);
      }
      setAnimateSuccess(true);
      setShowConfetti(true);
      setTimeout(() => {
        setAnimateSuccess(false);
        setShowConfetti(false);
        setShowMatchModal(false);
        setSelectedUser(null);
      }, 3000);
    }
  };

  const stats = {
    totalSwaps: matches.filter(m => m.status === 'active').length,
    hoursLearned: currentUserData?.completed_swaps ? currentUserData.completed_swaps * 2 : 0,
    hoursTaught: currentUserData?.completed_swaps || 0,
    streak: currentUserData?.streak || 0
  };

  const handleLogout = async () => {
    try { await apiLogout(); } catch (e) { /* ignore */ }
    onLogout();
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-purple-950 to-slate-950 relative overflow-hidden">
      {/* Ultra Dynamic Background */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        {/* Animated Gradient Orbs */}
        <div className="absolute top-0 left-0 w-full h-full">
          <div className="absolute top-1/4 left-1/4 w-[800px] h-[800px] bg-gradient-to-br from-purple-600/30 to-pink-600/30 rounded-full mix-blend-screen filter blur-3xl animate-blob"></div>
          <div className="absolute top-1/3 right-1/4 w-[600px] h-[600px] bg-gradient-to-br from-cyan-600/30 to-blue-600/30 rounded-full mix-blend-screen filter blur-3xl animate-blob animation-delay-2000"></div>
          <div className="absolute bottom-1/4 left-1/2 w-[700px] h-[700px] bg-gradient-to-br from-fuchsia-600/30 to-purple-600/30 rounded-full mix-blend-screen filter blur-3xl animate-blob animation-delay-4000"></div>
        </div>

        {/* Floating Particles */}
        {particles.map(particle => (
          <div
            key={particle.id}
            className="absolute w-2 h-2 bg-white/20 rounded-full animate-float"
            style={{
              left: `${particle.x}%`,
              top: `${particle.y}%`,
              animationDelay: `${particle.delay}s`,
              animationDuration: `${particle.duration}s`
            }}
          />
        ))}

        {/* Grid Pattern */}
        <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iNjAiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+PGRlZnM+PHBhdHRlcm4gaWQ9ImdyaWQiIHdpZHRoPSI2MCIgaGVpZ2h0PSI2MCIgcGF0dGVyblVuaXRzPSJ1c2VyU3BhY2VPblVzZSI+PHBhdGggZD0iTSAxMCAwIEwgMCAwIDAgMTAiIGZpbGw9Im5vbmUiIHN0cm9rZT0id2hpdGUiIHN0cm9rZS1vcGFjaXR5PSIwLjAzIiBzdHJva2Utd2lkdGg9IjEiLz48L3BhdHRlcm4+PC9kZWZzPjxyZWN0IHdpZHRoPSIxMDAlIiBoZWlnaHQ9IjEwMCUiIGZpbGw9InVybCgjZ3JpZCkiLz48L3N2Zz4=')] opacity-50"></div>

        {/* Cursor Glow Effect */}
        <div
          className="absolute w-96 h-96 bg-gradient-to-r from-purple-500/20 to-pink-500/20 rounded-full blur-3xl pointer-events-none transition-all duration-300"
          style={{
            left: `${mousePosition.x - 192}px`,
            top: `${mousePosition.y - 192}px`
          }}
        />
      </div>

      {/* Confetti Effect */}
      {showConfetti && (
        <div className="fixed inset-0 pointer-events-none z-50">
          {Array.from({ length: 50 }).map((_, i) => (
            <div
              key={i}
              className="absolute animate-confetti"
              style={{
                left: `${Math.random() * 100}%`,
                top: '-10%',
                animationDelay: `${Math.random() * 0.5}s`,
                animationDuration: `${2 + Math.random() * 2}s`
              }}
            >
              <div
                className={`w-3 h-3 ${['bg-pink-500', 'bg-purple-500', 'bg-cyan-500', 'bg-yellow-500', 'bg-green-500'][Math.floor(Math.random() * 5)]}`}
                style={{
                  transform: `rotate(${Math.random() * 360}deg)`
                }}
              />
            </div>
          ))}
        </div>
      )}

      {/* Epic Header */}
      <header className="bg-black/30 backdrop-blur-2xl shadow-2xl border-b border-white/10 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="relative group">
                <div className="absolute inset-0 bg-gradient-to-r from-purple-600 via-pink-600 to-cyan-600 rounded-3xl blur-2xl opacity-75 animate-pulse group-hover:opacity-100 transition-all"></div>
                <div className="relative bg-gradient-to-r from-purple-600 via-pink-600 to-cyan-600 p-4 rounded-3xl shadow-2xl transform group-hover:scale-110 transition-all">
                  <Users className="text-white" size={32} />
                </div>
              </div>
              <div>
                <h1 className="text-5xl font-black bg-gradient-to-r from-purple-400 via-pink-400 to-cyan-400 bg-clip-text text-transparent tracking-tight animate-gradient">
                  SkillSwap
                </h1>
                <p className="text-sm text-purple-200 font-semibold flex items-center gap-2">
                  <Sparkles size={14} className="text-yellow-400 animate-pulse" />
                  Trade knowledge • Grow together
                </p>
              </div>
            </div>

            <div className="flex items-center gap-4">
              {/* Level Progress with Epic Design */}
              <div className="hidden md:block relative group">
                <div className="absolute inset-0 bg-gradient-to-r from-yellow-500 to-orange-500 rounded-2xl blur-xl opacity-50 group-hover:opacity-75 transition-all"></div>
                <div className="relative bg-gradient-to-br from-yellow-500/20 to-orange-500/20 backdrop-blur-md px-6 py-3 rounded-2xl border-2 border-yellow-400/30">
                  <div className="flex items-center gap-3">
                    <Crown className="text-yellow-400 animate-bounce" size={20} />
                    <div>
                      <div className="flex items-center gap-2 mb-1">
                        <span className="text-white font-bold text-sm">{currentUser.tier} Tier</span>
                        <ArrowRight size={12} className="text-purple-300" />
                        <span className="text-purple-300 text-xs font-bold">{currentUser.nextTier}</span>
                      </div>
                      <div className="w-32 h-2 bg-white/20 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-gradient-to-r from-yellow-400 via-orange-400 to-red-400 rounded-full transition-all duration-500 animate-shimmer"
                          style={{ width: `${currentUser.progressToNext}%` }}
                        ></div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Points with Lightning Effect */}
              <div className="relative group">
                <div className="absolute inset-0 bg-gradient-to-r from-purple-600 to-pink-600 rounded-2xl blur-xl opacity-75 group-hover:opacity-100 transition-all animate-pulse"></div>
                <div className="relative bg-gradient-to-r from-purple-600 to-pink-600 px-6 py-3 rounded-2xl flex items-center gap-2 shadow-2xl border-2 border-white/20 transform group-hover:scale-110 transition-all">
                  <Zap className="text-yellow-300 animate-bounce" size={20} />
                  <span className="text-white font-black text-xl">{currentUser.swapPoints}</span>
                </div>
              </div>

              {/* Streak with Fire Effect */}
              <div className="relative group">
                <div className="absolute inset-0 bg-gradient-to-r from-orange-500 to-red-500 rounded-2xl blur-xl opacity-50 group-hover:opacity-75 transition-all"></div>
                <div className="relative bg-gradient-to-br from-orange-500/20 to-red-500/20 backdrop-blur-md px-5 py-3 rounded-2xl flex items-center gap-2 border-2 border-orange-400/30 transform group-hover:scale-110 transition-all">
                  <Flame className="text-orange-400 animate-pulse" size={24} />
                  <div>
                    <div className="text-white font-bold text-lg">{stats.streak}</div>
                    <div className="text-orange-300 text-xs font-bold">day streak</div>
                  </div>
                </div>
              </div>

              {/* Notifications with Pulse */}
              <div className="relative group">
                <div className="absolute inset-0 bg-red-500 rounded-2xl blur-xl opacity-50 animate-pulse"></div>
                <button className="relative p-3 bg-gradient-to-br from-red-500/20 to-pink-500/20 backdrop-blur-md hover:bg-white/20 rounded-2xl transition-all border-2 border-red-400/30 transform group-hover:scale-110">
                  <Bell className="text-white" size={22} />
                  <span className="absolute -top-1 -right-1 bg-gradient-to-r from-red-500 to-pink-500 text-white text-xs font-bold rounded-full w-6 h-6 flex items-center justify-center animate-ping">
                    3
                  </span>
                  <span className="absolute -top-1 -right-1 bg-gradient-to-r from-red-500 to-pink-500 text-white text-xs font-bold rounded-full w-6 h-6 flex items-center justify-center">
                    3
                  </span>
                </button>
              </div>

              {/* Profile with Glow */}
              <div className="relative">
                <button
                  onClick={() => setShowProfileMenu(!showProfileMenu)}
                  className="relative group flex items-center gap-3 bg-gradient-to-br from-white/10 to-white/5 backdrop-blur-md rounded-2xl pr-4 hover:bg-white/20 transition-all border-2 border-white/20"
                >
                  <div className="absolute inset-0 bg-gradient-to-r from-purple-500 to-pink-500 rounded-2xl blur-xl opacity-0 group-hover:opacity-50 transition-all"></div>
                  <div className="relative w-14 h-14 bg-gradient-to-br from-purple-500 via-pink-500 to-cyan-500 rounded-2xl flex items-center justify-center text-white font-bold shadow-2xl transform group-hover:rotate-12 transition-all">
                    {currentUserData?.avatar || currentUser.name.charAt(0).toUpperCase()}
                  </div>
                  <div className="hidden md:block text-left">
                    <p className="font-bold text-white text-sm">{currentUser.name}</p>
                    <p className="text-xs text-purple-300 font-semibold flex items-center gap-1">
                      <Sparkles size={10} />
                      {currentUser.level}
                    </p>
                  </div>
                  <ChevronRight className="text-white/60 transform group-hover:translate-x-1 transition-all" size={18} />
                </button>

                {showProfileMenu && (
                  <div className="absolute right-0 mt-2 w-56 bg-gradient-to-br from-black/90 to-purple-900/90 backdrop-blur-2xl rounded-2xl shadow-2xl border-2 border-white/20 overflow-hidden animate-slideDown">
                    <button className="w-full px-4 py-3 text-left text-white hover:bg-white/10 transition-all flex items-center gap-3 group">
                      <Settings size={18} className="group-hover:rotate-90 transition-all" />
                      <span className="font-semibold">Settings</span>
                    </button>
                    <button onClick={handleLogout} className="w-full px-4 py-3 text-left text-red-400 hover:bg-white/10 transition-all flex items-center gap-3">
                      <LogOut size={18} />
                      <span className="font-semibold">Logout</span>
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-6 py-8 relative z-10">
        {/* Epic Navigation */}
        <div className="flex gap-3 mb-8 overflow-x-auto pb-2 scrollbar-hide">
          {[
            { id: 'browse', icon: Rocket, label: 'Discover', gradient: 'from-purple-600 via-pink-600 to-indigo-600' },
            { id: 'matches', icon: Heart, label: 'My Swaps', badge: matches.length, gradient: 'from-pink-600 via-rose-600 to-red-600' },
            { id: 'sessions', icon: Video, label: 'Sessions', gradient: 'from-blue-600 via-cyan-600 to-teal-600' },
            { id: 'achievements', icon: Trophy, label: 'Achievements', gradient: 'from-yellow-600 via-orange-600 to-red-600' },
            { id: 'profile', icon: Brain, label: 'Profile', gradient: 'from-emerald-600 via-teal-600 to-cyan-600' }
          ].map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`relative px-6 py-4 rounded-2xl font-bold transition-all transform hover:scale-110 flex items-center gap-2 flex-shrink-0 group ${activeTab === tab.id
                ? `bg-gradient-to-r ${tab.gradient} text-white shadow-2xl`
                : 'bg-white/10 backdrop-blur-md text-white hover:bg-white/20 border-2 border-white/10'
                }`}
            >
              {activeTab === tab.id && (
                <div className={`absolute inset-0 bg-gradient-to-r ${tab.gradient} rounded-2xl blur-xl opacity-75 animate-pulse`}></div>
              )}
              <tab.icon size={20} className={activeTab === tab.id ? 'animate-bounce' : ''} />
              <span className="relative">{tab.label}</span>
              {tab.badge && tab.badge > 0 && (
                <span className="absolute -top-2 -right-2 bg-gradient-to-r from-red-500 to-pink-500 text-white text-xs font-bold rounded-full w-7 h-7 flex items-center justify-center shadow-lg animate-pulse">
                  {tab.badge}
                </span>
              )}
            </button>
          ))}
        </div>

        {/* Browse Tab */}
        {activeTab === 'browse' && (
          <div>
            {/* Mega Search Bar */}
            <div className="mb-6 relative group">
              <div className="absolute inset-0 bg-gradient-to-r from-purple-600 via-pink-600 to-cyan-600 rounded-3xl blur-2xl opacity-30 group-hover:opacity-50 transition-all animate-pulse"></div>
              <div className="relative flex items-center">
                <Search className="absolute left-6 text-purple-300 group-hover:scale-125 transition-all" size={28} />
                <input
                  type="text"
                  placeholder="Search for skills, people, or expertise..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-20 pr-6 py-7 bg-gradient-to-r from-white/10 to-white/5 backdrop-blur-2xl rounded-3xl border-2 border-white/20 focus:outline-none focus:ring-4 focus:ring-purple-500/50 focus:border-purple-400 text-xl text-white placeholder-purple-300 shadow-2xl font-semibold transition-all"
                />
                <button className="absolute right-4 bg-gradient-to-r from-purple-600 to-pink-600 px-6 py-3 rounded-2xl text-white font-bold hover:scale-110 transition-all shadow-xl">
                  <Send size={20} />
                </button>
              </div>
            </div>

            {/* Filters with Glow */}
            <div className="flex items-center gap-3 mb-6 overflow-x-auto pb-2 scrollbar-hide">
              <div className="relative group">
                <div className="absolute inset-0 bg-gradient-to-r from-purple-500 to-pink-500 rounded-xl blur-lg opacity-50"></div>
                <div className="relative flex items-center gap-2 bg-gradient-to-br from-purple-500/20 to-pink-500/20 backdrop-blur-md rounded-xl px-4 py-3 border-2 border-purple-400/30 flex-shrink-0">
                  <Filter size={18} className="text-purple-300 animate-pulse" />
                  <span className="text-sm font-bold text-white">Filters:</span>
                </div>
              </div>
              {['all', 'matches', 'online'].map(mode => (
                <button
                  key={mode}
                  onClick={() => setFilterMode(mode)}
                  className={`relative px-6 py-3 rounded-xl text-sm font-bold transition-all transform hover:scale-110 flex items-center gap-2 flex-shrink-0 group ${filterMode === mode
                    ? 'bg-gradient-to-r from-purple-600 to-pink-600 text-white shadow-2xl'
                    : 'bg-white/10 backdrop-blur-md text-white hover:bg-white/20 border-2 border-white/10'
                    }`}
                >
                  {filterMode === mode && (
                    <div className="absolute inset-0 bg-gradient-to-r from-purple-600 to-pink-600 rounded-xl blur-xl opacity-75 animate-pulse"></div>
                  )}
                  <span className="relative">{mode === 'matches' ? '🎯 Perfect Matches' : mode === 'online' ? '🟢 Online Now' : '🌍 Everyone'}</span>
                </button>
              ))}
            </div>

            {/* Categories with Rainbow Effect */}
            <div className="flex gap-2 mb-8 overflow-x-auto pb-2 scrollbar-hide">
              {categories.map((cat, idx) => (
                <button
                  key={cat}
                  onClick={() => setSelectedCategory(cat)}
                  className={`relative px-6 py-3 rounded-2xl text-sm font-bold transition-all transform hover:scale-110 flex-shrink-0 group ${selectedCategory === cat
                    ? 'bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 text-white shadow-2xl'
                    : 'bg-white/10 backdrop-blur-md text-white hover:bg-white/20 border-2 border-white/10'
                    }`}
                  style={{
                    animationDelay: `${idx * 0.1}s`
                  }}
                >
                  {selectedCategory === cat && (
                    <div className="absolute inset-0 bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 rounded-2xl blur-xl opacity-75 animate-pulse"></div>
                  )}
                  <span className="relative">{cat}</span>
                </button>
              ))}
            </div>

            {/* Results Header with Animation */}
            <div className="mb-6 relative group">
              <div className="absolute inset-0 bg-gradient-to-r from-cyan-500 to-blue-500 rounded-2xl blur-xl opacity-30 group-hover:opacity-50 transition-all"></div>
              <div className="relative flex items-center justify-between bg-gradient-to-r from-cyan-500/10 to-blue-500/10 backdrop-blur-md rounded-2xl px-6 py-4 border-2 border-cyan-400/30">
                <div className="flex items-center gap-3">
                  <Sparkles className="text-yellow-400 animate-spin-slow" size={28} />
                  <p className="text-white font-bold text-xl">
                    Found <span className="text-transparent bg-gradient-to-r from-cyan-400 via-purple-400 to-pink-400 bg-clip-text animate-gradient text-3xl mx-2">{filteredUsers.length}</span> amazing people
                  </p>
                </div>
                {filterMode === 'matches' && (
                  <div className="flex items-center gap-2 text-green-400 font-bold animate-pulse">
                    <Target size={20} />
                    Perfect matches only
                  </div>
                )}
              </div>
            </div>

            {/* Epic User Cards Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredUsers.map((user, idx) => {
                const isPerfectMatch = isMatch(user);
                const alreadyMatched = matches.some(m => m.userId === user.id);

                return (
                  <div
                    key={user.id}
                    onMouseEnter={() => setHoveredCard(user.id)}
                    onMouseLeave={() => setHoveredCard(null)}
                    className="group relative animate-fadeInUp"
                    style={{ animationDelay: `${idx * 0.1}s` }}
                  >
                    {/* Epic Card Glow */}
                    <div className={`absolute inset-0 bg-gradient-to-r ${user.color} rounded-3xl blur-2xl opacity-0 group-hover:opacity-60 transition-all duration-500 animate-pulse`}></div>

                    {/* Holographic Effect */}
                    <div className="absolute inset-0 bg-gradient-to-br from-white/5 via-transparent to-white/5 rounded-3xl opacity-0 group-hover:opacity-100 transition-all duration-500"></div>

                    <div className={`relative bg-gradient-to-br from-white/10 to-white/5 backdrop-blur-2xl rounded-3xl p-6 border-2 transition-all duration-300 transform hover:-translate-y-3 hover:shadow-2xl ${isPerfectMatch
                      ? 'border-green-400 bg-gradient-to-br from-green-500/20 to-emerald-500/20 animate-borderPulse'
                      : user.featured
                        ? 'border-yellow-400 bg-gradient-to-br from-yellow-500/20 to-orange-500/20'
                        : user.superMatch
                          ? 'border-cyan-400 bg-gradient-to-br from-cyan-500/20 to-blue-500/20 animate-borderPulse'
                          : 'border-white/20 hover:border-white/40'
                      }`}>
                      {/* Super Match Lightning Effect */}
                      {user.superMatch && !isPerfectMatch && (
                        <div className="absolute -top-3 -right-3 bg-gradient-to-r from-cyan-500 via-blue-500 to-purple-500 px-4 py-1 rounded-full flex items-center gap-1 shadow-2xl animate-bounce border-2 border-white/30">
                          <Rocket size={14} fill="white" className="text-white" />
                          <span className="text-white text-xs font-black">SUPER MATCH</span>
                        </div>
                      )}

                      {/* Featured with Crown */}
                      {user.featured && !isPerfectMatch && !user.superMatch && (
                        <div className="absolute -top-3 -right-3 bg-gradient-to-r from-yellow-500 to-orange-500 px-4 py-1 rounded-full flex items-center gap-1 shadow-2xl animate-pulse">
                          <Crown size={14} fill="white" className="text-white" />
                          <span className="text-white text-xs font-black">FEATURED</span>
                        </div>
                      )}

                      {/* Perfect Match with Explosion Effect */}
                      {isPerfectMatch && (
                        <div className="absolute -top-3 -right-3 relative">
                          <div className="absolute inset-0 bg-gradient-to-r from-green-500 to-emerald-500 rounded-full blur-xl animate-ping"></div>
                          <div className="relative bg-gradient-to-r from-green-500 to-emerald-500 px-4 py-1 rounded-full flex items-center gap-1 shadow-2xl border-2 border-white/50">
                            <PartyPopper size={14} fill="white" className="text-white animate-bounce" />
                            <span className="text-white text-xs font-black">PERFECT MATCH!</span>
                          </div>
                        </div>
                      )}

                      {/* Online Status with Ripple */}
                      {user.online && (
                        <div className="absolute top-6 right-6">
                          <div className="relative">
                            <div className="absolute inset-0 w-4 h-4 bg-green-500 rounded-full animate-ping"></div>
                            <div className="relative w-4 h-4 bg-green-500 rounded-full border-2 border-white shadow-lg"></div>
                          </div>
                        </div>
                      )}

                      {/* 3D Avatar with Rotation */}
                      <div className="flex items-start gap-4 mb-5">
                        <div className="relative">
                          <div className={`absolute inset-0 bg-gradient-to-br ${user.color} rounded-3xl blur-xl opacity-75 group-hover:opacity-100 transition-all`}></div>
                          <div className={`relative w-24 h-24 bg-gradient-to-br ${user.color} rounded-3xl flex items-center justify-center text-white font-black text-3xl shadow-2xl transform transition-all duration-500 ${hoveredCard === user.id ? 'scale-125 rotate-12' : 'scale-100'
                            }`}>
                            {user.avatar}
                            {user.online && (
                              <div className="absolute -bottom-2 -right-2 w-7 h-7 bg-green-500 rounded-full border-4 border-white shadow-lg flex items-center justify-center">
                                <div className="w-2 h-2 bg-white rounded-full animate-pulse"></div>
                              </div>
                            )}
                          </div>
                        </div>
                        <div className="flex-1 min-w-0">
                          <h3 className="font-black text-2xl text-white truncate mb-2 group-hover:text-transparent group-hover:bg-gradient-to-r group-hover:from-purple-400 group-hover:to-pink-400 group-hover:bg-clip-text transition-all">
                            {user.name}
                          </h3>
                          <div className="flex items-center gap-2 mb-2">
                            <div className="relative group/rating">
                              <div className="absolute inset-0 bg-yellow-500 rounded-lg blur-md opacity-50"></div>
                              <div className="relative flex items-center gap-1 bg-gradient-to-r from-yellow-500/30 to-orange-500/30 px-3 py-1.5 rounded-lg backdrop-blur-sm border border-yellow-400/30">
                                <Star className="text-yellow-400 fill-yellow-400 animate-spin-slow" size={16} />
                                <span className="font-black text-yellow-400 text-sm">{user.rating}</span>
                              </div>
                            </div>
                            <span className="text-purple-400 text-lg">•</span>
                            <span className="text-sm text-purple-300 font-bold">{user.completedSwaps} swaps</span>
                          </div>
                          <div className="flex items-center gap-1 text-xs text-purple-300">
                            <MapPin size={12} className="animate-bounce" />
                            <span>{user.location}</span>
                          </div>
                        </div>
                      </div>

                      {/* Bio with Gradient */}
                      <p className="text-sm text-purple-200 mb-4 line-clamp-2 leading-relaxed group-hover:text-white transition-all">{user.bio}</p>

                      {/* Animated Badges */}
                      <div className="flex flex-wrap gap-2 mb-3">
                        {user.badges.map((badge, i) => (
                          <span
                            key={i}
                            className="px-3 py-1.5 bg-gradient-to-r from-purple-500/30 to-pink-500/30 text-purple-200 rounded-xl text-xs font-bold border border-purple-400/30 backdrop-blur-sm transform hover:scale-110 transition-all cursor-pointer"
                            style={{ animationDelay: `${i * 0.1}s` }}
                          >
                            ✨ {badge}
                          </span>
                        ))}
                      </div>

                      {/* Response Time with Clock Animation */}
                      <div className="flex items-center gap-2 mb-4 text-xs">
                        <Clock size={14} className="text-green-400 animate-spin-slow" />
                        <span className="text-green-400 font-bold">Responds {user.responseTime}</span>
                      </div>

                      {/* Skills with Glow Effect */}
                      <div className="space-y-3 mb-5">
                        <div>
                          <p className="text-xs font-black text-purple-300 mb-2 flex items-center gap-1">
                            <BookOpen size={14} className="animate-pulse" />
                            TEACHING
                          </p>
                          <div className="flex flex-wrap gap-2">
                            {user.offering.slice(0, 3).map((skill, i) => {
                              const isYourNeed = currentUser.seeking.includes(skill);
                              return (
                                <div key={i} className="relative group/skill">
                                  {isYourNeed && (
                                    <div className="absolute inset-0 bg-gradient-to-r from-green-500 to-emerald-500 rounded-xl blur-md animate-pulse"></div>
                                  )}
                                  <span className={`relative px-3 py-2 rounded-xl text-xs font-black transition-all transform hover:scale-110 ${isYourNeed
                                    ? 'bg-gradient-to-r from-green-500 to-emerald-500 text-white shadow-xl border-2 border-white/30'
                                    : 'bg-white/20 text-white backdrop-blur-md border border-white/20'
                                    }`}>
                                    {isYourNeed && '⚡ '}
                                    {skill}
                                  </span>
                                </div>
                              );
                            })}
                          </div>
                        </div>
                        <div>
                          <p className="text-xs font-black text-pink-300 mb-2 flex items-center gap-1">
                            <Target size={14} className="animate-pulse" />
                            LEARNING
                          </p>
                          <div className="flex flex-wrap gap-2">
                            {user.seeking.slice(0, 3).map((skill, i) => {
                              const isYourSkill = currentUser.offering.includes(skill);
                              return (
                                <div key={i} className="relative group/skill">
                                  {isYourSkill && (
                                    <div className="absolute inset-0 bg-gradient-to-r from-green-500 to-emerald-500 rounded-xl blur-md animate-pulse"></div>
                                  )}
                                  <span className={`relative px-3 py-2 rounded-xl text-xs font-black transition-all transform hover:scale-110 ${isYourSkill
                                    ? 'bg-gradient-to-r from-green-500 to-emerald-500 text-white shadow-xl border-2 border-white/30'
                                    : 'bg-white/20 text-white backdrop-blur-md border border-white/20'
                                    }`}>
                                    {isYourSkill && '⚡ '}
                                    {skill}
                                  </span>
                                </div>
                              );
                            })}
                          </div>
                        </div>
                      </div>

                      {/* Epic Connect Button */}
                      <button
                        onClick={() => handleConnect(user)}
                        disabled={alreadyMatched}
                        className={`relative w-full py-4 rounded-2xl font-black text-lg transition-all transform hover:scale-105 flex items-center justify-center gap-2 overflow-hidden group/btn ${alreadyMatched
                          ? 'bg-white/10 text-white/50 cursor-not-allowed backdrop-blur-md border-2 border-white/10'
                          : isPerfectMatch
                            ? 'bg-gradient-to-r from-green-500 to-emerald-600 text-white shadow-2xl border-2 border-green-300/50'
                            : user.superMatch
                              ? 'bg-gradient-to-r from-cyan-500 to-blue-600 text-white shadow-2xl border-2 border-cyan-300/50'
                              : `bg-gradient-to-r ${user.color} text-white shadow-2xl border-2 border-white/30`
                          }`}
                      >
                        {!alreadyMatched && (
                          <>
                            <div className="absolute inset-0 bg-gradient-to-r from-white/0 via-white/30 to-white/0 transform -translate-x-full group-hover/btn:translate-x-full transition-transform duration-1000"></div>
                            <div className="absolute inset-0 bg-white/20 opacity-0 group-hover/btn:opacity-100 transition-all"></div>
                          </>
                        )}
                        <span className="relative flex items-center gap-2">
                          {alreadyMatched ? (
                            <>
                              <Check size={24} />
                              Connected
                            </>
                          ) : (
                            <>
                              <Heart size={24} className="animate-pulse" />
                              {isPerfectMatch ? 'Connect Now! 🎉' : user.superMatch ? 'Super Connect! ⚡' : 'Start Swap'}
                            </>
                          )}
                        </span>
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Matches Tab */}
        {activeTab === 'matches' && (
          <div>
            {/* Epic Stats Cards */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
              {[
                { label: 'Active Swaps', value: stats.totalSwaps, icon: Heart, color: 'from-pink-600 via-rose-600 to-red-600', bg: 'from-pink-500/20 to-rose-500/20', glow: 'pink-500' },
                { label: 'Hours Learned', value: stats.hoursLearned, icon: BookOpen, color: 'from-blue-600 via-indigo-600 to-purple-600', bg: 'from-blue-500/20 to-indigo-500/20', glow: 'blue-500' },
                { label: 'Hours Taught', value: stats.hoursTaught, icon: Award, color: 'from-purple-600 via-violet-600 to-fuchsia-600', bg: 'from-purple-500/20 to-violet-500/20', glow: 'purple-500' },
                { label: 'Day Streak', value: stats.streak, icon: Flame, color: 'from-orange-600 via-red-600 to-pink-600', bg: 'from-orange-500/20 to-red-500/20', glow: 'orange-500' }
              ].map((stat, i) => (
                <div key={i} className="relative group animate-fadeInUp" style={{ animationDelay: `${i * 0.1}s` }}>
                  <div className={`absolute inset-0 bg-gradient-to-br ${stat.color} rounded-3xl blur-2xl opacity-30 group-hover:opacity-60 transition-all animate-pulse`}></div>
                  <div className={`relative bg-gradient-to-br ${stat.bg} backdrop-blur-2xl rounded-3xl p-8 border-2 border-white/20 transform hover:scale-105 transition-all cursor-pointer`}>
                    <stat.icon size={40} className="mb-4 text-white opacity-80 group-hover:scale-125 transition-all" />
                    <p className="text-5xl font-black text-white mb-2 group-hover:text-transparent group-hover:bg-gradient-to-r group-hover:from-white group-hover:to-purple-200 group-hover:bg-clip-text transition-all">
                      {stat.value}
                    </p>
                    <p className="text-sm text-purple-200 font-bold">{stat.label}</p>
                  </div>
                </div>
              ))}
            </div>

            <h2 className="text-4xl font-black text-white mb-8 flex items-center gap-3">
              <Heart className="text-pink-400 animate-pulse" />
              <span className="bg-gradient-to-r from-pink-400 via-purple-400 to-cyan-400 bg-clip-text text-transparent">Your Active Swaps</span>
            </h2>

            {matches.length === 0 ? (
              <div className="relative group">
                <div className="absolute inset-0 bg-gradient-to-r from-purple-600 to-pink-600 rounded-3xl blur-3xl opacity-20 animate-pulse"></div>
                <div className="relative bg-gradient-to-br from-white/10 to-white/5 backdrop-blur-2xl rounded-3xl p-20 text-center border-2 border-white/20">
                  <div className="w-40 h-40 bg-gradient-to-br from-purple-500/20 to-pink-500/20 rounded-full flex items-center justify-center mx-auto mb-8 backdrop-blur-md border-2 border-white/20 animate-bounce">
                    <Users className="text-purple-300" size={80} />
                  </div>
                  <h3 className="text-4xl font-black text-white mb-4">No swaps yet</h3>
                  <p className="text-purple-200 mb-8 max-w-md mx-auto text-xl">Discover amazing people and start your skill swap journey today!</p>
                  <button
                    onClick={() => setActiveTab('browse')}
                    className="relative group/btn bg-gradient-to-r from-purple-600 via-pink-600 to-cyan-600 text-white px-12 py-6 rounded-2xl font-black hover:shadow-2xl transition-all transform hover:scale-110 text-xl overflow-hidden"
                  >
                    <div className="absolute inset-0 bg-gradient-to-r from-white/0 via-white/30 to-white/0 transform -translate-x-full group-hover/btn:translate-x-full transition-transform duration-1000"></div>
                    <span className="relative flex items-center gap-2">
                      <Rocket className="animate-bounce" />
                      Start Browsing
                    </span>
                  </button>
                </div>
              </div>
            ) : (
              <div className="space-y-6">
                {matches.map((match, idx) => {
                  const user = users.find(u => u.id === match.userId);
                  if (!user) return null;

                  return (
                    <div key={match.id} className="group relative animate-fadeInUp" style={{ animationDelay: `${idx * 0.1}s` }}>
                      <div className={`absolute inset-0 bg-gradient-to-r ${user.color} rounded-3xl blur-2xl opacity-0 group-hover:opacity-50 transition-all`}></div>
                      <div className="relative bg-gradient-to-br from-white/10 to-white/5 backdrop-blur-2xl rounded-3xl p-8 border-2 border-white/20 hover:border-white/40 transition-all">
                        <div className="flex items-center justify-between flex-wrap gap-6">
                          <div className="flex items-center gap-6 flex-1">
                            <div className="relative">
                              <div className={`absolute inset-0 bg-gradient-to-br ${user.color} rounded-3xl blur-xl opacity-75`}></div>
                              <div className={`relative w-20 h-20 bg-gradient-to-br ${user.color} rounded-3xl flex items-center justify-center text-white font-black text-2xl shadow-2xl transform group-hover:scale-125 group-hover:rotate-12 transition-all`}>
                                {user.avatar}
                              </div>
                            </div>
                            <div className="flex-1">
                              <div className="flex items-center gap-3 mb-3">
                                <h3 className="font-black text-2xl text-white group-hover:text-transparent group-hover:bg-gradient-to-r group-hover:from-purple-400 group-hover:to-pink-400 group-hover:bg-clip-text transition-all">
                                  {user.name}
                                </h3>
                                <div className="flex items-center gap-1 bg-gradient-to-r from-yellow-500/30 to-orange-500/30 px-3 py-1.5 rounded-xl backdrop-blur-sm border border-yellow-400/30">
                                  <Star className="text-yellow-400 fill-yellow-400" size={16} />
                                  <span className="font-bold text-yellow-400 text-sm">{user.rating}</span>
                                </div>
                              </div>
                              <p className="text-sm text-purple-200 font-semibold mb-3">
                                Swapping: {user.offering.slice(0, 2).join(', ')} ↔ {user.seeking.slice(0, 2).join(', ')}
                              </p>
                              {match.nextSession && (
                                <div className="flex items-center gap-2 text-sm text-green-400 font-bold mb-3">
                                  <Calendar size={16} className="animate-bounce" />
                                  Next: {match.nextSession}
                                </div>
                              )}
                              {match.progress > 0 && (
                                <div>
                                  <div className="flex items-center justify-between mb-2">
                                    <span className="text-xs text-purple-300 font-bold flex items-center gap-1">
                                      <TrendingUp size={12} />
                                      Progress
                                    </span>
                                    <span className="text-xs text-purple-300 font-black">{match.progress}%</span>
                                  </div>
                                  <div className="relative w-full h-3 bg-white/20 rounded-full overflow-hidden">
                                    <div className="absolute inset-0 bg-gradient-to-r from-green-500/20 to-emerald-500/20 rounded-full blur-sm"></div>
                                    <div
                                      className="relative h-full bg-gradient-to-r from-green-500 via-emerald-500 to-cyan-500 rounded-full transition-all duration-500 shadow-lg animate-shimmer"
                                      style={{ width: `${match.progress}%` }}
                                    ></div>
                                  </div>
                                </div>
                              )}
                            </div>
                          </div>
                          <div className="flex items-center gap-4 flex-wrap">
                            <span className={`relative px-6 py-3 rounded-2xl text-sm font-black shadow-xl overflow-hidden group/status ${match.status === 'active'
                              ? 'bg-gradient-to-r from-green-500 to-emerald-500 text-white'
                              : 'bg-gradient-to-r from-yellow-500 to-orange-500 text-white'
                              }`}>
                              <div className="absolute inset-0 bg-white/20 opacity-0 group-hover/status:opacity-100 transition-all"></div>
                              <span className="relative">{match.status === 'active' ? '✓ Active' : '⏳ Pending'}</span>
                            </span>
                            <button className="relative bg-gradient-to-r from-purple-600 to-pink-600 text-white px-8 py-3 rounded-2xl hover:shadow-2xl transition-all transform hover:scale-110 flex items-center gap-2 font-black overflow-hidden group/btn">
                              <div className="absolute inset-0 bg-gradient-to-r from-white/0 via-white/30 to-white/0 transform -translate-x-full group-hover/btn:translate-x-full transition-transform duration-1000"></div>
                              <MessageCircle size={20} className="relative" />
                              <span className="relative">Chat</span>
                            </button>
                            <button className="relative bg-gradient-to-r from-blue-600 to-indigo-600 text-white px-8 py-3 rounded-2xl hover:shadow-2xl transition-all transform hover:scale-110 flex items-center gap-2 font-black overflow-hidden group/btn">
                              <div className="absolute inset-0 bg-gradient-to-r from-white/0 via-white/30 to-white/0 transform -translate-x-full group-hover/btn:translate-x-full transition-transform duration-1000"></div>
                              <Video size={20} className="relative" />
                              <span className="relative">Session</span>
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* Sessions Tab */}
        {activeTab === 'sessions' && (
          <div>
            <h2 className="text-4xl font-black text-white mb-8 flex items-center gap-3">
              <Video className="text-blue-400 animate-pulse" />
              <span className="bg-gradient-to-r from-blue-400 via-cyan-400 to-teal-400 bg-clip-text text-transparent">Your Sessions</span>
            </h2>
            <div className="relative group">
              <div className="absolute inset-0 bg-gradient-to-r from-blue-600 to-indigo-600 rounded-3xl blur-3xl opacity-20 animate-pulse"></div>
              <div className="relative bg-gradient-to-br from-white/10 to-white/5 backdrop-blur-2xl rounded-3xl p-20 text-center border-2 border-white/20">
                <div className="relative w-40 h-40 mx-auto mb-8">
                  <div className="absolute inset-0 bg-gradient-to-r from-blue-500 to-cyan-500 rounded-full blur-2xl opacity-50 animate-pulse"></div>
                  <div className="relative w-full h-full bg-gradient-to-br from-blue-500/20 to-cyan-500/20 rounded-full flex items-center justify-center backdrop-blur-md border-2 border-blue-400/30">
                    <Calendar className="text-blue-300" size={80} />
                  </div>
                </div>
                <h3 className="text-4xl font-black text-white mb-4">No sessions scheduled</h3>
                <p className="text-purple-200 mb-8 text-xl max-w-md mx-auto">Book your first learning session with a swap partner!</p>
                <button className="relative group/btn bg-gradient-to-r from-blue-600 via-cyan-600 to-teal-600 text-white px-12 py-6 rounded-2xl font-black hover:shadow-2xl transition-all transform hover:scale-110 text-xl overflow-hidden">
                  <div className="absolute inset-0 bg-gradient-to-r from-white/0 via-white/30 to-white/0 transform -translate-x-full group-hover/btn:translate-x-full transition-transform duration-1000"></div>
                  <span className="relative flex items-center gap-2">
                    <Calendar className="animate-bounce" />
                    Schedule Session
                  </span>
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Achievements Tab */}
        {activeTab === 'achievements' && (
          <div>
            <h2 className="text-4xl font-black text-white mb-8 flex items-center gap-3">
              <Trophy className="text-yellow-400 animate-bounce" />
              <span className="bg-gradient-to-r from-yellow-400 via-orange-400 to-red-400 bg-clip-text text-transparent">Your Achievements</span>
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              {achievements.map((achievement, i) => (
                <div key={i} className={`relative group animate-fadeInUp ${achievement.unlocked ? '' : 'opacity-60'}`} style={{ animationDelay: `${i * 0.1}s` }}>
                  <div className={`absolute inset-0 bg-gradient-to-r ${achievement.color} rounded-3xl blur-2xl ${achievement.unlocked ? 'opacity-40 group-hover:opacity-60' : 'opacity-0'} transition-all`}></div>
                  <div className={`relative bg-gradient-to-br ${achievement.unlocked ? 'from-white/15 to-white/5' : 'from-white/5 to-white/0'} backdrop-blur-2xl rounded-3xl p-8 text-center border-2 ${achievement.unlocked ? 'border-yellow-400/50' : 'border-white/10'} transform hover:scale-110 transition-all cursor-pointer`}>
                    <div className={`text-7xl mb-4 transform transition-all ${achievement.unlocked ? 'group-hover:scale-125 group-hover:rotate-12' : 'grayscale'}`}>
                      {achievement.icon}
                    </div>
                    <h3 className="font-black text-xl text-white mb-3">{achievement.title}</h3>
                    {achievement.unlocked ? (
                      <div className="relative bg-gradient-to-r from-green-500 to-emerald-500 text-white px-4 py-2 rounded-xl text-sm font-black inline-flex items-center gap-2 overflow-hidden">
                        <div className="absolute inset-0 bg-white/20 opacity-0 group-hover:opacity-100 transition-all"></div>
                        <Check size={16} className="relative" />
                        <span className="relative">Unlocked</span>
                      </div>
                    ) : (
                      <div className="bg-white/10 text-white/50 px-4 py-2 rounded-xl text-sm font-bold backdrop-blur-md border border-white/20">
                        🔒 Locked
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Profile Tab */}
        {activeTab === 'profile' && (
          <div className="max-w-4xl mx-auto">
            <h2 className="text-4xl font-black text-white mb-8 flex items-center gap-3">
              <Brain className="text-emerald-400 animate-pulse" />
              <span className="bg-gradient-to-r from-emerald-400 via-teal-400 to-cyan-400 bg-clip-text text-transparent">Your Profile</span>
            </h2>
            <div className="relative group">
              <div className="absolute inset-0 bg-gradient-to-r from-purple-600 to-pink-600 rounded-3xl blur-3xl opacity-20"></div>
              <div className="relative bg-gradient-to-br from-white/10 to-white/5 backdrop-blur-2xl rounded-3xl p-10 border-2 border-white/20 space-y-8">
                {/* Profile Header */}
                <div className="flex items-center gap-8 pb-8 border-b-2 border-white/10">
                  <div className="relative group/avatar">
                    <div className="absolute inset-0 bg-gradient-to-br from-purple-500 via-pink-500 to-cyan-500 rounded-3xl blur-2xl opacity-75 group-hover/avatar:opacity-100 transition-all animate-pulse"></div>
                    <div className="relative w-32 h-32 bg-gradient-to-br from-purple-500 via-pink-500 to-cyan-500 rounded-3xl flex items-center justify-center text-white font-black text-5xl shadow-2xl transform group-hover/avatar:scale-110 group-hover/avatar:rotate-12 transition-all cursor-pointer">
                      Y
                    </div>
                  </div>
                  <div className="flex-1">
                    <h3 className="text-3xl font-black text-white mb-2">{currentUser.name}</h3>
                    <p className="text-purple-300 font-bold mb-4 flex items-center gap-2">
                      <Sparkles size={16} className="text-yellow-400 animate-pulse" />
                      {currentUser.level}
                    </p>
                    <div className="flex items-center gap-4 flex-wrap">
                      <div className="relative group/badge">
                        <div className="absolute inset-0 bg-gradient-to-r from-yellow-500 to-orange-500 rounded-xl blur-lg opacity-50"></div>
                        <div className="relative flex items-center gap-2 bg-gradient-to-r from-yellow-500/30 to-orange-500/30 px-5 py-3 rounded-xl backdrop-blur-md border-2 border-yellow-400/30">
                          <Crown className="text-yellow-400 animate-bounce" size={20} />
                          <span className="text-white font-black">{currentUser.tier} Tier</span>
                        </div>
                      </div>
                      <div className="relative group/badge">
                        <div className="absolute inset-0 bg-gradient-to-r from-purple-500 to-pink-500 rounded-xl blur-lg opacity-50"></div>
                        <div className="relative flex items-center gap-2 bg-gradient-to-r from-purple-500/30 to-pink-500/30 px-5 py-3 rounded-xl backdrop-blur-md border-2 border-purple-400/30">
                          <Zap className="text-purple-300 animate-pulse" size={20} />
                          <span className="text-white font-black">{currentUser.swapPoints} points</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Skills Section */}
                <div>
                  <label className="block text-sm font-black text-purple-300 mb-4 flex items-center gap-2">
                    <BookOpen size={18} className="animate-pulse" />
                    I CAN TEACH
                  </label>
                  <div className="flex flex-wrap gap-3 mb-4">
                    {currentUser.offering.map((skill, i) => (
                      <div key={i} className="relative group/skill">
                        <div className="absolute inset-0 bg-gradient-to-r from-purple-500 to-pink-500 rounded-xl blur-md opacity-50 group-hover/skill:opacity-75 transition-all"></div>
                        <span className="relative px-5 py-3 bg-gradient-to-r from-purple-500/30 to-pink-500/30 text-white rounded-xl font-black border-2 border-purple-400/50 flex items-center gap-2 backdrop-blur-md transform group-hover/skill:scale-110 transition-all cursor-pointer">
                          {skill}
                          <X size={16} className="hover:text-red-400 transition-all" />
                        </span>
                      </div>
                    ))}
                  </div>
                  <button className="text-purple-300 text-sm font-black hover:text-purple-200 flex items-center gap-2 bg-white/10 px-5 py-3 rounded-xl hover:bg-white/20 transition-all border-2 border-purple-400/30 transform hover:scale-105">
                    <Plus size={18} />
                    Add skill
                  </button>
                </div>

                <div>
                  <label className="block text-sm font-black text-pink-300 mb-4 flex items-center gap-2">
                    <Target size={18} className="animate-pulse" />
                    I WANT TO LEARN
                  </label>
                  <div className="flex flex-wrap gap-3 mb-4">
                    {currentUser.seeking.map((skill, i) => (
                      <div key={i} className="relative group/skill">
                        <div className="absolute inset-0 bg-gradient-to-r from-pink-500 to-rose-500 rounded-xl blur-md opacity-50 group-hover/skill:opacity-75 transition-all"></div>
                        <span className="relative px-5 py-3 bg-gradient-to-r from-pink-500/30 to-rose-500/30 text-white rounded-xl font-black border-2 border-pink-400/50 flex items-center gap-2 backdrop-blur-md transform group-hover/skill:scale-110 transition-all cursor-pointer">
                          {skill}
                          <X size={16} className="hover:text-red-400 transition-all" />
                        </span>
                      </div>
                    ))}
                  </div>
                  <button className="text-pink-300 text-sm font-black hover:text-pink-200 flex items-center gap-2 bg-white/10 px-5 py-3 rounded-xl hover:bg-white/20 transition-all border-2 border-pink-400/30 transform hover:scale-105">
                    <Plus size={18} />
                    Add skill
                  </button>
                </div>

                {/* Bio */}
                <div>
                  <label className="block text-sm font-black text-purple-300 mb-4 flex items-center gap-2">
                    <Sparkles size={18} className="animate-pulse" />
                    BIO
                  </label>
                  <textarea
                    className="w-full p-6 bg-white/10 backdrop-blur-md border-2 border-white/20 rounded-2xl focus:outline-none focus:ring-4 focus:ring-purple-500/50 focus:border-purple-400 text-white placeholder-purple-300 resize-none text-lg font-medium transition-all"
                    rows="5"
                    placeholder="Tell people about yourself..."
                  />
                </div>

                {/* Save Button */}
                <button className="relative w-full bg-gradient-to-r from-purple-600 via-pink-600 to-cyan-600 text-white py-6 rounded-2xl font-black hover:shadow-2xl transition-all transform hover:scale-105 text-xl overflow-hidden group/btn">
                  <div className="absolute inset-0 bg-gradient-to-r from-white/0 via-white/30 to-white/0 transform -translate-x-full group-hover/btn:translate-x-full transition-transform duration-1000"></div>
                  <span className="relative flex items-center justify-center gap-2">
                    <Check size={24} />
                    Save Changes
                  </span>
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Epic Match Modal */}
      {showMatchModal && selectedUser && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-xl flex items-center justify-center p-4 z-50 animate-fadeIn">
          <div className="relative max-w-lg w-full">
            {animateSuccess ? (
              <div className="relative animate-scaleIn">
                <div className="absolute inset-0 bg-gradient-to-r from-green-500 via-emerald-500 to-cyan-500 rounded-3xl blur-3xl opacity-75 animate-pulse"></div>
                <div className="relative bg-gradient-to-br from-green-500/20 to-emerald-500/20 backdrop-blur-2xl rounded-3xl p-16 text-center border-2 border-green-400/50">
                  <div className="relative w-32 h-32 bg-gradient-to-r from-green-500 to-emerald-500 rounded-full flex items-center justify-center mx-auto mb-8 animate-bounce shadow-2xl">
                    <Check size={64} className="text-white" />
                  </div>
                  <h3 className="text-5xl font-black text-white mb-4">Success!</h3>
                  <p className="text-green-200 text-2xl font-bold">Connection request sent! 🎉</p>
                </div>
              </div>
            ) : (
              <div className="relative">
                <div className={`absolute inset-0 bg-gradient-to-r ${selectedUser.color} rounded-3xl blur-3xl opacity-50 animate-pulse`}></div>
                <div className="relative bg-gradient-to-br from-white/15 to-white/5 backdrop-blur-2xl rounded-3xl p-10 border-2 border-white/30">
                  <div className="text-center mb-8">
                    <div className="relative mx-auto w-32 h-32 mb-6">
                      <div className={`absolute inset-0 bg-gradient-to-br ${selectedUser.color} rounded-3xl blur-2xl opacity-75 animate-pulse`}></div>
                      <div className={`relative w-full h-full bg-gradient-to-br ${selectedUser.color} rounded-3xl flex items-center justify-center text-white font-black text-4xl shadow-2xl transform hover:scale-110 hover:rotate-12 transition-all`}>
                        {selectedUser.avatar}
                      </div>
                    </div>
                    <h3 className="text-4xl font-black text-white mb-4">
                      Connect with {selectedUser.name}?
                    </h3>
                    <p className="text-purple-200 text-xl font-semibold">
                      Start your skill swap journey together!
                    </p>
                  </div>

                  <div className="relative mb-8">
                    <div className="absolute inset-0 bg-gradient-to-r from-purple-500 to-pink-500 rounded-2xl blur-xl opacity-30"></div>
                    <div className="relative bg-gradient-to-br from-purple-500/20 to-pink-500/20 backdrop-blur-md rounded-2xl p-8 border-2 border-purple-400/30">
                      <p className="text-sm font-black text-purple-200 mb-6 flex items-center gap-2">
                        <Gift size={20} className="text-pink-400 animate-bounce" />
                        YOU'LL SWAP:
                      </p>
                      <div className="space-y-5">
                        <div className="flex items-start gap-4">
                          <div className="w-12 h-12 bg-gradient-to-br from-green-500/30 to-emerald-500/30 rounded-xl flex items-center justify-center flex-shrink-0 border-2 border-green-400/30 backdrop-blur-sm">
                            <span className="text-2xl">📚</span>
                          </div>
                          <div className="flex-1">
                            <p className="text-white font-black mb-2 text-lg">You teach:</p>
                            <p className="text-purple-200 font-semibold text-lg">{currentUser.offering.filter(s => selectedUser.seeking.includes(s)).join(', ')}</p>
                          </div>
                        </div>
                        <div className="flex items-start gap-4">
                          <div className="w-12 h-12 bg-gradient-to-br from-blue-500/30 to-cyan-500/30 rounded-xl flex items-center justify-center flex-shrink-0 border-2 border-blue-400/30 backdrop-blur-sm">
                            <span className="text-2xl">🎯</span>
                          </div>
                          <div className="flex-1">
                            <p className="text-white font-black mb-2 text-lg">You learn:</p>
                            <p className="text-purple-200 font-semibold text-lg">{selectedUser.offering.filter(s => currentUser.seeking.includes(s)).join(', ')}</p>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="flex gap-4">
                    <button
                      onClick={() => {
                        setShowMatchModal(false);
                        setSelectedUser(null);
                      }}
                      className="flex-1 px-8 py-5 bg-white/10 backdrop-blur-md text-white rounded-2xl font-black hover:bg-white/20 transition-all border-2 border-white/20 transform hover:scale-105 text-lg"
                    >
                      Cancel
                    </button>
                    <button
                      onClick={confirmMatch}
                      className="relative flex-1 px-8 py-5 bg-gradient-to-r from-purple-600 via-pink-600 to-cyan-600 text-white rounded-2xl font-black hover:shadow-2xl transition-all transform hover:scale-105 text-lg overflow-hidden group/btn"
                    >
                      <div className="absolute inset-0 bg-gradient-to-r from-white/0 via-white/30 to-white/0 transform -translate-x-full group-hover/btn:translate-x-full transition-transform duration-1000"></div>
                      <span className="relative flex items-center justify-center gap-2">
                        <Rocket className="animate-bounce" />
                        Connect
                      </span>
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      <style jsx>{`
        @keyframes blob {
          0%, 100% { transform: translate(0, 0) scale(1); }
          33% { transform: translate(30px, -50px) scale(1.1); }
          66% { transform: translate(-20px, 20px) scale(0.9); }
        }
        @keyframes float {
          0%, 100% { transform: translateY(0) rotate(0deg); }
          50% { transform: translateY(-20px) rotate(180deg); }
        }
        @keyframes shimmer {
          0% { background-position: -1000px 0; }
          100% { background-position: 1000px 0; }
        }
        @keyframes gradient {
          0%, 100% { background-position: 0% 50%; }
          50% { background-position: 100% 50%; }
        }
        @keyframes confetti {
          0% { transform: translateY(0) rotate(0deg); opacity: 1; }
          100% { transform: translateY(100vh) rotate(720deg); opacity: 0; }
        }
        @keyframes fadeIn {
          from { opacity: 0; }
          to { opacity: 1; }
        }
        @keyframes fadeInUp {
          from { opacity: 0; transform: translateY(20px); }
          to { opacity: 1; transform: translateY(0); }
        }
        @keyframes scaleIn {
          from { transform: scale(0.5); opacity: 0; }
          to { transform: scale(1); opacity: 1; }
        }
        @keyframes slideDown {
          from { opacity: 0; transform: translateY(-10px); }
          to { opacity: 1; transform: translateY(0); }
        }
        @keyframes borderPulse {
          0%, 100% { border-color: rgba(74, 222, 128, 0.5); }
          50% { border-color: rgba(74, 222, 128, 1); }
        }
        .animate-blob {
          animation: blob 7s infinite;
        }
        .animation-delay-2000 {
          animation-delay: 2s;
        }
        .animation-delay-4000 {
          animation-delay: 4s;
        }
        .animate-float {
          animation: float linear infinite;
        }
        .animate-shimmer {
          background-size: 200% 100%;
          animation: shimmer 3s linear infinite;
        }
        .animate-gradient {
          background-size: 200% 200%;
          animation: gradient 3s ease infinite;
        }
        .animate-spin-slow {
          animation: spin 3s linear infinite;
        }
        .animate-confetti {
          animation: confetti linear forwards;
        }
        .animate-fadeIn {
          animation: fadeIn 0.3s ease-out;
        }
        .animate-fadeInUp {
          animation: fadeInUp 0.5s ease-out forwards;
        }
        .animate-scaleIn {
          animation: scaleIn 0.5s ease-out;
        }
        .animate-slideDown {
          animation: slideDown 0.3s ease-out;
        }
        .animate-borderPulse {
          animation: borderPulse 2s ease-in-out infinite;
        }
        .scrollbar-hide {
          -ms-overflow-style: none;
          scrollbar-width: none;
        }
        .scrollbar-hide::-webkit-scrollbar {
          display: none;
        }
      `}</style>
    </div>
  );
};

export default SkillSwapPlatform;