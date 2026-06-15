import React, { useState } from 'react';
import { Users, Sparkles, ArrowRight, Eye, EyeOff, Zap, Star } from 'lucide-react';
import { login, register } from './api/auth';

const LoginPage = ({ onAuth }) => {
    const [mode, setMode] = useState('login'); // 'login' | 'register'
    const [form, setForm] = useState({ name: '', email: '', password: '' });
    const [showPassword, setShowPassword] = useState(false);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    const handle = (e) => setForm({ ...form, [e.target.name]: e.target.value });

    const submit = async (e) => {
        e.preventDefault();
        setError('');
        setLoading(true);
        try {
            let res;
            if (mode === 'login') {
                res = await login(form.email, form.password);
            } else {
                if (!form.name.trim()) { setError('Name is required.'); setLoading(false); return; }
                res = await register(form.name, form.email, form.password);
            }
            const { user, token } = res.data;
            localStorage.setItem('skillswap_token', token);
            localStorage.setItem('skillswap_user', JSON.stringify(user));
            onAuth(user);
        } catch (err) {
            setError(err.response?.data?.error || 'Something went wrong. Is the backend running?');
        } finally {
            setLoading(false);
        }
    };

    const demoAccounts = [
        { email: 'sarah@example.com', name: 'Sarah Chen', color: 'from-rose-500 to-pink-500', emoji: '🎸' },
        { email: 'marcus@example.com', name: 'Marcus Johnson', color: 'from-blue-500 to-cyan-500', emoji: '🤖' },
        { email: 'alex@example.com', name: 'Alex Kim', color: 'from-emerald-500 to-teal-500', emoji: '💻' },
        { email: 'lisa@example.com', name: 'Lisa Wang', color: 'from-fuchsia-500 to-pink-500', emoji: '📱' },
    ];

    const quickLogin = async (email) => {
        setError('');
        setLoading(true);
        try {
            const res = await login(email, 'password123');
            const { user, token } = res.data;
            localStorage.setItem('skillswap_token', token);
            localStorage.setItem('skillswap_user', JSON.stringify(user));
            onAuth(user);
        } catch (err) {
            setError(err.response?.data?.error || 'Backend not running. Run: node backend/server.js');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-gradient-to-br from-slate-950 via-purple-950 to-slate-950 flex items-center justify-center p-4 relative overflow-hidden">
            {/* Background blobs */}
            <div className="absolute inset-0 overflow-hidden pointer-events-none">
                <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-purple-600/30 rounded-full filter blur-3xl animate-blob"></div>
                <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-pink-600/30 rounded-full filter blur-3xl animate-blob animation-delay-2000"></div>
                <div className="absolute top-1/2 left-1/2 w-64 h-64 bg-cyan-600/20 rounded-full filter blur-3xl animate-blob animation-delay-4000"></div>
            </div>

            <div className="relative z-10 w-full max-w-md">
                {/* Logo */}
                <div className="text-center mb-8">
                    <div className="inline-flex items-center gap-3 mb-4">
                        <div className="relative">
                            <div className="absolute inset-0 bg-gradient-to-r from-purple-600 via-pink-600 to-cyan-600 rounded-2xl blur-xl opacity-75 animate-pulse"></div>
                            <div className="relative bg-gradient-to-r from-purple-600 via-pink-600 to-cyan-600 p-4 rounded-2xl shadow-2xl">
                                <Users className="text-white" size={36} />
                            </div>
                        </div>
                        <div className="text-left">
                            <h1 className="text-5xl font-black bg-gradient-to-r from-purple-400 via-pink-400 to-cyan-400 bg-clip-text text-transparent">
                                SkillSwap
                            </h1>
                            <p className="text-purple-300 text-sm font-semibold flex items-center gap-1">
                                <Sparkles size={12} className="text-yellow-400" />
                                Trade knowledge • Grow together
                            </p>
                        </div>
                    </div>
                </div>

                {/* Card */}
                <div className="relative group">
                    <div className="absolute inset-0 bg-gradient-to-r from-purple-600 via-pink-600 to-cyan-600 rounded-3xl blur-2xl opacity-30"></div>
                    <div className="relative bg-white/10 backdrop-blur-2xl rounded-3xl p-8 border-2 border-white/20 shadow-2xl">

                        {/* Tabs */}
                        <div className="flex gap-2 mb-6 bg-white/10 rounded-2xl p-1">
                            {['login', 'register'].map(m => (
                                <button
                                    key={m}
                                    onClick={() => { setMode(m); setError(''); }}
                                    className={`flex-1 py-3 rounded-xl font-bold text-sm transition-all ${mode === m
                                            ? 'bg-gradient-to-r from-purple-600 to-pink-600 text-white shadow-lg'
                                            : 'text-purple-300 hover:text-white'
                                        }`}
                                >
                                    {m === 'login' ? '🔑 Sign In' : '✨ Sign Up'}
                                </button>
                            ))}
                        </div>

                        <form onSubmit={submit} className="space-y-4">
                            {mode === 'register' && (
                                <div className="relative">
                                    <input
                                        name="name"
                                        type="text"
                                        placeholder="Your full name"
                                        value={form.name}
                                        onChange={handle}
                                        className="w-full px-5 py-4 bg-white/10 backdrop-blur-md rounded-2xl border-2 border-white/20 focus:outline-none focus:border-purple-400 text-white placeholder-purple-300 font-semibold transition-all"
                                        required
                                    />
                                </div>
                            )}

                            <div className="relative">
                                <input
                                    name="email"
                                    type="email"
                                    placeholder="Email address"
                                    value={form.email}
                                    onChange={handle}
                                    className="w-full px-5 py-4 bg-white/10 backdrop-blur-md rounded-2xl border-2 border-white/20 focus:outline-none focus:border-purple-400 text-white placeholder-purple-300 font-semibold transition-all"
                                    required
                                />
                            </div>

                            <div className="relative">
                                <input
                                    name="password"
                                    type={showPassword ? 'text' : 'password'}
                                    placeholder="Password (min. 6 chars)"
                                    value={form.password}
                                    onChange={handle}
                                    className="w-full px-5 py-4 pr-14 bg-white/10 backdrop-blur-md rounded-2xl border-2 border-white/20 focus:outline-none focus:border-purple-400 text-white placeholder-purple-300 font-semibold transition-all"
                                    required
                                />
                                <button
                                    type="button"
                                    onClick={() => setShowPassword(!showPassword)}
                                    className="absolute right-4 top-1/2 -translate-y-1/2 text-purple-300 hover:text-white transition-colors"
                                >
                                    {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                                </button>
                            </div>

                            {error && (
                                <div className="bg-red-500/20 border-2 border-red-400/50 rounded-2xl px-4 py-3 text-red-300 text-sm font-semibold">
                                    ⚠️ {error}
                                </div>
                            )}

                            <button
                                type="submit"
                                disabled={loading}
                                className="relative w-full py-4 rounded-2xl font-black text-lg transition-all transform hover:scale-105 overflow-hidden group/btn disabled:opacity-60 disabled:cursor-not-allowed"
                            >
                                <div className="absolute inset-0 bg-gradient-to-r from-purple-600 via-pink-600 to-cyan-600"></div>
                                <div className="absolute inset-0 bg-gradient-to-r from-white/0 via-white/20 to-white/0 transform -translate-x-full group-hover/btn:translate-x-full transition-transform duration-700"></div>
                                <span className="relative text-white flex items-center justify-center gap-2">
                                    {loading ? (
                                        <span className="flex items-center gap-2">
                                            <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                                            {mode === 'login' ? 'Signing in...' : 'Creating account...'}
                                        </span>
                                    ) : (
                                        <>
                                            {mode === 'login' ? 'Sign In' : 'Create Account'}
                                            <ArrowRight size={20} />
                                        </>
                                    )}
                                </span>
                            </button>
                        </form>

                        {/* Demo Accounts */}
                        <div className="mt-6">
                            <div className="flex items-center gap-3 mb-3">
                                <div className="flex-1 h-px bg-white/20"></div>
                                <span className="text-purple-300 text-xs font-bold">OR TRY A DEMO ACCOUNT</span>
                                <div className="flex-1 h-px bg-white/20"></div>
                            </div>
                            <div className="grid grid-cols-2 gap-2">
                                {demoAccounts.map((acc) => (
                                    <button
                                        key={acc.email}
                                        onClick={() => quickLogin(acc.email)}
                                        disabled={loading}
                                        className="relative group/demo overflow-hidden rounded-xl p-3 text-left transition-all hover:scale-105 disabled:opacity-50"
                                    >
                                        <div className={`absolute inset-0 bg-gradient-to-r ${acc.color} opacity-20 group-hover/demo:opacity-40 transition-all`}></div>
                                        <div className={`absolute inset-0 border-2 border-white/20 group-hover/demo:border-white/40 rounded-xl transition-all`}></div>
                                        <div className="relative flex items-center gap-2">
                                            <span className="text-xl">{acc.emoji}</span>
                                            <div>
                                                <p className="text-white font-bold text-xs leading-tight">{acc.name.split(' ')[0]}</p>
                                                <p className="text-purple-300 text-xs">{acc.email.split('@')[0]}</p>
                                            </div>
                                        </div>
                                    </button>
                                ))}
                            </div>
                            <p className="text-center text-purple-400 text-xs mt-2 font-semibold">password: <code className="text-pink-300">password123</code></p>
                        </div>

                        {/* Stats teaser */}
                        <div className="mt-6 grid grid-cols-3 gap-3">
                            {[
                                { icon: <Users size={16} />, val: '8+', label: 'Users' },
                                { icon: <Star size={16} />, val: '4.9', label: 'Rating' },
                                { icon: <Zap size={16} />, val: '50+', label: 'Skills' },
                            ].map(s => (
                                <div key={s.label} className="bg-white/5 rounded-xl p-3 text-center border border-white/10">
                                    <div className="text-purple-400 flex justify-center mb-1">{s.icon}</div>
                                    <div className="text-white font-black text-lg">{s.val}</div>
                                    <div className="text-purple-400 text-xs">{s.label}</div>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default LoginPage;
