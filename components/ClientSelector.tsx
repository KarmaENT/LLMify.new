
import React from 'react';

interface ClientSelectorProps {
    clientName: string;
}

const ClientSelector: React.FC<ClientSelectorProps> = ({ clientName }) => {
    // In a real app, this would use state and handle dropdown logic
    return (
        <div className="flex items-center group cursor-pointer">
             <h2 className="text-xl font-semibold text-foreground group-hover:text-primary transition-colors">{clientName}</h2>
             <button aria-label="Switch client" className="ml-2 text-muted-foreground group-hover:text-primary transition-colors">
                <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20" xmlns="http://www.w3.org/2000/svg"><path fillRule="evenodd" d="M10 3a1 1 0 01.707.293l3 3a1 1 0 01-1.414 1.414L10 5.414 7.707 7.707a1 1 0 01-1.414-1.414l3-3A1 1 0 0110 3zm-3.707 9.293a1 1 0 011.414 0L10 14.586l2.293-2.293a1 1 0 011.414 1.414l-3 3a1 1 0 01-1.414 0l-3-3a1 1 0 010-1.414z" clipRule="evenodd"></path></svg>
             </button>
        </div>
    );
};

export default ClientSelector;