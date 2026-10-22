import React, { useState } from 'react';
import { User, Library, Settings, Menu, X, Globe, LogOut, GraduationCap, BrainCircuit, Info } from 'lucide-react';
import { useNavigate, useLocation } from 'react-router-dom';

const Sidebar = ({ isOpen, setIsOpen, activeSubMenu, setActiveSubMenu, onOpenTutor }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const [isLegendOpen, setIsLegendOpen] = useState(false);

  // Оптимизированное меню: только ключевые разделы
  const menuItems = [
    {
      id: 'map',
      icon: Globe,
      label: 'Карта Мира',
    },
    {
      id: 'legend',
      icon: Info,
      label: 'Обозначения на карте',
    },
    {
      id: 'ai-tutor',
      icon: BrainCircuit,
      label: 'ИИ-педагог MIRA',
      isAi: true,
    },
    { 
      id: 'library', 
      icon: Library, 
      label: 'Библиотека',
      subItems: ['Сохраненные события', 'Избранное']
    },
    {
      id: 'study',
      icon: GraduationCap,
      label: 'Подготовка к экзамену',
    },
    { 
      id: 'profile', 
      icon: User, 
      label: 'Мой Профиль',
      subItems: ['Достижения', 'Статистика']
    },
    { 
      id: 'settings', 
      icon: Settings, 
      label: 'Настройки',
      subItems: ['Общие', 'Язык']
    },
  ];

  // Logic to determine active state
  const currentPath = location.pathname.slice(1);
  const activeItem = currentPath === '' ? 'map' : currentPath;

  const handleItemClick = (itemId) => {
    if (itemId === 'legend') {
      setIsLegendOpen((prev) => !prev);
      return;
    }
    if (itemId === 'ai-tutor') {
      onOpenTutor?.();
      setIsOpen(false);
      return;
    }
    if (itemId === 'map') {
      navigate('/');
      setActiveSubMenu(null);
    } else {
      navigate(`/${itemId}`);
      const item = menuItems.find(i => i.id === itemId);
      if (item && item.subItems && (!activeSubMenu || !item.subItems.includes(activeSubMenu))) {
        setActiveSubMenu(item.subItems[0]);
      }
    }
  };

  const handleSubItemClick = (subItem) => {
    setActiveSubMenu(subItem);
  };

  return (
    <>
      {/* Toggle Button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="atlas-menu-toggle fixed top-6 left-6 z-[70] w-12 h-12 rounded-full bg-black/80 backdrop-blur-xl border border-white/10 flex items-center justify-center text-white hover:bg-white/10 hover:scale-105 transition-all shadow-lg"
      >
        {isOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
      </button>

      {/* Sidebar Container */}
      <div
        className={`atlas-sidebar fixed left-0 top-0 h-full w-80 bg-black/90 backdrop-blur-xl border-r border-white/10 z-[60] flex flex-col transition-transform duration-500 cubic-bezier(0.32, 0.72, 0, 1) ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {/* User Info Header */}
        <div className="p-8 pt-24 border-b border-white/5">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-full bg-gradient-to-tr from-blue-500 to-purple-600 p-[2px]">
               <div className="w-full h-full rounded-full bg-black flex items-center justify-center">
                  <span className="text-xl font-bold text-white">АИ</span>
               </div>
            </div>
            <div>
              <h3 className="text-white font-medium text-lg">Александр</h3>
              <p className="text-xs text-blue-400 font-medium tracking-wide">ПУТЕШЕСТВЕННИК</p>
            </div>
          </div>
        </div>

        {/* Menu Items */}
        <nav className="flex-1 py-6 px-4 space-y-2 overflow-y-auto">
          {menuItems.map((item) => {
            const Icon = item.icon;
            const isActive = item.id === 'legend' ? isLegendOpen : activeItem === item.id;
            
            return (
              <div key={item.id} className="overflow-hidden">
                <button
                  onClick={() => handleItemClick(item.id)}
                  className={`w-full flex items-center gap-4 px-4 py-3.5 rounded-xl transition-all duration-300 group ${
                    isActive
                      ? 'bg-white/10 text-white shadow-[0_0_20px_rgba(255,255,255,0.05)]'
                      : 'text-gray-400 hover:text-white hover:bg-white/5'
                  }`}
                >
                  <Icon className={`w-5 h-5 transition-colors ${item.isAi ? 'text-sky-400' : isActive ? 'text-amber-400' : 'text-gray-500 group-hover:text-white'}`} />
                  <span className="text-sm font-medium tracking-wide flex-1 text-left">{item.label}</span>
                  {item.isAi && (
                    <span className="text-[10px] uppercase font-bold px-2 py-0.5 rounded bg-sky-500/20 text-sky-300 border border-sky-500/40">
                      AI
                    </span>
                  )}
                  {item.id === 'legend' && (
                    <span className="text-[10px] font-semibold text-amber-400/80">
                      {isLegendOpen ? '▲' : '▼'}
                    </span>
                  )}
                </button>

                {/* Legend Card Component */}
                {item.id === 'legend' && isLegendOpen && (
                  <div className="mt-2.5 mx-1 bg-slate-900/90 border border-slate-700/60 rounded-xl p-3.5 space-y-3 text-xs text-slate-200 shadow-inner">
                    <div className="space-y-2 text-[11px]">
                      <div className="flex items-center gap-2.5">
                        <span className="w-3.5 h-3.5 rotate-45 border border-amber-300 bg-amber-400 shadow-[0_0_8px_rgba(251,191,36,0.6)] shrink-0 rounded-[2px]" />
                        <span><strong className="text-amber-300">Исторический город</strong> — досье, этимология и архивные фото</span>
                      </div>
                      <div className="flex items-center gap-2.5">
                        <span className="w-3.5 h-3.5 rounded-full border border-sky-400 bg-sky-500/80 shadow-[0_0_8px_rgba(56,189,248,0.6)] shrink-0" />
                        <span><strong className="text-sky-300">Событие / Кластер</strong> — маркер с бейджем количества</span>
                      </div>
                      <div className="flex items-center gap-2.5">
                        <span className="w-4 h-2.5 rounded bg-emerald-500/40 border border-emerald-400/80 shrink-0" />
                        <span><strong className="text-emerald-300">Исторические государства</strong> — границы Cliopatria</span>
                      </div>
                      <div className="flex items-center gap-2.5">
                        <span className="w-4 h-2.5 rounded bg-cyan-200/40 border border-cyan-100/70 shrink-0" />
                        <span><strong>Ледник / шельфовый лёд</strong></span>
                      </div>
                      <div className="flex items-center gap-2.5">
                        <span className="w-4 h-2.5 rounded border border-dashed border-slate-400 bg-transparent shrink-0" />
                        <span><strong>Зона без датированного контура</strong></span>
                      </div>
                    </div>
                    <p className="text-[10px] italic text-slate-400 leading-relaxed border-t border-slate-800/80 pt-2">
                      «Нет контура в выбранном наборе — это не значит, что здесь не жили люди».
                    </p>
                    <p className="text-[9px] text-slate-400/80 leading-normal">
                      Базовая подложка — современный географический ориентир. Исторические границы показаны цветными полигонами Cliopatria.
                    </p>
                  </div>
                )}
                
                {/* Sub Menu with animation */}
                <div className={`space-y-1 ml-12 overflow-hidden transition-all duration-300 ease-in-out ${
                   isActive && item.subItems ? 'max-h-40 mt-2 opacity-100' : 'max-h-0 opacity-0'
                }`}>
                  {item.subItems && item.subItems.map((subItem, index) => (
                    <button
                      key={index}
                      onClick={(e) => {
                        e.stopPropagation();
                        handleSubItemClick(subItem);
                      }}
                      className={`w-full text-left px-4 py-2 text-xs rounded-lg transition-all border-l-2 ${
                         activeSubMenu === subItem 
                         ? 'border-blue-500 text-white bg-blue-500/10' 
                         : 'border-transparent text-gray-500 hover:text-gray-300 hover:border-gray-700'
                      }`}
                    >
                      {subItem}
                    </button>
                  ))}
                </div>
              </div>
            );
          })}
        </nav>

        {/* Footer */}
        <div className="p-6 border-t border-white/5">
           <button className="flex items-center gap-3 text-sm text-red-400 hover:text-red-300 transition-colors w-full px-4 py-2 hover:bg-red-500/5 rounded-lg">
              <LogOut className="w-4 h-4" />
              <span>Выйти</span>
           </button>
        </div>
      </div>

      {/* Overlay */}
      {isOpen && (
        <div
          onClick={() => setIsOpen(false)}
          className="fixed inset-0 bg-black/60 z-[55] backdrop-blur-sm transition-opacity duration-500"
        />
      )}
    </>
  );
};

export default Sidebar;
