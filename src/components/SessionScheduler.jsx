import React, { useState } from 'react';
import { Calendar, Clock, Video, MapPin, Plus, X, Check, AlertCircle, Zap } from 'lucide-react';

const SessionScheduler = ({ user, onClose, onSchedule }) => {
    const [selectedDate, setSelectedDate] = useState('');
    const [selectedTime, setSelectedTime] = useState('');
    const [duration, setDuration] = useState('60');
    const [sessionType, setSessionType] = useState('video');
    const [topic, setTopic] = useState('');
    const [notes, setNotes] = useState('');

    const timeSlots = [
        '09:00 AM', '10:00 AM', '11:00 AM', '12:00 PM',
        '01:00 PM', '02:00 PM', '03:00 PM', '04:00 PM',
        '05:00 PM', '06:00 PM', '07:00 PM', '08:00 PM'
    ];

    const handleSchedule = () => {
        if (selectedDate && selectedTime && topic) {
            onSchedule({
                user,
                date: selectedDate,
                time: selectedTime,
                duration,
                type: sessionType,
                topic,
                notes
            });
            onClose();
        }
    };

    return (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-xl flex items-center justify-center p-4 z-50 animate-fadeIn">
            <div className="relative w-full max-w-3xl">
                <div className={`absolute inset-0 bg-gradient-to-r ${user.color} rounded-3xl blur-3xl opacity-30 animate-pulse`}></div>

                <div className="relative bg-gradient-to-br from-white/15 to-white/5 backdrop-blur-2xl rounded-3xl border-2 border-white/30 p-8 max-h-[90vh] overflow-y-auto">
                    {/* Header */}
                    <div className="flex items-center justify-between mb-8">
                        <div className="flex items-center gap-4">
                            <div className="relative">
                                <div className="absolute inset-0 bg-gradient-to-r from-blue-500 to-cyan-500 rounded-2xl blur-xl opacity-75 animate-pulse"></div>
                                <div className="relative p-4 bg-gradient-to-r from-blue-600 to-cyan-600 rounded-2xl">
                                    <Calendar className="text-white" size={32} />
                                </div>
                            </div>
                            <div>
                                <h2 className="text-3xl font-black text-white">Schedule Session</h2>
                                <p className="text-purple-300 font-bold">with {user.name}</p>
                            </div>
                        </div>
                        <button
                            onClick={onClose}
                            className="p-3 bg-red-500/20 hover:bg-red-500/30 rounded-2xl transition-all transform hover:scale-110 border-2 border-red-400/30"
                        >
                            <X className="text-red-400" size={24} />
                        </button>
                    </div>

                    {/* Session Topic */}
                    <div className="mb-6">
                        <label className="block text-sm font-black text-purple-300 mb-3 flex items-center gap-2">
                            <Zap size={16} className="animate-pulse" />
                            SESSION TOPIC
                        </label>
                        <input
                            type="text"
                            value={topic}
                            onChange={(e) => setTopic(e.target.value)}
                            placeholder="e.g., Introduction to React Hooks"
                            className="w-full px-6 py-4 bg-white/10 backdrop-blur-md border-2 border-white/20 rounded-2xl focus:outline-none focus:ring-4 focus:ring-purple-500/50 focus:border-purple-400 text-white placeholder-purple-300 font-medium transition-all"
                        />
                    </div>

                    {/* Date Selection */}
                    <div className="mb-6">
                        <label className="block text-sm font-black text-purple-300 mb-3 flex items-center gap-2">
                            <Calendar size={16} className="animate-pulse" />
                            SELECT DATE
                        </label>
                        <input
                            type="date"
                            value={selectedDate}
                            onChange={(e) => setSelectedDate(e.target.value)}
                            min={new Date().toISOString().split('T')[0]}
                            className="w-full px-6 py-4 bg-white/10 backdrop-blur-md border-2 border-white/20 rounded-2xl focus:outline-none focus:ring-4 focus:ring-purple-500/50 focus:border-purple-400 text-white font-medium transition-all"
                        />
                    </div>

                    {/* Time Slots */}
                    <div className="mb-6">
                        <label className="block text-sm font-black text-purple-300 mb-3 flex items-center gap-2">
                            <Clock size={16} className="animate-pulse" />
                            SELECT TIME
                        </label>
                        <div className="grid grid-cols-3 md:grid-cols-4 gap-3">
                            {timeSlots.map((time) => (
                                <button
                                    key={time}
                                    onClick={() => setSelectedTime(time)}
                                    className={`relative px-4 py-3 rounded-xl font-bold transition-all transform hover:scale-105 ${selectedTime === time
                                            ? 'bg-gradient-to-r from-purple-600 to-pink-600 text-white shadow-xl'
                                            : 'bg-white/10 backdrop-blur-md text-white hover:bg-white/20 border-2 border-white/10'
                                        }`}
                                >
                                    {selectedTime === time && (
                                        <div className="absolute inset-0 bg-gradient-to-r from-purple-600 to-pink-600 rounded-xl blur-xl opacity-75 animate-pulse"></div>
                                    )}
                                    <span className="relative">{time}</span>
                                </button>
                            ))}
                        </div>
                    </div>

                    {/* Duration */}
                    <div className="mb-6">
                        <label className="block text-sm font-black text-purple-300 mb-3">DURATION</label>
                        <div className="flex gap-3">
                            {['30', '60', '90', '120'].map((min) => (
                                <button
                                    key={min}
                                    onClick={() => setDuration(min)}
                                    className={`relative flex-1 px-4 py-3 rounded-xl font-bold transition-all transform hover:scale-105 ${duration === min
                                            ? 'bg-gradient-to-r from-blue-600 to-cyan-600 text-white shadow-xl'
                                            : 'bg-white/10 backdrop-blur-md text-white hover:bg-white/20 border-2 border-white/10'
                                        }`}
                                >
                                    {duration === min && (
                                        <div className="absolute inset-0 bg-gradient-to-r from-blue-600 to-cyan-600 rounded-xl blur-xl opacity-75 animate-pulse"></div>
                                    )}
                                    <span className="relative">{min} min</span>
                                </button>
                            ))}
                        </div>
                    </div>

                    {/* Session Type */}
                    <div className="mb-6">
                        <label className="block text-sm font-black text-purple-300 mb-3 flex items-center gap-2">
                            <Video size={16} className="animate-pulse" />
                            SESSION TYPE
                        </label>
                        <div className="grid grid-cols-2 gap-3">
                            <button
                                onClick={() => setSessionType('video')}
                                className={`relative px-6 py-4 rounded-xl font-bold transition-all transform hover:scale-105 flex items-center justify-center gap-2 ${sessionType === 'video'
                                        ? 'bg-gradient-to-r from-green-600 to-emerald-600 text-white shadow-xl'
                                        : 'bg-white/10 backdrop-blur-md text-white hover:bg-white/20 border-2 border-white/10'
                                    }`}
                            >
                                {sessionType === 'video' && (
                                    <div className="absolute inset-0 bg-gradient-to-r from-green-600 to-emerald-600 rounded-xl blur-xl opacity-75 animate-pulse"></div>
                                )}
                                <Video size={20} className="relative" />
                                <span className="relative">Video Call</span>
                            </button>
                            <button
                                onClick={() => setSessionType('in-person')}
                                className={`relative px-6 py-4 rounded-xl font-bold transition-all transform hover:scale-105 flex items-center justify-center gap-2 ${sessionType === 'in-person'
                                        ? 'bg-gradient-to-r from-orange-600 to-red-600 text-white shadow-xl'
                                        : 'bg-white/10 backdrop-blur-md text-white hover:bg-white/20 border-2 border-white/10'
                                    }`}
                            >
                                {sessionType === 'in-person' && (
                                    <div className="absolute inset-0 bg-gradient-to-r from-orange-600 to-red-600 rounded-xl blur-xl opacity-75 animate-pulse"></div>
                                )}
                                <MapPin size={20} className="relative" />
                                <span className="relative">In Person</span>
                            </button>
                        </div>
                    </div>

                    {/* Notes */}
                    <div className="mb-8">
                        <label className="block text-sm font-black text-purple-300 mb-3">NOTES (OPTIONAL)</label>
                        <textarea
                            value={notes}
                            onChange={(e) => setNotes(e.target.value)}
                            placeholder="Any specific topics or questions you'd like to cover..."
                            rows="4"
                            className="w-full px-6 py-4 bg-white/10 backdrop-blur-md border-2 border-white/20 rounded-2xl focus:outline-none focus:ring-4 focus:ring-purple-500/50 focus:border-purple-400 text-white placeholder-purple-300 resize-none font-medium transition-all"
                        />
                    </div>

                    {/* Action Buttons */}
                    <div className="flex gap-4">
                        <button
                            onClick={onClose}
                            className="flex-1 px-8 py-5 bg-white/10 backdrop-blur-md text-white rounded-2xl font-black hover:bg-white/20 transition-all border-2 border-white/20 transform hover:scale-105 text-lg"
                        >
                            Cancel
                        </button>
                        <button
                            onClick={handleSchedule}
                            disabled={!selectedDate || !selectedTime || !topic}
                            className={`relative flex-1 px-8 py-5 rounded-2xl font-black transition-all transform hover:scale-105 text-lg overflow-hidden ${selectedDate && selectedTime && topic
                                    ? 'bg-gradient-to-r from-purple-600 via-pink-600 to-cyan-600 text-white shadow-2xl'
                                    : 'bg-white/10 text-white/50 cursor-not-allowed'
                                }`}
                        >
                            {selectedDate && selectedTime && topic && (
                                <div className="absolute inset-0 bg-gradient-to-r from-white/0 via-white/30 to-white/0 transform -translate-x-full group-hover:translate-x-full transition-transform duration-1000"></div>
                            )}
                            <span className="relative flex items-center justify-center gap-2">
                                <Check size={24} />
                                Schedule Session
                            </span>
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default SessionScheduler;
