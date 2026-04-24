import React, { useState, useRef, useEffect } from 'react';
import { Send, ArrowLeft, User as UserIcon } from 'lucide-react';
import { Worker, Message, User } from '../types';

interface MessagesViewProps {
  currentUser: User;
  workers: Worker[];
  messages: Message[];
  activeChatId: string | null;
  onSendMessage: (chatPartnerId: string, text: string) => void;
  onSelectChat: (chatPartnerId: string) => void;
  onBack: () => void;
}

export const MessagesView: React.FC<MessagesViewProps> = ({ 
  currentUser,
  workers, 
  messages, 
  activeChatId, 
  onSendMessage, 
  onSelectChat,
  onBack
}) => {
  const [inputText, setInputText] = useState('');
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const isWorker = currentUser.role === 'meistras';

  // Filter messages relevant to the current user
  const userMessages = messages.filter(m => 
    isWorker ? m.workerId === currentUser.id : m.clientId === currentUser.id
  );

  // Extract unique chat partners
  const chatPartnersMap = new Map<string, { id: string, name: string, avatar: string, trade?: string }>();
  
  userMessages.forEach(m => {
    if (isWorker) {
      if (!chatPartnersMap.has(m.clientId)) {
        chatPartnersMap.set(m.clientId, {
          id: m.clientId,
          name: m.clientName,
          avatar: `https://picsum.photos/seed/${m.clientId}/100/100`,
          trade: 'Klientas'
        });
      }
    } else {
      if (!chatPartnersMap.has(m.workerId)) {
        const workerInfo = workers.find(w => w.id === m.workerId);
        chatPartnersMap.set(m.workerId, {
          id: m.workerId,
          name: m.workerName,
          avatar: workerInfo?.avatarUrl || `https://picsum.photos/seed/${m.workerId}/100/100`,
          trade: workerInfo?.trade
        });
      }
    }
  });

  // If there's an active chat but no messages yet, ensure they are in the list
  if (activeChatId && !chatPartnersMap.has(activeChatId)) {
    if (isWorker) {
      chatPartnersMap.set(activeChatId, {
        id: activeChatId,
        name: 'Klientas',
        avatar: `https://picsum.photos/seed/${activeChatId}/100/100`,
        trade: 'Klientas'
      });
    } else {
      const workerInfo = workers.find(w => w.id === activeChatId);
      chatPartnersMap.set(activeChatId, {
        id: activeChatId,
        name: workerInfo?.name || 'Meistras',
        avatar: workerInfo?.avatarUrl || `https://picsum.photos/seed/${activeChatId}/100/100`,
        trade: workerInfo?.trade
      });
    }
  }

  const chatPartners = Array.from(chatPartnersMap.values());
  const activePartner = activeChatId ? chatPartnersMap.get(activeChatId) : null;

  const activeMessages = userMessages
    .filter(m => isWorker ? m.clientId === activeChatId : m.workerId === activeChatId)
    .sort((a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime());

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText.trim() || !activeChatId) return;
    onSendMessage(activeChatId, inputText);
    setInputText('');
  };

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [activeMessages]);

  return (
    <div class="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-6 h-[calc(100vh-4rem)]">
      <div class="bg-white rounded-xl border border-slate-200 shadow-sm h-full flex overflow-hidden">
        
        {/* Sidebar (Contacts) */}
        <div class={`w-full md:w-80 border-r border-slate-200 flex flex-col ${activeChatId ? 'hidden md:flex' : 'flex'}`}>
          <div class="p-4 border-b border-slate-200 bg-slate-50 flex items-center gap-2">
            <button onClick={onBack} class="md:hidden p-2 -ml-2 text-slate-500 hover:bg-slate-200 rounded-full">
              <ArrowLeft class="w-5 h-5" />
            </button>
            <h2 class="text-lg font-semibold text-slate-800">Žinutės</h2>
          </div>
          <div class="flex-1 overflow-y-auto">
            {chatPartners.length === 0 ? (
              <div class="p-6 text-center text-slate-500 text-sm">
                Dar nėra pokalbių.
              </div>
            ) : (
              chatPartners.map(partner => (
                <div 
                  key={partner.id}
                  onClick={() => onSelectChat(partner.id)}
                  class={`p-4 border-b border-slate-100 cursor-pointer hover:bg-slate-50 transition-colors flex items-center gap-3 ${activeChatId === partner.id ? 'bg-brand-50 border-l-4 border-l-brand-500' : 'border-l-4 border-l-transparent'}`}
                >
                  <img src={partner.avatar} alt={partner.name} class="w-12 h-12 rounded-full object-cover" />
                  <div class="flex-1 min-w-0">
                    <h4 class="font-medium text-slate-900 truncate">{partner.name}</h4>
                    <p class="text-xs text-slate-500 truncate">{partner.trade}</p>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Chat Area */}
        <div class={`flex-1 flex flex-col bg-slate-50 ${!activeChatId ? 'hidden md:flex' : 'flex'}`}>
          {activePartner ? (
            <>
              {/* Chat Header */}
              <div class="p-4 bg-white border-b border-slate-200 flex items-center gap-3 shadow-sm z-10">
                <button onClick={() => onSelectChat('')} class="md:hidden p-2 -ml-2 text-slate-500 hover:bg-slate-100 rounded-full">
                  <ArrowLeft class="w-5 h-5" />
                </button>
                <img src={activePartner.avatar} alt={activePartner.name} class="w-10 h-10 rounded-full object-cover" />
                <div>
                  <h3 class="font-semibold text-slate-900 flex items-center gap-1">
                    {activePartner.name}
                  </h3>
                  <p class="text-xs text-slate-500">{activePartner.trade}</p>
                </div>
              </div>

              {/* Messages List */}
              <div class="flex-1 overflow-y-auto p-4 space-y-4">
                {activeMessages.length === 0 ? (
                  <div class="h-full flex items-center justify-center text-slate-400 text-sm">
                    Išsiųskite žinutę, kad pradėtumėte pokalbį.
                  </div>
                ) : (
                  activeMessages.map(msg => {
                    const isMe = msg.senderId === currentUser.id;
                    return (
                      <div key={msg.id} class={`flex ${isMe ? 'justify-end' : 'justify-start'}`}>
                        <div class={`max-w-[75%] rounded-2xl px-4 py-2 ${isMe ? 'bg-brand-600 text-white rounded-br-sm' : 'bg-white border border-slate-200 text-slate-800 rounded-bl-sm shadow-sm'}`}>
                          <p class="text-sm">{msg.text}</p>
                          <span class={`text-[10px] mt-1 block ${isMe ? 'text-brand-200' : 'text-slate-400'}`}>
                            {new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                          </span>
                        </div>
                      </div>
                    );
                  })
                )}
                <div ref={messagesEndRef} />
              </div>

              {/* Input Area */}
              <div class="p-4 bg-white border-t border-slate-200">
                <form onSubmit={handleSend} class="flex items-center gap-2">
                  <input 
                    type="text" 
                    value={inputText}
                    onChange={(e) => setInputText(e.target.value)}
                    placeholder="Rašykite žinutę..."
                    class="flex-1 px-4 py-2.5 bg-slate-100 border-transparent focus:bg-white focus:border-brand-500 focus:ring-2 focus:ring-brand-200 rounded-full text-sm transition-all outline-none"
                  />
                  <button 
                    type="submit"
                    disabled={!inputText.trim()}
                    class="p-2.5 bg-brand-600 hover:bg-brand-700 disabled:bg-slate-300 text-white rounded-full transition-colors"
                  >
                    <Send class="w-5 h-5" />
                  </button>
                </form>
              </div>
            </>
          ) : (
            <div class="h-full flex flex-col items-center justify-center text-slate-400">
              <div class="w-16 h-16 bg-slate-100 rounded-full flex items-center justify-center mb-4">
                <Send class="w-8 h-8 text-slate-300" />
              </div>
              <p>Pasirinkite pokalbį, kad pradėtumėte rašyti</p>
            </div>
          )}
        </div>

      </div>
    </div>
  );
};
