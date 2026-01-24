import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "../lib/supabase";
import {
    Sparkles,
    Users,
    Zap,
    Target,
    BrainCircuit,
    Rocket,
    Lightbulb,
    ArrowRight,
    ShieldCheck,
} from "lucide-react";

export const LandingPage: React.FC = () => {
    const navigate = useNavigate();
    const [isLoggedIn, setIsLoggedIn] = useState(false);

    useEffect(() => {
        supabase?.auth.getSession().then(({ data: { session } }) => {
            setIsLoggedIn(!!session);
        });
    }, []);

    const handleCTA = () => {
        if (isLoggedIn) {
            navigate("/dashboard");
        } else {
            navigate("/login");
        }
    };

    return (
        <div className="min-h-screen bg-[#f7f7f5] text-stone-900 font-sans selection:bg-stone-200">
            {/* Hero Section */}
            <nav className="max-w-6xl mx-auto px-6 py-8 flex justify-between items-center">
                <div className="flex items-center gap-2 font-bold text-2xl tracking-tighter">
                    <BrainCircuit className="w-8 h-8 text-stone-900" />
                    <span>MindSquad AI</span>
                </div>
                <button
                    onClick={handleCTA}
                    className="bg-stone-900 text-white px-6 py-2 rounded-full font-medium hover:bg-stone-800 transition-colors flex items-center gap-2"
                >
                    {isLoggedIn ? "Dashboard" : "Sign In"} <ArrowRight className="w-4 h-4" />
                </button>
            </nav>

            <main>
                <div className="max-w-6xl mx-auto px-6 pt-20 pb-32 text-center">
                    <div className="inline-flex items-center gap-2 bg-stone-100 border border-stone-200 px-4 py-1.5 rounded-full text-sm font-medium text-stone-600 mb-8 animate-fade-in">
                        <Sparkles className="w-4 h-4 text-purple-500" />
                        <span>The Last Project Manager You'll Ever Need</span>
                    </div>
                    <h1 className="text-6xl md:text-7xl font-bold tracking-tight text-stone-900 mb-6 leading-[1.1]">
                        Your AI-Powered <br />
                        <span className="text-stone-500">
                            Project Orchestrator
                        </span>
                    </h1>
                    <p className="text-xl text-stone-500 max-w-2xl mx-auto mb-10 leading-relaxed">
                        A state-aware orchestrator that assigns, tracks, and
                        executes. When your team stalls, the AI steps in to keep
                        your roadmap on track.
                    </p>
                    <div className="flex flex-col sm:flex-row gap-4 justify-center">
                        <button
                            onClick={handleCTA}
                            className="bg-stone-900 text-white px-8 py-4 rounded-2xl font-bold text-lg hover:bg-stone-800 transition-all hover:scale-[1.02] active:scale-[0.98] shadow-lg shadow-stone-200 flex items-center justify-center gap-2"
                        >
                            {isLoggedIn ? "Go to Dashboard" : "Get Started for Free"}{" "}
                            <ArrowRight className="w-5 h-5" />
                        </button>
                    </div>
                </div>

                {/* What it does */}
                <div className="bg-white py-24 border-y border-stone-200">
                    <div className="max-w-6xl mx-auto px-6">
                        <div className="flex flex-col md:flex-row gap-12 items-center">
                            <div className="flex-1 text-left">
                                <div className="inline-flex items-center gap-2 text-purple-600 font-semibold mb-4">
                                    <Zap className="w-5 h-5" />
                                    <span>How it works</span>
                                </div>
                                <h2 className="text-4xl font-bold mb-6">
                                    Built for Humans, <br />
                                    Powered by Virtual Squads
                                </h2>
                                <div className="space-y-6 text-stone-500 text-lg leading-relaxed">
                                    <p>
                                        MindSquad AI allows you to create your
                                        virtual squad/team for a project by
                                        adding members, citing their roles,
                                        skills, and personalities.
                                    </p>
                                    <p>
                                        The AI then breaks the project into
                                        tasks and assigns them to each member
                                        based on their unique profiles,
                                        displayed beautifully on a Kanban Board
                                        or Calendar.
                                    </p>
                                    <p className="font-medium text-stone-800 bg-stone-50 p-4 rounded-2xl border border-stone-100">
                                        If someone is falling behind, just click
                                        the prompt button! The AI will step in
                                        and complete the task for that specific
                                        member to keep everyone in sync.
                                    </p>
                                </div>
                            </div>
                            <div className="flex-1 grid grid-cols-2 gap-4">
                                <div className="bg-stone-50 p-8 rounded-[32px] border border-stone-100 flex flex-col items-center text-center">
                                    <Users className="w-10 h-10 text-stone-800 mb-4" />
                                    <h4 className="font-bold mb-2">
                                        Team Setup
                                    </h4>
                                    <p className="text-sm text-stone-400">
                                        Define roles and personalities
                                    </p>
                                </div>
                                <div className="bg-stone-50 p-8 rounded-[32px] border border-stone-100 flex flex-col items-center text-center mt-8">
                                    <Target className="w-10 h-10 text-stone-800 mb-4" />
                                    <h4 className="font-bold mb-2">
                                        Auto-Assign
                                    </h4>
                                    <p className="text-sm text-stone-400">
                                        Smart task distribution
                                    </p>
                                </div>
                                <div className="bg-stone-50 p-8 rounded-[32px] border border-stone-100 flex flex-col items-center text-center -mt-8">
                                    <Sparkles className="w-10 h-10 text-stone-800 mb-4" />
                                    <h4 className="font-bold mb-2">AI Sync</h4>
                                    <p className="text-sm text-stone-400">
                                        Never miss a deadline
                                    </p>
                                </div>
                                <div className="bg-stone-50 p-8 rounded-[32px] border border-stone-100 flex flex-col items-center text-center">
                                    <ShieldCheck className="w-10 h-10 text-stone-800 mb-4" />
                                    <h4 className="font-bold mb-2">
                                        Board View
                                    </h4>
                                    <p className="text-sm text-stone-400">
                                        Visual progress tracking
                                    </p>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Inspiration */}
                <div className="py-24 max-w-4xl mx-auto px-6 text-center">
                    <Lightbulb className="w-12 h-12 text-yellow-500 mx-auto mb-6" />
                    <h2 className="text-3xl font-bold mb-8 italic">
                        "I love collaborating... But missed deadlines are a
                        constant struggle."
                    </h2>
                    <p className="text-lg text-stone-500 leading-relaxed">
                        Collaborating and leading teams is something I enjoy,
                        but missed deadlines often slow down the entire project
                        due to interdependent tasks. I wondered: what if an app
                        could not only break down projects but also assign
                        personalized tasks to team members based on their
                        virtual personality profiles?
                    </p>
                </div>

                {/* Behind the scenes */}
                <div className="bg-stone-900 text-white py-24">
                    <div className="max-w-6xl mx-auto px-6">
                        <h2 className="text-4xl font-bold mb-16 text-center">
                            Behind the Scenes
                        </h2>
                        <div className="grid md:grid-cols-3 gap-12">
                            <div className="space-y-4">
                                <div className="text-stone-500 font-mono text-sm uppercase">
                                    The Tech
                                </div>
                                <h3 className="text-2xl font-bold">
                                    Built with Google AI Studio
                                </h3>
                                <p className="text-stone-400">
                                    Developed in a high-intensity environment
                                    using Google AI Studio and VS Code Code
                                    Cleanup to bring the idea to life rapidly.
                                </p>
                            </div>
                            <div className="space-y-4">
                                <div className="text-stone-500 font-mono text-sm uppercase">
                                    Learning
                                </div>
                                <h3 className="text-2xl font-bold">
                                    Prompt Engineering
                                </h3>
                                <p className="text-stone-400">
                                    Mastered the art of leveraging LLMs to
                                    properly structure prompts and get accurate,
                                    state-aware results for project management.
                                </p>
                            </div>
                            <div className="space-y-4">
                                <div className="text-stone-500 font-mono text-sm uppercase">
                                    Success
                                </div>
                                <h3 className="text-2xl font-bold">
                                    Rapid Prototyping
                                </h3>
                                <p className="text-stone-400">
                                    Proudly developed a functional product in a
                                    short amount of time, proving that AI can
                                    eliminate project bottlenecking.
                                </p>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Future */}
                <div className="py-24 max-w-6xl mx-auto px-6">
                    <div className="p-12 md:p-20 relative overflow-hidden">
                        <div className="relative z-10 flex flex-col md:flex-row gap-12 items-center">
                            <div className="flex-1">
                                <h2 className="text-4xl font-bold mb-6">
                                    What's Next?
                                </h2>
                                <ul className="space-y-4 text-lg text-stone-600">
                                    <li className="flex items-center gap-3">
                                        <Rocket className="w-5 h-5 text-purple-600" />
                                        <span>
                                            Context Management for massive
                                            projects
                                        </span>
                                    </li>
                                    <li className="flex items-center gap-3">
                                        <Rocket className="w-5 h-5 text-purple-600" />
                                        <span>
                                            Integrate actual apps using MCP
                                        </span>
                                    </li>
                                    <li className="flex items-center gap-3">
                                        <Rocket className="w-5 h-5 text-purple-600" />
                                        <span>
                                            Live demo launch for user approval
                                        </span>
                                    </li>
                                </ul>
                            </div>
                            <div className="flex-1 flex justify-center">
                                <a
                                    href="https://github.com/Kent0710/MindSquad-AI"
                                >
                                    <button className="bg-stone-800 text-white px-10 py-5 rounded-[24px] font-bold text-xl">
                                        Join the Squad
                                    </button>
                                </a>
                            </div>
                        </div>
                        <div className="absolute top-0 right-0 w-64 h-64 bg-purple-100 rounded-full blur-3xl -mr-32 -mt-32 opacity-50"></div>
                    </div>
                </div>
            </main>

            <footer className="max-w-6xl mx-auto px-6 py-12 border-t border-stone-200 text-center text-stone-400 text-sm">
                <p>© 2026 MindSquad AI. All rights reserved.</p>
            </footer>
        </div>
    );
};
