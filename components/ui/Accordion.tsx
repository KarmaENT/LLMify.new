

import React, { useState, useContext, createContext } from 'react';

interface AccordionContextProps {
  openItem: string | null;
  toggleItem: (value: string) => void;
}

const AccordionContext = createContext<AccordionContextProps | undefined>(undefined);

const useAccordionContext = () => {
    const context = useContext(AccordionContext);
    if (!context) {
        throw new Error('Accordion components must be used within an Accordion provider');
    }
    return context;
}

export const Accordion: React.FC<{ children: React.ReactNode; type?: 'single' | 'multiple'; collapsible?: boolean; defaultValue?: string; className?: string }> = ({
  children,
  type = 'single', // multiple not implemented, but single is the requirement
  collapsible = false,
  defaultValue,
  className,
}) => {
  const [openItem, setOpenItem] = useState<string | null>(defaultValue || null);

  const toggleItem = (value: string) => {
    if (collapsible && openItem === value) {
      setOpenItem(null);
    } else {
      setOpenItem(value);
    }
  };

  return <AccordionContext.Provider value={{ openItem, toggleItem }}><div className={`w-full border border-border rounded-lg ${className || ''}`}>{children}</div></AccordionContext.Provider>;
};

const ItemContext = createContext<{ value: string } | undefined>(undefined);

export const AccordionItem: React.FC<{ value: string; children: React.ReactNode; className?: string }> = ({ value, children, className }) => {
  return (
    <ItemContext.Provider value={{ value }}>
      <div className={`border-b border-border last:border-b-0 ${className}`}>
        {children}
      </div>
    </ItemContext.Provider>
  );
};
AccordionItem.displayName = "AccordionItem";


export const AccordionTrigger: React.FC<{ children: React.ReactNode; className?: string }> = ({ children, className }) => {
  const { openItem, toggleItem } = useAccordionContext();
  const itemContext = useContext(ItemContext);
  if (!itemContext) {
      throw new Error('AccordionTrigger must be used within an AccordionItem');
  }
  const { value } = itemContext;
  const isOpen = openItem === value;

  return (
    <button
      onClick={() => toggleItem(value)}
      aria-expanded={isOpen}
      data-state={isOpen ? "open" : "closed"}
      className={`flex flex-1 w-full items-center justify-between p-4 font-medium transition-all hover:bg-accent/50 ${className}`}
    >
      {children}
      <svg
        xmlns="http://www.w3.org/2000/svg"
        width="24"
        height="24"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        className={`h-4 w-4 shrink-0 transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`}
      >
        <path d="m6 9 6 6 6-6" />
      </svg>
    </button>
  );
};
AccordionTrigger.displayName = "AccordionTrigger";

export const AccordionContent: React.FC<{ children: React.ReactNode; className?: string }> = ({ children, className }) => {
  const { openItem } = useAccordionContext();
  const itemContext = useContext(ItemContext);
   if (!itemContext) {
      throw new Error('AccordionContent must be used within an AccordionItem');
  }
  const { value } = itemContext;
  const isOpen = openItem === value;

  if (!isOpen) return null;

  return (
    <div
      data-state={isOpen ? "open" : "closed"} 
      className={`overflow-hidden text-sm transition-all ${className}`}
    >
      <div className="p-4 pt-0">{children}</div>
    </div>
  );
};
AccordionContent.displayName = "AccordionContent";