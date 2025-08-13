
import React, { useState, useRef, useEffect } from 'react';
import type { UserProfile } from '../types.ts';
import ClientSelector from './ClientSelector.tsx';

const Avatar: React.FC<{ src: string; alt: string }> = ({ src, alt }) => (
  <div className="relative flex h-10 w-10 shrink-0 overflow-hidden rounded-full">
    <img className="aspect-square h-full w-full object-cover" src={src} alt={alt} />
  </div>
);

interface HeaderProps {
    userProfile: UserProfile;
    onLogout: () => void;
    onNavigate: (page: string) => void;
    onToggleSidebar: () => void;
}

const Header: React.FC<HeaderProps> = ({ userProfile, onLogout, onNavigate, onToggleSidebar }) => {
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setDropdownOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);


  return (
    <header className="flex items-center justify-between h-20 px-4 sm:px-6 bg-card border-b border-border flex-shrink-0">
      <div className="flex items-center">
        <button
          aria-label="Open navigation menu"
          onClick={onToggleSidebar}
          className="md:hidden mr-3 p-2 text-muted-foreground rounded-md hover:bg-accent hover:text-foreground transition-colors"
        >
          <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="3" x2="21" y1="6" y2="6"/><line x1="3" x2="21" y1="12" y2="12"/><line x1="3" x2="21" y1="18" y2="18"/></svg>
        </button>
        <ClientSelector clientName={userProfile.companyName} />
      </div>
      <div className="flex items-center space-x-4">
        <button
          aria-label="Notifications"
          className="p-2 text-muted-foreground rounded-full hover:bg-accent hover:text-foreground focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-card focus:ring-ring transition-colors">
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9"></path></svg>
        </button>
        <div className="relative" ref={dropdownRef}>
            <button onClick={() => setDropdownOpen(prev => !prev)} className="flex items-center group cursor-pointer">
                <div className="mr-3 hidden sm:block text-right">
                    <p className="text-sm font-medium text-foreground">{userProfile.name}</p>
                    <p className="text-xs text-muted-foreground">{userProfile.plan} Plan</p>
                </div>
                <Avatar src={userProfile.avatarUrl} alt="User avatar" />
            </button>
            {dropdownOpen && (
                 <div className="absolute right-0 mt-2 w-48 bg-popover border border-border rounded-md shadow-lg py-1 z-10 animate-fadeInUp" style={{animationDuration: '0.2s'}}>
                    <button onClick={() => { onNavigate('Settings'); setDropdownOpen(false); }} className="w-full text-left block px-4 py-2 text-sm text-popover-foreground hover:bg-accent">
                        Profile
                    </button>
                    <a href="#" className="block px-4 py-2 text-sm text-popover-foreground hover:bg-accent">Billing</a>
                    <div className="border-t border-border my-1"></div>
                    <button onClick={onLogout} className="w-full text-left block px-4 py-2 text-sm text-destructive hover:bg-accent">
                        Sign Out
                    </button>
                </div>
            )}
        </div>
      </div>
    </header>
  );
};

export default Header;
