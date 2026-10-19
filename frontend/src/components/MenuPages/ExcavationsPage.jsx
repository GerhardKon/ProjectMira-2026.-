import React, { useState, useEffect } from 'react';
import { Pickaxe, MapPin, Award, Clock, Radar, Radio, Database, Zap } from 'lucide-react';
import { Badge } from '../ui/badge';
import { Button } from '../ui/button';

const ExcavationsPage = ({ activeSubMenu }) => {
  // Mock Real-time data
  const [signalStrength, setSignalStrength] = useState(85);
  
  useEffect(() => {
    const interval = setInterval(() => {
       setSignalStrength(prev => Math.min(100, Math.max(0, prev + (Math.random() - 0.5) * 10)));
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  const activeMissions = [
    { id: 1, name: 'Операция "Фараон"', location: 'Гиза, Египет', status: 'active', progress: 65, depth: '12 м', team: 4, coords: '29.9792° N, 31.1342° E' },
    { id: 2, name: 'Проект "Помпеи"', location: 'Неаполь, Италия', status: 'warning', progress: 32, depth: '4 м', team: 6, coords: '40.7505° N, 14.4897° E' },
    { id: 3, name: 'Тайны Майя', location: 'Юкатан, Мексика', status: 'active', progress: 89, depth: '25 м', team: 3, coords: '20.6843° N, 88.5678° W' },
  ];

  return (
    <div className="pb-20">
       {/* Mission Control Header */}
       <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          {/* Main Status Panel */}
          <div className="md:col-span-2 bg-black/60 border border-blue-500/30 rounded-2xl p-6 relative overflow-hidden backdrop-blur-xl">
             <div className="absolute top-0 right-0 p-4">
                <div className="flex items-center gap-2">
                   <div className="w-2 h-2 bg-red-500 rounded-full animate-pulse" />
                   <span className="text-xs font-mono text-red-400">LIVE FEED</span>
                </div>
             </div>
             
             <h2 className="text-2xl font-bold text-white mb-1">Центр Управления</h2>
             <p className="text-gray-400 text-sm mb-6">Статус глобального сканирования</p>

             <div className="grid grid-cols-3 gap-4">
                <div className="bg-blue-900/20 rounded-lg p-3 border border-blue-500/20">
                   <div className="text-xs text-blue-300 mb-1">Сигнал сканера</div>
                   <div className="text-xl font-mono text-white flex items-end gap-1">
                      {Math.round(signalStrength)}%
                      <ActivityBar value={signalStrength} color="bg-blue-500" />
                   </div>
                </div>
                <div className="bg-emerald-900/20 rounded-lg p-3 border border-emerald-500/20">
                   <div className="text-xs text-emerald-300 mb-1">Активность</div>
                   <div className="text-xl font-mono text-white">3 Зоны</div>
                </div>
                <div className="bg-purple-900/20 rounded-lg p-3 border border-purple-500/20">
                   <div className="text-xs text-purple-300 mb-1">Глубина</div>
                   <div className="text-xl font-mono text-white">Avg 14m</div>
                </div>
             </div>
          </div>

          {/* Radar Visual */}
          <div className="bg-black/60 border border-gray-800 rounded-2xl p-4 flex items-center justify-center relative overflow-hidden">
             <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-green-900/20 to-transparent" />
             <div className="relative w-48 h-48 rounded-full border border-green-900 flex items-center justify-center">
                <div className="absolute w-full h-full border border-green-900/50 rounded-full scale-75" />
                <div className="absolute w-full h-full border border-green-900/30 rounded-full scale-50" />
                <div className="w-full h-1/2 bg-gradient-to-t from-green-500/20 to-transparent absolute top-1/2 left-0 origin-top animate-[spin_4s_linear_infinite]" />
                <div className="w-2 h-2 bg-green-500 rounded-full shadow-[0_0_10px_#22c55e]" />
                
                {/* Blips */}
                <div className="absolute top-10 right-12 w-1.5 h-1.5 bg-red-500 rounded-full animate-ping" />
                <div className="absolute bottom-12 left-10 w-1.5 h-1.5 bg-yellow-500 rounded-full animate-ping delay-700" />
             </div>
             <div className="absolute bottom-4 text-xs font-mono text-green-500">SCANNING SECTOR 7G...</div>
          </div>
       </div>

       {/* Active Missions List */}
       <h3 className="text-xl font-semibold text-white mb-4 flex items-center gap-2">
          <Database className="w-5 h-5 text-blue-500" />
          Активные миссии
       </h3>
       
       <div className="space-y-4">
          {activeMissions.map((mission) => (
             <div key={mission.id} className="bg-gray-900/50 border border-gray-800 rounded-xl p-4 hover:border-blue-500/50 transition-all cursor-pointer group">
                <div className="flex items-start justify-between mb-4">
                   <div className="flex items-start gap-4">
                      <div className="w-12 h-12 bg-gray-800 rounded-lg flex items-center justify-center border border-gray-700 group-hover:border-blue-500 group-hover:text-blue-400 transition-colors">
                         <Pickaxe className="w-6 h-6" />
                      </div>
                      <div>
                         <h4 className="text-lg font-medium text-white group-hover:text-blue-400 transition-colors">{mission.name}</h4>
                         <div className="flex items-center gap-2 text-sm text-gray-400">
                            <MapPin className="w-3 h-3" />
                            {mission.location}
                         </div>
                      </div>
                   </div>
                   <Badge className={mission.status === 'active' ? 'bg-green-500/20 text-green-400 hover:bg-green-500/30' : 'bg-yellow-500/20 text-yellow-400 hover:bg-yellow-500/30'}>
                      {mission.status === 'active' ? 'АКТИВНА' : 'ВНИМАНИЕ'}
                   </Badge>
                </div>

                {/* Progress & Stats */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                   <div className="space-y-2">
                      <div className="flex justify-between text-xs text-gray-400">
                         <span>Прогресс раскопок</span>
                         <span>{mission.progress}%</span>
                      </div>
                      <div className="h-2 bg-gray-800 rounded-full overflow-hidden">
                         <div 
                            className="h-full bg-gradient-to-r from-blue-600 to-cyan-500 relative overflow-hidden" 
                            style={{ width: `${mission.progress}%` }}
                         >
                            <div className="absolute inset-0 bg-white/20 animate-[shimmer_2s_infinite]" />
                         </div>
                      </div>
                   </div>
                   
                   <div className="flex justify-between items-center text-sm font-mono text-gray-400 border-t md:border-t-0 md:border-l border-gray-800 pt-4 md:pt-0 md:pl-6">
                      <div>
                         <div className="text-gray-500 text-xs">КООРДИНАТЫ</div>
                         <div>{mission.coords}</div>
                      </div>
                      <div className="text-right">
                         <div className="text-gray-500 text-xs">ГЛУБИНА</div>
                         <div className="text-white">{mission.depth}</div>
                      </div>
                   </div>
                </div>
             </div>
          ))}
       </div>
    </div>
  );
};

// Mini component for bar animation
const ActivityBar = ({ value, color }) => (
   <div className="flex gap-0.5 h-3 items-end ml-2">
      {[1, 2, 3, 4, 5].map(i => (
         <div 
            key={i} 
            className={`w-1 rounded-sm ${color} transition-all duration-300`} 
            style={{ height: `${Math.random() * 100}%`, opacity: i * 20 < value ? 1 : 0.3 }} 
         />
      ))}
   </div>
);

export default ExcavationsPage;