import { supabase } from '../lib/supabase';
import { Project, Member, Task } from '../types';

// Fallback interface for LocalStorage structure
interface LocalData {
  projects: Record<string, Project>;
  members: Record<string, Member[]>;
  tasks: Record<string, Task[]>;
}

const getLocalData = (): LocalData => {
  const data = localStorage.getItem('mindsquad_data');
  return data ? JSON.parse(data) : { projects: {}, members: {}, tasks: {} };
};

const saveLocalData = (data: LocalData) => {
  localStorage.setItem('mindsquad_data', JSON.stringify(data));
};

export const dataService = {
  // --- Projects ---
  async getProject(id: string): Promise<Project | null> {
    if (supabase) {
      const { data, error } = await supabase.from('projects').select('*').eq('id', id).single();
      if (error) {
         console.warn("Supabase error fetching project:", error);
         return null;
      }
      return {
        id: data.id,
        title: data.title,
        description: data.description,
        dueDate: data.due_date
      } as Project;
    } else {
      const data = getLocalData();
      return data.projects[id] || null;
    }
  },

  async getAllProjects(): Promise<Project[]> {
    if (supabase) {
      const { data, error } = await supabase.from('projects').select('*').order('created_at', { ascending: false });
      if (error) return [];
      return data.map(p => ({
        id: p.id,
        title: p.title,
        description: p.description,
        dueDate: p.due_date
      })) as Project[];
    } else {
      const data = getLocalData();
      return Object.values(data.projects);
    }
  },

  async saveProject(project: Project): Promise<void> {
    if (supabase) {
      await supabase.from('projects').upsert({
        id: project.id,
        title: project.title,
        description: project.description,
        due_date: project.dueDate
      });
    } else {
      const data = getLocalData();
      data.projects[project.id] = project;
      saveLocalData(data);
    }
  },

  async deleteProject(id: string): Promise<void> {
    if (supabase) {
      const { error } = await supabase.from('projects').delete().eq('id', id);
      if (error) {
        console.error("Error deleting project:", error);
        throw error;
      }
    } else {
      const data = getLocalData();
      delete data.projects[id];
      delete data.members[id];
      delete data.tasks[id];
      saveLocalData(data);
    }
  },

  // --- Members ---
  async getMembers(projectId: string): Promise<Member[]> {
    if (supabase) {
      const { data, error } = await supabase.from('members').select('*').eq('project_id', projectId);
      if (error) return [];
      return data.map(m => ({
        id: m.id,
        name: m.name,
        role: m.role,
        skills: m.skills,
        personality: m.personality,
        avatarSeed: m.avatar_seed
      })) as Member[];
    } else {
      const data = getLocalData();
      return data.members[projectId] || [];
    }
  },

  async saveMembers(projectId: string, members: Member[]): Promise<void> {
    if (supabase) {
      // Simple strategy: delete all for project and re-insert to handle updates/deletions easily
      await supabase.from('members').delete().eq('project_id', projectId);
      if (members.length > 0) {
        await supabase.from('members').insert(members.map(m => ({
          id: m.id,
          project_id: projectId,
          name: m.name,
          role: m.role,
          skills: m.skills,
          personality: m.personality,
          avatar_seed: m.avatarSeed
        })));
      }
    } else {
      const data = getLocalData();
      data.members[projectId] = members;
      saveLocalData(data);
    }
  },

  // --- Tasks ---
  async getTasks(projectId: string): Promise<Task[]> {
    if (supabase) {
      const { data, error } = await supabase.from('tasks').select('*').eq('project_id', projectId);
      if (error) return [];
      return data.map(t => ({
        id: t.id,
        title: t.title,
        description: t.description,
        status: t.status,
        deadline: t.deadline,
        assignedToId: t.assigned_to_id,
        estimatedEffort: t.estimated_effort,
        output: t.output
      })) as Task[];
    } else {
      const data = getLocalData();
      return data.tasks[projectId] || [];
    }
  },

  async saveTasks(projectId: string, tasks: Task[]): Promise<void> {
    if (supabase) {
      await supabase.from('tasks').upsert(tasks.map(t => ({
        id: t.id,
        project_id: projectId,
        title: t.title,
        description: t.description,
        assigned_to_id: t.assignedToId,
        status: t.status,
        estimated_effort: t.estimatedEffort,
        deadline: t.deadline,
        output: t.output
      })));
    } else {
      const data = getLocalData();
      data.tasks[projectId] = tasks;
      saveLocalData(data);
    }
  }
};