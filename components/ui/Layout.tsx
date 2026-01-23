import React from 'react';
import { useNavigate } from 'react-router-dom';
import { BrainCircuit } from 'lucide-react';

export const Layout: React.FC<{ children: React.ReactNode; title?: string }> = ({ children, title }) => {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-[#f7f7f5] text-stone-900 font-sans selection:bg-stone-200">
      <div className="max-w-6xl mx-auto px-4 py-8 md:py-12">
        <header className="mb-8 flex items-center justify-between">
          <div 
            onClick={() => navigate('/')} 
            className="flex items-center gap-2 font-bold text-xl tracking-tighter cursor-pointer hover:opacity-70 transition-opacity"
          >
            <BrainCircuit className="w-6 h-6 text-stone-900" />
            <span>MindSquad AI</span>
          </div>
          {title && (
            <h1 className="text-sm font-semibold uppercase tracking-widest text-stone-400">{title}</h1>
          )}
        </header>
        <main>{children}</main>
      </div>
    </div>
  );
};
