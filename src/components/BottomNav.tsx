'use client';

import { Compass, Gift, Trophy, UserRound } from 'lucide-react';

interface BottomNavProps {
  activeTab: string;
  onTabChange: (tab: string) => void;
  userPoints: number;
}

const tabs = [
  { id: 'explore',      icon: Compass,  label: 'Explorar'    },
  { id: 'rewards',      icon: Gift,     label: 'Premios'     },
  { id: 'achievements', icon: Trophy,   label: 'Logros'      },
  { id: 'profile',      icon: UserRound,label: 'Perfil'      },
];

export function BottomNav({ activeTab, onTabChange, userPoints }: BottomNavProps) {
  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 border-t border-white/60 bg-white/85 shadow-2xl backdrop-blur-xl md:hidden">
      <div className="mx-auto flex max-w-md items-center justify-around px-2 py-1 safe-area-pb">
        {tabs.map((tab) => {
          const isActive = activeTab === tab.id;
          const Icon = tab.icon;
          return (
            <button
              key={tab.id}
              onClick={() => onTabChange(tab.id)}
              className={`relative flex min-w-[64px] flex-col items-center gap-0.5 rounded-xl px-3 py-2 transition-all duration-200 ${
                isActive
                  ? 'scale-105 bg-slate-950 text-white'
                  : 'hover:bg-gray-50'
              }`}
            >
              <span className={`text-[22px] transition-transform duration-200 ${isActive ? 'scale-110' : ''}`}>
                <Icon className="h-[22px] w-[22px]" />
              </span>
              <span className={`text-[10px] font-semibold transition-colors duration-200 ${
                isActive ? 'text-white' : 'text-gray-400'
              }`}>
                {tab.label}
              </span>
              {isActive && (
                <span className="absolute -top-0.5 left-1/2 -translate-x-1/2 w-1 h-1 bg-indigo-600 rounded-full" />
              )}
            </button>
          );
        })}
      </div>
    </nav>
  );
}
