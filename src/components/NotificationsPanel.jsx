import React, { useState } from 'react';
import { Bell, MessageCircle, Heart, Award, Users, TrendingUp, X, Check, Clock } from 'lucide-react';

const NotificationsPanel = ({ onClose }) => {
    const [filter, setFilter] = useState('all');
    const [notifications, setNotifications] = useState([
        {
            id: 1,
            type: 'match',
            title: 'New Perfect Match!',
            message: 'Alex Kim wants to swap Web Development for Guitar lessons',
            time: '5 minutes ago',
            read: false,
            icon: Heart,
            color: 'from-pink-500 to-rose-500',
            action: 'View Profile'
        },
        {
            id: 2,
            type: 'message',
            title: 'New Message',
            message: 'Sarah Chen: "Hey! When can we schedule our next session?"',
            time: '1 hour ago',
            read: false,
            icon: MessageCircle,
            color: 'from-blue-500 to-cyan-500',
            action: 'Reply'
        },
        {
            id: 3,
            type: 'achievement',
            title: 'Achievement Unlocked!',
            message: 'You earned the "7 Day Streak" badge! Keep it up!',
            time: '2 hours ago',
            read: false,
            icon: Award,
            color: 'from-yellow-500 to-orange-500',
            action: 'View Badge'
        },
        {
            id: 4,
            type: 'session',
            title: 'Session Reminder',
            message: 'Your guitar lesson with Sarah Chen starts in 30 minutes',
            time: '3 hours ago',
            read: true,
            icon: Clock,
            color: 'from-purple-500 to-pink-500',
            action: 'Join Session'
        },
        {
            id: 5,
            type: 'social',
            title: 'New Follower',
            message: 'Marcus Johnson started following you',
            time: '5 hours ago',
            read: true,
            icon: Users,
            color: 'from-green-500 to-emerald-500',
            action: 'Follow Back'
        },
        {
            id: 6,
            type: 'milestone',
            title: 'Milestone Reached!',
            message: 'You completed 10 skill swaps! Amazing progress!',
            time: '1 day ago',
            read: true,
            icon: TrendingUp,
            color: 'from-indigo-500 to-purple-500',
            action: 'Share'
        }
    ]);

    const markAsRead = (id) => {
        setNotifications(notifications.map(notif =>
            notif.id === id ? { ...notif, read: true } : notif
        ));
    };

    const markAllAsRead = () => {
        setNotifications(notifications.map(notif => ({ ...notif, read: true })));
    };

    const deleteNotification = (id) => {
        setNotifications(notifications.filter(notif => notif.id !== id));
    };

    const filteredNotifications = filter === 'all'
        ? notifications
        : filter === 'unread'
            ? notifications.filter(n => !n.read)
            : notifications.filter(n => n.type === filter);

    const unreadCount = notifications.filter(n => !n.read).length;

    return (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-xl flex items-center justify-center p-4 z-50 animate-fadeIn">
            <div className="relative w-full max-w-2xl h-[80vh] flex flex-col">
                <div className="absolute inset-0 bg-gradient-to-r from-purple-600 via-pink-600 to-cyan-600 rounded-3xl blur-3xl opacity-30 animate-pulse"></div>

                <div className="relative bg-gradient-to-br from-white/15 to-white/5 backdrop-blur-2xl rounded-3xl border-2 border-white/30 flex flex-col h-full overflow-hidden">
                    {/* Header */}
                    <div className="bg-gradient-to-r from-white/10 to-white/5 backdrop-blur-md border-b-2 border-white/20 p-6">
                        <div className="flex items-center justify-between mb-4">
                            <div className="flex items-center gap-3">
                                <div className="relative">
                                    <div className="absolute inset-0 bg-gradient-to-r from-purple-500 to-pink-500 rounded-2xl blur-xl opacity-75 animate-pulse"></div>
                                    <div className="relative p-3 bg-gradient-to-r from-purple-600 to-pink-600 rounded-2xl">
                                        <Bell className="text-white" size={28} />
                                    </div>
                                </div>
                                <div>
                                    <h2 className="text-3xl font-black text-white">Notifications</h2>
                                    {unreadCount > 0 && (
                                        <p className="text-purple-300 font-bold">{unreadCount} unread</p>
                                    )}
                                </div>
                            </div>
                            <div className="flex items-center gap-3">
                                {unreadCount > 0 && (
                                    <button
                                        onClick={markAllAsRead}
                                        className="px-4 py-2 bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-500 hover:to-emerald-500 rounded-xl text-white font-bold transition-all transform hover:scale-110 text-sm"
                                    >
                                        Mark all read
                                    </button>
                                )}
                                <button
                                    onClick={onClose}
                                    className="p-3 bg-red-500/20 hover:bg-red-500/30 rounded-2xl transition-all transform hover:scale-110 border-2 border-red-400/30"
                                >
                                    <X className="text-red-400" size={24} />
                                </button>
                            </div>
                        </div>

                        {/* Filters */}
                        <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide">
                            {['all', 'unread', 'match', 'message', 'achievement', 'session'].map((f) => (
                                <button
                                    key={f}
                                    onClick={() => setFilter(f)}
                                    className={`relative px-4 py-2 rounded-xl font-bold transition-all transform hover:scale-110 whitespace-nowrap ${filter === f
                                            ? 'bg-gradient-to-r from-purple-600 to-pink-600 text-white shadow-xl'
                                            : 'bg-white/10 backdrop-blur-md text-white hover:bg-white/20 border-2 border-white/10'
                                        }`}
                                >
                                    {filter === f && (
                                        <div className="absolute inset-0 bg-gradient-to-r from-purple-600 to-pink-600 rounded-xl blur-xl opacity-75 animate-pulse"></div>
                                    )}
                                    <span className="relative capitalize">{f}</span>
                                </button>
                            ))}
                        </div>
                    </div>

                    {/* Notifications List */}
                    <div className="flex-1 overflow-y-auto p-6 space-y-4">
                        {filteredNotifications.length === 0 ? (
                            <div className="text-center py-20">
                                <div className="w-32 h-32 bg-gradient-to-br from-purple-500/20 to-pink-500/20 rounded-full flex items-center justify-center mx-auto mb-6 backdrop-blur-md border-2 border-white/20">
                                    <Bell className="text-purple-300" size={64} />
                                </div>
                                <h3 className="text-2xl font-black text-white mb-2">No notifications</h3>
                                <p className="text-purple-200">You're all caught up!</p>
                            </div>
                        ) : (
                            filteredNotifications.map((notif, idx) => (
                                <div
                                    key={notif.id}
                                    className={`group relative animate-fadeInUp ${!notif.read ? 'opacity-100' : 'opacity-75'}`}
                                    style={{ animationDelay: `${idx * 0.05}s` }}
                                >
                                    {!notif.read && (
                                        <div className={`absolute inset-0 bg-gradient-to-r ${notif.color} rounded-2xl blur-xl opacity-30 group-hover:opacity-50 transition-all`}></div>
                                    )}

                                    <div className={`relative bg-gradient-to-br ${!notif.read
                                            ? 'from-white/15 to-white/10 border-white/30'
                                            : 'from-white/10 to-white/5 border-white/20'
                                        } backdrop-blur-md rounded-2xl p-5 border-2 transition-all hover:border-white/40`}>
                                        <div className="flex items-start gap-4">
                                            {/* Icon */}
                                            <div className={`relative flex-shrink-0 w-12 h-12 bg-gradient-to-r ${notif.color} rounded-xl flex items-center justify-center shadow-xl`}>
                                                <notif.icon className="text-white" size={24} />
                                            </div>

                                            {/* Content */}
                                            <div className="flex-1 min-w-0">
                                                <div className="flex items-start justify-between gap-2 mb-2">
                                                    <h4 className="text-lg font-black text-white">{notif.title}</h4>
                                                    {!notif.read && (
                                                        <div className="w-3 h-3 bg-gradient-to-r from-purple-500 to-pink-500 rounded-full animate-pulse flex-shrink-0"></div>
                                                    )}
                                                </div>
                                                <p className="text-purple-200 font-medium mb-3 leading-relaxed">{notif.message}</p>

                                                <div className="flex items-center justify-between flex-wrap gap-3">
                                                    <span className="text-sm text-purple-300 font-bold">{notif.time}</span>

                                                    <div className="flex items-center gap-2">
                                                        {!notif.read && (
                                                            <button
                                                                onClick={() => markAsRead(notif.id)}
                                                                className="px-3 py-1.5 bg-green-500/20 hover:bg-green-500/30 text-green-400 rounded-lg font-bold text-sm transition-all border border-green-400/30 flex items-center gap-1"
                                                            >
                                                                <Check size={14} />
                                                                Mark read
                                                            </button>
                                                        )}
                                                        <button
                                                            onClick={() => deleteNotification(notif.id)}
                                                            className="px-3 py-1.5 bg-red-500/20 hover:bg-red-500/30 text-red-400 rounded-lg font-bold text-sm transition-all border border-red-400/30 flex items-center gap-1"
                                                        >
                                                            <X size={14} />
                                                            Delete
                                                        </button>
                                                        <button className={`px-4 py-1.5 bg-gradient-to-r ${notif.color} hover:opacity-90 text-white rounded-lg font-bold text-sm transition-all transform hover:scale-105`}>
                                                            {notif.action}
                                                        </button>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            ))
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default NotificationsPanel;
