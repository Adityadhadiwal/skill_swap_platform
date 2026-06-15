import React, { useState } from 'react';
import { BookOpen, Play, CheckCircle, Lock, Clock, Award, Star, TrendingUp, Target, Brain, Zap, ChevronRight } from 'lucide-react';

const LearningPathsPage = () => {
    const [selectedPath, setSelectedPath] = useState(null);

    const learningPaths = [
        {
            id: 1,
            title: "Web Development Mastery",
            description: "From beginner to full-stack developer",
            icon: "💻",
            color: "from-blue-500 via-cyan-500 to-teal-500",
            difficulty: "Beginner to Advanced",
            duration: "12 weeks",
            students: 1234,
            rating: 4.9,
            progress: 35,
            modules: [
                { id: 1, title: "HTML & CSS Fundamentals", duration: "2 weeks", completed: true, locked: false },
                { id: 2, title: "JavaScript Essentials", duration: "3 weeks", completed: true, locked: false },
                { id: 3, title: "React Framework", duration: "3 weeks", completed: false, locked: false, current: true },
                { id: 4, title: "Backend with Node.js", duration: "2 weeks", completed: false, locked: true },
                { id: 5, title: "Database Design", duration: "2 weeks", completed: false, locked: true }
            ]
        },
        {
            id: 2,
            title: "Music Production Journey",
            description: "Create professional music from scratch",
            icon: "🎵",
            color: "from-purple-500 via-pink-500 to-rose-500",
            difficulty: "Beginner",
            duration: "8 weeks",
            students: 856,
            rating: 4.8,
            progress: 0,
            modules: [
                { id: 1, title: "Music Theory Basics", duration: "2 weeks", completed: false, locked: false },
                { id: 2, title: "DAW Introduction", duration: "1 week", completed: false, locked: false },
                { id: 3, title: "Beat Making", duration: "2 weeks", completed: false, locked: true },
                { id: 4, title: "Mixing & Mastering", duration: "2 weeks", completed: false, locked: true },
                { id: 5, title: "Publishing Your Music", duration: "1 week", completed: false, locked: true }
            ]
        },
        {
            id: 3,
            title: "Digital Marketing Pro",
            description: "Master modern marketing strategies",
            icon: "📱",
            color: "from-orange-500 via-red-500 to-pink-500",
            difficulty: "Intermediate",
            duration: "10 weeks",
            students: 2103,
            rating: 4.7,
            progress: 60,
            modules: [
                { id: 1, title: "Marketing Fundamentals", duration: "2 weeks", completed: true, locked: false },
                { id: 2, title: "Social Media Strategy", duration: "2 weeks", completed: true, locked: false },
                { id: 3, title: "Content Marketing", duration: "2 weeks", completed: true, locked: false },
                { id: 4, title: "SEO & Analytics", duration: "2 weeks", completed: false, locked: false, current: true },
                { id: 5, title: "Paid Advertising", duration: "2 weeks", completed: false, locked: true }
            ]
        },
        {
            id: 4,
            title: "Photography Excellence",
            description: "Capture stunning photos like a pro",
            icon: "📸",
            color: "from-yellow-500 via-orange-500 to-red-500",
            difficulty: "Beginner to Intermediate",
            duration: "6 weeks",
            students: 1567,
            rating: 4.9,
            progress: 0,
            modules: [
                { id: 1, title: "Camera Basics", duration: "1 week", completed: false, locked: false },
                { id: 2, title: "Composition & Lighting", duration: "2 weeks", completed: false, locked: false },
                { id: 3, title: "Portrait Photography", duration: "1 week", completed: false, locked: true },
                { id: 4, title: "Landscape Photography", duration: "1 week", completed: false, locked: true },
                { id: 5, title: "Photo Editing", duration: "1 week", completed: false, locked: true }
            ]
        },
        {
            id: 5,
            title: "Data Science Fundamentals",
            description: "Analyze data and build ML models",
            icon: "📊",
            color: "from-green-500 via-emerald-500 to-teal-500",
            difficulty: "Intermediate to Advanced",
            duration: "14 weeks",
            students: 987,
            rating: 4.8,
            progress: 20,
            modules: [
                { id: 1, title: "Python for Data Science", duration: "3 weeks", completed: true, locked: false },
                { id: 2, title: "Statistics & Probability", duration: "2 weeks", completed: false, locked: false, current: true },
                { id: 3, title: "Data Visualization", duration: "2 weeks", completed: false, locked: true },
                { id: 4, title: "Machine Learning Basics", duration: "4 weeks", completed: false, locked: true },
                { id: 5, title: "Real-world Projects", duration: "3 weeks", completed: false, locked: true }
            ]
        },
        {
            id: 6,
            title: "UI/UX Design Mastery",
            description: "Design beautiful user experiences",
            icon: "🎨",
            color: "from-indigo-500 via-purple-500 to-pink-500",
            difficulty: "Beginner to Advanced",
            duration: "10 weeks",
            students: 1789,
            rating: 4.9,
            progress: 0,
            modules: [
                { id: 1, title: "Design Principles", duration: "2 weeks", completed: false, locked: false },
                { id: 2, title: "User Research", duration: "2 weeks", completed: false, locked: false },
                { id: 3, title: "Wireframing & Prototyping", duration: "2 weeks", completed: false, locked: true },
                { id: 4, title: "Visual Design", duration: "2 weeks", completed: false, locked: true },
                { id: 5, title: "Design Systems", duration: "2 weeks", completed: false, locked: true }
            ]
        }
    ];

    return (
        <div className="space-y-8">
            {/* Header */}
            <div className="relative group">
                <div className="absolute inset-0 bg-gradient-to-r from-purple-600 via-pink-600 to-cyan-600 rounded-3xl blur-3xl opacity-30 group-hover:opacity-50 transition-all animate-pulse"></div>
                <div className="relative bg-gradient-to-br from-purple-500/20 to-pink-500/20 backdrop-blur-2xl rounded-3xl p-8 border-2 border-purple-400/30">
                    <div className="flex items-center gap-4">
                        <div className="relative">
                            <div className="absolute inset-0 bg-gradient-to-r from-purple-600 to-pink-600 rounded-3xl blur-2xl opacity-75 animate-pulse"></div>
                            <div className="relative p-5 bg-gradient-to-r from-purple-600 to-pink-600 rounded-3xl shadow-2xl">
                                <Brain className="text-white" size={48} />
                            </div>
                        </div>
                        <div>
                            <h1 className="text-5xl font-black bg-gradient-to-r from-purple-400 via-pink-400 to-cyan-400 bg-clip-text text-transparent mb-2">
                                Learning Paths
                            </h1>
                            <p className="text-purple-200 font-bold text-lg">Structured journeys to master new skills</p>
                        </div>
                    </div>
                </div>
            </div>

            {/* Learning Paths Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {learningPaths.map((path, idx) => (
                    <div
                        key={path.id}
                        className="group relative animate-fadeInUp cursor-pointer"
                        style={{ animationDelay: `${idx * 0.1}s` }}
                        onClick={() => setSelectedPath(path)}
                    >
                        <div className={`absolute inset-0 bg-gradient-to-r ${path.color} rounded-3xl blur-2xl opacity-0 group-hover:opacity-60 transition-all duration-500`}></div>

                        <div className="relative bg-gradient-to-br from-white/10 to-white/5 backdrop-blur-2xl rounded-3xl p-6 border-2 border-white/20 hover:border-white/40 transition-all transform hover:-translate-y-2">
                            {/* Progress Bar */}
                            {path.progress > 0 && (
                                <div className="absolute top-0 left-0 right-0 h-2 bg-white/10 rounded-t-3xl overflow-hidden">
                                    <div
                                        className={`h-full bg-gradient-to-r ${path.color} transition-all duration-500`}
                                        style={{ width: `${path.progress}%` }}
                                    ></div>
                                </div>
                            )}

                            {/* Icon */}
                            <div className="text-6xl mb-4 transform group-hover:scale-125 transition-all">
                                {path.icon}
                            </div>

                            {/* Title & Description */}
                            <h3 className="text-2xl font-black text-white mb-2 group-hover:text-transparent group-hover:bg-gradient-to-r group-hover:from-purple-400 group-hover:to-pink-400 group-hover:bg-clip-text transition-all">
                                {path.title}
                            </h3>
                            <p className="text-purple-200 mb-4 font-medium">{path.description}</p>

                            {/* Stats */}
                            <div className="space-y-3 mb-4">
                                <div className="flex items-center justify-between text-sm">
                                    <span className="text-purple-300 font-bold flex items-center gap-2">
                                        <Target size={16} />
                                        Difficulty
                                    </span>
                                    <span className="text-white font-black">{path.difficulty}</span>
                                </div>
                                <div className="flex items-center justify-between text-sm">
                                    <span className="text-purple-300 font-bold flex items-center gap-2">
                                        <Clock size={16} />
                                        Duration
                                    </span>
                                    <span className="text-white font-black">{path.duration}</span>
                                </div>
                                <div className="flex items-center justify-between text-sm">
                                    <span className="text-purple-300 font-bold flex items-center gap-2">
                                        <Star size={16} className="text-yellow-400 fill-yellow-400" />
                                        Rating
                                    </span>
                                    <span className="text-white font-black">{path.rating}</span>
                                </div>
                            </div>

                            {/* Modules Count */}
                            <div className="flex items-center justify-between bg-white/10 backdrop-blur-md rounded-xl px-4 py-3 mb-4">
                                <span className="text-purple-300 font-bold text-sm">Modules</span>
                                <span className="text-white font-black">{path.modules.length}</span>
                            </div>

                            {/* Students */}
                            <div className="flex items-center justify-between text-sm text-purple-300 mb-4">
                                <span className="font-bold">{path.students.toLocaleString()} students enrolled</span>
                            </div>

                            {/* CTA Button */}
                            <button className={`relative w-full py-4 rounded-2xl font-black text-lg transition-all transform group-hover:scale-105 flex items-center justify-center gap-2 overflow-hidden ${path.progress > 0
                                    ? `bg-gradient-to-r ${path.color} text-white shadow-2xl`
                                    : 'bg-white/10 backdrop-blur-md text-white hover:bg-white/20 border-2 border-white/20'
                                }`}>
                                <div className="absolute inset-0 bg-gradient-to-r from-white/0 via-white/30 to-white/0 transform -translate-x-full group-hover:translate-x-full transition-transform duration-1000"></div>
                                <span className="relative flex items-center gap-2">
                                    {path.progress > 0 ? (
                                        <>
                                            <Play size={20} />
                                            Continue Learning
                                        </>
                                    ) : (
                                        <>
                                            <Zap size={20} />
                                            Start Path
                                        </>
                                    )}
                                </span>
                            </button>
                        </div>
                    </div>
                ))}
            </div>

            {/* Path Detail Modal */}
            {selectedPath && (
                <div className="fixed inset-0 bg-black/80 backdrop-blur-xl flex items-center justify-center p-4 z-50 animate-fadeIn" onClick={() => setSelectedPath(null)}>
                    <div className="relative w-full max-w-4xl" onClick={(e) => e.stopPropagation()}>
                        <div className={`absolute inset-0 bg-gradient-to-r ${selectedPath.color} rounded-3xl blur-3xl opacity-30 animate-pulse`}></div>

                        <div className="relative bg-gradient-to-br from-white/15 to-white/5 backdrop-blur-2xl rounded-3xl border-2 border-white/30 p-8 max-h-[90vh] overflow-y-auto">
                            {/* Header */}
                            <div className="flex items-center justify-between mb-8">
                                <div className="flex items-center gap-4">
                                    <div className="text-6xl">{selectedPath.icon}</div>
                                    <div>
                                        <h2 className="text-4xl font-black text-white mb-2">{selectedPath.title}</h2>
                                        <p className="text-purple-200 font-bold">{selectedPath.description}</p>
                                    </div>
                                </div>
                                <button
                                    onClick={() => setSelectedPath(null)}
                                    className="p-3 bg-red-500/20 hover:bg-red-500/30 rounded-2xl transition-all"
                                >
                                    <ChevronRight className="text-red-400" size={24} />
                                </button>
                            </div>

                            {/* Progress Overview */}
                            <div className="mb-8">
                                <div className="flex items-center justify-between mb-3">
                                    <span className="text-purple-300 font-bold">Overall Progress</span>
                                    <span className="text-white font-black text-xl">{selectedPath.progress}%</span>
                                </div>
                                <div className="relative w-full h-4 bg-white/20 rounded-full overflow-hidden">
                                    <div
                                        className={`h-full bg-gradient-to-r ${selectedPath.color} transition-all duration-500 animate-shimmer`}
                                        style={{ width: `${selectedPath.progress}%` }}
                                    ></div>
                                </div>
                            </div>

                            {/* Modules */}
                            <div className="space-y-4">
                                <h3 className="text-2xl font-black text-white mb-4 flex items-center gap-2">
                                    <BookOpen className="text-purple-400" />
                                    Course Modules
                                </h3>
                                {selectedPath.modules.map((module, idx) => (
                                    <div
                                        key={module.id}
                                        className={`relative group ${module.locked ? 'opacity-60' : ''}`}
                                    >
                                        {!module.locked && (
                                            <div className={`absolute inset-0 bg-gradient-to-r ${selectedPath.color} rounded-2xl blur-xl opacity-0 group-hover:opacity-30 transition-all`}></div>
                                        )}

                                        <div className={`relative bg-gradient-to-br ${module.completed
                                                ? 'from-green-500/20 to-emerald-500/20 border-green-400/50'
                                                : module.current
                                                    ? `from-white/15 to-white/10 border-purple-400/50`
                                                    : 'from-white/10 to-white/5 border-white/20'
                                            } backdrop-blur-md rounded-2xl p-6 border-2 transition-all`}>
                                            <div className="flex items-center justify-between">
                                                <div className="flex items-center gap-4 flex-1">
                                                    {/* Status Icon */}
                                                    <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${module.completed
                                                            ? 'bg-green-500'
                                                            : module.locked
                                                                ? 'bg-white/10'
                                                                : `bg-gradient-to-r ${selectedPath.color}`
                                                        }`}>
                                                        {module.completed ? (
                                                            <CheckCircle className="text-white" size={24} />
                                                        ) : module.locked ? (
                                                            <Lock className="text-white/50" size={24} />
                                                        ) : (
                                                            <Play className="text-white" size={24} />
                                                        )}
                                                    </div>

                                                    {/* Module Info */}
                                                    <div className="flex-1">
                                                        <h4 className="text-xl font-black text-white mb-1">
                                                            Module {module.id}: {module.title}
                                                        </h4>
                                                        <div className="flex items-center gap-4 text-sm">
                                                            <span className="text-purple-300 font-bold flex items-center gap-1">
                                                                <Clock size={14} />
                                                                {module.duration}
                                                            </span>
                                                            {module.current && (
                                                                <span className="px-3 py-1 bg-gradient-to-r from-purple-600 to-pink-600 rounded-lg text-white text-xs font-black">
                                                                    IN PROGRESS
                                                                </span>
                                                            )}
                                                        </div>
                                                    </div>
                                                </div>

                                                {/* Action Button */}
                                                {!module.locked && (
                                                    <button className={`px-6 py-3 rounded-xl font-bold transition-all transform hover:scale-110 ${module.completed
                                                            ? 'bg-green-500/20 text-green-400 border-2 border-green-400/30'
                                                            : `bg-gradient-to-r ${selectedPath.color} text-white shadow-xl`
                                                        }`}>
                                                        {module.completed ? 'Review' : module.current ? 'Continue' : 'Start'}
                                                    </button>
                                                )}
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default LearningPathsPage;
