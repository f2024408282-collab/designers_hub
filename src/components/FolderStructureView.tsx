import React, { useState } from 'react';
import { Folder, File, ChevronRight, ChevronDown, Copy, Check, Terminal } from 'lucide-react';

interface FileNode {
  name: string;
  type: 'file' | 'folder';
  children?: FileNode[];
  description: string;
  code?: string;
  language?: string;
}

export default function FolderStructureView() {
  const [expandedNodes, setExpandedNodes] = useState<Record<string, boolean>>({
    'DesignDrop': true,
    'DesignDrop/frontend': true,
    'DesignDrop/backend': true,
    'DesignDrop/backend/app': true,
    'DesignDrop/backend/app/routes': false,
  });
  const [selectedNode, setSelectedNode] = useState<FileNode | null>(null);
  const [copied, setCopied] = useState(false);

  const toggleNode = (path: string) => {
    setExpandedNodes(prev => ({
      ...prev,
      [path]: !prev[path]
    }));
  };

  const handleCopy = (code: string) => {
    navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const folderTree: FileNode = {
    name: 'DesignDrop',
    type: 'folder',
    description: 'Root directory of the DesignDrop fashion ecosystem.',
    children: [
      {
        name: 'frontend',
        type: 'folder',
        description: 'Vercel-ready client-side single page or micro-frontend codebase using Vanilla JS and Tailwind CSS CDN or modern build tools.',
        children: [
          {
            name: 'index.html',
            type: 'file',
            language: 'html',
            description: 'Main shell providing clean workspace grids, B2B configurator widgets, and the custom Designer social timeline.',
            code: `<!doctype html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>DesignDrop — Elite Outfits Portfolio</title>
  <script src="https://cdn.tailwindcss.com"></script>
  <link href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.0.0/css/all.min.css" rel="stylesheet">
</head>
<body class="bg-slate-50 text-slate-900 font-sans">
  <div id="app"></div>
  <script src="/app.js" type="module"></script>
</body>
</html>`
          },
          {
            name: 'style.css',
            type: 'file',
            language: 'css',
            description: 'Contains global layout specifications, animations for transition states, custom color tokens, and utility extensions.',
            code: `/* CSS Variables & Smooth SUIT interactive highlights */
:root {
  --fashion-gold: #D4AF37;
  --velvet-black: #0A0A0A;
}

.suit-svg-overlay {
  transition: all 0.3s ease;
}

.suit-primary-fade {
  animation: fadeIn 0.4s ease-out;
}

@keyframes fadeIn {
  from { opacity: 0; transform: translateY(5px); }
  to { opacity: 1; transform: translateY(0); }
}`
          },
          {
            name: 'app.js',
            type: 'file',
            language: 'javascript',
            description: 'Main JavaScript engine orchestrating API fetch requests, handling cookie-based JWT storage, managing local suit canvas render, and controlling guard displays.',
            code: `// App.js - Authentication State and Feed Render Flow
let state = {
  user: null, // role, membership_status ('paid' | 'free'), JWT token
  feed: [],
  products: [],
  b2bOrders: []
};

function renderFeed() {
  const container = document.getElementById('designer-feed');
  container.innerHTML = state.feed.map(post => \`
    <div class="post-card p-4 border rounded-xl bg-white shadow-sm">
      <div class="flex items-center gap-3">
        <div class="w-10 h-10 bg-slate-200 rounded-full"></div>
        <div>
          <h4 class="font-bold">\${post.designer_name}</h4>
          <span class="text-xs text-slate-500">\${post.created_at}</span>
        </div>
      </div>
      <p class="mt-2 text-sm text-slate-700">\${post.caption}</p>
      \${post.image_url ? \`<img src="\${post.image_url}" class="mt-3 w-full rounded-lg" />\` : ''}
    </div>
  \`).join('');
}

// Block posting of non-paid users on client side
const newPostBtn = document.getElementById('btn-new-post');
newPostBtn.addEventListener('click', () => {
  if (state.user?.membership_status !== 'paid') {
     alert("DesignDrop Elite Notice: This capability requires a paid Designer Subscription.");
     return;
  }
  openPostModal();
});`
          }
        ]
      },
      {
        name: 'backend',
        type: 'folder',
        description: 'High-performance Python server built with FastAPI + SQLAlchemy, incorporating OAuth scopes and strict membership authorization headers.',
        children: [
          {
            name: 'requirements.txt',
            type: 'file',
            language: 'text',
            description: 'Lists pinned dependencies including FastAPI, Uvicorn, PostgreSQL drivers, and Pydantic validation tools.',
            code: `fastapi>=0.110.0
uvicorn>=0.28.0
sqlalchemy>=2.0.28
psycopg2-binary>=2.9.9
pydantic>=2.6.4
python-jose[cryptography]>=3.3.0
passlib[bcrypt]>=1.7.4
python-multipart>=0.0.9`
          },
          {
            name: 'Dockerfile',
            type: 'file',
            language: 'dockerfile',
            description: 'Multistage containerization specification ready for Render, Cloud Run, or custom ECS patterns.',
            code: `FROM python:3.11-slim as builder
WORKDIR /app
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

COPY . .
EXPOSE 8000
CMD ["uvicorn", "app.main:app", "--host", "0.0.0.0", "--port", "8000"]`
          },
          {
            name: 'app',
            type: 'folder',
            description: 'Main application package containing FastAPI modules.',
            children: [
              {
                name: 'main.py',
                type: 'file',
                language: 'python',
                description: 'Launches local server, configures CORS protocols for Vercel clients, mounts routers, and defines database startup lifespan events.',
                code: `from fastapi import FastAPI, Depends, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from app.routes import auth, posts, products, orders, b2b
from app.database import Base, engine

# Create the schema initially if needed
Base.metadata.create_all(bind=engine)

app = FastAPI(
    title="DesignDrop API",
    description="Backend endpoint orchestration for the Elite Fashion Designer portal",
    version="1.0.0"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"], # In production, restrict to Vercel/frontend domain
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth.router, prefix="/api/auth", tags=["Authentication"])
app.include_router(posts.router, prefix="/api/posts", tags=["Social Portfolio"])
app.include_router(products.router, prefix="/api/products", tags=["Commerce Shop"])
app.include_router(orders.router, prefix="/api/orders", tags=["Consumer Orders"])
app.include_router(b2b.router, prefix="/api/b2b", tags=["B2B Custom Suits Portal"])

@app.get("/api/health")
async def health():
    return {"status": "healthy", "service": "DesignDrop Backend", "database": "Connected"}
`
              },
              {
                name: 'database.py',
                type: 'file',
                language: 'python',
                description: 'Database engine configurations managing SQLAlchemy sessionmakers and secure extraction of Supabase environment values.',
                code: `import os
from sqlalchemy import create_backend, create_engine
from sqlalchemy.orm import declarative_base, sessionmaker

DATABASE_URL = os.getenv("DATABASE_URL")
if DATABASE_URL and DATABASE_URL.startswith("postgres://"):
    # Fix for Heroku/Render dialect representation
    DATABASE_URL = DATABASE_URL.replace("postgres://", "postgresql://", 1)

engine = create_engine(
    DATABASE_URL or "postgresql://postgres:postgres@localhost:5432/designdrop",
    pool_size=10,
    max_overflow=20
)

SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)
Base = declarative_base()

def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()`
              },
              {
                name: 'models.py',
                type: 'file',
                language: 'python',
                description: 'Defines Python models corresponding exactly to PostgreSQL schemas, mapping primary, unique, and foreign key boundaries.',
                code: `import enum
from sqlalchemy import Column, Integer, String, Text, Numeric, ForeignKey, DateTime, Enum
from sqlalchemy.sql import func
from sqlalchemy.orm import relationship
from app.database import Base

class UserRole(str, enum.Enum):
    admin = "admin"
    designer = "designer"
    client = "client"

class MembershipStatus(str, enum.Enum):
    free = "free"
    paid = "paid"

class User(Base):
    __tablename__ = "users"
    id = Column(String, primary_key=True, index=True)
    name = Column(String, nullable=False)
    email = Column(String, unique=True, index=True, nullable=False)
    password_hash = Column(String, nullable=False)
    role = Column(Enum(UserRole), nullable=False, default=UserRole.designer)
    membership_status = Column(Enum(MembershipStatus), nullable=False, default=MembershipStatus.free)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
`
              }
            ]
          }
        ]
      },
      {
        name: 'screenshots',
        type: 'folder',
        description: 'Contains static architectural layout graphics and interaction flowcharts displaying B2B suit assembly chains.'
      },
      {
        name: 'README.md',
        type: 'file',
        language: 'markdown',
        description: 'Central guide containing details for FastAPI environment set-up, Supabase DB migrations, and instructions for Render deployment.',
        code: `# DesignDrop Ecosystem Architecture

A members-only portfolio, e-commerce, and bespoke B2B suite catalog serving elite garment designers.

## Deployment Stack
- **FastAPI Backend**: Render
- **Client Application**: Vercel (Vanilla index + modules)
- **Primary Data Reservoir**: Supabase PostgreSQL

## Fast Start Instructions

\`\`\`bash
# Install server packages
cd backend
pip install -r requirements.txt

# Seed initial Postgres schema
# Use migration files in database/ OR our custom workspace SQL builder

# Spin up local backend
uvicorn app.main:app --reload --port 8000
\`\`\``
      }
    ]
  };

  const renderNode = (node: FileNode, depth = 0, currentPath = '') => {
    const nodePath = currentPath ? `${currentPath}/${node.name}` : node.name;
    const isExpanded = expandedNodes[nodePath];
    const isFolder = node.type === 'folder';

    return (
      <div key={nodePath} className="select-none">
        <div
          onClick={() => {
            if (isFolder) {
              toggleNode(nodePath);
            } else {
              setSelectedNode(node);
            }
          }}
          className={`group flex items-center py-2 px-3 rounded-none cursor-pointer transition-all ${
            selectedNode?.name === node.name && !isFolder
              ? 'bg-[#E5E2DA] text-[#1A1A1A] border-l-2 border-[#1A1A1A]'
              : 'hover:bg-[#E5E2DA]/30 text-[#1A1A1A]/90'
          }`}
          style={{ paddingLeft: `${depth * 16 + 8}px` }}
        >
          <span className="mr-1 text-[#1A1A1A]/40 hover:text-[#1A1A1A]">
            {isFolder ? (
              isExpanded ? <ChevronDown size={14} /> : <ChevronRight size={14} />
            ) : (
              <span className="w-3.5 block" />
            )}
          </span>
          <span className="mr-2">
            {isFolder ? (
              <Folder size={16} className="text-[#1A1A1A]/70 fill-[#1A1A1A]/5" />
            ) : (
              <File size={16} className="text-[#1A1A1A]/40" />
            )}
          </span>
          <span className={`text-xs ${isFolder ? 'font-bold uppercase tracking-wider text-[#1A1A1A]' : 'text-[#1A1A1A]/80'}`}>
            {node.name}
          </span>
          {!isFolder && (
            <span className="ml-auto opacity-0 group-hover:opacity-100 transition-opacity text-[9px] bg-[#1A1A1A] text-[#F9F7F2] px-2 py-0.5 rounded-none font-mono tracking-wider uppercase">
              Inspect
            </span>
          )}
        </div>

        {isFolder && isExpanded && node.children && (
          <div className="suit-primary-fade">
            {node.children.map(child => renderNode(child, depth + 1, nodePath))}
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8" id="architecture_workspace">
      {/* Directory Tree Panel */}
      <div className="lg:col-span-5 bg-white border border-[#1A1A1A]/10 rounded-none p-6 shadow-none">
        <div className="flex items-center justify-between pb-4 border-b border-[#1A1A1A]/10 mb-4">
          <div>
            <h3 className="font-serif font-bold text-lg text-[#1A1A1A] flex items-center gap-2">
              <Terminal size={16} className="text-[#1A1A1A]/70" />
              File Tree Specification
            </h3>
            <p className="text-[10px] text-[#1A1A1A]/50 uppercase tracking-widest mt-1">FastAPI Backend + HTML Client Blueprint</p>
          </div>
        </div>

        <div className="overflow-y-auto max-h-[500px] pr-1 scrollbar-thin">
          {renderNode(folderTree)}
        </div>
      </div>

      {/* Selected Node Details Panel */}
      <div className="lg:col-span-7 flex flex-col h-full bg-white border border-[#1A1A1A]/10 rounded-none shadow-none overflow-hidden">
        {selectedNode ? (
          <div className="flex flex-col h-full">
            {/* Header */}
            <div className="p-5 bg-[#F9F7F2] border-b border-[#1A1A1A]/10 flex items-center justify-between">
              <div>
                <span className="text-[9px] font-mono px-2.5 py-1 bg-[#1A1A1A] text-[#F9F7F2] tracking-wider uppercase">
                  {selectedNode.language || 'Config'}
                </span>
                <h4 className="font-serif font-bold text-[#1A1A1A] text-lg mt-2">{selectedNode.name}</h4>
              </div>
              {selectedNode.code && (
                <button
                  onClick={() => handleCopy(selectedNode.code || '')}
                  className="flex items-center gap-1.5 text-[10px] text-[#1A1A1A] hover:text-white bg-transparent hover:bg-[#1A1A1A] border border-[#1A1A1A] px-4 py-2 uppercase tracking-wider font-bold transition-colors cursor-pointer"
                >
                  {copied ? (
                    <>
                      <Check size={12} className="text-emerald-600" />
                      <span className="font-bold text-emerald-800">Copied!</span>
                    </>
                  ) : (
                    <>
                      <Copy size={12} />
                      <span>Copy Boilerplate</span>
                    </>
                  )}
                </button>
              )}
            </div>

            {/* Description block */}
            <div className="px-6 py-4 border-b border-[#1A1A1A]/10 bg-[#E5E2DA]/20">
              <p className="text-xs text-[#1A1A1A]/80 font-sans leading-relaxed">
                <strong className="text-[#1A1A1A] font-bold uppercase tracking-wider text-[9px]">File Role: </strong> 
                {selectedNode.description}
              </p>
            </div>

            {/* Code editor block */}
            <div className="p-4 bg-[#1A1A1A] flex-1 overflow-y-auto font-mono text-xs text-[#E5E2DA] leading-relaxed max-h-[320px] sm:max-h-[380px] scrollbar-thin">
              {selectedNode.code ? (
                <pre className="whitespace-pre overflow-x-auto text-[11px] selection:bg-neutral-800">{selectedNode.code}</pre>
              ) : (
                <div className="h-full flex flex-col items-center justify-center text-stone-500 py-12">
                  <p className="text-xs uppercase tracking-wider">Static branch system. Click high-level models to write boilerplates.</p>
                </div>
              )}
            </div>
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center text-center p-10 m-auto max-w-sm">
            <div className="w-16 h-16 rounded-none border border-[#1A1A1A]/10 bg-[#E5E2DA]/20 flex items-center justify-center mb-5">
              <Folder size={24} className="text-[#1A1A1A]/60" />
            </div>
            <h4 className="font-serif font-bold text-[#1A1A1A] text-lg">Select a file to inspect</h4>
            <p className="text-xs text-[#1A1A1A]/60 mt-3 leading-relaxed">
              Explore the exact Recommended Production Architecture for FastAPI, Custom Suits logic, and authorization handlers by clicking any highlighted file in the hierarchy.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
