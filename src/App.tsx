/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { 
  Folder, Database, Sparkles, Terminal, FileCode2, Command, 
  HelpCircle, BookOpen, Layers, CheckCircle2, ChevronRight, ExternalLink
} from 'lucide-react';
import FolderStructureView from './components/FolderStructureView';
import SchemaView from './components/SchemaView';
import SimulationPortal from './components/SimulationPortal';

export default function App() {
  const [activeTab, setActiveTab] = useState<'architecture' | 'database' | 'sandbox'>('architecture');

  return (
    <div className="min-h-screen bg-[#F9F7F2] text-[#1A1A1A] font-sans antialiased overflow-x-hidden">
      
      {/* Upper Status Ribbon */}
      <div className="bg-[#1A1A1A] border-b border-[#1A1A1A] text-[#F9F7F2]/60 font-mono text-[10px] uppercase tracking-[0.2em] px-6 py-3 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="w-2.5 h-2.5 bg-emerald-500 rounded-full animate-pulse" />
          <span className="text-[#F9F7F2] font-bold tracking-[0.25em]">DesignDrop System Architect Hub</span>
        </div>
        <div className="hidden sm:flex items-center gap-6">
          <span>Host: Supabase Postgres</span>
          <span>Middleware: FastAPI</span>
          <span>Platform: Secured</span>
        </div>
      </div>

      {/* Main Structural Banner */}
      <div className="max-w-7xl mx-auto px-6 pt-12 pb-6">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-8 border-b border-[#1A1A1A]/10">
          <div>
            <div className="flex items-center gap-1.5 text-[#1A1A1A]/45 font-bold text-[10px] uppercase tracking-[0.25em] font-mono mb-2">
              <Command size={11} />
              <span>Full-Stack Blueprint &amp; Interactive Simulator</span>
            </div>
            
            <h1 className="text-4xl md:text-5xl font-serif tracking-tight text-[#1A1A1A]">
              DesignDrop <span className="font-sans text-[11px] font-bold uppercase tracking-[0.3em] bg-[#1A1A1A] text-white px-3.5 py-1.5 ml-3 align-middle rounded-none">Members Only</span>
            </h1>
            
            <p className="text-xs text-[#1A1A1A]/60 mt-3 max-w-xl leading-relaxed">
              Explore the strict production-ready directory layout, inspect complete PostgreSQL queries, and simulate premium designer publishing restrictions, checkout routes, and B2B custom suit lines.
            </p>
          </div>

          {/* Quick tech stack badges - Styled precisely according to geometric wireframes */}
          <div className="flex flex-wrap items-center gap-2 bg-white/70 backdrop-blur-sm px-5 py-4 border border-[#1A1A1A]/10 self-stretch md:self-auto justify-center">
            <div className="text-center px-4 border-r border-[#1A1A1A]/10 last:border-0">
              <div className="text-[9px] text-[#1A1A1A]/40 uppercase tracking-widest font-bold font-mono">Backend</div>
              <div className="text-xs font-bold text-[#1A1A1A] tracking-wider mt-1">FastAPI (Python)</div>
            </div>
            <div className="text-center px-4 border-r border-[#1A1A1A]/10 last:border-0">
              <div className="text-[9px] text-[#1A1A1A]/40 uppercase tracking-widest font-bold font-mono">Database</div>
              <div className="text-xs font-bold text-[#1A1A1A] tracking-wider mt-1">Supabase SQL</div>
            </div>
            <div className="text-center px-4">
              <div className="text-[9px] text-[#1A1A1A]/40 uppercase tracking-widest font-bold font-mono">Frontend</div>
              <div className="text-xs font-bold text-[#1A1A1A] tracking-wider mt-1">HTML • CSS • JS</div>
            </div>
          </div>
        </div>

        {/* Tab Selection Switches */}
        <div className="flex items-center gap-2 md:gap-4 py-8 overflow-x-auto scrollbar-none">
          <button
            onClick={() => setActiveTab('architecture')}
            className={`flex items-center gap-2.5 px-6 py-3 border text-[11px] uppercase tracking-widest font-bold transition-all shrink-0 cursor-pointer ${
              activeTab === 'architecture'
                ? 'bg-[#1A1A1A] text-white border-[#1A1A1A]'
                : 'bg-white text-[#1A1A1A]/60 border-[#1A1A1A]/10 hover:text-[#1A1A1A] hover:bg-[#1A1A1A]/5'
            }`}
          >
            <Folder size={13} />
            <span>Project StructureBlueprint</span>
          </button>

          <button
            onClick={() => setActiveTab('database')}
            className={`flex items-center gap-2.5 px-6 py-3 border text-[11px] uppercase tracking-widest font-bold transition-all shrink-0 cursor-pointer ${
              activeTab === 'database'
                ? 'bg-[#1A1A1A] text-white border-[#1A1A1A]'
                : 'bg-white text-[#1A1A1A]/60 border-[#1A1A1A]/10 hover:text-[#1A1A1A] hover:bg-[#1A1A1A]/5'
            }`}
          >
            <Database size={13} />
            <span>PostgreSQL Schema Details</span>
          </button>

          <button
            onClick={() => setActiveTab('sandbox')}
            className={`flex items-center gap-2.5 px-6 py-3 border text-[11px] uppercase tracking-widest font-bold transition-all shrink-0 cursor-pointer ${
              activeTab === 'sandbox'
                ? 'bg-[#1A1A1A] text-white border-[#1A1A1A]'
                : 'bg-white text-[#1A1A1A]/60 border-[#1A1A1A]/10 hover:text-[#1A1A1A] hover:bg-[#1A1A1A]/5'
            }`}
          >
            <Sparkles size={13} />
            <span>Interactive Application Simulator</span>
          </button>
        </div>

        {/* Dynamic Screen Mounting */}
        <div className="pb-12">
          {activeTab === 'architecture' && (
            <div className="space-y-6">
              <div className="p-5 bg-[#E5E2DA]/40 border border-[#1A1A1A]/10 rounded-none text-[#1A1A1A] flex gap-3.5 text-xs md:text-sm">
                <BookOpen size={16} className="text-[#1A1A1A]/60 shrink-0 mt-0.5" />
                <div>
                  <h4 className="font-bold font-serif text-sm">Ecosystem Architecture &amp; Folder Layout</h4>
                  <p className="text-[#1A1A1A]/70 mt-1 leading-relaxed">
                    This specification renders the raw directory design of **DesignDrop**. Click folders to expand and select key boilerplate files like route files or validation schemas below.
                  </p>
                </div>
              </div>
              <FolderStructureView />
            </div>
          )}

          {activeTab === 'database' && (
            <div className="space-y-6">
              <div className="p-5 bg-[#E5E2DA]/40 border border-[#1A1A1A]/10 rounded-none text-[#1A1A1A] flex gap-3.5 text-xs md:text-sm">
                <FileCode2 size={16} className="text-[#1A1A1A]/60 shrink-0 mt-0.5" />
                <div>
                  <h4 className="font-bold font-serif text-sm">PostgreSQL Relational Schema &amp; Constraint Rules</h4>
                  <p className="text-[#1A1A1A]/70 mt-1 leading-relaxed">
                    The schema models all required foreign keys, numeric limit CHECKS, indices, and active billing database triggers. Designers require positive paid states to post items to the looking boards.
                  </p>
                </div>
              </div>
              <SchemaView />
            </div>
          )}

          {activeTab === 'sandbox' && (
            <div className="space-y-6">
              <div className="p-5 bg-[#E5E2DA]/40 border border-[#1A1A1A]/10 rounded-none text-[#1A1A1A] flex gap-3.5 text-xs md:text-sm">
                <Sparkles size={16} className="text-[#1A1A1A]/60 shrink-0 mt-0.5" />
                <div>
                  <h4 className="font-bold font-serif text-sm">Interactive Sandbox Environment</h4>
                  <p className="text-[#1A1A1A]/70 mt-1 leading-relaxed">
                    Test the rules live! Adjust roles from Designer to Business Client, customize a custom 2-piece suite using our interactive configurator, post new portfolio collections, and manage statuses.
                  </p>
                </div>
              </div>
              <SimulationPortal />
            </div>
          )}
        </div>

      </div>

      {/* Styled Footer */}
      <footer className="bg-[#1A1A1A] text-[#F9F7F2]/40 py-12 border-t border-[#1A1A1A]">
        <div className="max-w-7xl mx-auto px-6 flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="text-center md:text-left">
            <div className="text-[#F9F7F2] font-serif text-2xl font-bold italic tracking-tighter">
              DesignDrop.
            </div>
            <p className="text-[10px] text-[#F9F7F2]/40 uppercase tracking-[0.15em] mt-1.5 font-sans">Members-Only Fashion Ecosystem &amp; B2B Production Suite</p>
          </div>

          <div className="flex gap-6 text-[9px] font-mono uppercase tracking-[0.15em]">
            <span>Render Deploy: Online</span>
            <span>•</span>
            <span>Vercel Build: Verified</span>
            <span>•</span>
            <span>Supabase: Integrated</span>
          </div>
        </div>
      </footer>

    </div>
  );
}
