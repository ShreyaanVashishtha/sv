'use client';

import React, { useState } from 'react';
import { CADModelItem, CADSettings } from '@/types/content';
import { CADModelViewer } from '@/components/CADModelViewer';
import {
  Box,
  Layers,
  Cpu,
  FileDown,
  Sparkles,
  CheckCircle2,
  ExternalLink,
  ChevronRight,
  Shield,
  Activity,
  Maximize2,
  Sliders,
} from 'lucide-react';

interface CADShowcaseClientProps {
  initialModels: CADModelItem[];
  cadSettings?: CADSettings;
}

class CADViewerErrorBoundary extends React.Component<
  { fallbackModel: CADModelItem; children: React.ReactNode },
  { hasError: boolean }
> {
  constructor(props: { fallbackModel: CADModelItem; children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false };
  }
  static getDerivedStateFromError() {
    return { hasError: true };
  }
  componentDidCatch(error: any) {
    console.warn('CAD Viewer Error Caught by Boundary:', error);
  }
  render() {
    if (this.state.hasError) {
      return (
        <div className="relative rounded-3xl border border-white/10 bg-[#07090e] p-8 flex flex-col items-center justify-center text-center min-h-[520px] space-y-4">
          <div className="w-14 h-14 rounded-2xl bg-zinc-900 border border-white/10 flex items-center justify-center text-cyan-400 shadow-xl">
            <Box className="w-7 h-7" />
          </div>
          <div className="space-y-1.5 max-w-sm">
            <h3 className="text-base font-semibold text-white">3D Viewport Hardware Acceleration Unavailable</h3>
            <p className="text-xs text-zinc-400 font-mono leading-relaxed">
              WebGL hardware acceleration is disabled or unsupported in this browser environment. Specifications and design assets are accessible below.
            </p>
          </div>
          {this.props.fallbackModel.thumbnailUrl && (
            <div className="relative w-64 aspect-[16/10] rounded-2xl overflow-hidden border border-white/10 shadow-lg mt-2">
              <img
                src={this.props.fallbackModel.thumbnailUrl}
                alt={this.props.fallbackModel.title}
                className="w-full h-full object-cover"
              />
            </div>
          )}
          <button
            type="button"
            onClick={() => this.setState({ hasError: false })}
            className="px-4 py-2 rounded-xl bg-white/10 hover:bg-white/15 text-white text-xs font-mono transition-all border border-white/10"
          >
            Retry 3D Viewport
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}

export function CADShowcaseClient({ initialModels, cadSettings }: CADShowcaseClientProps) {
  const visibleModels = initialModels.filter((m) => !m.hidden);
  const [activeModelId, setActiveModelId] = useState<string>(
    visibleModels.find((m) => m.featured)?.id || visibleModels[0]?.id || ''
  );
  const [selectedCategory, setSelectedCategory] = useState<string>('All');

  const categories = [
    'All',
    ...Array.from(new Set(visibleModels.map((m) => m.category).filter(Boolean))),
  ];

  const filteredModels =
    selectedCategory === 'All'
      ? visibleModels
      : visibleModels.filter((m) => m.category === selectedCategory);

  const activeModel =
    visibleModels.find((m) => m.id === activeModelId) || visibleModels[0] || null;

  if (!activeModel || visibleModels.length === 0) {
    return (
      <div className="py-20 px-6 max-w-lg mx-auto text-center space-y-6">
        <div className="w-16 h-16 rounded-3xl bg-zinc-900 border border-white/10 mx-auto flex items-center justify-center text-zinc-500 shadow-xl">
          <Box className="w-8 h-8 text-cyan-400" />
        </div>
        <div className="space-y-2">
          <h2 className="text-xl font-bold text-white tracking-tight">Assemblies in Preparation</h2>
          <p className="text-xs text-zinc-400 leading-relaxed font-mono">
            Parametric 3D assemblies and Autodesk Fusion 360 STL files are currently undergoing preparation and slicing verification.
          </p>
        </div>
        <div className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-3">
          {cadSettings?.printablesProfileUrl && (
            <a
              href={cadSettings.printablesProfileUrl}
              target="_blank"
              rel="noreferrer"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-white text-black font-semibold text-xs hover:bg-zinc-200 transition-all shadow-md"
            >
              <span>View Printables Profile</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          )}
          <a
            href="/#contact"
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-zinc-900 border border-white/10 text-zinc-300 hover:text-white font-medium text-xs transition-all"
          >
            <span>Inquire Directly</span>
          </a>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-12">
      {/* Category Filter Pills */}
      {categories.length > 2 && (
        <div className="flex flex-wrap items-center gap-2">
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setSelectedCategory(cat as string)}
              className={`px-3.5 py-1.5 rounded-full text-xs font-mono transition-all ${
                selectedCategory === cat
                  ? 'bg-white text-black font-semibold shadow-sm'
                  : 'bg-zinc-900 border border-white/10 text-zinc-400 hover:text-white hover:border-white/20'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      )}

      {/* Main Split Stage: 3D Viewport (Left 7) + Engineering HUD (Right 5) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Interactive 3D Canvas Container */}
        <div className="lg:col-span-7 flex flex-col space-y-4">
          <CADViewerErrorBoundary key={activeModel.id} fallbackModel={activeModel}>
            <CADModelViewer
              model={activeModel}
              wireframeDefault={cadSettings?.wireframeDefault}
              className="w-full"
            />
          </CADViewerErrorBoundary>

          {/* Quick Caption Under Viewport */}
          <div className="flex items-center justify-between text-xs font-mono text-zinc-400 px-1">
            <span className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-cyan-400 animate-pulse" />
              <strong className="text-white">{activeModel.title}</strong>
            </span>
            <span className="text-zinc-500 text-[11px]">
              Tolerances: <span className="text-zinc-300">{activeModel.tolerances || '±0.05 mm'}</span>
            </span>
          </div>
        </div>

        {/* Engineering Specifications Panel */}
        <div className="lg:col-span-5 p-6 sm:p-8 rounded-3xl bg-zinc-950/70 border border-white/10 backdrop-blur-xl shadow-2xl space-y-6">
          {/* Header */}
          <div className="space-y-2 pb-5 border-b border-white/10">
            <div className="flex items-center gap-2">
              <span className="px-2.5 py-0.5 rounded-full bg-cyan-500/10 border border-cyan-500/20 text-cyan-400 text-[10px] font-mono uppercase tracking-wider">
                {activeModel.category || 'Mechanical CAD'}
              </span>
              {activeModel.featured && (
                <span className="px-2 py-0.5 rounded-full bg-amber-500/10 border border-amber-500/20 text-amber-400 text-[10px] font-mono uppercase">
                  Featured Assembly
                </span>
              )}
            </div>

            <h2 className="text-2xl font-bold tracking-tight text-white leading-snug">
              {activeModel.title}
            </h2>

            <p className="text-xs text-zinc-400 leading-relaxed pt-1">
              {activeModel.description}
            </p>
          </div>

          {/* Technical Specifications */}
          <div className="space-y-3">
            <div className="text-[11px] font-mono uppercase tracking-wider text-zinc-500">
              Specifications
            </div>

            <div className="grid grid-cols-2 gap-3 text-xs font-mono">
              <div className="p-3 rounded-2xl bg-zinc-900/60 border border-white/5 space-y-1">
                <span className="text-[10px] text-zinc-500 uppercase block">CAD Software</span>
                <span className="text-white font-semibold flex items-center gap-1.5 truncate">
                  <Box className="w-3.5 h-3.5 text-cyan-400 shrink-0" />
                  <span className="truncate">{activeModel.cadSoftware || 'SolidWorks 2024'}</span>
                </span>
              </div>

              <div className="p-3 rounded-2xl bg-zinc-900/60 border border-white/5 space-y-1">
                <span className="text-[10px] text-zinc-500 uppercase block">Material</span>
                <span className="text-white font-semibold flex items-center gap-1.5 truncate">
                  <Layers className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                  <span className="truncate">{activeModel.material || '6061-T6 Aluminum'}</span>
                </span>
              </div>

              <div className="p-3 rounded-2xl bg-zinc-900/60 border border-white/5 space-y-1">
                <span className="text-[10px] text-zinc-500 uppercase block">Manufacturing</span>
                <span className="text-white font-semibold flex items-center gap-1.5 truncate">
                  <Cpu className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                  <span className="truncate">{activeModel.manufacturing || '5-Axis CNC Milling'}</span>
                </span>
              </div>

              <div className="p-3 rounded-2xl bg-zinc-900/60 border border-white/5 space-y-1">
                <span className="text-[10px] text-zinc-500 uppercase block">Tolerance</span>
                <span className="text-white font-semibold flex items-center gap-1.5 truncate">
                  <Activity className="w-3.5 h-3.5 text-rose-400 shrink-0" />
                  <span>{activeModel.tolerances || '±0.05 mm'}</span>
                </span>
              </div>

              {activeModel.mass && (
                <div className="p-3 rounded-2xl bg-zinc-900/60 border border-white/5 space-y-1">
                  <span className="text-[10px] text-zinc-500 uppercase block">Mass</span>
                  <span className="text-white font-semibold">{activeModel.mass}</span>
                </div>
              )}

              {activeModel.dimensions && (
                <div className="p-3 rounded-2xl bg-zinc-900/60 border border-white/5 space-y-1">
                  <span className="text-[10px] text-zinc-500 uppercase block">Dimensions</span>
                  <span className="text-white font-semibold truncate">{activeModel.dimensions}</span>
                </div>
              )}

              {activeModel.printablesUrl && (
                <div className="p-3 rounded-2xl bg-zinc-900/60 border border-white/5 space-y-1 col-span-2">
                  <span className="text-[10px] text-zinc-500 uppercase block">Printables Repository</span>
                  <div className="flex items-center justify-between">
                    <span className="text-white font-semibold text-xs flex items-center gap-1.5">
                      <span className="w-1.5 h-1.5 rounded-full bg-[#fa6400]" />
                      Slicing &amp; 3D Print Package
                    </span>
                    <span className="text-[10px] text-zinc-400 font-mono">Available</span>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Action / Download Section */}
          <div className="pt-4 border-t border-white/10 flex flex-col gap-2.5">
            {activeModel.printablesUrl ? (
              <>
                <a
                  href={activeModel.printablesUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full flex items-center justify-center gap-2.5 px-5 py-3 rounded-xl bg-white text-black font-semibold text-xs hover:bg-zinc-200 transition-all shadow-md active:scale-[0.98] group"
                >
                  <span className="w-4 h-4 rounded-full bg-[#fa6400] text-white flex items-center justify-center text-[10px] font-bold">
                    P
                  </span>
                  <span>View &amp; Download on Printables</span>
                  <ExternalLink className="w-3.5 h-3.5 text-zinc-500 group-hover:translate-x-0.5 transition-transform" />
                </a>

                {activeModel.downloadUrl && (
                  <a
                    href={activeModel.downloadUrl}
                    target="_blank"
                    rel="noreferrer"
                    download
                    className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-zinc-900 border border-white/10 hover:border-white/20 text-zinc-300 hover:text-white font-medium text-xs transition-all shadow-sm"
                  >
                    <FileDown className="w-3.5 h-3.5 text-zinc-400" />
                    <span>Direct CAD File (STEP / STL)</span>
                  </a>
                )}
              </>
            ) : activeModel.downloadUrl ? (
              <a
                href={activeModel.downloadUrl}
                target="_blank"
                rel="noreferrer"
                download
                className="w-full flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-white text-black font-semibold text-xs hover:bg-zinc-200 transition-all shadow-md active:scale-[0.98]"
              >
                <FileDown className="w-4 h-4" />
                <span>Download CAD File (STEP / STL)</span>
              </a>
            ) : (
              <div className="space-y-2">
                <div className="p-3.5 rounded-2xl bg-white/[0.02] border border-white/5 text-[11px] font-mono text-zinc-400 flex items-center justify-between">
                  <span className="flex items-center gap-2">
                    <Shield className="w-3.5 h-3.5 text-zinc-500" />
                    <span>Astrix Research Assembly</span>
                  </span>
                  <a
                    href="/#contact"
                    className="text-white hover:underline flex items-center gap-1 font-sans text-xs"
                  >
                    <span>Request File</span>
                    <ChevronRight className="w-3 h-3" />
                  </a>
                </div>

                {cadSettings?.printablesProfileUrl && (
                  <a
                    href={cadSettings.printablesProfileUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-xl bg-zinc-900/60 border border-white/5 hover:border-orange-500/30 text-[11px] font-mono text-zinc-400 hover:text-white transition-all"
                  >
                    <span className="text-[#fa6400] font-bold">Printables:</span>
                    <span>Browse Full Maker Profile</span>
                    <ExternalLink className="w-3 h-3 text-zinc-500" />
                  </a>
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Model Carousel / Selector Bar */}
      <div className="space-y-4 pt-6">
        <div className="flex items-center justify-between">
          <h3 className="text-base font-bold text-white flex items-center gap-2">
            <Box className="w-4 h-4 text-cyan-400" />
            <span>Select 3D Assembly ({filteredModels.length})</span>
          </h3>
          <span className="text-xs font-mono text-zinc-500">
            Click any assembly to load in 3D viewport
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredModels.map((m) => {
            const isSelected = m.id === activeModel.id;
            return (
              <button
                key={m.id}
                type="button"
                onClick={() => setActiveModelId(m.id)}
                className={`p-4 rounded-2xl border text-left transition-all duration-200 relative group flex flex-col justify-between ${
                  isSelected
                    ? 'bg-zinc-900 border-cyan-500/50 shadow-lg shadow-cyan-500/10'
                    : 'bg-zinc-950/60 border-white/10 hover:border-white/25 hover:bg-zinc-900/60'
                }`}
              >
                <div className="space-y-2 w-full">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-mono uppercase tracking-wider text-zinc-400 bg-white/5 px-2 py-0.5 rounded">
                      {m.category || 'CAD Model'}
                    </span>
                    <div className="flex items-center gap-1.5">
                      {m.printablesUrl && (
                        <span className="text-[9px] font-mono font-bold text-[#fa6400] bg-orange-500/10 border border-orange-500/20 px-1.5 py-0.5 rounded">
                          Printables
                        </span>
                      )}
                      {isSelected && (
                        <span className="text-[10px] font-mono text-cyan-400 flex items-center gap-1 font-semibold">
                          <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 animate-pulse" />
                          <span>Active Viewport</span>
                        </span>
                      )}
                    </div>
                  </div>

                  <h4 className="text-sm font-bold text-white group-hover:text-cyan-300 transition-colors line-clamp-1">
                    {m.title}
                  </h4>

                  <p className="text-[11px] text-zinc-400 line-clamp-2 leading-relaxed">
                    {m.description}
                  </p>
                </div>

                <div className="mt-4 pt-3 border-t border-white/5 flex items-center justify-between text-[10px] font-mono text-zinc-500 w-full">
                  <span>{m.cadSoftware || 'SolidWorks'}</span>
                  <span>{m.material || 'Aluminum'}</span>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
