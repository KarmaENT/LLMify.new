





import React from 'react';
import type { UserProfile, LlmcoKit, Integration } from './types.ts';
import { LlmProvider } from './types.ts';

// Icons for Sidebar
const DashboardIcon = <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 2H2v10h10V2Z" /><path d="M22 12h-10v10h10V12Z" /><path d="M12 12H2v10h10V12Z" /><path d="M22 2h-10v10h10V2Z" /></svg>;
const BrandIcon = <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M14.5 4h-5L7 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3l-2.5-3z"></path><circle cx="12" cy="13" r="3"></circle></svg>;
const EntityWeaverIcon = <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="5" r="3"/><circle cx="12" cy="19" r="3"/><circle cx="5" cy="12" r="3"/><circle cx="19" cy="12" r="3"/><path d="m12 8 0 8"/><path d="m8.5 10.5 7 3"/><path d="m8.5 13.5 7-3"/></svg>;
const CreativeIcon = <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"></path><line x1="12" y1="11" x2="12" y2="11.01"/><line x1="8" y1="11" x2="8" y2="11.01"/><line x1="16" y1="11" x2="16" y2="11.01"/></svg>;
const ContentAnalyzerIcon = <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z"/><polyline points="14 2 14 8 20 8"/><circle cx="11.5" cy="14.5" r="2.5"/><path d="M13.25 16.25 15 18"/></svg>;
const RecommendationsIcon = <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M15 14c.2-1 .7-1.7 1.5-2.5C17.7 10.2 18 9 18 7c0-2.2-1.8-4-4-4S10 4.8 10 7c0 2 1.3 4.3 2.5 5.5.7.7 1.2 1.5 1.5 2.5"/><path d="M9 18h6"/><path d="M10 22h4"/></svg>;
const IntelligenceIcon = <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 2a4.5 4.5 0 0 0-4.5 4.5v.14a4.48 4.48 0 0 0-1.82 2.06c-.44.83-.68 1.75-.68 2.8v2c0 1.45.49 2.75 1.32 3.82.83 1.07 1.94 1.82 3.18 2.18v0c.23.06.48.1.72.1s.49-.04.72-.1a4.5 4.5 0 0 0 3.18-2.18c.83-1.07 1.32-2.37 1.32-3.82v-2c0-1.05-.24-1.97-.68-2.8a4.5 4.5 0 0 0-1.82-2.06V6.5A4.5 4.5 0 0 0 12 2Z"/><path d="M12 14v.9a2.38 2.38 0 0 1-1.33 2.13 2.38 2.38 0 0 0-1.34 2.13v0a2.38 2.38 0 0 0 2.67 2.13 2.38 2.38 0 0 0 2.67-2.13v0a2.38 2.38 0 0 0-1.34-2.13A2.38 2.38 0 0 1 12 14.9V14"/><path d="M12 14h.01"/></svg>;
const HistoryIcon = <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 8v4l3 3"/><circle cx="12" cy="12" r="10"/></svg>;
const IntegrationsIcon = <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M18 8L22 12L18 16"/><path d="M6 8L2 12L6 16"/><path d="M12.5 4L11.5 20"/></svg>;
const ShowcaseIcon = <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6"/><path d="M18 9h1.5a2.5 2.5 0 0 0 0-5H18"/><path d="M4 22h16"/><path d="M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20.24 7 22"/><path d="M14 14.66V17c0 .55.47.98.97 1.21C16.15 18.75 17 20.24 17 22"/><path d="M9.17 9a3 3 0 0 0 5.66 0"/></svg>;
const AffiliateIcon = <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M20 12v10H4V12"/><path d="M2 7h20v5H2z"/><path d="M12 22V7"/><path d="M12 7H7.5a2.5 2.5 0 0 1 0-5C11 2 12 7 12 7z"/><path d="M12 7h4.5a2.5 2.5 0 0 0 0-5C13 2 12 7 12 7z"/></svg>;
const SettingsIcon = <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 0 2l-.15.08a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l-.22-.38a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1 0-2l.15-.08a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z" /><circle cx="12" cy="12" r="3" /></svg>;

export const NAV_ITEMS = [
    { name: 'Dashboard', href: '#', icon: DashboardIcon },
    { name: 'Brand Studio', href: '#', icon: BrandIcon },
    { name: 'Entity Weaver', href: '#', icon: EntityWeaverIcon },
    { name: 'Creative Studio', href: '#', icon: CreativeIcon },
    { name: 'Content Analyzer', href: '#', icon: ContentAnalyzerIcon },
    { name: 'Recommendations', href: '#', icon: RecommendationsIcon },
    { name: 'Intelligence Hub', href: '#', icon: IntelligenceIcon },
    { name: 'History', href: '#', icon: HistoryIcon },
    { name: 'Integrations', href: '#', icon: IntegrationsIcon },
    { name: 'Showcase', href: '#', icon: ShowcaseIcon },
    { name: 'Affiliate Program', href: '#', icon: AffiliateIcon },
    { name: 'Settings', href: '#', icon: SettingsIcon },
];

