import React from 'react';
import { MessageSquare, Users, Bell, Send, Phone, Video, MoreVertical, Search, Circle } from 'lucide-react';
import { Badge } from '../ui/badge';

const ChatPage = ({ activeSubMenu }) => {
  const contacts = [
    { id: 1, name: 'Мария К.', role: 'Историк', status: 'online', avatar: 'bg-pink-500', lastMsg: 'Ты видел новую карту?', time: '14:20', unread: 2 },
    { id: 2, name: 'Группа "Античность"', role: '234 участника', status: 'offline', avatar: 'bg-blue-600', lastMsg: 'Дмитрий: Встреча завтра в 18:00', time: '13:05', unread: 0 },
    { id: 3, name: 'Профессор Смит', role: 'Куратор', status: 'away', avatar: 'bg-indigo-500', lastMsg: 'Отличная работа над проектом!', time: 'Вчера', unread: 0 },
  ];

  return (
    <div className="pb-20 h-[calc(100vh-140px)] flex gap-6">
       
       {/* Sidebar / Contacts List */}
       <div className="w-full md:w-80 flex flex-col bg-gray-900/50 rounded-2xl border border-gray-800 overflow-hidden">
          <div className="p-4 border-b border-gray-800">
             <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
                <input 
                   type="text" 
                   placeholder="Поиск..." 
                   className="w-full bg-black/50 border border-gray-700 rounded-lg pl-9 pr-4 py-2 text-sm text-white focus:outline-none focus:border-blue-500"
                />
             </div>
          </div>
          
          <div className="flex-1 overflow-y-auto">
             {contacts.map((contact) => (
                <div key={contact.id} className="flex items-center gap-3 p-4 hover:bg-white/5 cursor-pointer border-b border-gray-800/50 last:border-0 transition-colors">
                   <div className="relative">
                      <div className={`w-12 h-12 rounded-full ${contact.avatar} flex items-center justify-center text-white font-bold`}>
                         {contact.name[0]}
                      </div>
                      {contact.status === 'online' && <div className="absolute bottom-0 right-0 w-3 h-3 bg-green-500 rounded-full border-2 border-gray-900" />}
                      {contact.status === 'away' && <div className="absolute bottom-0 right-0 w-3 h-3 bg-yellow-500 rounded-full border-2 border-gray-900" />}
                   </div>
                   <div className="flex-1 min-w-0">
                      <div className="flex justify-between items-start mb-0.5">
                         <h4 className="font-medium text-white truncate">{contact.name}</h4>
                         <span className="text-xs text-gray-500 whitespace-nowrap">{contact.time}</span>
                      </div>
                      <p className="text-sm text-gray-400 truncate">{contact.lastMsg}</p>
                   </div>
                   {contact.unread > 0 && (
                      <div className="w-5 h-5 bg-blue-600 rounded-full flex items-center justify-center text-[10px] text-white font-bold">
                         {contact.unread}
                      </div>
                   )}
                </div>
             ))}
          </div>
       </div>

       {/* Chat Area (Hidden on mobile if list is shown, but for now responsive grid) */}
       <div className="hidden md:flex flex-1 flex-col bg-gray-900/50 rounded-2xl border border-gray-800 overflow-hidden">
          
          {/* Header */}
          <div className="p-4 border-b border-gray-800 flex justify-between items-center bg-gray-900/80 backdrop-blur-md">
             <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-pink-500 flex items-center justify-center text-white font-bold">
                   М
                </div>
                <div>
                   <h3 className="font-medium text-white">Мария К.</h3>
                   <div className="flex items-center gap-1.5">
                      <div className="w-1.5 h-1.5 bg-green-500 rounded-full" />
                      <span className="text-xs text-gray-400">В сети</span>
                   </div>
                </div>
             </div>
             <div className="flex items-center gap-2">
                <button className="p-2 text-gray-400 hover:text-white hover:bg-white/10 rounded-lg transition-colors">
                   <Phone className="w-5 h-5" />
                </button>
                <button className="p-2 text-gray-400 hover:text-white hover:bg-white/10 rounded-lg transition-colors">
                   <Video className="w-5 h-5" />
                </button>
                <button className="p-2 text-gray-400 hover:text-white hover:bg-white/10 rounded-lg transition-colors">
                   <MoreVertical className="w-5 h-5" />
                </button>
             </div>
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-6 space-y-6">
             <div className="text-center text-xs text-gray-500 my-4">Сегодня, 14:00</div>
             
             {/* Received */}
             <div className="flex items-end gap-3">
                <div className="w-8 h-8 rounded-full bg-pink-500 flex-shrink-0 flex items-center justify-center text-white text-xs">М</div>
                <div className="max-w-[70%]">
                   <div className="bg-gray-800 rounded-2xl rounded-bl-none p-3 text-sm text-gray-200 shadow-md">
                      Привет! Ты уже добрался до Древнего Египта в симуляции?
                   </div>
                   <span className="text-[10px] text-gray-500 ml-1">14:05</span>
                </div>
             </div>

             {/* Sent */}
             <div className="flex items-end gap-3 justify-end">
                <div className="max-w-[70%]">
                   <div className="bg-blue-600 rounded-2xl rounded-br-none p-3 text-sm text-white shadow-md shadow-blue-900/20">
                      Да, только что открыл Пирамиды! Детализация просто космос 🌌
                   </div>
                   <div className="text-right">
                      <span className="text-[10px] text-gray-500 mr-1">14:07</span>
                   </div>
                </div>
             </div>
             
             {/* Received */}
             <div className="flex items-end gap-3">
                <div className="w-8 h-8 rounded-full bg-pink-500 flex-shrink-0 flex items-center justify-center text-white text-xs">М</div>
                <div className="max-w-[70%]">
                   <div className="bg-gray-800 rounded-2xl rounded-bl-none p-3 text-sm text-gray-200 shadow-md">
                      Ты видел новую карту? Там добавили границы государств!
                   </div>
                   <span className="text-[10px] text-gray-500 ml-1">14:20</span>
                </div>
             </div>
          </div>

          {/* Input Area */}
          <div className="p-4 bg-gray-900/80 backdrop-blur-md border-t border-gray-800">
             <div className="flex gap-3">
                <input 
                   type="text" 
                   placeholder="Напишите сообщение..." 
                   className="flex-1 bg-black/40 border border-gray-700 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-blue-500 transition-colors"
                />
                <Button className="bg-blue-600 hover:bg-blue-700 aspect-square p-0 w-12 rounded-xl">
                   <Send className="w-5 h-5" />
                </Button>
             </div>
          </div>
       </div>
    </div>
  );
};

export default ChatPage;