import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Send, Sparkles, Bot, HelpCircle, ArrowRight } from 'lucide-react';
import { Button, Badge } from '../UI';
import { Language } from '../../types';
import { Translate, useAutoTranslate } from '../Translate';

interface Message {
  id: string;
  sender: 'user' | 'bot';
  text: string;
  time: string;
}

interface AIAssistantProps {
  lang: Language;
}

export const AIAssistant: React.FC<AIAssistantProps> = ({ lang }) => {
  const [messages, setMessages] = useState<Message[]>(() => [
    {
      id: '1',
      sender: 'bot',
      text: "Hello! I am your circular waste coach. Ask me anything about home composting, materials recycling, local sorting criteria, or how to list upcycled goods!",
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    }
  ]);
  const [inputVal, setInputVal] = useState('');
  const [typing, setTyping] = useState(false);
  const chatEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, typing]);

  const p1 = useAutoTranslate("How do I compost citrus peels without ruining soil acidity?", lang);
  const p2 = useAutoTranslate("Is PVC-3 plastic recyclable in regular municipal yellow bins?", lang);
  const p3 = useAutoTranslate("Tips for restoring moldy cotton denim instead of discarding it.", lang);
  const p4 = useAutoTranslate("Which electronics carry severe heavy-metal disposal regulations?", lang);

  const QUICK_PROMPTS = [p1, p2, p3, p4];

  const handleSend = async (text: string) => {
    if (!text.trim()) return;

    const userMsg: Message = {
      id: Date.now().toString(),
      sender: 'user',
      text,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    setMessages(prev => [...prev, userMsg]);
    setInputVal('');
    setTyping(true);

    try {
      const recentHistory = messages.slice(-10).map(msg => ({
        sender: msg.sender,
        text: msg.text
      }));

      const response = await fetch('/api/assistant-chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: text,
          history: recentHistory,
          lang: lang
        })
      });

      if (!response.ok) {
        throw new Error(`Server returned error status ${response.status}`);
      }

      const data = await response.json();
      const replyText = data.text || "Sorry, I couldn't generate a response. Please try again.";

      const botMsg: Message = {
        id: (Date.now() + 1).toString(),
        sender: 'bot',
        text: replyText,
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };

      setMessages(prev => [...prev, botMsg]);
    } catch (error: any) {
      console.log("AI Assistant Chat alert:", error?.message || error);
      
      const botErrorText = "I encountered an error connecting to the AI brain. Please check your internet connection or try again later.";
      
      const botMsg: Message = {
        id: (Date.now() + 1).toString(),
        sender: 'bot',
        text: botErrorText,
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };
      setMessages(prev => [...prev, botMsg]);
    } finally {
      setTyping(false);
    }
  };

  const inputPlaceholder = useAutoTranslate("Ask about recycling, composting...", lang);
  const sendLabel = useAutoTranslate("Send", lang);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 max-w-5xl mx-auto h-[calc(100vh-220px)] sm:h-[calc(100vh-180px)] min-h-[380px] sm:min-h-[500px]">
      
      {/* Suggestions Column */}
      <div className="hidden lg:flex lg:col-span-4 space-y-4 text-left flex-col justify-between h-full">
        <div className="space-y-4">
          <div className="p-4 rounded-xl bg-[#f0fdf4]/60 dark:bg-slate-900/60 border border-emerald-100 dark:border-slate-850">
            <h4 className="text-sm font-bold text-[#3E7BB8] dark:text-white flex items-center gap-1.5">
              <Sparkles className="w-4 h-4 text-[#3E7BB8] animate-pulse" />
              <Translate lang={lang}>Circular Wisdom Chatbot</Translate>
            </h4>
            <p className="text-xs text-gray-600 dark:text-gray-400 mt-1.5 leading-relaxed">
              <Translate lang={lang}>Equipped with deep understanding of molecular polymer grades, composting biology, and upcycling repair frameworks.</Translate>
            </p>
          </div>

          <div className="space-y-2">
            <h5 className="text-[10px] font-bold text-gray-400 dark:text-gray-500 uppercase tracking-wider pl-1">
              <Translate lang={lang}>Suggested Questions:</Translate>
            </h5>
            {QUICK_PROMPTS.map((prompt, idx) => {
              return (
                <button
                  key={idx}
                  type="button"
                  onClick={() => handleSend(prompt)}
                  className="w-full text-left p-3.5 text-xs rounded-lg border border-gray-200 dark:border-slate-800 hover:border-[#3E7BB8]/40 hover:bg-emerald-50/30 dark:hover:bg-slate-800/30 transition duration-150 flex items-start gap-2.5 group cursor-pointer shadow-xs"
                >
                  <HelpCircle className="w-3.5 h-3.5 mt-0.5 shrink-0 text-[#3E7BB8]" />
                  <span className="flex-1 text-gray-700 dark:text-gray-300 font-medium group-hover:text-[#3E7BB8] dark:group-hover:text-green-400 leading-snug">{prompt}</span>
                  <ArrowRight className="w-3.5 h-3.5 text-gray-400 shrink-0 self-center transition duration-150 group-hover:translate-x-0.5" />
                </button>
              );
            })}
          </div>
        </div>

        {/* Note info */}
        <p className="text-[10px] text-gray-400 dark:text-gray-500 leading-normal pl-1">
          <Translate lang={lang}>EcoWise AI leverages Gemini LLMs to answer chemical, thermal, and mechanical segregation inquiries. Never expose live lithium batteries or battery chemical cores to direct heat or moisture.</Translate>
        </p>
      </div>

      {/* Main Conversational Board */}
      <div className="lg:col-span-8 flex flex-col h-full rounded-xl border border-gray-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm overflow-hidden">
        {/* Chat Header */}
        <div className="px-4 sm:px-6 py-3.5 sm:py-4 border-b border-gray-200 dark:border-slate-800 flex items-center justify-between bg-slate-50/50 dark:bg-slate-950 text-left">
          <div className="flex items-center gap-2.5 sm:gap-3">
            <div className="w-8 h-8 rounded bg-[#3E7BB8] text-white flex items-center justify-center shrink-0">
              <Bot className="w-4 h-4" />
            </div>
            <div>
              <h4 className="text-xs sm:text-sm font-bold text-gray-900 dark:text-white">
                <Translate lang={lang}>EcoWise Assistant</Translate>
              </h4>
              <span className="text-[9px] sm:text-[10px] text-emerald-800 dark:text-green-400 font-semibold flex items-center gap-1">
                <span className="w-1.5 h-1.5 bg-[#3E7BB8] rounded-full animate-pulse" /> <Translate lang={lang}>Online & Responsive</Translate>
              </span>
            </div>
          </div>
          <Badge variant="success" className="text-[9px] px-1.5 py-0.5 sm:text-xs">GEMINI POWERED</Badge>
        </div>

        {/* Conversation Board scrolls */}
        <div className="flex-1 p-4 sm:p-6 overflow-y-auto space-y-3.5 sm:space-y-4.5 text-left bg-white dark:bg-slate-900">
          {messages.map((msg) => (
            <div 
              key={msg.id} 
              className={`flex gap-2.5 sm:gap-3 max-w-[90%] sm:max-w-[85%] ${msg.sender === 'user' ? 'ml-auto flex-row-reverse' : ''}`}
            >
              {msg.sender === 'bot' && (
                <div className="w-7 h-7 sm:w-8 sm:h-8 rounded bg-gray-100 dark:bg-slate-800 text-gray-650 dark:text-gray-300 flex items-center justify-center shrink-0 border border-gray-200 dark:border-slate-700">
                  <Bot className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-[#3E7BB8] dark:text-emerald-400" />
                </div>
              )}
              <div className="space-y-1">
                <div 
                  className={`px-3.5 py-2 sm:px-4 sm:py-2.5 rounded-lg text-xs sm:text-sm leading-relaxed shadow-xs
                    ${msg.sender === 'user' 
                      ? 'bg-[#3E7BB8] text-white rounded-tr-none font-medium' 
                      : msg.text.includes('⚠️')
                        ? 'bg-red-50 dark:bg-red-950/20 text-red-800 dark:text-red-200 border border-red-200 dark:border-red-900/40 rounded-tl-none font-medium'
                        : 'bg-[#f8fafc] dark:bg-slate-850 text-slate-850 dark:text-gray-100 rounded-tl-none border border-slate-200/80 dark:border-slate-800 font-medium'}`}
                >
                  {msg.sender === 'bot' ? (
                    <Translate lang={lang}>{msg.text}</Translate>
                  ) : (
                    msg.text
                  )}
                </div>
                <span className="block text-[8px] sm:text-[9px] text-gray-450 dark:text-gray-500 font-mono text-right">{msg.time}</span>
              </div>
            </div>
          ))}

          {/* Typing Indicator */}
          <AnimatePresence>
            {typing && (
              <motion.div 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="flex gap-3 max-w-[80%]"
              >
                <div className="w-7 h-7 sm:w-8 sm:h-8 rounded bg-gray-100 dark:bg-slate-800 text-gray-600 dark:text-gray-300 flex items-center justify-center shrink-0">
                  <Bot className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-[#3E7BB8]" />
                </div>
                <div className="bg-slate-50 dark:bg-slate-850 px-3.5 py-2 rounded-lg rounded-tl-none flex items-center gap-1 border border-gray-200 dark:border-slate-800 shadow-xs">
                  <span className="w-1.5 h-1.5 bg-[#3E7BB8] rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                  <span className="w-1.5 h-1.5 bg-[#3E7BB8] rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                  <span className="w-1.5 h-1.5 bg-[#3E7BB8] rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          <div ref={chatEndRef} />
        </div>

        {/* Mobile horizontal prompts */}
        <div className="flex lg:hidden overflow-x-auto gap-2 px-4 py-2 bg-slate-50 dark:bg-slate-950 border-t border-gray-200 dark:border-slate-800 no-scrollbar select-none shrink-0">
          {QUICK_PROMPTS.map((prompt, idx) => {
            return (
              <button
                key={idx}
                type="button"
                onClick={() => handleSend(prompt)}
                className="shrink-0 text-left px-3.5 py-2 text-[11px] rounded-lg border border-gray-200 dark:border-slate-800 bg-white dark:bg-slate-900 transition duration-150 cursor-pointer whitespace-nowrap font-medium text-gray-700 dark:text-gray-300 hover:border-[#3E7BB8]/40 hover:bg-emerald-50/20"
              >
                {prompt}
              </button>
            );
          })}
        </div>

        {/* Send panel */}
        <div className="p-3 sm:p-4 border-t border-gray-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950">
          <form 
            onSubmit={(e) => {
              e.preventDefault();
              handleSend(inputVal);
            }}
            className="flex gap-2"
          >
            <input
              type="text"
              placeholder={inputPlaceholder}
              value={inputVal}
              onChange={(e) => setInputVal(e.target.value)}
              className="flex-1 px-4 py-2.5 bg-white border border-gray-200 dark:border-slate-800 rounded text-xs sm:text-sm focus:outline-none focus:ring-1 focus:ring-[#3E7BB8] text-gray-950"
            />
            <Button 
              type="submit" 
              variant="primary" 
              className="py-2.5 px-4 rounded bg-[#3E7BB8] text-white font-semibold hover:bg-emerald-900 transition cursor-pointer" 
              icon={<Send className="w-3.5 h-3.5 sm:w-4 sm:h-4" />}
            >
              <span className="hidden sm:inline">{sendLabel}</span>
            </Button>
          </form>
        </div>
      </div>

    </div>
  );
};
