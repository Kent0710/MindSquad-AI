import React, { useState, useEffect, useRef } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { Layout } from "./ui/Layout";
import { TeamSetup } from "./TeamSetup";
import { ProjectInput } from "./ProjectInput";
import { TaskBoard } from "./TaskBoard";
import { Member, Project, Task, AppView } from "../types";
import { generateProjectPlan } from "../services/geminiService";
import { dataService } from "../services/dataService";
import { generateId } from "../lib/utils";
import {
    Users,
    Briefcase,
    LayoutDashboard,
    Share2,
    Copy,
    Check,
    Save,
    Loader2,
    Trash,
} from "lucide-react";

export const ProjectWorkspace: React.FC = () => {
    const { id } = useParams<{ id: string }>();
    const navigate = useNavigate();

    const [view, setView] = useState<AppView>("team-setup");

    // State
    const [members, setMembers] = useState<Member[]>([]);
    const [project, setProject] = useState<Project>({
        id: id || "",
        title: "",
        description: "",
        dueDate: "",
    });
    const [tasks, setTasks] = useState<Task[]>([]);

    const [loading, setLoading] = useState(true);
    const [isGenerating, setIsGenerating] = useState(false);
    const [isSaving, setIsSaving] = useState(false);
    const [shareCopied, setShareCopied] = useState(false);

    // Load Data
    useEffect(() => {
        if (id) {
            loadProjectData(id);
        }
    }, [id]);

    const loadProjectData = async (projectId: string) => {
        setLoading(true);
        const existingProject = await dataService.getProject(projectId);

        if (existingProject) {
            setProject(existingProject);
            const existingMembers = await dataService.getMembers(projectId);
            setMembers(existingMembers);

            const existingTasks = await dataService.getTasks(projectId);
            setTasks(existingTasks);

            // Smart view routing
            if (existingTasks.length > 0) setView("tracker");
            else if (existingProject.title)
                setView("tracker"); // Go to tracker (empty) if project defined but no tasks yet? Or stay brief?
            else setView("team-setup");
        } else {
            // New project
            setProject((prev) => ({ ...prev, id: projectId }));
            setView("team-setup");
        }
        setLoading(false);
    };

    // Save Data
    const saveData = async () => {
        if (!project.id) return;
        setIsSaving(true);
        await dataService.saveProject(project);
        await dataService.saveMembers(project.id, members);
        await dataService.saveTasks(project.id, tasks);
        setIsSaving(false);
    };

    // Auto-save when moving steps or data changes
    useEffect(() => {
        if (project.id && !loading) {
            saveData();
        }
    }, [view, tasks, members]); // debounced save would be better but this works for now

    // Handlers
    const handleGenerateTasks = async (projInput: Partial<Project>) => {
        setIsGenerating(true);
        try {
            // Merge input with existing project state to ensure ID is preserved
            const fullProject = { ...project, ...projInput } as Project;

            // Save project metadata first
            setProject(fullProject);
            await dataService.saveProject(fullProject); // Ensure DB has project before generating tasks

            const generatedTasks = await generateProjectPlan(
                fullProject,
                members,
            );
            const tasksWithId = generatedTasks.map((t) => ({
                ...t,
                id: generateId(),
            })); // Ensure IDs
            setTasks(tasksWithId);

            await dataService.saveTasks(fullProject.id, tasksWithId);
            setView("tracker");
        } catch (error) {
            console.error("Error generating plan:", error);
            alert(
                "Something went wrong while generating the plan. Please check your API key and try again.",
            );
        } finally {
            setIsGenerating(false);
        }
    };

    const copyShareLink = () => {
        const url = window.location.href;
        navigator.clipboard.writeText(url);
        setShareCopied(true);
        setTimeout(() => setShareCopied(false), 2000);
    };

    const deleteProject = async () => {
        if (!project.id) return;
        
        if (window.confirm("Are you sure you want to delete this project? This action cannot be undone.")) {
            try {
                await dataService.deleteProject(project.id);
                navigate("/dashboard");
            } catch (error) {
                console.error("Failed to delete project:", error);
                alert("Failed to delete project. Please try again.");
            }
        }
    };

    const NavStep = ({
        active,
        label,
        icon: Icon,
    }: {
        active: boolean;
        label: string;
        icon: any;
    }) => (
        <div
            className={`flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium transition-colors ${active ? "bg-stone-900 text-white" : "text-stone-400"}`}
        >
            <Icon className="w-4 h-4" />
            {label}
        </div>
    );

    if (loading) {
        return (
            <Layout>
                <div className="h-[60vh] flex items-center justify-center flex-col gap-4 text-stone-400">
                    <Loader2 className="w-8 h-8 animate-spin" />
                    <p>Loading Workspace...</p>
                </div>
            </Layout>
        );
    }

    return (
        <Layout>
            {/* Workspace Header */}
            <div className="flex flex-col md:flex-row items-center justify-between gap-4 mb-8 pb-4 border-b border-stone-200">
                <div className="flex items-center gap-3">
                    <button
                        onClick={() => navigate("/dashboard")}
                        className="text-stone-400 hover:text-stone-800 transition-colors text-sm font-medium"
                    >
                        &larr; Dashboard
                    </button>
                    <div className="h-4 w-px bg-stone-300"></div>
                    <h1 className="text-lg font-bold text-stone-800 truncate max-w-[200px] md:max-w-md">
                        {project.title || "Untitled Project"}
                    </h1>
                </div>

                <div className="flex items-center gap-2">
                    {isSaving && (
                        <span className="text-xs text-stone-400 flex items-center gap-1">
                            <Save className="w-3 h-3" /> Saving...
                        </span>
                    )}

                    <button
                        onClick={copyShareLink}
                        className="flex items-center gap-2 px-3 py-1.5 bg-white border border-stone-200 rounded-lg text-sm font-medium text-stone-600 hover:bg-stone-50 transition-all shadow-sm"
                    >
                        {shareCopied ? (
                            <Check className="w-4 h-4 text-green-600" />
                        ) : (
                            <Share2 className="w-4 h-4" />
                        )}
                        {shareCopied ? "Copied Link" : "Share"}
                    </button>
                    <button 
                        onClick={deleteProject}
                      className="flex items-center gap-2 px-3 py-1.5 bg-white border border-stone-200 rounded-lg text-sm font-medium text-stone-600 hover:bg-stone-50 transition-all shadow-sm"
                    >
                        <Trash className="w-4 h-4" /> Delete
                    </button>
                </div>
            </div>

            {/* Navigation / Progress Indicator */}
            <div className="flex justify-center mb-10">
                <div className="bg-white p-1.5 rounded-full shadow-sm border border-stone-200 flex gap-2">
                    <button onClick={() => setView("team-setup")}>
                        <NavStep
                            active={view === "team-setup"}
                            label="Team"
                            icon={Users}
                        />
                    </button>
                    <div className="w-px bg-stone-200 mx-1"></div>
                    <button
                        onClick={() => setView("project-brief")}
                        disabled={members.length === 0}
                    >
                        <NavStep
                            active={view === "project-brief"}
                            label="Brief"
                            icon={Briefcase}
                        />
                    </button>
                    <div className="w-px bg-stone-200 mx-1"></div>
                    <button
                        onClick={() => setView("tracker")}
                        disabled={tasks.length === 0}
                    >
                        <NavStep
                            active={view === "tracker"}
                            label="Tracker"
                            icon={LayoutDashboard}
                        />
                    </button>
                </div>
            </div>

            <div className="transition-all duration-500 ease-in-out">
                {view === "team-setup" && (
                    <div className="max-w-4xl mx-auto">
                        <div className="text-center mb-8">
                            <h1 className="text-3xl font-bold tracking-tight text-stone-900 mb-2">
                                Assemble Your Squad
                            </h1>
                            <p className="text-stone-500">
                                Who do you need to complete this project?
                            </p>
                        </div>
                        <TeamSetup
                            members={members}
                            setMembers={setMembers}
                            onNext={() => {
                                saveData();
                                setView("project-brief");
                            }}
                        />
                    </div>
                )}

                {view === "project-brief" && (
                    <div className="max-w-4xl mx-auto">
                        <ProjectInput
                            setProject={(p) =>
                                setProject((prev) => ({ ...prev, ...p }))
                            } // Merge updates
                            onGenerate={handleGenerateTasks}
                            isGenerating={isGenerating}
                        />
                    </div>
                )}

                {view === "tracker" && (
                    <TaskBoard
                        tasks={tasks}
                        members={members}
                        project={project}
                        setTasks={setTasks}
                    />
                )}
            </div>
        </Layout>
    );
};
