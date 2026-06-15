import React, { useState, useRef, useEffect } from 'react';
import { Send, Paperclip, Smile, Video, Phone, MoreVertical, Image, File, X, Check, CheckCheck } from 'lucide-react';

const ChatInterface = ({ user, onClose }) => {
    const [messages, setMessages] = useState([
        {
            id: 1,
            sender: 'them',
            text: "Hey! I saw you're interested in learning guitar. I'd love to help!",
            time: '10:30 AM',
            read: true
        },
        {
            id: 2,
            sender: 'me',
            text: "That's awesome! I've been wanting to learn for a while now.",
            time: '10:32 AM',
            read: true
        },
        {
            id: 3,
            sender: 'them',
            text: "Perfect! And I'm really excited to learn web development from you. When would you like to start?",
            time: '10:33 AM',
            read: true
        },
        {
            id: 4,
            sender: 'me',
            text: "How about this weekend? We could do a video call.",
            time: '10:35 AM',
            read: true
        }
    ]);
    const [newMessage, setNewMessage] = useState('');
    const [isTyping, setIsTyping] = useState(false);
    const messagesEndRef = useRef(null);

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    };

    useEffect(() => {
        scrollToBottom();
    }, [messages]);

    const handleSend = () => {
        if (newMessage.trim()) {
            setMessages([...messages, {
                id: messages.length + 1,
                sender: 'me',
                text: newMessage,
                time: new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }),
                read: false
            }]);
            setNewMessage('');

            // Simulate typing indicator
            setIsTyping(true);
            setTimeout(() => {
                setIsTyping(false);
            }, 2000);
        }
    };

    return (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-xl flex items-center justify-center p-4 z-50 animate-fadeIn">
            <div className="relative w-full max-w-4xl h-[80vh] flex flex-col">
                <div className={`absolute inset-0 bg-gradient-to-r ${user.color} rounded-3xl blur-3xl opacity-30 animate-pulse`}></div>

                <div className="relative bg-gradient-to-br from-white/15 to-white/5 backdrop-blur-2xl rounded-3xl border-2 border-white/30 flex flex-col h-full overflow-hidden">
                    {/* Chat Header */}
                    <div className="bg-gradient-to-r from-white/10 to-white/5 backdrop-blur-md border-b-2 border-white/20 p-6">
                        <div className="flex items-center justify-between">
                            <div className="flex items-center gap-4">
                                <div className="relative">
                                    <div className={`absolute inset-0 bg-gradient-to-br ${user.color} rounded-2xl blur-xl opacity-75`}></div>
                                    <div className={`relative w-16 h-16 bg-gradient-to-br ${user.color} rounded-2xl flex items-center justify-center text-white font-black text-xl shadow-2xl`}>
                                        {user.avatar}
                                    </div>
                                    {user.online && (
                                        <div className="absolute -bottom-1 -right-1 w-5 h-5 bg-green-500 rounded-full border-4 border-white/20"></div>
                                    )}
                                </div>
                                <div>
                                    <h3 className="text-2xl font-black text-white">{user.name}</h3>
                                    <p className="text-sm text-green-400 font-bold flex items-center gap-2">
                                        {user.online ? '🟢 Online' : '⚫ Offline'}
                                    </p>
                                </div>
                            </div>
                            <div className="flex items-center gap-3">
                                <button className="p-3 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 rounded-2xl transition-all transform hover:scale-110">
                                    <Video className="text-white" size={22} />
                                </button>
                                <button className="p-3 bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-500 hover:to-emerald-500 rounded-2xl transition-all transform hover:scale-110">
                                    <Phone className="text-white" size={22} />
                                </button>
                                <button className="p-3 bg-white/10 hover:bg-white/20 rounded-2xl transition-all transform hover:scale-110">
                                    <MoreVertical className="text-white" size={22} />
                                </button>
                                <button
                                    onClick={onClose}
                                    className="p-3 bg-red-500/20 hover:bg-red-500/30 rounded-2xl transition-all transform hover:scale-110 border-2 border-red-400/30"
                                >
                                    <X className="text-red-400" size={22} />
                                </button>
                            </div>
                        </div>
                    </div>

                    {/* Messages Area */}
                    <div className="flex-1 overflow-y-auto p-6 space-y-4 scrollbar-thin scrollbar-thumb-purple-500 scrollbar-track-transparent">
                        {messages.map((message) => (
                            <div
                                key={message.id}
                                className={`flex ${message.sender === 'me' ? 'justify-end' : 'justify-start'} animate-fadeInUp`}
                            >
                                <div className={`max-w-md ${message.sender === 'me' ? 'order-2' : 'order-1'}`}>
                                    <div className={`relative group ${message.sender === 'me' ? 'ml-auto' : ''}`}>
                                        {message.sender === 'me' && (
                                            <div className="absolute inset-0 bg-gradient-to-r from-purple-600 to-pink-600 rounded-2xl blur-xl opacity-50 group-hover:opacity-75 transition-all"></div>
                                        )}
                                        <div className={`relative px-6 py-4 rounded-2xl ${message.sender === 'me'
                                                ? 'bg-gradient-to-r from-purple-600 to-pink-600 text-white'
                                                : 'bg-white/10 backdrop-blur-md text-white border-2 border-white/20'
                                            }`}>
                                            <p className="text-base font-medium leading-relaxed">{message.text}</p>
                                            <div className="flex items-center justify-end gap-2 mt-2">
                                                <span className={`text-xs font-bold ${message.sender === 'me' ? 'text-white/70' : 'text-purple-300'
                                                    }`}>
                                                    {message.time}
                                                </span>
                                                {message.sender === 'me' && (
                                                    message.read ? (
                                                        <CheckCheck size={14} className="text-blue-300" />
                                                    ) : (
                                                        <Check size={14} className="text-white/70" />
                                                    )
                                                )}
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        ))}

                        {isTyping && (
                            <div className="flex justify-start animate-fadeInUp">
                                <div className="bg-white/10 backdrop-blur-md border-2 border-white/20 px-6 py-4 rounded-2xl">
                                    <div className="flex gap-2">
                                        <div className="w-2 h-2 bg-purple-400 rounded-full animate-bounce"></div>
                                        <div className="w-2 h-2 bg-pink-400 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
                                        <div className="w-2 h-2 bg-cyan-400 rounded-full animate-bounce" style={{ animationDelay: '0.4s' }}></div>
                                    </div>
                                </div>
                            </div>
                        )}
                        <div ref={messagesEndRef} />
                    </div>

                    {/* Input Area */}
                    <div className="bg-gradient-to-r from-white/10 to-white/5 backdrop-blur-md border-t-2 border-white/20 p-6">
                        <div className="flex items-center gap-3">
                            <button className="p-3 bg-white/10 hover:bg-white/20 rounded-2xl transition-all transform hover:scale-110">
                                <Paperclip className="text-purple-300" size={22} />
                            </button>
                            <button className="p-3 bg-white/10 hover:bg-white/20 rounded-2xl transition-all transform hover:scale-110">
                                <Image className="text-purple-300" size={22} />
                            </button>
                            <div className="flex-1 relative">
                                <input
                                    type="text"
                                    value={newMessage}
                                    onChange={(e) => setNewMessage(e.target.value)}
                                    onKeyPress={(e) => e.key === 'Enter' && handleSend()}
                                    placeholder="Type your message..."
                                    className="w-full px-6 py-4 bg-white/10 backdrop-blur-md border-2 border-white/20 rounded-2xl focus:outline-none focus:ring-4 focus:ring-purple-500/50 focus:border-purple-400 text-white placeholder-purple-300 font-medium transition-all"
                                />
                            </div>
                            <button className="p-3 bg-white/10 hover:bg-white/20 rounded-2xl transition-all transform hover:scale-110">
                                <Smile className="text-purple-300" size={22} />
                            </button>
                            <button
                                onClick={handleSend}
                                className="relative p-4 bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-500 hover:to-pink-500 rounded-2xl transition-all transform hover:scale-110 overflow-hidden group"
                            >
                                <div className="absolute inset-0 bg-gradient-to-r from-white/0 via-white/30 to-white/0 transform -translate-x-full group-hover:translate-x-full transition-transform duration-1000"></div>
                                <Send className="text-white relative" size={22} />
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ChatInterface;
