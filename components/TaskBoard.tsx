import React, { useState, useEffect } from 'react';
import { Task, Member, Project, TaskStatus } from '../types';
import { Clock, AlertCircle, Zap, Loader2, Sparkles, Calendar as CalendarIcon, Copy, Check, Eye, Code as CodeIcon, Kanban, ChevronLeft, ChevronRight, User } from 'lucide-react';
import { executeTaskAsMember } from '../services/geminiService';
import ReactMarkdown from 'react-markdown';

interface TaskBoardProps {
  tasks: Task[];
  members: Member[];
  project: Project;
  setTasks: React.Dispatch<React.SetStateAction<Task[]>>;
}

export const TaskBoard: React.FC<TaskBoardProps> = ({ tasks, members, project, setTasks }) => {
  const [selectedTask, setSelectedTask] = useState<Task | null>(null);
  const [executingTaskId, setExecutingTaskId] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  
  // View State
  const [viewMode, setViewMode] = useState<'board' | 'calendar'>('board');
  
  // Preview State
  const [showPreview, setShowPreview] = useState(true);
  const [extractedHtml, setExtractedHtml] = useState<string | null>(null);
  
  // Calendar State
  const [currentDate, setCurrentDate] = useState(new Date());

  const getMember = (id: string) => members.find(m => m.id === id);

  // Check for HTML block when task opens
  useEffect(() => {
    if (selectedTask?.output) {
      const htmlMatch = selectedTask.output.match(/```html([\s\S]*?)```/);
      if (htmlMatch && htmlMatch[1]) {
        setExtractedHtml(htmlMatch[1].trim());
        setShowPreview(true);
      } else {
        setExtractedHtml(null);
        setShowPreview(false);
      }
    } else {
      setExtractedHtml(null);
    }
  }, [selectedTask]);

  const handleStatusChange = (taskId: string, newStatus: TaskStatus) => {
    setTasks(prev => prev.map(t => t.id === taskId ? { ...t, status: newStatus } : t));
    if (selectedTask && selectedTask.id === taskId) {
        setSelectedTask(prev => prev ? ({...prev, status: newStatus}) : null);
    }
  };

  const handleTaskUpdate = (taskId: string, updates: Partial<Task>) => {
    setTasks(prev => prev.map(t => t.id === taskId ? { ...t, ...updates } : t));
    if (selectedTask && selectedTask.id === taskId) {
        setSelectedTask(prev => prev ? ({...prev, ...updates}) : null);
    }
  };

  const handleForceExecute = async (task: Task) => {
    const member = getMember(task.assignedToId);
    if (!member) return;

    setExecutingTaskId(task.id);
    handleStatusChange(task.id, 'in-progress');

    try {
      const output = await executeTaskAsMember(task, member, project);
      setTasks(prev => prev.map(t => 
        t.id === task.id ? { ...t, status: 'done', output: output } : t
      ));
      if (selectedTask && selectedTask.id === task.id) {
          setSelectedTask(prev => prev ? ({...prev, output, status: 'done'}) : null);
      }
    } catch (error) {
      console.error("Failed to execute task", error);
      alert("AI failed to complete the task. Check API keys or quota.");
    } finally {
      setExecutingTaskId(null);
    }
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const columns: { id: TaskStatus; label: string; color: string }[] = [
    { id: 'todo', label: 'To Do', color: 'bg-stone-100' },
    { id: 'in-progress', label: 'In Progress', color: 'bg-blue-50' },
    { id: 'late', label: 'Late / At Risk', color: 'bg-red-50' },
    { id: 'done', label: 'Completed', color: 'bg-green-50' },
  ];

  const filteredTasks = (status: string) => tasks.filter(t => t.status === status);

  const formatDate = (dateString: string) => {
    try {
      return new Date(dateString).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
    } catch (e) {
      return dateString;
    }
  };

  // --- Drag and Drop Logic ---
  const onDragStart = (e: React.DragEvent, taskId: string) => {
    e.dataTransfer.setData('taskId', taskId);
    e.dataTransfer.effectAllowed = 'move';
  };

  const onDragOver = (e: React.DragEvent) => {
    e.preventDefault(); // Necessary for onDrop to fire
  };

  const onDrop = (e: React.DragEvent, status: TaskStatus) => {
    const taskId = e.dataTransfer.getData('taskId');
    if (taskId) {
      handleStatusChange(taskId, status);
    }
  };

  // --- Calendar Logic ---
  const getDaysInMonth = (year: number, month: number) => {
    return new Date(year, month + 1, 0).getDate();
  };

  const getFirstDayOfMonth = (year: number, month: number) => {
    return new Date(year, month, 1).getDay();
  };

  const renderCalendar = () => {
    const year = currentDate.getFullYear();
    const month = currentDate.getMonth();
    const daysInMonth = getDaysInMonth(year, month);
    const firstDay = getFirstDayOfMonth(year, month);
    
    const days = [];
    // Empty cells for previous month
    for (let i = 0; i < firstDay; i++) {
      days.push(<div key={`empty-${i}`} className="bg-stone-50/50 border border-stone-100 min-h-[120px]"></div>);
    }

    // Days of current month
    for (let day = 1; day <= daysInMonth; day++) {
      const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
      const daysTasks = tasks.filter(t => t.deadline === dateStr);
      const isToday = new Date().toISOString().split('T')[0] === dateStr;

      days.push(
        <div key={day} className={`bg-white border border-stone-200 p-2 min-h-[120px] relative hover:bg-stone-50 transition-colors ${isToday ? 'bg-purple-50/30' : ''}`}>
           <div className={`text-sm font-semibold mb-2 ${isToday ? 'text-purple-600 bg-purple-100 w-6 h-6 rounded-full flex items-center justify-center' : 'text-stone-400'}`}>
             {day}
           </div>
           <div className="space-y-1">
             {daysTasks.map(task => {
                let badgeColor = 'bg-stone-400';
                if (task.status === 'done') badgeColor = 'bg-green-500';
                else if (task.status === 'in-progress') badgeColor = 'bg-blue-500';
                else if (task.status === 'late') badgeColor = 'bg-red-500';
                else if (task.status === 'todo') badgeColor = 'bg-stone-300';

                return (
                    <div 
                      key={task.id}
                      onClick={() => setSelectedTask(task)}
                      className={`text-[10px] p-1.5 rounded border border-stone-100 truncate cursor-pointer shadow-sm hover:shadow-md transition-shadow flex items-center gap-1.5
                        ${task.status === 'done' ? 'bg-green-50 text-green-700 border-green-100' : 
                          task.status === 'late' ? 'bg-red-50 text-red-700 border-red-100' : 
                          task.status === 'in-progress' ? 'bg-blue-50 text-blue-700 border-blue-100' :
                          'bg-white text-stone-700'}`}
                    >
                      <div className={`w-1.5 h-1.5 rounded-full shrink-0 ${badgeColor}`} />
                      <span className="truncate">{task.title}</span>
                    </div>
                 );
             })}
           </div>
        </div>
      );
    }

    return days;
  };

  return (
    <div className="animate-fade-in h-[calc(100vh-200px)] flex flex-col">
      {/* Header Stats & Controls */}
      <div className="flex flex-wrap gap-4 mb-6 items-center justify-between">
        <div>
           <h2 className="text-2xl font-bold text-stone-800">{project.title}</h2>
           <p className="text-stone-500 text-sm">{project.description}</p>
        </div>
        
        <div className="flex items-center gap-4">
             {/* View Toggle */}
            <div className="flex bg-white rounded-lg p-1 border border-stone-200 shadow-sm">
                <button 
                  onClick={() => setViewMode('board')}
                  className={`px-3 py-1.5 rounded-md text-sm font-medium flex items-center gap-2 transition-all ${viewMode === 'board' ? 'bg-stone-800 text-white shadow-sm' : 'text-stone-500 hover:bg-stone-100'}`}
                >
                  <Kanban className="w-4 h-4" /> Board
                </button>
                <button 
                  onClick={() => setViewMode('calendar')}
                  className={`px-3 py-1.5 rounded-md text-sm font-medium flex items-center gap-2 transition-all ${viewMode === 'calendar' ? 'bg-stone-800 text-white shadow-sm' : 'text-stone-500 hover:bg-stone-100'}`}
                >
                  <CalendarIcon className="w-4 h-4" /> Calendar
                </button>
            </div>

            <div className="flex items-center gap-2 text-sm bg-white px-4 py-2 rounded-full border border-stone-200 shadow-sm">
                <span className="font-semibold text-stone-700">{tasks.filter(t => t.status === 'done').length}</span>
                <span className="text-stone-400">/</span>
                <span className="text-stone-500">{tasks.length} tasks</span>
            </div>
        </div>
      </div>

      {/* VIEW CONTENT */}
      <div className="flex-1 overflow-hidden relative">
        
        {/* BOARD VIEW */}
        {viewMode === 'board' && (
            <div className="flex-1 overflow-x-auto overflow-y-hidden h-full">
                <div className="flex gap-6 h-full min-w-[1000px] pb-4">
                {columns.map(col => (
                    <div 
                        key={col.id} 
                        className="flex-1 flex flex-col bg-stone-50/50 rounded-2xl border border-stone-200/60 h-full transition-colors"
                        onDragOver={onDragOver}
                        onDrop={(e) => onDrop(e, col.id)}
                    >
                    <div className={`p-4 border-b border-stone-100 rounded-t-2xl flex items-center justify-between ${col.color}`}>
                        <h3 className="font-semibold text-stone-700 text-sm uppercase tracking-wide">{col.label}</h3>
                        <span className="bg-white/50 px-2 py-0.5 rounded text-xs text-stone-600 font-medium">
                        {filteredTasks(col.id).length}
                        </span>
                    </div>
                    
                    <div className="flex-1 overflow-y-auto p-3 space-y-3 custom-scrollbar">
                        {filteredTasks(col.id).map(task => {
                        const assignee = getMember(task.assignedToId);
                        const isExecuting = executingTaskId === task.id;

                        return (
                            <div 
                                key={task.id} 
                                draggable
                                onDragStart={(e) => onDragStart(e, task.id)}
                                onClick={() => setSelectedTask(task)}
                                className={`bg-white p-4 rounded-xl border border-stone-100 shadow-sm hover:shadow-md hover:border-stone-300 transition-all cursor-pointer group active:cursor-grabbing ${isExecuting ? 'ring-2 ring-purple-500 ring-offset-2' : ''}`}
                            >
                            <div className="flex justify-between items-start mb-2">
                                <h4 className="font-medium text-stone-800 text-sm leading-snug line-clamp-2">{task.title}</h4>
                                {task.status === 'late' && (
                                <AlertCircle className="w-4 h-4 text-red-500 shrink-0" />
                                )}
                            </div>
                            
                            <p className="text-xs text-stone-500 line-clamp-2 mb-3">{task.description}</p>
                            
                            <div className="flex items-center justify-between pt-2 border-t border-stone-50">
                                <div className="flex items-center gap-3">
                                {assignee && (
                                    <img 
                                    src={`https://picsum.photos/seed/${assignee.avatarSeed}/100`} 
                                    className="w-6 h-6 rounded-full ring-2 ring-white" 
                                    alt={assignee.name}
                                    />
                                )}
                                <span className="text-xs text-stone-400 flex items-center gap-1">
                                    <Clock className="w-3 h-3" /> {task.estimatedEffort}
                                </span>
                                </div>
                                
                                {task.deadline && (
                                    <span className="text-[10px] bg-stone-100 text-stone-500 px-2 py-1 rounded-md flex items-center gap-1">
                                        <CalendarIcon className="w-3 h-3" />
                                        {formatDate(task.deadline)}
                                    </span>
                                )}

                                {task.status === 'late' && !isExecuting && (
                                <button
                                    onClick={(e) => {
                                        e.stopPropagation();
                                        handleForceExecute(task);
                                    }}
                                    className="bg-stone-900 text-white text-[10px] px-2 py-1 rounded-md flex items-center gap-1 hover:bg-stone-700 transition-colors opacity-0 group-hover:opacity-100"
                                >
                                    <Zap className="w-3 h-3" /> Auto-Fix
                                </button>
                                )}
                                {isExecuting && (
                                    <Loader2 className="w-4 h-4 text-purple-600 animate-spin" />
                                )}
                            </div>
                            </div>
                        );
                        })}
                    </div>
                    </div>
                ))}
                </div>
            </div>
        )}

        {/* CALENDAR VIEW */}
        {viewMode === 'calendar' && (
            <div className="h-full flex flex-col bg-white rounded-2xl border border-stone-200 overflow-hidden shadow-sm">
                {/* Calendar Header */}
                <div className="p-4 border-b border-stone-200 flex items-center justify-between bg-stone-50">
                    <h3 className="font-bold text-lg text-stone-800">
                        {currentDate.toLocaleString('default', { month: 'long', year: 'numeric' })}
                    </h3>
                    <div className="flex items-center gap-2">
                        <button 
                            onClick={() => setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() - 1, 1))}
                            className="p-1.5 hover:bg-stone-200 rounded-md text-stone-600"
                        >
                            <ChevronLeft className="w-5 h-5" />
                        </button>
                        <button 
                            onClick={() => setCurrentDate(new Date())}
                            className="px-3 py-1.5 text-xs font-medium border border-stone-300 rounded-md hover:bg-white text-stone-600"
                        >
                            Today
                        </button>
                        <button 
                            onClick={() => setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 1))}
                            className="p-1.5 hover:bg-stone-200 rounded-md text-stone-600"
                        >
                            <ChevronRight className="w-5 h-5" />
                        </button>
                    </div>
                </div>

                {/* Calendar Grid Header */}
                <div className="grid grid-cols-7 bg-stone-100 border-b border-stone-200">
                    {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(day => (
                        <div key={day} className="py-2 text-center text-xs font-semibold text-stone-500 uppercase tracking-wider">
                            {day}
                        </div>
                    ))}
                </div>

                {/* Calendar Grid Body */}
                <div className="flex-1 overflow-y-auto custom-scrollbar">
                    <div className="grid grid-cols-7 auto-rows-fr">
                        {renderCalendar()}
                    </div>
                </div>
            </div>
        )}

      </div>

      {/* Task Detail Modal / Overlay */}
      {selectedTask && (
        <div className="fixed inset-0 bg-stone-900/20 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className={`bg-white rounded-3xl shadow-xl w-full ${extractedHtml ? 'max-w-6xl' : 'max-w-5xl'} max-h-[90vh] flex flex-col animate-scale-in transition-all`}>
            <div className="p-6 border-b border-stone-100 flex justify-between items-start">
              <div>
                <h2 className="text-xl font-bold text-stone-800 mb-1 mr-8">{selectedTask.title}</h2>
                <div className="flex items-center gap-3 text-sm flex-wrap mt-2">
                  <span className={`px-2 py-1 rounded-md capitalize font-medium ${
                    selectedTask.status === 'done' ? 'bg-green-100 text-green-700' : 
                    selectedTask.status === 'late' ? 'bg-red-100 text-red-700' : 'bg-stone-100 text-stone-600'
                  }`}>
                    {selectedTask.status.replace('-', ' ')}
                  </span>
                  
                  {/* EDITABLE ASSIGNMENT */}
                  <div className="flex items-center gap-2 bg-stone-50 px-2 py-1 rounded-md border border-stone-200">
                      <User className="w-3.5 h-3.5 text-stone-400" />
                      <select 
                        className="bg-transparent border-none text-stone-700 font-medium text-sm focus:ring-0 cursor-pointer outline-none p-0"
                        value={selectedTask.assignedToId}
                        onChange={(e) => handleTaskUpdate(selectedTask.id, { assignedToId: e.target.value })}
                      >
                          {members.map(m => (
                              <option key={m.id} value={m.id}>{m.name}</option>
                          ))}
                      </select>
                  </div>

                  {/* EDITABLE DUE DATE */}
                  <div className="flex items-center gap-2 bg-stone-50 px-2 py-1 rounded-md border border-stone-200">
                    <CalendarIcon className="w-3.5 h-3.5 text-stone-400" />
                    <input 
                        type="date"
                        className="bg-transparent border-none text-stone-700 font-medium text-sm focus:ring-0 cursor-pointer outline-none p-0"
                        value={selectedTask.deadline}
                        onChange={(e) => handleTaskUpdate(selectedTask.id, { deadline: e.target.value })}
                    />
                  </div>
                </div>
              </div>
              <button 
                onClick={() => setSelectedTask(null)}
                className="text-stone-400 hover:text-stone-600 p-2"
              >
                &times;
              </button>
            </div>
            
            <div className="p-6 overflow-y-auto flex-1 space-y-6">
              <div>
                <h3 className="text-sm font-semibold text-stone-400 uppercase tracking-wider mb-2">Description</h3>
                <p className="text-stone-700 leading-relaxed">{selectedTask.description}</p>
              </div>

              {selectedTask.output && (
                <div className="bg-stone-50 rounded-xl p-4 md:p-6 border border-stone-200 relative group transition-all">
                    <div className="flex items-center justify-between mb-4">
                        <div className="flex items-center gap-4">
                            <h3 className="text-sm font-semibold text-purple-600 uppercase tracking-wider flex items-center gap-2">
                                <Sparkles className="w-4 h-4" /> AI Output
                            </h3>
                            {/* Toggle for Preview vs Code */}
                            {extractedHtml && (
                                <div className="flex bg-white rounded-lg border border-stone-200 p-1">
                                    <button 
                                        onClick={() => setShowPreview(true)}
                                        className={`px-3 py-1 text-xs font-medium rounded-md flex items-center gap-1 transition-all ${showPreview ? 'bg-stone-100 text-stone-800' : 'text-stone-400 hover:text-stone-600'}`}
                                    >
                                        <Eye className="w-3 h-3" /> Preview
                                    </button>
                                    <button 
                                        onClick={() => setShowPreview(false)}
                                        className={`px-3 py-1 text-xs font-medium rounded-md flex items-center gap-1 transition-all ${!showPreview ? 'bg-stone-100 text-stone-800' : 'text-stone-400 hover:text-stone-600'}`}
                                    >
                                        <CodeIcon className="w-3 h-3" /> Code
                                    </button>
                                </div>
                            )}
                        </div>

                        <button 
                            onClick={() => copyToClipboard(extractedHtml || selectedTask.output || "")}
                            className="text-stone-400 hover:text-stone-800 transition-colors flex items-center gap-1.5 text-xs bg-white px-2 py-1 rounded-md border border-stone-200 shadow-sm"
                            title="Copy output"
                        >
                            {copied ? <Check className="w-3.5 h-3.5 text-green-500" /> : <Copy className="w-3.5 h-3.5" />}
                            {copied ? 'Copied' : 'Copy'}
                        </button>
                    </div>

                    {/* Rendering Logic */}
                    <div className="ai-output text-stone-800 text-sm">
                        {extractedHtml && showPreview ? (
                            <div className="w-full bg-white rounded-lg border border-stone-200 overflow-hidden shadow-inner">
                                <div className="bg-stone-100 px-3 py-2 border-b border-stone-200 flex gap-1.5">
                                    <div className="w-2.5 h-2.5 rounded-full bg-red-400/60"></div>
                                    <div className="w-2.5 h-2.5 rounded-full bg-amber-400/60"></div>
                                    <div className="w-2.5 h-2.5 rounded-full bg-green-400/60"></div>
                                </div>
                                <iframe 
                                    srcDoc={extractedHtml} 
                                    className="w-full h-[500px] md:h-[600px] border-0"
                                    title="AI Preview"
                                    sandbox="allow-scripts" 
                                />
                            </div>
                        ) : (
                            <ReactMarkdown>{selectedTask.output}</ReactMarkdown>
                        )}
                    </div>
                </div>
              )}

              {/* Controls */}
              <div className="bg-white rounded-xl p-4 border border-stone-200 space-y-3 shadow-sm">
                 <h3 className="text-sm font-semibold text-stone-400 uppercase tracking-wider">Manager Controls</h3>
                 <div className="flex flex-wrap gap-2">
                   <button onClick={() => handleStatusChange(selectedTask.id, 'todo')} className="px-3 py-1.5 bg-stone-50 border border-stone-200 rounded-lg text-xs hover:border-stone-400 transition">Mark Todo</button>
                   <button onClick={() => handleStatusChange(selectedTask.id, 'in-progress')} className="px-3 py-1.5 bg-stone-50 border border-stone-200 rounded-lg text-xs hover:border-stone-400 transition">Mark In Progress</button>
                   <button onClick={() => handleStatusChange(selectedTask.id, 'done')} className="px-3 py-1.5 bg-stone-50 border border-stone-200 rounded-lg text-xs hover:border-green-400 hover:text-green-600 transition">Mark Done</button>
                   <button onClick={() => handleStatusChange(selectedTask.id, 'late')} className="px-3 py-1.5 bg-stone-50 border border-stone-200 rounded-lg text-xs hover:border-red-400 hover:text-red-600 transition">Mark Late</button>
                 </div>
                 
                 <div className="pt-3 border-t border-stone-100 mt-3">
                    <button 
                      onClick={() => handleForceExecute(selectedTask)}
                      disabled={executingTaskId === selectedTask.id || selectedTask.status === 'done'}
                      className="w-full bg-stone-900 text-white rounded-lg py-2.5 text-sm font-medium hover:bg-stone-800 disabled:opacity-50 transition flex items-center justify-center gap-2"
                    >
                      {executingTaskId === selectedTask.id ? (
                          <>Running Agent...</>
                      ) : (
                          <>
                            <Zap className="w-4 h-4" /> Force AI Execution {selectedTask.status !== 'late' && '(Overwrite)'}
                          </>
                      )}
                    </button>
                    <p className="text-[10px] text-stone-400 mt-2 text-center">
                        This will override the member's current status and use their persona to complete the work immediately.
                    </p>
                 </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};