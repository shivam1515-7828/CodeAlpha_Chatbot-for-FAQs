import React, { useState, useEffect, useRef } from 'react';
import axios from 'axios';
import { format } from 'date-fns';
import { 
  Send, Bot, User, Trash2, Moon, Sun, Mic, MicOff, AlertCircle
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

// Types
type Role = 'user' | 'bot';

interface Message {
  id: string;
  text: string;
  role: Role;
  timestamp: Date;
  confidence?: number;
  isTyping?: boolean;
}

const API_URL = 'http://localhost:8000/api';

function App() {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: 'welcome',
      text: 'Hello! I am your FAQ Chatbot. How can I help you today?',
      role: 'bot',
      timestamp: new Date()
    }
  ]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [darkMode, setDarkMode] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  
  // Speech Recognition setup
  const recognitionRef = useRef<any>(null);

  useEffect(() => {
    // Check system preference
    if (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) {
      setDarkMode(true);
    }
    
    // Setup Speech Recognition
    if ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window) {
      const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
      recognitionRef.current = new SpeechRecognition();
      recognitionRef.current.continuous = false;
      recognitionRef.current.interimResults = false;
      
      recognitionRef.current.onresult = (event: any) => {
        const transcript = event.results[0][0].transcript;
        setInput(transcript);
        setIsListening(false);
      };
      
      recognitionRef.current.onerror = () => {
        setIsListening(false);
      };
      
      recognitionRef.current.onend = () => {
        setIsListening(false);
      };
    }
  }, []);

  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [darkMode]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isTyping]);

  const toggleTheme = () => setDarkMode(!darkMode);

  const toggleListening = () => {
    if (isListening) {
      recognitionRef.current?.stop();
      setIsListening(false);
    } else {
      recognitionRef.current?.start();
      setIsListening(true);
    }
  };

  const clearChat = () => {
    setMessages([
      {
        id: Date.now().toString(),
        text: 'Hello! I am your FAQ Chatbot. How can I help you today?',
        role: 'bot',
        timestamp: new Date()
      }
    ]);
  };

  const handleSend = async (e?: React.FormEvent) => {
    e?.preventDefault();
    
    if (!input.trim()) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      text: input.trim(),
      role: 'user',
      timestamp: new Date()
    };
    
    setMessages(prev => [...prev, userMessage]);
    setInput('');
    setIsTyping(true);

    try {
      const res = await axios.post(`${API_URL}/chat`, { message: userMessage.text });
      
      // Artificial delay for realism
      setTimeout(() => {
        setIsTyping(false);
        const botResponse: Message = {
          id: (Date.now() + 1).toString(),
          text: res.data.answer,
          role: 'bot',
          timestamp: new Date(),
          confidence: res.data.confidence
        };
        setMessages(prev => [...prev, botResponse]);
      }, 800);
      
    } catch (error) {
      setTimeout(() => {
        setIsTyping(false);
        const errorResponse: Message = {
          id: (Date.now() + 1).toString(),
          text: 'Sorry, I am having trouble connecting to the server. Please check if the backend is running.',
          role: 'bot',
          timestamp: new Date()
        };
        setMessages(prev => [...prev, errorResponse]);
      }, 800);
    }
  };

  return (
    <div className="flex justify-center items-center min-h-screen p-4 sm:p-6 bg-gradient-to-br from-primary-50 to-primary-100 dark:from-dark-900 dark:to-dark-800 transition-colors duration-500">
      <div className="w-full max-w-4xl h-[90vh] bg-white dark:bg-dark-800 rounded-2xl shadow-2xl flex flex-col overflow-hidden border border-gray-100 dark:border-dark-700">
        
        {/* Header */}
        <div className="flex justify-between items-center px-6 py-4 border-b border-gray-100 dark:border-dark-700 bg-white/50 dark:bg-dark-800/50 backdrop-blur-md">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-primary-100 dark:bg-primary-900/30 flex items-center justify-center">
              <Bot className="w-6 h-6 text-primary-600 dark:text-primary-500" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-gray-800 dark:text-white">FAQ Chatbot</h1>
              <div className="flex items-center gap-2">
                <span className="relative flex h-2 w-2">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-primary-500"></span>
                </span>
                <span className="text-xs text-gray-500 dark:text-gray-400 font-medium">Online</span>
              </div>
            </div>
          </div>
          
          <div className="flex gap-2">
            <button 
              onClick={clearChat}
              className="p-2.5 rounded-full hover:bg-gray-100 dark:hover:bg-dark-700 text-gray-500 dark:text-gray-400 transition-colors"
              title="Clear Chat"
            >
              <Trash2 className="w-5 h-5" />
            </button>
            <button 
              onClick={toggleTheme}
              className="p-2.5 rounded-full hover:bg-gray-100 dark:hover:bg-dark-700 text-gray-500 dark:text-gray-400 transition-colors"
              title="Toggle Theme"
            >
              {darkMode ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Chat Area */}
        <div className="flex-1 overflow-y-auto px-4 py-6 scrollbar-hide space-y-6">
          <AnimatePresence>
            {messages.map((msg) => (
              <motion.div
                key={msg.id}
                initial={{ opacity: 0, y: 10, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9 }}
                transition={{ duration: 0.2 }}
                className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                <div className={`flex gap-3 max-w-[85%] sm:max-w-[70%] ${msg.role === 'user' ? 'flex-row-reverse' : 'flex-row'}`}>
                  
                  {/* Avatar */}
                  <div className={`mt-auto shrink-0 w-8 h-8 rounded-full flex items-center justify-center ${
                    msg.role === 'user' 
                      ? 'bg-blue-100 text-blue-600 dark:bg-blue-900/30 dark:text-blue-400' 
                      : 'bg-primary-100 text-primary-600 dark:bg-primary-900/30 dark:text-primary-400'
                  }`}>
                    {msg.role === 'user' ? <User className="w-5 h-5" /> : <Bot className="w-5 h-5" />}
                  </div>
                  
                  {/* Bubble */}
                  <div className="flex flex-col gap-1">
                    <div className={`px-5 py-3.5 rounded-2xl ${
                      msg.role === 'user' 
                        ? 'bg-blue-600 text-white rounded-br-sm shadow-md shadow-blue-500/20' 
                        : 'bg-white dark:bg-dark-700 text-gray-800 dark:text-gray-100 border border-gray-100 dark:border-dark-600 rounded-bl-sm shadow-sm'
                    } text-[15px] leading-relaxed break-words`}>
                      {msg.text}
                    </div>
                    
                    {/* Meta info */}
                    <div className={`flex items-center gap-2 text-[11px] text-gray-400 font-medium px-1 ${
                      msg.role === 'user' ? 'justify-end' : 'justify-start'
                    }`}>
                      <span>{format(msg.timestamp, 'HH:mm')}</span>
                      {msg.confidence !== undefined && msg.role === 'bot' && (
                        <>
                          <span>•</span>
                          <span className={`${
                            msg.confidence > 0.5 ? 'text-primary-500' : 'text-amber-500'
                          }`}>
                            Score: {(msg.confidence * 100).toFixed(0)}%
                          </span>
                        </>
                      )}
                    </div>
                  </div>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
          
          {/* Typing Indicator */}
          {isTyping && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="flex justify-start"
            >
              <div className="flex gap-3 max-w-[70%]">
                <div className="mt-auto shrink-0 w-8 h-8 rounded-full bg-primary-100 text-primary-600 dark:bg-primary-900/30 dark:text-primary-400 flex items-center justify-center">
                  <Bot className="w-5 h-5" />
                </div>
                <div className="bg-white dark:bg-dark-700 border border-gray-100 dark:border-dark-600 rounded-2xl rounded-bl-sm px-5 py-4 shadow-sm flex items-center gap-1.5 h-[46px]">
                  <div className="w-2 h-2 bg-primary-400 rounded-full animate-bounce [animation-delay:-0.3s]"></div>
                  <div className="w-2 h-2 bg-primary-400 rounded-full animate-bounce [animation-delay:-0.15s]"></div>
                  <div className="w-2 h-2 bg-primary-400 rounded-full animate-bounce"></div>
                </div>
              </div>
            </motion.div>
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Input Area */}
        <form 
          onSubmit={handleSend}
          className="p-4 sm:p-6 bg-white dark:bg-dark-800 border-t border-gray-100 dark:border-dark-700"
        >
          <div className="relative flex items-center bg-gray-50 dark:bg-dark-900 border border-gray-200 dark:border-dark-600 rounded-full shadow-sm focus-within:ring-2 focus-within:ring-primary-500/20 focus-within:border-primary-500 transition-all duration-300">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask me a question..."
              className="flex-1 bg-transparent border-none py-4 px-6 text-gray-800 dark:text-white placeholder:text-gray-400 focus:outline-none focus:ring-0"
            />
            
            <div className="flex items-center pr-3 gap-1">
              {recognitionRef.current && (
                <button
                  type="button"
                  onClick={toggleListening}
                  className={`p-2.5 rounded-full transition-colors ${
                    isListening 
                      ? 'bg-red-100 text-red-600 dark:bg-red-900/30 dark:text-red-400 animate-pulse' 
                      : 'hover:bg-gray-200 dark:hover:bg-dark-800 text-gray-500 dark:text-gray-400'
                  }`}
                  title="Voice Input"
                >
                  {isListening ? <Mic className="w-5 h-5" /> : <MicOff className="w-5 h-5" />}
                </button>
              )}
              
              <button
                type="submit"
                disabled={!input.trim() || isTyping}
                className="p-3 mr-1 bg-primary-600 hover:bg-primary-700 active:bg-primary-800 disabled:bg-primary-300 disabled:cursor-not-allowed text-white rounded-full transition-all duration-300 transform active:scale-95 flex items-center justify-center shadow-md shadow-primary-500/30"
              >
                <Send className="w-5 h-5" />
              </button>
            </div>
          </div>
          <div className="mt-3 text-center text-xs text-gray-400 flex items-center justify-center gap-1.5">
            <AlertCircle className="w-3.5 h-3.5" />
            Answers are based on the internal predefined FAQ dataset.
          </div>
        </form>

      </div>
    </div>
  );
}

export default App;
