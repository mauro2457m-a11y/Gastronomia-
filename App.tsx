import React, { useState, useRef, useEffect } from 'react';
import { Send, UtensilsCrossed, ChefHat, Sparkles, Key, ArrowRight, Lock } from 'lucide-react';
import { Message, Sender, AudioData } from './types';
import { sendMessageToGemini } from './services/geminiService';
import { AudioRecorder } from './components/AudioRecorder';
import { ChatMessage } from './components/ChatMessage';

// Initial welcome message
const WELCOME_MESSAGE: Message = {
  id: 'welcome',
  sender: Sender.Bot,
  content: "Olá! Sou o ChefIA 👨‍🍳. O que vamos cozinhar hoje? \n\nPosso ajudar com:\n* 🥘 Receitas criativas com o que você tem na geladeira\n* ⏱️ Dicas de preparo e substituições\n* 📅 Planejamento de refeições\n\nPode escrever ou **falar comigo** pelo microfone!",
  timestamp: new Date()
};

const App: React.FC = () => {
  const [hasStarted, setHasStarted] = useState(false);
  const [messages, setMessages] = useState<Message[]>([WELCOME_MESSAGE]);
  const [inputValue, setInputValue] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  
  // Safe localStorage access
  const [apiKey, setApiKey] = useState(() => {
    try {
      return localStorage.getItem('chefia_api_key') || '';
    } catch {
      return '';
    }
  });

  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    if (hasStarted) {
      scrollToBottom();
    }
  }, [messages, hasStarted]);

  useEffect(() => {
    try {
      if (apiKey) {
        localStorage.setItem('chefia_api_key', apiKey);
      }
    } catch (e) {
      // Ignore storage errors
    }
  }, [apiKey]);

  const handleSendMessage = async (text?: string, audioData?: AudioData) => {
    if ((!text && !audioData) || isLoading) return;
    if (!apiKey) {
      alert("Por favor, configure sua chave de API.");
      setHasStarted(false);
      return;
    }

    const newMessageId = Date.now().toString();
    const timestamp = new Date();
    let userMessage: Message;

    if (audioData) {
      userMessage = {
        id: newMessageId,
        sender: Sender.User,
        content: "Mensagem de áudio",
        isAudio: true,
        timestamp
      };
    } else {
      userMessage = {
        id: newMessageId,
        sender: Sender.User,
        content: text || "",
        timestamp
      };
    }

    setMessages(prev => [...prev, userMessage]);
    setInputValue('');
    setIsLoading(true);

    try {
      // Call Gemini Service
      const responseText = await sendMessageToGemini(
        text || null,
        audioData ? audioData.base64 : null,
        audioData ? audioData.mimeType : null,
        messages,
        apiKey
      );

      const botMessage: Message = {
        id: (Date.now() + 1).toString(),
        sender: Sender.Bot,
        content: responseText,
        timestamp: new Date()
      };

      setMessages(prev => [...prev, botMessage]);
    } catch (error) {
      const errorMessage: Message = {
        id: (Date.now() + 1).toString(),
        sender: Sender.Bot,
        content: "Ops! Tive um problema na cozinha. Verifique se sua Chave de API está correta.",
        timestamp: new Date()
      };
      setMessages(prev => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleTextSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (inputValue.trim()) {
      handleSendMessage(inputValue);
    }
  };

  const handleAudioRecorded = (data: AudioData) => {
    handleSendMessage(undefined, data);
  };

  const handleStart = () => {
    if (!apiKey.trim()) {
      alert("Por favor, insira uma Chave de API válida para continuar.");
      return;
    }
    setHasStarted(true);
  };

  if (!hasStarted) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen bg-orange-50 p-6 relative overflow-hidden">
        {/* Background decorative elements */}
        <div className="absolute top-10 left-10 text-orange-200 animate-bounce delay-700">
          <UtensilsCrossed size={64} />
        </div>
        <div className="absolute bottom-20 right-10 text-orange-200 animate-pulse">
          <ChefHat size={80} />
        </div>

        <div className="bg-white/80 backdrop-blur-sm p-8 md:p-12 rounded-3xl shadow-2xl max-w-lg w-full text-center border border-white z-10">
          <div className="w-24 h-24 bg-gradient-to-br from-orange-400 to-red-500 rounded-full flex items-center justify-center mx-auto text-white mb-6 shadow-lg transform transition-transform hover:scale-105 duration-300">
            <ChefHat size={48} />
          </div>
          
          <h1 className="text-4xl font-extrabold text-stone-800 mb-3 tracking-tight">ChefIA</h1>
          <p className="text-stone-600 text-lg mb-8 leading-relaxed">
            Seu assistente gastronômico inteligente.<br/>
            <span className="text-sm text-stone-500">Crie receitas, tire dúvidas e cozinhe melhor.</span>
          </p>
          
          <div className="space-y-6">
            <div className="bg-stone-50 p-5 rounded-2xl border border-stone-200 text-left shadow-inner">
              <div className="flex justify-between items-center mb-2">
                <label className="text-xs font-bold text-stone-600 uppercase flex items-center gap-1">
                  <Key size={12} />
                  Configuração da Chave de API
                </label>
                <a 
                  href="https://aistudio.google.com/app/apikey" 
                  target="_blank" 
                  rel="noreferrer" 
                  className="text-[10px] text-orange-600 hover:text-orange-700 hover:underline font-medium"
                >
                  Obter chave aqui
                </a>
              </div>
              <div className="relative">
                <input 
                  type="password" 
                  value={apiKey}
                  onChange={(e) => setApiKey(e.target.value)}
                  placeholder="Cole sua chave API aqui..."
                  className="w-full bg-white border border-stone-300 rounded-lg pl-10 pr-3 py-3 text-sm outline-none focus:border-orange-500 focus:ring-2 focus:ring-orange-200 transition-all placeholder:text-stone-400"
                />
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 text-stone-400 w-4 h-4" />
              </div>
              <p className="text-[10px] text-stone-400 mt-2 leading-tight">
                Sua chave é armazenada apenas no seu navegador.
              </p>
            </div>

            <button 
              onClick={handleStart}
              className={`w-full font-bold py-4 px-6 rounded-xl transition-all shadow-lg flex items-center justify-center gap-3 group ${
                apiKey.trim() 
                  ? 'bg-stone-900 hover:bg-stone-800 text-white hover:shadow-xl cursor-pointer' 
                  : 'bg-stone-300 text-stone-500 cursor-not-allowed'
              }`}
              disabled={!apiKey.trim()}
            >
              <span>Entrar na Cozinha</span>
              <ArrowRight size={20} className={apiKey.trim() ? "group-hover:translate-x-1 transition-transform" : ""} />
            </button>
          </div>
        </div>
        
        <div className="mt-8 flex items-center gap-2 text-orange-800/60 text-xs font-medium">
          <Sparkles size={14} />
          <span>Powered by Google Gemini 2.5 Flash</span>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-screen bg-stone-50 overflow-hidden">
      {/* Header */}
      <header className="bg-white border-b border-stone-200 shadow-sm z-10 flex-shrink-0">
        <div className="max-w-4xl mx-auto px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-2 cursor-pointer" onClick={() => setHasStarted(false)}>
            <div className="bg-orange-500 p-2 rounded-lg text-white">
              <ChefHat size={24} />
            </div>
            <div>
              <h1 className="font-bold text-xl text-stone-800 leading-none">ChefIA</h1>
              <p className="text-xs text-stone-500 font-medium">Seu Assistente Gastronômico</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
             <button 
               onClick={() => setHasStarted(false)} 
               className="p-2 text-stone-400 hover:text-orange-500 transition-colors flex items-center gap-2 text-xs font-medium hover:bg-orange-50 rounded-lg" 
               title="Alterar Chave API"
             >
                <Key size={16} />
                <span className="hidden sm:inline">API Key</span>
             </button>
             <div className="hidden sm:flex items-center gap-1 text-xs font-medium text-orange-600 bg-orange-50 px-3 py-1 rounded-full border border-orange-100">
              <Sparkles size={14} />
              <span>Gemini AI</span>
            </div>
          </div>
        </div>
      </header>

      {/* Main Chat Area */}
      <main className="flex-1 overflow-y-auto px-4 py-6 scrollbar-hide">
        <div className="max-w-4xl mx-auto flex flex-col min-h-full justify-end">
           {/* Messages */}
           <div className="flex flex-col pt-4">
              {messages.map((msg) => (
                <ChatMessage key={msg.id} message={msg} />
              ))}
              
              {isLoading && (
                <div className="flex justify-start mb-6 w-full animate-pulse">
                  <div className="flex max-w-[75%] gap-3 flex-row">
                    <div className="flex-shrink-0 w-10 h-10 rounded-full bg-orange-100 flex items-center justify-center text-orange-600">
                      <ChefHat size={20} />
                    </div>
                    <div className="flex items-center gap-2 bg-white px-5 py-4 rounded-2xl rounded-tl-none border border-stone-100 shadow-sm">
                       <span className="w-2 h-2 bg-orange-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></span>
                       <span className="w-2 h-2 bg-orange-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></span>
                       <span className="w-2 h-2 bg-orange-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></span>
                       <span className="text-stone-400 text-sm ml-2">Preparando resposta...</span>
                    </div>
                  </div>
                </div>
              )}
              <div ref={messagesEndRef} />
           </div>
        </div>
      </main>

      {/* Input Area */}
      <footer className="bg-white border-t border-stone-200 p-4 flex-shrink-0">
        <div className="max-w-4xl mx-auto">
          {messages.length < 2 && (
             <div className="mb-4 flex flex-wrap gap-2 justify-center">
                <button onClick={() => handleSendMessage("Tenho ovos e farinha, o que posso fazer?")} className="text-xs bg-stone-100 hover:bg-orange-50 hover:text-orange-600 text-stone-600 px-3 py-1.5 rounded-full transition-colors border border-transparent hover:border-orange-200">
                  🍳 Ovos e Farinha
                </button>
                <button onClick={() => handleSendMessage("Dica para cortar cebola sem chorar")} className="text-xs bg-stone-100 hover:bg-orange-50 hover:text-orange-600 text-stone-600 px-3 py-1.5 rounded-full transition-colors border border-transparent hover:border-orange-200">
                  🧅 Cortar cebola
                </button>
                <button onClick={() => handleSendMessage("Receita de Risoto de Cogumelos")} className="text-xs bg-stone-100 hover:bg-orange-50 hover:text-orange-600 text-stone-600 px-3 py-1.5 rounded-full transition-colors border border-transparent hover:border-orange-200">
                  🍄 Risoto
                </button>
             </div>
          )}

          <div className="flex items-end gap-3">
            {/* Audio Recorder */}
            <AudioRecorder onAudioRecorded={handleAudioRecorded} disabled={isLoading} />

            {/* Text Input */}
            <form 
              onSubmit={handleTextSubmit}
              className="flex-1 bg-stone-100 rounded-3xl flex items-center pr-2 pl-4 py-2 focus-within:ring-2 focus-within:ring-orange-500/20 focus-within:bg-white border border-transparent focus-within:border-orange-200 transition-all shadow-inner"
            >
              <input
                type="text"
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                placeholder="Pergunte sobre receitas ou ingredientes..."
                className="flex-1 bg-transparent border-none outline-none text-stone-700 placeholder:text-stone-400 py-2"
                disabled={isLoading}
              />
              <button
                type="submit"
                disabled={!inputValue.trim() || isLoading}
                className={`ml-2 p-2 rounded-full transition-all ${
                  inputValue.trim() && !isLoading
                    ? 'bg-stone-800 text-white hover:bg-stone-700' 
                    : 'bg-stone-200 text-stone-400 cursor-not-allowed'
                }`}
              >
                <Send size={18} />
              </button>
            </form>
          </div>
          <p className="text-center text-[10px] text-stone-400 mt-2">
            O ChefIA pode cometer erros. Verifique informações importantes.
          </p>
        </div>
      </footer>
    </div>
  );
};

export default App;