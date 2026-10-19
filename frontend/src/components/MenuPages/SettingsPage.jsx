import React from 'react';
import { Globe, Lock, Bell, Volume2, User, Moon, Smartphone, Shield, LogOut } from 'lucide-react';
import { Button } from '../ui/button';

const SettingsPage = ({ activeSubMenu }) => {
  const sections = [
    {
      title: 'Персонализация',
      items: [
        { icon: Moon, label: 'Тема оформления', value: 'Темная (Системная)', type: 'select' },
        { icon: Globe, label: 'Язык интерфейса', value: 'Русский', type: 'select' },
      ]
    },
    {
      title: 'Уведомления',
      items: [
        { icon: Bell, label: 'Push-уведомления', value: true, type: 'toggle' },
        { icon: Volume2, label: 'Звуковые эффекты', value: true, type: 'toggle' },
      ]
    },
    {
      title: 'Аккаунт и Безопасность',
      items: [
        { icon: User, label: 'Настройки профиля', type: 'link' },
        { icon: Shield, label: 'Конфиденциальность', type: 'link' },
        { icon: Smartphone, label: 'Связанные устройства', value: 'iPhone 13, MacBook Pro', type: 'info' },
      ]
    }
  ];

  return (
    <div className="pb-20 max-w-3xl mx-auto">
      <div className="space-y-8">
        {sections.map((section, idx) => (
          <div key={idx}>
            <h3 className="text-sm font-medium text-gray-400 uppercase tracking-wider mb-4 ml-2">{section.title}</h3>
            <div className="bg-gray-900/50 border border-gray-800 rounded-2xl overflow-hidden backdrop-blur-sm">
              {section.items.map((item, i) => {
                const Icon = item.icon;
                return (
                  <div key={i} className="flex items-center justify-between p-4 border-b border-gray-800/50 last:border-0 hover:bg-white/5 transition-colors cursor-pointer group">
                    <div className="flex items-center gap-4">
                      <div className="w-10 h-10 rounded-full bg-gray-800 flex items-center justify-center text-gray-400 group-hover:text-white group-hover:bg-blue-600 transition-colors">
                        <Icon className="w-5 h-5" />
                      </div>
                      <span className="text-white font-medium">{item.label}</span>
                    </div>
                    
                    <div>
                      {item.type === 'toggle' && (
                        <div className={`w-12 h-7 rounded-full p-1 transition-colors ${item.value ? 'bg-green-500' : 'bg-gray-700'}`}>
                           <div className={`w-5 h-5 rounded-full bg-white shadow-sm transition-transform ${item.value ? 'translate-x-5' : 'translate-x-0'}`} />
                        </div>
                      )}
                      {item.type === 'select' && (
                        <div className="flex items-center gap-2 text-gray-400">
                           <span>{item.value}</span>
                           <span className="text-gray-600 text-lg">›</span>
                        </div>
                      )}
                      {item.type === 'info' && (
                        <span className="text-sm text-gray-500">{item.value}</span>
                      )}
                      {item.type === 'link' && (
                        <span className="text-gray-600 text-lg">›</span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        ))}

        <div className="pt-8 text-center">
           <Button variant="outline" className="border-red-500/30 text-red-500 hover:bg-red-500/10 hover:text-red-400 w-full max-w-xs gap-2">
              <LogOut className="w-4 h-4" />
              Выйти из аккаунта
           </Button>
           <p className="text-xs text-gray-600 mt-4">HistorySphere v1.0.2 (Build 2024.11)</p>
        </div>
      </div>
    </div>
  );
};

export default SettingsPage;