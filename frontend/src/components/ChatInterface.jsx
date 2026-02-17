import React, { useState, useRef, useEffect } from 'react';
import { Send, Bot, User, Image as ImageIcon, Sparkles } from 'lucide-react';
import { apiService } from '../api';

const ChatMessage = ({ message }) => {
    const isUser = message.sender === 'user';

    return (
        <div className={`flex w-full mb-4 ${isUser ? 'justify-end' : 'justify-start'}`}>
            <div className={`max-w-[80%] flex ${isUser ? 'flex-row-reverse' : 'flex-row'} items-start gap-3`}>
                <div className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 ${isUser ? 'bg-indigo-600' : 'bg-emerald-600'}`}>
                    {isUser ? <User className="w-5 h-5 text-white" /> : <Bot className="w-5 h-5 text-white" />}
                </div>

                <div className={`p-4 rounded-2xl ${isUser ? 'bg-indigo-600 text-white rounded-tr-none' : 'bg-slate-700 text-slate-200 rounded-tl-none'}`}>
                    <div className="prose prose-invert prose-sm max-w-none whitespace-pre-wrap">
                        {message.text}
                    </div>
                    {message.image && (
                        <div className="mt-3 rounded-lg overflow-hidden border border-white/10">
                            <img src={message.image} alt="Generated Diagram" className="w-full h-auto object-cover" />
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

const ChatInterface = ({ contextData }) => {
    const [messages, setMessages] = useState([
        { id: 1, sender: 'nova', text: "Hello! I'm Nova, your AWS expert. Ask me about your costs, resources, or request a diagram of your architecture." }
    ]);
    const [input, setInput] = useState('');
    const [loading, setLoading] = useState(false);
    const messagesEndRef = useRef(null);

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    };

    useEffect(scrollToBottom, [messages]);

    const handleSend = async (e) => {
        e.preventDefault();
        if (!input.trim()) return;

        const userMsg = { id: Date.now(), sender: 'user', text: input };
        setMessages(prev => [...prev, userMsg]);
        setInput('');
        setLoading(true);

        try {
            const response = await apiService.sendMessage(userMsg.text, contextData);

            // Parse markdown-like response for image urls (simple heuristic for MVP)
            const text = response.data.response;
            let image = null;
            // Check if text contains markdown image syntax ![...](url)
            const imgMatch = text.match(/!\[.*?\]\((.*?)\)/);
            if (imgMatch) {
                image = imgMatch[1];
            }

            setMessages(prev => [...prev, {
                id: Date.now() + 1,
                sender: 'nova',
                text: text.replace(/!\[.*?\]\(.*?\)/g, ''), // Remove image markdown from text
                image: image
            }]);
        } catch (err) {
            setMessages(prev => [...prev, {
                id: Date.now() + 1,
                sender: 'nova',
                text: "Sorry, I encountered an error processing your request."
            }]);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="flex flex-col h-[600px] bg-slate-800 rounded-xl border border-slate-700 overflow-hidden shadow-lg">
            <div className="bg-slate-900/50 p-4 border-b border-slate-700 flex items-center justify-between">
                <h3 className="font-semibold text-white flex items-center gap-2">
                    <Sparkles className="w-4 h-4 text-emerald-400" />
                    <span>Nova Assistant</span>
                </h3>
                <span className="text-xs px-2 py-1 bg-emerald-500/10 text-emerald-400 rounded-full border border-emerald-500/20">
                    Powered by Nova Pro
                </span>
            </div>

            <div className="flex-1 overflow-y-auto p-4 space-y-4">
                {messages.map(msg => (
                    <ChatMessage key={msg.id} message={msg} />
                ))}
                {loading && (
                    <div className="flex justify-start mb-4">
                        <div className="flex items-start gap-3">
                            <div className="w-8 h-8 rounded-full bg-emerald-600 flex items-center justify-center flex-shrink-0">
                                <Bot className="w-5 h-5 text-white" />
                            </div>
                            <div className="bg-slate-700 p-4 rounded-2xl rounded-tl-none flex items-center space-x-2">
                                <div className="w-2 h-2 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></div>
                                <div className="w-2 h-2 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></div>
                                <div className="w-2 h-2 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></div>
                            </div>
                        </div>
                    </div>
                )}
                <div ref={messagesEndRef} />
            </div>

            <div className="p-4 bg-slate-900 border-t border-slate-700">
                <form onSubmit={handleSend} className="relative">
                    <input
                        type="text"
                        value={input}
                        onChange={(e) => setInput(e.target.value)}
                        placeholder="Ask about your infrastructure or costs..."
                        className="w-full pl-4 pr-12 py-3 bg-slate-800 border border-slate-600 rounded-xl text-white focus:ring-2 focus:ring-indigo-500 outline-none placeholder-slate-500"
                        disabled={loading}
                    />
                    <button
                        type="submit"
                        disabled={loading || !input.trim()}
                        className="absolute right-2 top-2 p-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                        <Send className="w-4 h-4" />
                    </button>
                </form>
            </div>
        </div>
    );
};

export default ChatInterface;
