import React from 'react';
import { Message, Sender } from '../types';
import { User, ChefHat } from 'lucide-react';

interface ChatMessageProps {
  message: Message;
}

// Simple text formatter to handle bold (**text**) and newlines without heavy libraries
const FormatText = ({ content }: { content: string }) => {
  if (!content) return null;

  // Split by double newlines for paragraphs
  const paragraphs = content.split(/\n\n+/);

  return (
    <>
      {paragraphs.map((paragraph, pIndex) => {
        // Process bold syntax within the paragraph
        const parts = paragraph.split(/(\*\*.*?\*\*)/g);
        
        return (
          <p key={pIndex} className="mb-2 last:mb-0">
            {parts.map((part, i) => {
              if (part.startsWith('**') && part.endsWith('**')) {
                return <strong key={i} className="font-semibold text-orange-700">{part.slice(2, -2)}</strong>;
              }
              // Handle single newlines as <br /> within paragraph
              return part.split('\n').map((line, j, arr) => (
                <React.Fragment key={`${i}-${j}`}>
                  {line}
                  {j < arr.length - 1 && <br />}
                </React.Fragment>
              ));
            })}
          </p>
        );
      })}
    </>
  );
};

export const ChatMessage: React.FC<ChatMessageProps> = ({ message }) => {
  const isUser = message.sender === Sender.User;

  return (
    <div className={`flex w-full mb-6 ${isUser ? 'justify-end' : 'justify-start'}`}>
      <div className={`flex max-w-[85%] md:max-w-[75%] gap-3 ${isUser ? 'flex-row-reverse' : 'flex-row'}`}>
        
        {/* Avatar */}
        <div className={`flex-shrink-0 w-10 h-10 rounded-full flex items-center justify-center shadow-sm ${
          isUser ? 'bg-stone-200 text-stone-600' : 'bg-orange-100 text-orange-600'
        }`}>
          {isUser ? <User size={20} /> : <ChefHat size={20} />}
        </div>

        {/* Message Bubble */}
        <div className={`flex flex-col ${isUser ? 'items-end' : 'items-start'}`}>
          <div className={`px-5 py-3 rounded-2xl shadow-sm text-sm md:text-base leading-relaxed ${
            isUser 
              ? 'bg-stone-800 text-white rounded-tr-none' 
              : 'bg-white text-stone-800 border border-stone-100 rounded-tl-none'
          }`}>
            {message.isAudio ? (
              <div className="flex items-center gap-2 italic opacity-90">
                <span>🎤 Áudio enviado</span>
              </div>
            ) : (
              <div className="prose-sm md:prose-base">
                <FormatText content={message.content} />
              </div>
            )}
          </div>
          <span className="text-xs text-stone-400 mt-1 px-1">
            {message.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
          </span>
        </div>
      </div>
    </div>
  );
};