import React from 'react';
import { Target, Gift, Zap, CheckCircle, Lock, Trophy, Flame, ChevronRight } from 'lucide-react';
import { Badge } from '../ui/badge';
import { Button } from '../ui/button';

const TasksPage = ({ activeSubMenu }) => {
  const dailyStreak = 15;
  const xpBalance = 2400;

  const battlePassLevels = [
    { lvl: 10, reward: 'Бронзовый сундук', unlocked: true },
    { lvl: 11, reward: '500 Монет', unlocked: true },
    { lvl: 12, reward: 'Аватар "Фараон"', unlocked: true, current: true },
    { lvl: 13, reward: 'Скин для карты', unlocked: false },
    { lvl: 14, reward: 'Золотой сундук', unlocked: false },
  ];

  const quests = [
    { 
       id: 1, 
       title: 'Мастер Античности', 
       desc: 'Изучите 5 событий периода Римской Империи', 
       progress: 3, 
       total: 5, 
       reward: '1000 XP', 
       rarity: 'epic',
       image: 'bg-gradient-to-br from-orange-900 to-red-900'
    },
    { 
       id: 2, 
       title: 'Ежедневное чтение', 
       desc: 'Откройте 3 новые статьи в библиотеке', 
       progress: 1, 
       total: 3, 
       reward: '200 XP', 
       rarity: 'common',
       image: 'bg-gradient-to-br from-blue-900 to-slate-900'
    },
  ];

  return (
    <div className="pb-20">
       {/* Top Stats Bar */}
       <div className="grid grid-cols-2 gap-4 mb-8">
          <div className="bg-gradient-to-r from-orange-600/20 to-red-600/20 border border-orange-500/30 rounded-2xl p-4 flex items-center justify-between">
             <div className="flex items-center gap-3">
                <div className="bg-orange-500/20 p-2 rounded-lg">
                   <Flame className="w-6 h-6 text-orange-500" />
                </div>
                <div>
                   <div className="text-xs text-orange-300 uppercase font-bold">Серия дней</div>
                   <div className="text-2xl font-bold text-white">{dailyStreak}</div>
                </div>
             </div>
             <div className="text-right">
                <div className="text-xs text-gray-400">След. награда</div>
                <div className="text-sm font-medium text-orange-400">Завтра</div>
             </div>
          </div>
          
          <div className="bg-gradient-to-r from-yellow-600/20 to-amber-600/20 border border-yellow-500/30 rounded-2xl p-4 flex items-center justify-between">
             <div className="flex items-center gap-3">
                <div className="bg-yellow-500/20 p-2 rounded-lg">
                   <Zap className="w-6 h-6 text-yellow-500" />
                </div>
                <div>
                   <div className="text-xs text-yellow-300 uppercase font-bold">Баланс XP</div>
                   <div className="text-2xl font-bold text-white">{xpBalance}</div>
                </div>
             </div>
             <Button size="sm" className="bg-yellow-600 hover:bg-yellow-700 text-black font-medium">
                Магазин
             </Button>
          </div>
       </div>

       {/* Battle Pass Strip */}
       <div className="mb-8">
          <div className="flex justify-between items-end mb-3">
             <h3 className="text-lg font-semibold text-white">Сезонный Пропуск</h3>
             <span className="text-xs text-blue-400 cursor-pointer hover:underline">Посмотреть все уровни</span>
          </div>
          
          <div className="bg-gray-900/50 border border-gray-800 rounded-xl p-6 relative overflow-hidden">
             {/* Progress Line */}
             <div className="absolute top-1/2 left-0 w-full h-1 bg-gray-800 -translate-y-1/2 z-0" />
             <div className="absolute top-1/2 left-0 w-1/2 h-1 bg-blue-600 -translate-y-1/2 z-0" />

             <div className="relative z-10 flex justify-between">
                {battlePassLevels.map((lvl) => (
                   <div key={lvl.lvl} className="flex flex-col items-center gap-3 group cursor-pointer">
                      <div className={`w-10 h-10 rounded-full flex items-center justify-center border-2 transition-all ${
                         lvl.current 
                            ? 'bg-blue-600 border-blue-400 scale-110 shadow-[0_0_15px_rgba(37,99,235,0.5)]' 
                            : lvl.unlocked 
                               ? 'bg-gray-800 border-blue-600 text-blue-500' 
                               : 'bg-black border-gray-700 text-gray-600'
                      }`}>
                         {lvl.unlocked ? <CheckCircle className="w-5 h-5" /> : <Lock className="w-4 h-4" />}
                      </div>
                      <div className="text-center opacity-0 group-hover:opacity-100 transition-opacity absolute -bottom-8 w-32 bg-black border border-gray-800 p-2 rounded-lg z-20 pointer-events-none">
                         <div className="text-xs font-bold text-white">{lvl.lvl} Уровень</div>
                         <div className="text-[10px] text-gray-400">{lvl.reward}</div>
                      </div>
                   </div>
                ))}
             </div>
          </div>
       </div>

       {/* Quests List */}
       <h3 className="text-lg font-semibold text-white mb-4">Активные задания</h3>
       <div className="space-y-4">
          {quests.map((quest) => (
             <div key={quest.id} className="relative overflow-hidden rounded-2xl border border-white/5 bg-gray-900 hover:border-white/10 transition-all group">
                <div className={`absolute left-0 top-0 w-1.5 h-full ${quest.rarity === 'epic' ? 'bg-purple-500' : 'bg-blue-500'}`} />
                <div className="p-5 pl-7 flex items-center justify-between">
                   <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                         <Badge variant="outline" className={`text-[10px] h-5 px-2 border-0 ${
                            quest.rarity === 'epic' ? 'bg-purple-500/20 text-purple-400' : 'bg-blue-500/20 text-blue-400'
                         }`}>
                            {quest.rarity === 'epic' ? 'ЭПИЧЕСКОЕ' : 'ОБЫЧНОЕ'}
                         </Badge>
                         <h4 className="font-medium text-white">{quest.title}</h4>
                      </div>
                      <p className="text-sm text-gray-400 mb-3">{quest.desc}</p>
                      
                      {/* Progress */}
                      <div className="flex items-center gap-3 max-w-xs">
                         <div className="flex-1 h-2 bg-gray-800 rounded-full overflow-hidden">
                            <div className={`h-full rounded-full ${quest.rarity === 'epic' ? 'bg-purple-500' : 'bg-blue-500'}`} style={{ width: `${(quest.progress / quest.total) * 100}%` }} />
                         </div>
                         <span className="text-xs font-mono text-gray-400">{quest.progress}/{quest.total}</span>
                      </div>
                   </div>

                   <div className="flex flex-col items-end gap-3">
                      <div className="flex items-center gap-1 text-yellow-400 font-bold">
                         <Zap className="w-4 h-4" />
                         {quest.reward}
                      </div>
                      <Button size="sm" variant="secondary" className="bg-white/5 hover:bg-white/10 text-white border border-white/10">
                         Подробнее
                      </Button>
                   </div>
                </div>
             </div>
          ))}
       </div>
    </div>
  );
};

export default TasksPage;