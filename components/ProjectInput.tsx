import React, { useState } from 'react';
import { Project } from '../types';
import { Sparkles, ArrowRight, Calendar } from 'lucide-react';

interface ProjectInputProps {
  setProject: (p: Partial<Project>) => void;
  onGenerate: (p: Partial<Project>) => Promise<void>;
  isGenerating: boolean;
}

export const ProjectInput: React.FC<ProjectInputProps> = ({ setProject, onGenerate, isGenerating }) => {
  const [localProject, setLocalProject] = useState<Partial<Project>>({ 
    title: '', 
    description: '',
    dueDate: ''
  });

  const handleSubmit = () => {
    if (!localProject.title || !localProject.description) return;
    setProject(localProject);
    onGenerate(localProject);
  };

  return (
    <div className="max-w-2xl mx-auto space-y-8 animate-fade-in">
      <div className="bg-white p-8 rounded-3xl shadow-sm border border-stone-200">
        <div className="mb-6 text-center">
            <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-purple-100 text-purple-600 mb-4">
                <Sparkles className="w-6 h-6" />
            </div>
            <h2 className="text-2xl font-bold text-stone-800">What are we building?</h2>
            <p className="text-stone-500 mt-2">Describe your project, and your AI team will break it down.</p>
        </div>

        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-stone-700 mb-1">Project Title</label>
            <input
              type="text"
              className="w-full bg-stone-50 border border-stone-200 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-purple-500/50 transition-all text-lg font-medium"
              placeholder="e.g. Q3 Marketing Campaign"
              value={localProject.title}
              onChange={(e) => setLocalProject({ ...localProject, title: e.target.value })}
            />
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
             <div>
                <label className="block text-sm font-medium text-stone-700 mb-1">Due Date</label>
                <div className="relative">
                    <Calendar className="absolute left-3 top-3.5 w-5 h-5 text-stone-400 pointer-events-none" />
                    <input
                        type="date"
                        className="w-full bg-stone-50 border border-stone-200 rounded-xl pl-10 pr-4 py-3 focus:outline-none focus:ring-2 focus:ring-purple-500/50 transition-all text-stone-700"
                        value={localProject.dueDate}
                        onChange={(e) => setLocalProject({ ...localProject, dueDate: e.target.value })}
                        min={new Date().toISOString().split('T')[0]}
                    />
                </div>
             </div>
          </div>
          
          <div>
            <label className="block text-sm font-medium text-stone-700 mb-1">Description & Goals</label>
            <textarea
              className="w-full bg-stone-50 border border-stone-200 rounded-xl px-4 py-3 h-40 focus:outline-none focus:ring-2 focus:ring-purple-500/50 transition-all resize-none"
              placeholder="Describe the scope, deliverables, and any specific requirements..."
              value={localProject.description}
              onChange={(e) => setLocalProject({ ...localProject, description: e.target.value })}
            />
          </div>

          <button
            onClick={handleSubmit}
            disabled={!localProject.title || !localProject.description || isGenerating}
            className="w-full bg-stone-900 text-white hover:bg-stone-800 disabled:opacity-50 disabled:cursor-not-allowed px-6 py-4 rounded-xl font-medium text-lg flex items-center justify-center gap-2 transition-all shadow-md mt-4"
          >
            {isGenerating ? (
              <>
                <span className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                Planning with Team...
              </>
            ) : (
              <>
                Initialize Project <ArrowRight className="w-5 h-5" />
              </>
            )}
          </button>
        </div>
      </div>
      
      <div className="text-center text-sm text-stone-400">
        <p>Uses Gemini 2.0 Flash for reasoning and task distribution.</p>
      </div>
    </div>
  );
};