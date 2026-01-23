import React from 'react';

export const Layout: React.FC<{ children: React.ReactNode; title?: string }> = ({ children, title }) => {
  return (
    <div className="min-h-screen bg-[#f7f7f5] text-stone-900 font-sans selection:bg-stone-200">
      <div className="max-w-6xl mx-auto px-4 py-8 md:py-12">
        {title && (
          <header className="mb-8">
            <h1 className="text-3xl font-bold tracking-tight text-stone-800">{title}</h1>
          </header>
        )}
        <main>{children}</main>
      </div>
    </div>
  );
};
