import React, { useState, useRef, useEffect } from 'react';
import type { ChatMessage, Probe, Target, Measurement, Alert } from '../types';
import { getGeminiInsights } from '../services/geminiService';
import { PaperAirplaneIcon, SparklesIcon } from './Icons';
import Card from './Card';

interface GeminiAssistantProps {
    probes: Probe[];
    targets: Target[];
    measurements: Measurement[];
    alerts: Alert[];
}

const GeminiAssistant: React.FC<GeminiAssistantProps> = ({ probes, targets, measurements, alerts }) => {
    const [messages, setMessages] = useState<ChatMessage[]>([]);
    const [input, setInput] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const messagesEndRef = useRef<HTMLDivElement>(null);

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    };

    useEffect(scrollToBottom, [messages]);

    const handleSendMessage = async () => {
        if (input.trim() === '' || isLoading) return;

        const userMessage: ChatMessage = { role: 'user', content: input };
        setMessages(prev => [...prev, userMessage]);
        setInput('');
        setIsLoading(true);

        try {
            const response = await getGeminiInsights(input, probes, targets, measurements, alerts);
            const modelMessage: ChatMessage = { role: 'model', content: response };
            setMessages(prev => [...prev, modelMessage]);
        } catch (error) {
            console.error(error);
            const errorMessage: ChatMessage = { role: 'model', content: 'An error occurred. Please try again.' };
            setMessages(prev => [...prev, errorMessage]);
        } finally {
            setIsLoading(false);
        }
    };

    const handleKeyPress = (e: React.KeyboardEvent<HTMLInputElement>) => {
        if (e.key === 'Enter') {
            handleSendMessage();
        }
    };
    
    const quickPrompts = [
        "Summarize the overall network health.",
        "What are the most critical active alerts?",
        "Which target has the highest average latency?",
        "Identify any unusual latency patterns in the last hour."
    ];
    
    const handleQuickPrompt = (prompt: string) => {
        setInput(prompt);
    }

    return (
        <Card className="flex flex-col h-full max-h-[calc(100vh-200px)] lg:max-h-full">
            <div className="flex items-center mb-4 p-4 border-b border-gray-700">
                <SparklesIcon className="h-6 w-6 text-purple-400 mr-3" />
                <h3 className="text-lg font-semibold text-gray-200">AI Assistant</h3>
            </div>

            <div className="flex-grow overflow-y-auto p-4 space-y-4">
                {messages.length === 0 && (
                    <div className="text-center text-gray-400">
                        <p>Ask me about your network...</p>
                        <div className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-2 text-sm">
                            {quickPrompts.map(prompt => (
                                <button key={prompt} onClick={() => handleQuickPrompt(prompt)} className="bg-gray-800/50 p-2 rounded-lg hover:bg-gray-700/50 transition-colors text-left">
                                    {prompt}
                                </button>
                            ))}
                        </div>
                    </div>
                )}
                {messages.map((msg, index) => (
                    <div key={index} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                        <div className={`max-w-xs md:max-w-md lg:max-w-lg px-4 py-2 rounded-xl ${msg.role === 'user' ? 'bg-blue-600 text-white' : 'bg-gray-700 text-gray-200'}`}>
                            <div className="prose prose-sm prose-invert" dangerouslySetInnerHTML={{ __html: msg.content.replace(/\n/g, '<br />') }} />
                        </div>
                    </div>
                ))}
                 {isLoading && (
                    <div className="flex justify-start">
                        <div className="max-w-xs md:max-w-md lg:max-w-lg px-4 py-2 rounded-xl bg-gray-700 text-gray-200">
                           <div className="flex items-center space-x-2">
                               <div className="w-2 h-2 bg-gray-400 rounded-full animate-pulse [animation-delay:-0.3s]"></div>
                               <div className="w-2 h-2 bg-gray-400 rounded-full animate-pulse [animation-delay:-0.15s]"></div>
                               <div className="w-2 h-2 bg-gray-400 rounded-full animate-pulse"></div>
                           </div>
                        </div>
                    </div>
                )}
                <div ref={messagesEndRef} />
            </div>

            <div className="p-4 border-t border-gray-700 mt-auto">
                <div className="flex items-center bg-gray-800 rounded-lg">
                    <input
                        type="text"
                        value={input}
                        onChange={e => setInput(e.target.value)}
                        onKeyPress={handleKeyPress}
                        placeholder="e.g., 'Any high latency issues?'"
                        className="w-full bg-transparent p-3 focus:outline-none text-gray-200 placeholder-gray-500"
                        disabled={isLoading}
                    />
                    <button onClick={handleSendMessage} disabled={isLoading} className="p-3 text-gray-400 hover:text-blue-400 disabled:text-gray-600 transition-colors">
                        <PaperAirplaneIcon className="w-6 h-6" />
                    </button>
                </div>
            </div>
        </Card>
    );
};

export default GeminiAssistant;