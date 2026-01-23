import { GoogleGenAI, Type } from "@google/genai";
import { Member, Project, Task } from "../types";

const getAiClient = () => {
  const apiKey = import.meta.env.VITE_GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error("API Key not found in environment (VITE_GEMINI_API_KEY)");
  }
  return new GoogleGenAI({ apiKey });
};

/**
 * Generates a list of tasks based on the project brief and available team members.
 */
export const generateProjectPlan = async (
  project: Project,
  members: Member[]
): Promise<Task[]> => {
  const ai = getAiClient();
  const today = new Date().toISOString().split('T')[0];
  
  const prompt = `
    I have a project: "${project.title}".
    Description: "${project.description}".
    Today's Date: ${today}
    ${project.dueDate ? `Project Due Date: ${project.dueDate}` : ''}
    
    Here is my team:
    ${members.map(m => `- ID: ${m.id}, Name: ${m.name}, Role: ${m.role}, Skills: ${m.skills}, Personality: ${m.personality}`).join('\n')}
    
    Break down this project into a logical list of actionable tasks.
    Assign each task to the most suitable team member based on their role and skills.
    Estimate effort (e.g., "2 hours", "1 day").
    Assign a realistic deadline for each task starting from today (${today}) up to the Project Due Date (if provided). Ensure dependencies make sense sequentially.
    
    Return a JSON array of tasks.
  `;

  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: prompt,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            id: { type: Type.STRING },
            title: { type: Type.STRING },
            description: { type: Type.STRING },
            assignedToId: { type: Type.STRING, description: "The ID of the team member assigned" },
            estimatedEffort: { type: Type.STRING },
            deadline: { type: Type.STRING, description: "YYYY-MM-DD format" },
          },
          required: ["id", "title", "description", "assignedToId", "estimatedEffort", "deadline"],
        },
      },
    },
  });

  const rawTasks = JSON.parse(response.text || "[]");
  
  // Hydrate with default status
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  return rawTasks.map((t: any) => ({
    ...t,
    status: 'todo',
  }));
};

/**
 * Executes a task as if the AI were that specific team member.
 */
export const executeTaskAsMember = async (
  task: Task,
  member: Member,
  projectContext: Project
): Promise<string> => {
  const ai = getAiClient();

  const prompt = `
    Project Context: ${projectContext.title} - ${projectContext.description}
    
    You are ${member.name}.
    Your Role: ${member.role}.
    Your Skills: ${member.skills}.
    Your Personality: ${member.personality}.
    
    Your Task: ${task.title}
    Task Details: ${task.description}
    
    The project manager has marked this task as urgent/late and requires immediate completion.
    Perform the task now.
    
    ### CRITICAL OUTPUT INSTRUCTIONS:
    
    1. **IF THIS IS A UI / APP / WEBSITE DESIGN TASK:**
       - You must **ACTUALLY WRITE THE CODE**.
       - Generate a COMPLETE, single-file HTML solution including \`<!DOCTYPE html>\`, \`<html>\`, \`<body>\`.
       - **MUST include Tailwind CSS** via CDN: \`<script src="https://cdn.tailwindcss.com"></script>\`.
       - Ensure the design is modern, beautiful, and fully responsive.
       - Enclose the code in a standard markdown code block (\`\`\`html ... \`\`\`).
       - Do not just describe the UI, build it.

    2. **IF THIS IS A GRAPHIC DESIGN / ART TASK (Poster, Infographic, Social Media Asset):**
       - First, describe the design concept, composition, and color palette in detail.
       - **AT THE VERY END**, provide a ready-to-copy prompt for an image generator.
       - Format the prompt section exactly like this:
         ### Image Generation Prompt
         \`\`\`text
         [Your detailed, comma-separated prompt here optimized for high-quality generation]
         \`\`\`

    3. **FOR ALL OTHER TASKS (Writing, Strategy, Coding Logic):**
       - Provide the professional output in clean, structured Markdown.
       - Use bolding, lists, and headers to make it easy to read.
    
    Stay in character as ${member.name}.
  `;

  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: prompt,
    config: {
      thinkingConfig: { thinkingBudget: 0 } // Immediate execution
    }
  });

  return response.text || "Task completed, but no output generated.";
};