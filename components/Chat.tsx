
import React, { useState, useRef, useEffect } from 'react';
import { ChatMessage } from '../types';
import { chatWithGemini } from '../services/geminiService';
import { useLanguage } from '../contexts/LanguageContext';

const Chat: React.FC = () => {
  const { t, currentLanguage } = useLanguage();
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [pendingImage, setPendingImage] = useState<string | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const handleSend = async () => {
    if (!input.trim() && !pendingImage) return;

    const userMessage: ChatMessage = {
      role: 'user',
      parts: []
    };

    if (input.trim()) {
      userMessage.parts.push({ text: input });
    }

    if (pendingImage) {
      userMessage.parts.push({
        inlineData: {
          mimeType: 'image/jpeg',
          data: pendingImage
        }
      });
    }

    const newMessages = [...messages, userMessage];
    setMessages(newMessages);
    setInput('');
    setPendingImage(null);
    setIsLoading(true);

    try {
      const response = await chatWithGemini(newMessages, currentLanguage);
      setMessages([...newMessages, { role: 'model', parts: [{ text: response }] }]);
    } catch (err) {
      console.error(err);
      setMessages([...newMessages, { role: 'model', parts: [{ text: "Sorry, I had trouble processing that." }] }]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        const base64 = (reader.result as string).split(',')[1];
        setPendingImage(base64);
      };
      reader.readAsDataURL(file);
    }
  };

  return (
    <div className="max-w-4xl mx-auto w-full h-[calc(100vh-120px)] sm:h-[80vh] flex flex-col bg-card-background rounded-3xl shadow-xl overflow-hidden border border-primary transition-colors duration-300">
      {/* Header removed, replaced with a subtle top bar */}
      <div className="p-3 sm:p-4 border-b border-primary bg-card-background/80 backdrop-blur-sm flex items-center justify-between sticky top-0 z-10">
        <div className="flex items-center space-x-3">
          <div className="w-8 h-8 bg-primary/50 rounded-full flex items-center justify-center text-secondary">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z" />
            </svg>
          </div>
          <div>
            <h2 className="font-bold text-text-white text-sm">{t('appTitle')} Assistant</h2>
            <p className="text-xs text-text-muted">{t('poweredBy')} Gemini AI</p>
          </div>
        </div>
      </div>

      <div ref={scrollRef} className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-4 sm:space-y-6 bg-card-background transition-colors duration-300">
        {messages.length === 0 && (
          <div className="h-full flex flex-col items-center justify-center text-center px-6 sm:px-10">
            <div className="w-14 h-14 sm:w-16 sm:h-16 bg-primary/20 rounded-2xl flex items-center justify-center mb-4 sm:mb-6 rotate-3 transition-transform hover:rotate-6">
              <span className="text-2xl sm:text-3xl">🌱</span>
            </div>
            <h3 className="text-lg sm:text-xl font-bold text-text-white mb-2">How can I help you today?</h3>
            <p className="text-text-muted max-w-sm text-sm">
              Ask me about plant care, identify a pest from a photo, or get advice on sustainable farming.
            </p>
          </div>
        )}
        {messages.map((m, i) => (
          <div key={i} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
            <div className={`max-w-[85%] rounded-2xl p-3 sm:p-4 shadow-sm ${
              m.role === 'user' 
                ? 'bg-primary text-text-white rounded-tr-sm' 
                : 'bg-primary/50 text-text-muted rounded-tl-sm'
            }`}>
              {m.parts.map((p, j) => (
                <div key={j}>
                  {p.text && <p className="text-sm leading-relaxed whitespace-pre-wrap">{p.text}</p>}
                  {p.inlineData && (
                    <img
                      src={`data:${p.inlineData.mimeType};base64,${p.inlineData.data}`}
                      className="mt-2 rounded-lg max-w-full max-h-60 border border-white/20"
                      alt="Uploaded"
                    />
                  )}
                </div>
              ))}
            </div>
          </div>
        ))}
        {isLoading && (
          <div className="flex justify-start">
            <div className="bg-primary/50 rounded-2xl p-4 rounded-tl-sm flex space-x-1.5 items-center h-10">
              <div className="w-1.5 h-1.5 bg-text-muted rounded-full animate-bounce"></div>
              <div className="w-1.5 h-1.5 bg-text-muted rounded-full animate-bounce [animation-delay:0.2s]"></div>
              <div className="w-1.5 h-1.5 bg-text-muted rounded-full animate-bounce [animation-delay:0.4s]"></div>
            </div>
          </div>
        )}
      </div>

      <div className="p-3 sm:p-4 border-t border-primary bg-card-background transition-colors duration-300">
        {pendingImage && (
          <div className="mb-4 relative inline-block group">
            <img src={`data:image/jpeg;base64,${pendingImage}`} className="h-16 sm:h-20 rounded-lg shadow-md border border-primary" alt="Preview" />
            <button
              onClick={() => setPendingImage(null)}
              className="absolute -top-2 -right-2 bg-background text-text-white rounded-full p-1 shadow-lg hover:bg-red-500 transition-colors"
            >
              <svg xmlns="http://www.w3.org/2000/svg" className="h-3 w-3" viewBox="0 0 20 20" fill="currentColor">
                <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" />
              </svg>
            </button>
          </div>
        )}
        <div className="flex items-center space-x-2 sm:space-x-3 bg-primary p-2 rounded-2xl border border-primary focus-within:ring-2 focus-within:ring-secondary/20 focus-within:border-secondary transition-all">
          <label className="p-2 text-text-muted hover:text-secondary cursor-pointer transition-colors rounded-xl hover:bg-card-background">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
            <input type="file" className="hidden" accept="image/*" onChange={handleImageUpload} />
          </label>
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSend()}
            placeholder={t('askCropMatePlaceholder')}
            className="flex-1 bg-transparent border-none text-sm text-text-white focus:outline-none placeholder-text-muted"
          />
          <button
            onClick={handleSend}
            disabled={isLoading || (!input.trim() && !pendingImage)}
            className="bg-secondary text-primary p-2 rounded-xl hover:bg-opacity-90 disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-sm hover:shadow-md active:scale-95"
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
            </svg>
          </button>
        </div>
      </div>
    </div>
  );
};

export default Chat;
