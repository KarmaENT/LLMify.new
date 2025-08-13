import React from 'react';
import { LLM_PROVIDERS_LIST } from '../constants.tsx';
import { LlmProvider, VisibilityRecord } from '../types.ts';

const getStatusIndicator = (score?: number) => {
  let colorClass = 'bg-red-500';
  let title = 'Low Visibility (< 30)';
  if (score && score >= 70) {
    colorClass = 'bg-green-500';
    title = 'High Visibility (>= 70)';
  } else if (score && score >= 30) {
    colorClass = 'bg-yellow-400';
    title = 'Moderate Visibility (30-69)';
  }
  
  return <div className={`h-2.5 w-2.5 rounded-full ${colorClass}`} title={title}></div>;
};

interface VisibilityMatrixProps {
    visibilityData: VisibilityRecord[];
}

const VisibilityMatrix: React.FC<VisibilityMatrixProps> = ({ visibilityData }) => {
  return (
    <div className="bg-card border border-border p-4 sm:p-6 rounded-lg shadow-sm h-full">
      <div className="sm:flex sm:items-center">
          <div className="sm:flex-auto">
             <h3 className="text-lg font-semibold text-card-foreground">Visibility Matrix</h3>
             <p className="mt-2 text-sm text-muted-foreground">Your brand's visibility score across key prompts and LLM platforms.</p>
          </div>
          <div className="mt-4 sm:mt-0 sm:ml-16 sm:flex-none">
                <div className="mt-4 flex space-x-4">
                    <div className="flex items-center"><div className="h-2 w-2 rounded-full bg-green-500 mr-2"></div><span className="text-xs text-muted-foreground">High</span></div>
                    <div className="flex items-center"><div className="h-2 w-2 rounded-full bg-yellow-400 mr-2"></div><span className="text-xs text-muted-foreground">Mid</span></div>
                    <div className="flex items-center"><div className="h-2 w-2 rounded-full bg-red-500 mr-2"></div><span className="text-xs text-muted-foreground">Low</span></div>
                </div>
          </div>
      </div>
      <div className="mt-6 flow-root">
        <div className="-my-2 -mx-4 overflow-x-auto sm:-mx-6 lg:-mx-8">
            <div className="inline-block min-w-full py-2 align-middle sm:px-6 lg:px-8">
                <table className="min-w-full">
                <thead>
                    <tr>
                    <th scope="col" className="py-3.5 pl-4 pr-3 text-left text-sm font-semibold text-foreground sm:pl-0">
                        Prompt Query
                    </th>
                    {LLM_PROVIDERS_LIST.map((provider) => (
                        <th key={provider} scope="col" className="px-3 py-3.5 text-center text-sm font-semibold text-foreground">
                        {provider}
                        </th>
                    ))}
                    </tr>
                </thead>
                <tbody className="divide-y divide-border">
                    {visibilityData.map((record) => (
                    <tr key={record.query} className="hover:bg-accent transition-colors">
                        <td className="whitespace-nowrap py-4 pl-4 pr-3 text-sm font-medium text-foreground sm:pl-0">
                        {record.query}
                        </td>
                        {LLM_PROVIDERS_LIST.map((provider) => (
                        <td key={`${record.query}-${provider}`} className="whitespace-nowrap px-3 py-4 text-sm text-muted-foreground">
                            <div className="flex items-center justify-center space-x-2">
                                {getStatusIndicator(record.scores[provider as LlmProvider])}
                                <span className="font-mono text-xs w-6 text-right">{record.scores[provider as LlmProvider] || '--'}</span>
                            </div>
                        </td>
                        ))}
                    </tr>
                    ))}
                </tbody>
                </table>
            </div>
        </div>
      </div>
    </div>
  );
};

export default VisibilityMatrix;