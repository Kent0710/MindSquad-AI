<div align="center">

# MindSquad AI

### The Last Project Manager You'll Ever Need

[![Vercel Deployment](https://img.shields.io/badge/Deploy-Vercel-black?style=flat&logo=vercel)](https://vercel.com/)
[![Built with Google AI](https://img.shields.io/badge/Built%20with-Google%20AI-blue?style=flat&logo=google-cloud)](https://ai.studio/)

</div>

---

## Inspiration

MindSquad AI was born from the struggle of leading teams where missed deadlines often stall progress due to interdependent tasks. We wanted to build a project manager that doesn't just track work, but orchestrates it. Imagine a world where the AI understands your team's personalities, assigns tasks accordingly, and steps in to execute when someone falls behind. This keeps projects perpetually on track and eliminates bottlenecking.

## What it does

- **Virtual Squad Creation**: Build your team by defining roles, skills, and personalities.
- **Smart Orchestration**: AI breaks down projects and auto-assigns tasks based on member profiles.
- **Visual Tracking**: Monitor progress via an intuitive Kanban board and calendar views.
- **AI Sync & Execution**: When a member falls behind, the AI can step in to complete assigned tasks, keeping the entire project in sync.

## Tech Stack

- **Frontend**: React 19, TypeScript, Vite
- **Styling**: Tailwind CSS, Lucide React (Icons)
- **AI Engine**: Google Gemini API (via Google AI Studio)
- **Database**: Supabase
- **Routing**: React Router DOM

## Getting Started

### Prerequisites

- Node.js (Latest LTS recommended)
- A Google AI Studio API Key
- A Supabase Project

### Installation

1. Clone the repository:
```bash
   git clone https://github.com/your-username/mindsquad-ai.git
   cd mindsquad-ai
```

2. Install dependencies:
```bash
   npm install
```

3. Configure Environment Variables:
   
   Create a `.env.local` file in the root directory and add your credentials:
```env
   VITE_GEMINI_API_KEY=your_gemini_api_key_here
   VITE_SUPABASE_URL=your_supabase_url_here
   VITE_SUPABASE_PUBLISHABLE_DEFAULT_KEY=your_supabase_anon_key_here
```

4. Run the development server:
```bash
   npm run dev
```
   Open [http://localhost:5173](http://localhost:5173) in your browser.

## Testing Instructions
1. Clone the project locally
2. Use deployment link (vercel)

## What's Next for MindSquad AI

1. **Context Management**: Adding support for project context in extremely large-scale projects.
2. **MCP Integration**: Integrating actual apps using the Model Context Protocol.
3. **Live Demo**: Official launch for real-world user approval.

---
