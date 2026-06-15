import React, { useState, useEffect } from 'react';
import { createRoot } from 'react-dom/client';
import SkillSwapPlatform from './SkillSwapPlatform.jsx';
import LoginPage from './src/LoginPage.jsx';
import './index.css';

const App = () => {
    const [user, setUser] = useState(null);
    const [checking, setChecking] = useState(true);

    useEffect(() => {
        const stored = localStorage.getItem('skillswap_user');
        const token = localStorage.getItem('skillswap_token');
        if (stored && token) {
            try {
                setUser(JSON.parse(stored));
            } catch {
                localStorage.clear();
            }
        }
        setChecking(false);
    }, []);

    const handleAuth = (userData) => {
        setUser(userData);
    };

    const handleLogout = () => {
        localStorage.removeItem('skillswap_token');
        localStorage.removeItem('skillswap_user');
        setUser(null);
    };

    if (checking) {
        return (
            <div className="min-h-screen bg-gradient-to-br from-slate-950 via-purple-950 to-slate-950 flex items-center justify-center">
                <div className="text-center">
                    <div className="w-16 h-16 border-4 border-purple-500/30 border-t-purple-500 rounded-full animate-spin mx-auto mb-4"></div>
                    <p className="text-purple-300 font-bold text-xl">Loading SkillSwap...</p>
                </div>
            </div>
        );
    }

    if (!user) {
        return <LoginPage onAuth={handleAuth} />;
    }

    return <SkillSwapPlatform currentUserData={user} onLogout={handleLogout} />;
};

createRoot(document.getElementById('root')).render(<App />);