export const USER_PROFILE: UserProfile = {
    name: 'LLMify Team',
    companyName: 'LLMify',
    plan: 'Elite',
    avatarUrl: 'https://i.pravatar.cc/150?u=llmify',
    email: 'team@llmify.com',
};

export const LLM_PROVIDERS_LIST = Object.values(LlmProvider);

export const PLATFORM_ICONS: { name: string; icon: React.ReactNode }[] = [
  { name: 'X (Twitter)', icon: <svg viewBox="0 0 24 24" fill="currentColor"><path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"></path></svg> },
  { name: 'Reddit', icon: <svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm4.43 11.2c-.3-.29-.73-.47-1.13-.47-.4 0-.83.18-1.13.47-.3.3-.47.73-.47 1.13 0 .4.17.83.47 1.13.3.3.73.47 1.13.47s.83-.17 1.13-.47c.3-.3.47-.73.47-1.13 0-.4-.17-.84-.47-1.13zm-8.86 0c-.3-.29-.73-.47-1.13-.47-.4 0-.83.18-1.13.47-.3.3-.47.73-.47 1.13 0 .4.17.83.47 1.13.3.3.73.47 1.13.47s.83-.17 1.13-.47c.3-.3.47-.73.47-1.13 0-.4-.17-.84-.47-1.13zm4.43 3.3c-1.48 0-2.75-1.11-2.95-2.5h5.9c-.2 1.39-1.47 2.5-2.95 2.5zm-5.46-5.83c.58-.58 1.54-.58 2.12 0l1.34 1.34c.59.59 1.54.59 2.12 0l1.34-1.34c.59-.59 1.54-.59 2.12 0l.9.9c.58.58.58 1.54 0 2.12l-.9.9c-.58.58-1.54.58-2.12 0L12 11.83l-1.34 1.34c-.59.59-1.54.59-2.12 0l-.9-.9c-.58-.58-.58-1.54 0-2.12l.9-.9z"></path></svg> },
  { name: 'TikTok', icon: <svg viewBox="0 0 24 24" fill="currentColor"><path d="M12.53.02C13.16 0 13.73.1 14.24.23c.5.13.98.33 1.43.57.45.24.87.53 1.25.88.38.35.72.75.99 1.2.27.45.48.94.63 1.48.15.54.22 1.1.23 1.69.02.6-.04 1.2-.14 1.78-.1.58-.28 1.14-.5 1.67-.22.53-.5 1.03-.84 1.48-.34.45-.74.87-1.2 1.22-.45.35-.95.66-1.48.9-.53.24-1.1.43-1.7.55-.6.12-1.22.18-1.85.18-.63 0-1.25-.06-1.85-.18-.6-.12-1.17-.3-1.7-.55-.53-.24-1.02-.57-1.48-.9-.45-.35-.85-.77-1.2-1.22-.34-.45-.62-.95-.84-1.48-.22-.53-.4-1.09-.5-1.67-.1-.58-.16-1.18-.14-1.78.01-.59.08-1.15.23-1.69.15-.54.36-1.03.63-1.48.27-.45.61-.85.99-1.2.38-.35.8-.64 1.25-.88.45-.24.93-.44 1.43-.57.5-.13 1.07-.23 1.7-.23zm-1.7 8.32c-.35.03-.7.1-.98.24-.28.13-.53.3-.73.5-.2.2-.37.44-.48.7-.12.26-.18.55-.18.85 0 .3.06.58.18.85.12.27.28.5.48.7.2.2.45.37.73.5.28.14.63.2.98.24.35-.03.7-.1.98-.24.28-.13.53-.3.73-.5.2-.2.37-.44-.48-.7.12-.26-.18-.55-.18-.85 0-.3-.06-.58-.18-.85-.12-.27-.28-.5-.48-.7-.2-.2-.45-.37-.73-.5-.28-.14-.63-.2-.98-.24z"></path></svg> },
  { name: 'LinkedIn', icon: <svg viewBox="0 0 24 24" fill="currentColor"><path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14zm-11 5H5v10h3V8zm-1.5-2.25A1.75 1.75 0 0 0 4.75 7.5a1.75 1.75 0 0 0 3.5 0A1.75 1.75 0 0 0 6.5 5.75zM19 8h-2.83c.03.43.07.86.07 1.29V18h-3v-5.26c0-1.79-1.48-3.25-3.3-3.25S7 10.95 7 12.74V18H4v-8h3v1.1c.5-.9 1.5-1.6 2.5-1.6 1.4 0 2.5.8 3 2.1V8z"></path></svg> },
  { name: 'Medium', icon: <svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zM8.22 8.22c0-.55.45-1 1-1h2.56c.55 0 1 .45 1 1v5.56c0 .55-.45 1-1 1H9.22c-.55 0-1-.45-1-1V8.22zm6.34 0c0-.55.45-1 1-1h2.56c.55 0 1 .45 1 1v5.56c0 .55-.45 1-1 1h-2.56c-.55 0-1-.45-1-1V8.22zm-3.17 0c0-.55.45-1 1-1h2.56c.55 0 1 .45 1 1v5.56c0 .55-.45 1-1 1h-2.56c-.55 0-1-.45-1-1V8.22z"></path></svg> },
  { name: 'Facebook', icon: <svg viewBox="0 0 24 24" fill="currentColor"><path d="M22 12c0-5.52-4.48-10-10-10S2 6.48 2 12c0 4.84 3.44 8.87 8 9.8V15H8v-3h2V9.5C10 7.57 11.57 6 13.5 6H16v3h-2c-.55 0-1 .45-1 1v2h3v3h-3v6.95c5.05-.5 9-4.76 9-9.95z"></path></svg> },
  { name: 'Instagram', icon: <svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2c-2.72 0-3.05.01-4.12.06-1.06.05-1.79.23-2.43.48-.65.25-1.23.59-1.77 1.14-.55.55-.89 1.12-1.14 1.77-.25.64-.43 1.37-.48 2.43C2.01 8.95 2 9.28 2 12s.01 3.05.06 4.12c.05 1.06.23 1.79.48 2.43.25.65.59 1.23 1.14 1.77.55.55 1.12.89 1.77 1.14.64.25 1.37.43 2.43.48 1.07.05 1.4.06 4.12.06s3.05-.01 4.12-.06c1.06-.05 1.79-.23 2.43-.48.65-.25 1.23-.59 1.77-1.14.55.55-.89-1.12-1.14-1.77.25-.64-.43-1.37-.48-2.43.05-1.07.06-1.4.06-4.12s-.01-3.05-.06-4.12c-.05-1.06-.23-1.79-.48-2.43-.25-.65-.59-1.23-1.14-1.77-.55-.55-1.12-.89-1.77-1.14-.64-.25-1.37-.43-2.43-.48C15.05 2.01 14.72 2 12 2zm0 1.8c2.67 0 2.98.01 4.04.06 1.02.05 1.58.22 1.96.38.48.2.78.43 1.1.75.32.32.55.62.75 1.1.16.38.33.94.38 1.96.05 1.06.06 1.37.06 4.04s-.01 2.98-.06 4.04c-.05 1.02-.22 1.58-.38 1.96-.2.48-.43.78-.75 1.1-.32.32-.62.55-1.1.75-.38.16-.94.33-1.96-.38-1.06.05-1.37.06-4.04.06s-2.98-.01-4.04-.06c-1.02-.05-1.58-.22-1.96-.38-.48-.2-.78-.43-1.1-.75-.32-.32-.55-.62-.75-1.1-.16-.38-.33-.94-.38-1.96C3.81 14.98 3.8 14.67 3.8 12s.01-2.98.06-4.04c.05-1.02.22-1.58.38-1.96.2-.48.43.78.75-1.1.32-.32.62.55 1.1-.75.38-.16.94-.33-1.96-.38C9.02 3.81 9.33 3.8 12 3.8zm0 3.35c-2.8 0-5.05 2.25-5.05 5.05s2.25 5.05 5.05 5.05 5.05-2.25 5.05-5.05-2.25-5.05-5.05-5.05zm0 8.3c-1.8 0-3.25-1.45-3.25-3.25S10.2 8.85 12 8.85s3.25 1.45 3.25 3.25-1.45 3.25-3.25 3.25zm4.3-8.4c-.66 0-1.2.54-1.2 1.2s.54 1.2 1.2 1.2 1.2-.54 1.2-1.2-.54-1.2-1.2-1.2z"></path></svg> },
  { name: 'YouTube', icon: <svg viewBox="0 0 24 24" fill="currentColor"><path d="M21.58 7.19c-.23-.86-.9-1.52-1.76-1.75C18.25 5 12 5 12 5s-6.25 0-7.82.44c-.86.23-1.52.89-1.75 1.75C2 8.75 2 12 2 12s0 3.25.43 4.81c.23.86.89 1.52 1.75 1.75C5.75 19 12 19 12 19s6.25 0 7.82-.44c.86-.23 1.52-.89 1.75-1.75C22 15.25 22 12 22 12s0-3.25-.42-4.81zM9.5 15.5V8.5l6.5 3.5-6.5 3.5z"></path></svg> },
];


const SaasIcon = <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect width="18" height="18" x="3" y="3" rx="2"/><path d="M8 12h8"/><path d="M12 8v8"/></svg>;
const HealthcareIcon = <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 2a10 10 0 1 0 10 10H12V2Z"/><path d="M12 12a10 10 0 0 0-4.5 8.2"/><path d="M12 12a10 10 0 0 1 4.5 8.2"/></svg>;
const LegalIcon = <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 22V10"/><path d="m16 10-4-4-4 4"/><path d="M4 14h16"/><path d="M4 18h16"/><path d="M3 22h18"/></svg>;

export const LLMEO_KITS: LlmcoKit[] = [
    {
        name: 'SaaS Starter Kit',
        description: 'Generate foundational content to attract, educate, and convert customers for your SaaS product.',
        industry: 'SaaS',
        icon: SaasIcon,
    },
    {
        name: 'Healthcare Outreach Kit',
        description: 'Build trust and authority with content designed for patient education and practice growth.',
        industry: 'Healthcare',
        icon: HealthcareIcon,
    },
    {
        name: 'LegalTech Authority Kit',
        description: 'Establish thought leadership and generate qualified leads in the competitive LegalTech space.',
        industry: 'LegalTech',
        icon: LegalIcon,
    }
];

// Integrations Data
const HubspotLogo = <svg viewBox="0 0 24 24" fill="currentColor"><path d="M12.94 12c0-2.3-1.87-4.17-4.17-4.17S4.6 9.7 4.6 12s1.87 4.17 4.17 4.17 4.17-1.87 4.17-4.17M24 12c0-4.58-2.65-8.5-6.3-10.45l-1.07 1.85C19.5 5.05 21.35 8.25 21.35 12c0 3.75-1.85 6.95-4.72 8.6l1.07 1.85C21.35 20.5 24 16.58 24 12M8.77 2.45L7.7.6C5.05 2.15 2.65 6 2.65 10.3c0 4.3 2.4 8.15 5.05 9.7l1.07-1.85C6.5 16.5 4.65 13.6 4.65 10.3c0-3.3 1.85-6.2 4.12-7.85Z"/></svg>;
const SalesforceLogo = <svg viewBox="0 0 24 24" fill="currentColor"><path d="M11.6 16.5c-.3 0-.6-.3-.6-.6s.3-.6.6-.6.6.3.6.6-.3.6-.6.6m4.7-6.2c0 .9-.7 1.6-1.6 1.6s-1.6-.7-1.6-1.6.7-1.6 1.6-1.6c.9 0 1.6.7 1.6 1.6M12 2C6.5 2 2 6.5 2 12s4.5 10 10 10 10-4.5 10-10S17.5 2 12 2zm3.6 14.8c-.3 0-.6-.3-.6-.6s.3-.6.6-.6.6.3.6.6-.3.6-.6.6m-.5-3.6c-1.1 0-2-.9-2-2s.9-2 2-2 2 .9 2 2-.9 2-2 2m-6.2 3.6c-.3 0-.6-.3-.6-.6s.3-.6.6-.6.6.3.6.6-.3.6-.6.6m-.5-3.6c-1.1 0-2-.9-2-2s.9-2 2-2 2 .9 2 2-.9 2-2 2m3.1-6.2c-1.1 0-2-.9-2-2s.9-2 2-2 2 .9 2 2-.9 2-2 2z"/></svg>;
const NotionLogo = <svg viewBox="0 0 24 24" fill="currentColor"><path d="M14.5,4H18v16h-3.5V4z M6,4h3.5v16H6V4z M10.5,4h3v16h-3V4z"/></svg>;


export const INTEGRATIONS_LIST: Integration[] = [
    {
        name: 'HubSpot',
        logo: HubspotLogo,
        description: 'Sync contacts, deals, and revenue data to measure LLM-driven ROI.'
    },
    {
        name: 'Salesforce',
        logo: SalesforceLogo,
        description: 'Connect your Salesforce instance to attribute pipeline and close deals.'
    },
    {
        name: 'Notion',
        logo: NotionLogo,
        description: 'Pull brand knowledge and sync content directly to your Notion workspace.'
    }
];
