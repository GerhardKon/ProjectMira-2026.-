import React from 'react';
import { Award, Trophy, Target, TrendingUp, Calendar, Book, Clock, Map, Star, Share2 } from 'lucide-react';
import { Badge } from '../ui/badge';
import { Button } from '../ui/button';

const ProfilePage = ({ activeSubMenu }) => {
  // Mock Data
  const userStats = {
    level: 12,
    xp: 2400,
    nextLevelXp: 4000,
    rank: 'Путешественник во времени',
    totalTimeTraveled: '12,500 лет',
    eventsExplored: 127,
    artifactsFound: 42,
    streak: 15
  };

  const achievements = [
    { id: 1, name: 'Первооткрыватель', description: 'Откройте 50 событий', icon: '🌍', progress: 100, date: '12.10.2024' },
    { id: 2, name: 'Магистр Времени', description: 'Посетите все 7 эпох', icon: '⏳', progress: 100, date: '15.11.2024' },
    { id: 3, name: 'Археолог', description: 'Найдите 100 артефактов', icon: '🏺', progress: 42, date: null },
    { id: 4, name: 'Библиофил', description: 'Сохраните 50 статей', icon: '📚', progress: 65, date: null },
  ];

  const recentActivity = [
    { id: 1, action: 'Изучил событие', target: 'Основание Рима', time: '2 часа назад', xp: '+50 XP' },
    { id: 2, action: 'Завершил квест', target: 'Античная философия', time: '5 часов назад', xp: '+200 XP' },
    { id: 3, action: 'Нашел артефакт', target: 'Золотая маска', time: '1 день назад', xp: '+150 XP' },
  ];

  return (
    <div className="pb-20">
      {/* Hero Section */}
      <div className="relative mb-8 p-8 rounded-3xl overflow-hidden border border-white/10 bg-gradient-to-br from-blue-900/40 via-purple-900/40 to-black">
        <div className="absolute top-0 right-0 p-4 opacity-20">
          <Clock className="w-64 h-64 text-white transform rotate-12" />
        </div>
        
        <div className="relative z-10 flex flex-col md:flex-row items-center gap-8">
          {/* Avatar Ring */}
          <div className="relative group">
             <div className="w-32 h-32 rounded-full p-1 bg-gradient-to-tr from-yellow-400 via-orange-500 to-red-500">
               <div className="w-full h-full rounded-full bg-black flex items-center justify-center overflow-hidden border-4 border-black">
                  <span className="text-4xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-blue-400 to-purple-500">АИ</span>
               </div>
             </div>
             <div className="absolute -bottom-2 -right-2 bg-blue-600 text-white text-xs font-bold px-3 py-1 rounded-full border border-black shadow-lg">
               Lvl {userStats.level}
             </div>
          </div>

          <div className="text-center md:text-left flex-1">
            <h2 className="text-3xl font-bold text-white mb-2">Александр Иванов</h2>
            <p className="text-blue-300 font-medium mb-4">{userStats.rank}</p>
            
            {/* XP Bar */}
            <div className="w-full max-w-md bg-gray-800/50 rounded-full h-3 mb-2 backdrop-blur-sm border border-white/5">
              <div 
                className="bg-gradient-to-r from-blue-500 to-purple-500 h-full rounded-full shadow-[0_0_10px_rgba(59,130,246,0.5)]" 
                style={{ width: `${(userStats.xp / userStats.nextLevelXp) * 100}%` }} 
              />
            </div>
            <div className="flex justify-between max-w-md text-xs text-gray-400">
              <span>{userStats.xp} XP</span>
              <span>{userStats.nextLevelXp} XP</span>
            </div>
          </div>

          <div className="flex gap-4">
             <Button variant="outline" className="border-white/20 hover:bg-white/10 gap-2">
                <Share2 className="w-4 h-4" /> Поделиться
             </Button>
             <Button className="bg-blue-600 hover:bg-blue-700">
                Редактировать
             </Button>
          </div>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
        {[
          { label: 'Время в пути', value: userStats.totalTimeTraveled, icon: Clock, color: 'text-blue-400', bg: 'bg-blue-900/20' },
          { label: 'Событий', value: userStats.eventsExplored, icon: Map, color: 'text-green-400', bg: 'bg-green-900/20' },
          { label: 'Артефакты', value: userStats.artifactsFound, icon: Trophy, color: 'text-yellow-400', bg: 'bg-yellow-900/20' },
          { label: 'Серия дней', value: userStats.streak, icon: TrendingUp, color: 'text-red-400', bg: 'bg-red-900/20' },
        ].map((stat, i) => (
          <div key={i} className={`p-4 rounded-2xl border border-white/5 backdrop-blur-md ${stat.bg} hover:scale-105 transition-transform duration-300`}>
             <stat.icon className={`w-6 h-6 ${stat.color} mb-2`} />
             <div className="text-2xl font-bold text-white">{stat.value}</div>
             <div className="text-xs text-gray-400">{stat.label}</div>
          </div>
        ))}
      </div>

      {/* Content Split */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Achievements Column */}
        <div className="lg:col-span-2 space-y-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-xl font-semibold text-white">Достижения</h3>
            <Button variant="ghost" className="text-sm text-gray-400 hover:text-white">Все (24)</Button>
          </div>
          
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {achievements.map((ach) => (
              <div key={ach.id} className="group relative p-4 rounded-xl bg-gray-900/50 border border-white/5 hover:border-blue-500/30 transition-all overflow-hidden">
                <div className={`absolute inset-0 bg-gradient-to-r from-blue-500/0 to-blue-500/0 group-hover:from-blue-500/5 group-hover:to-purple-500/5 transition-all duration-500`} />
                <div className="relative z-10 flex gap-4">
                  <div className="text-3xl bg-black/30 w-12 h-12 rounded-lg flex items-center justify-center">
                    {ach.icon}
                  </div>
                  <div className="flex-1">
                    <div className="flex justify-between items-start">
                      <h4 className="font-medium text-white">{ach.name}</h4>
                      {ach.progress === 100 && <Award className="w-4 h-4 text-yellow-500" />}
                    </div>
                    <p className="text-xs text-gray-400 mt-1">{ach.description}</p>
                    
                    <div className="mt-3">
                      <div className="h-1.5 bg-gray-800 rounded-full overflow-hidden">
                        <div 
                          className={`h-full ${ach.progress === 100 ? 'bg-yellow-500' : 'bg-blue-500'}`} 
                          style={{ width: `${ach.progress}%` }} 
                        />
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Recent Activity Column */}
        <div>
          <h3 className="text-xl font-semibold text-white mb-6">История активности</h3>
          <div className="space-y-4">
            {recentActivity.map((item, i) => (
               <div key={i} className="relative pl-6 pb-6 border-l border-gray-800 last:border-0 last:pb-0">
                  <div className="absolute left-[-5px] top-0 w-2.5 h-2.5 rounded-full bg-blue-600 ring-4 ring-black" />
                  <div className="text-sm text-gray-500 mb-1">{item.time}</div>
                  <div className="text-white font-medium">{item.action}</div>
                  <div className="text-sm text-gray-400">{item.target}</div>
                  <div className="mt-2 inline-block px-2 py-0.5 rounded text-xs bg-blue-500/10 text-blue-400 border border-blue-500/20">
                    {item.xp}
                  </div>
               </div>
            ))}
          </div>
        </div>

      </div>
    </div>
  );
};

export default ProfilePage;