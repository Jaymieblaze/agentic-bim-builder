'use client';

import { useState } from 'react';

type Message = {
  role: 'user' | 'agent' | 'system';
  content: string;
};

export default function Home() {
  const [prompt, setPrompt] = useState('');
  const [messages, setMessages] = useState<Message[]>([
    { role: 'system', content: 'SYSTEM READY. WAITING FOR ARCHITECTURAL INTENT...' }
  ]);
  const [isExecuting, setIsExecuting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!prompt.trim()) return;

    const newMessages = [...messages, { role: 'user', content: prompt } as Message];
    setMessages(newMessages);
    setPrompt('');
    setIsExecuting(true);

    try {
      // We will build this API route next
      const response = await fetch('/api/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt }),
      });

      const data = await response.json();

      if (response.ok) {
        setMessages((prev) => [
          ...prev,
          { role: 'agent', content: `// CODE GENERATED & SENT TO LOCAL HOST\n${data.code}` }
        ]);
      } else {
        throw new Error(data.error || 'Failed to generate code.');
      }
    } catch (error: any) {
      setMessages((prev) => [
        ...prev,
        { role: 'system', content: `ERROR: ${error.message}` }
      ]);
    } finally {
      setIsExecuting(false);
    }
  };

  return (
    <main className="flex min-h-screen flex-col items-center justify-between p-8 bg-black text-gray-200 font-mono">
      <div className="z-10 w-full max-w-5xl flex flex-col h-full border border-gray-800 rounded-sm">
        
        {/* Header */}
        <header className="p-4 border-b border-gray-800 bg-gray-950 flex justify-between items-center">
          <h1 className="text-xl font-bold tracking-widest text-white">BIM.AGENT//TERMINAL</h1>
          <span className="text-xs text-green-500 animate-pulse">● LIVE</span>
        </header>

        {/* Chat / Log Window */}
        <div className="flex-1 p-6 overflow-y-auto min-h-[60vh] flex flex-col gap-4 bg-[#0a0a0a]">
          {messages.map((msg, index) => (
            <div 
              key={index} 
              className={`p-4 border ${
                msg.role === 'user' 
                  ? 'border-blue-900 bg-blue-950/20 text-blue-200 ml-auto w-3/4' 
                  : msg.role === 'system'
                  ? 'border-red-900 bg-red-950/20 text-red-500 text-sm'
                  : 'border-gray-800 bg-gray-900 text-green-400 w-full whitespace-pre-wrap'
              }`}
            >
              <span className="text-xs uppercase opacity-50 block mb-2">{msg.role}</span>
              {msg.content}
            </div>
          ))}
          {isExecuting && (
            <div className="p-4 border border-yellow-900 bg-yellow-950/20 text-yellow-500 w-full animate-pulse">
              <span className="text-xs uppercase opacity-50 block mb-2">agent</span>
              Processing architectural constraints... Generating pyRevit execution script...
            </div>
          )}
        </div>

        {/* Input Area */}
        <form onSubmit={handleSubmit} className="p-4 border-t border-gray-800 bg-gray-950 flex gap-4">
          <input
            type="text"
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            placeholder="Describe the geometry or system to generate..."
            className="flex-1 bg-black border border-gray-800 p-3 text-white focus:outline-none focus:border-white transition-colors"
            disabled={isExecuting}
          />
          <button 
            type="submit" 
            disabled={isExecuting || !prompt.trim()}
            className="bg-white text-black px-8 py-3 font-bold hover:bg-gray-300 disabled:opacity-50 transition-colors uppercase tracking-wider"
          >
            Execute
          </button>
        </form>

      </div>
    </main>
  );
}