import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Project } from "../types";
import { dataService } from "../services/dataService";
import { Layout } from "./ui/Layout";
import { generateId } from "../lib/utils";
import {
    Plus,
    FolderOpen,
    Calendar,
    ArrowRight,
    Loader2,
    Sparkles,
} from "lucide-react";

export const Home: React.FC = () => {
    const navigate = useNavigate();
    const [projects, setProjects] = useState<Project[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        loadProjects();
    }, []);

    const loadProjects = async () => {
        setLoading(true);
        const data = await dataService.getAllProjects();
        setProjects(data);
        setLoading(false);
    };

    const handleCreateNew = () => {
        const newId = generateId();
        navigate(`/project/${newId}`);
    };

    const formatDate = (dateString: string) => {
        if (!dateString) return "No Date";
        return new Date(dateString).toLocaleDateString("en-US", {
            month: "short",
            day: "numeric",
            year: "numeric",
        });
    };

    return (
        <Layout title="Dashboard">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 animate-fade-in">
                {/* New Project Card */}
                <button
                    onClick={handleCreateNew}
                    className="group flex flex-col items-center justify-center h-64 rounded-3xl p-6 shadow-sm hover:shadow-md hover:-translate-y-1 transition-all border border-stone-300"
                >
                    <Plus className="w-8 h-8 mb-4" />
                    <h3 className="text-xl font-bold mb-1">Create New Squad</h3>
                    <p className="text-stone-400 text-sm">
                        Start a new project
                    </p>
                </button>

                {/* Loading State */}
                {loading && (
                    <div className="col-span-1 md:col-span-2 flex items-center justify-center h-64">
                        <Loader2 className="w-8 h-8 text-stone-300 animate-spin" />
                    </div>
                )}

                {/* Existing Projects */}
                {!loading &&
                    projects.map((project) => (
                        <div
                            key={project.id}
                            onClick={() => navigate(`/project/${project.id}`)}
                            className="flex flex-col h-64 bg-white rounded-3xl p-6 shadow-sm border border-stone-200 hover:shadow-md hover:border-stone-300 hover:-translate-y-1 transition-all cursor-pointer group relative overflow-hidden"
                        >
                            <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
                                <Sparkles className="w-24 h-24 text-purple-600 rotate-12" />
                            </div>

                            <div className="flex-1">
                                <div className="flex items-center gap-2 mb-4 text-stone-400 text-xs font-semibold uppercase tracking-wider">
                                    <FolderOpen className="w-4 h-4" />
                                    Project
                                </div>
                                <h3 className="text-2xl font-bold text-stone-800 mb-2 line-clamp-2">
                                    {project.title}
                                </h3>
                                <p className="text-stone-500 text-sm line-clamp-3 leading-relaxed">
                                    {project.description}
                                </p>
                            </div>

                            <div className="pt-4 border-t border-stone-100 flex items-center justify-between mt-auto">
                                <div className="flex items-center gap-2 text-stone-400 text-xs">
                                    <Calendar className="w-3.5 h-3.5" />
                                    {formatDate(project.dueDate)}
                                </div>
                                <div className="bg-stone-50 text-stone-900 rounded-full p-2 group-hover:bg-stone-900 group-hover:text-white transition-colors">
                                    <ArrowRight className="w-4 h-4" />
                                </div>
                            </div>
                        </div>
                    ))}

                {!loading && projects.length === 0 && (
                    <div className="col-span-1 md:col-span-2 flex flex-col items-center justify-center h-64 text-stone-400 border-2 border-dashed border-stone-200 rounded-3xl">
                        <p>No projects yet. Start by creating one!</p>
                    </div>
                )}
            </div>
        </Layout>
    );
};
