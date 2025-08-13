
import React from 'react';
import Icon from './Icon.tsx';
import { NAV_ITEMS } from '../constants.tsx';

interface SidebarProps {
  currentPage: string;
  onNavigate: (page: string) => void;
  isOpen: boolean;
  onClose: () => void;
}

const Sidebar: React.FC<SidebarProps> = ({ currentPage, onNavigate, isOpen, onClose }) => {
  const handleNavClick = (page: string) => {
    onNavigate(page);
    onClose(); // Close sidebar on navigation
  };

  return (
    <>
      {/* Overlay for mobile view */}
      <div
        className={`fixed inset-0 bg-black/60 z-30 md:hidden transition-opacity duration-300 ${isOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}
        onClick={onClose}
        aria-hidden="true"
      />
      <aside
        className={`fixed inset-y-0 left-0 z-40 w-64 flex flex-col bg-card border-r border-border transition-transform duration-300 ease-in-out md:static md:translate-x-0 ${isOpen ? 'translate-x-0' : '-translate-x-full'}`}
      >
        <div className="flex items-center justify-center h-20 flex-shrink-0">
          <button onClick={() => handleNavClick('Dashboard')} className="transition-transform duration-200 hover:scale-105" aria-label="Go to Dashboard">
            <h1 className="text-3xl font-bold text-foreground">
              LLM<span className="text-primary">ify</span>
            </h1>
          </button>
        </div>
        <nav className="flex-1 px-4 py-6 space-y-1">
          {NAV_ITEMS.map((item) => {
            const isActive = currentPage === item.name;
            return (
              <button
                key={item.name}
                onClick={() => handleNavClick(item.name)}
                aria-current={isActive ? 'page' : undefined}
                className={`w-full flex items-center px-3 py-2 text-sm font-medium rounded-md transition-all duration-200 group relative ${
                  isActive
                    ? 'text-primary bg-accent'
                    : 'text-muted-foreground hover:text-foreground hover:bg-accent'
                }`}
              >
                {isActive && <div className="absolute left-0 h-6 w-1 bg-primary rounded-r-full"></div>}
                <Icon icon={item.icon} className="w-5 h-5 mr-3" />
                <span>{item.name}</span>
              </button>
            );
          })}
        </nav>
        <div className="px-4 py-6 border-t border-border">
            <p className="text-center text-xs text-muted-foreground">LLMify: Be the Answer.</p>
        </div>
      </aside>
    </>
  );
};

export default Sidebar;
