'use client';

import React from 'react';
import { X, ShieldCheck, Cpu, Waves, Binary, ArrowRight } from 'lucide-react';

interface AlgorithmModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function AlgorithmModal({ isOpen, onClose }: AlgorithmModalProps) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm animate-in fade-in duration-200">
      <div 
        id="algorithm-modal"
        className="relative w-full max-w-3xl max-h-[90vh] overflow-y-auto bg-slate-900 border border-slate-700 rounded-2xl p-6 sm:p-8 shadow-2xl text-slate-100"
      >
        <button
          id="close-algorithm-modal-btn"
          onClick={onClose}
          className="absolute top-5 right-5 p-2 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800 transition-colors"
          aria-label="Close algorithm modal"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="flex items-center gap-3 mb-2">
          <div className="p-2.5 rounded-xl bg-indigo-500/10 border border-indigo-500/30 text-indigo-400">
            <Cpu className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-white tracking-tight">
              Chrono-Lattice Poly-Orbital Cipher (CL-POC-92)
            </h2>
            <p className="text-xs text-indigo-400 font-mono">
              Novel Dynamic Cryptographic Architecture & Specification
            </p>
          </div>
        </div>

        <p className="text-sm text-slate-300 leading-relaxed mt-4">
          Unlike conventional standardized ciphers like AES, RSA, or ChaCha20 which rely on static lookup tables 
          or linear shift registers, this cipher combines 
          <strong> dynamic non-linear chaotic attractors</strong> with 
          <strong> ephemeral Galois Field S-Box synthesis</strong> and 
          <strong> multi-pass spiral avalanche diffusion</strong>. It encodes the result into a proprietary, safe Base-91 glyph alphabet.
        </p>

        {/* 4 Core Pillars */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 my-6">
          <div className="p-4 rounded-xl bg-slate-800/60 border border-slate-700/80">
            <div className="flex items-center gap-2 mb-2 text-sky-400 font-semibold text-sm">
              <Waves className="w-4 h-4" />
              <span>1. Dual-Coupled Chaotic Attractor</span>
            </div>
            <p className="text-xs text-slate-300 leading-relaxed">
              Combines a 5th-order Chebyshev polynomial <code className="text-sky-300">T₅(y) = 16y⁵ - 20y³ + 5y</code> with an edge-of-chaos Logistic map (<code className="text-sky-300">r = 3.999987</code>). The state orbit exhibits high Lyapunov exponent divergence, rendering keystream prediction mathematically intractable without exact initial seeds.
            </p>
          </div>

          <div className="p-4 rounded-xl bg-slate-800/60 border border-slate-700/80">
            <div className="flex items-center gap-2 mb-2 text-purple-400 font-semibold text-sm">
              <Binary className="w-4 h-4" />
              <span>2. Dynamic Galois Field S-Boxes</span>
            </div>
            <p className="text-xs text-slate-300 leading-relaxed">
              Instead of static Rijndael tables, every session synthesizes an ephemeral, perfectly invertible 256-byte substitution box derived from Galois field <code className="text-purple-300">GF(2⁸)</code> polynomial multiplication and dynamic modular twisting, with reciprocal lookup generation.
            </p>
          </div>

          <div className="p-4 rounded-xl bg-slate-800/60 border border-slate-700/80">
            <div className="flex items-center gap-2 mb-2 text-emerald-400 font-semibold text-sm">
              <ShieldCheck className="w-4 h-4" />
              <span>3. 3-Pass Spiral Avalanche Diffusion</span>
            </div>
            <p className="text-xs text-slate-300 leading-relaxed">
              Bytes are rotated and passed through forward feedback coupling where every byte affects all subsequent bytes, followed by a reverse spiral feedback pass. A single bit flip in the original image or PDF triggers an avalanche changing over 50% of the entire ciphertext.
            </p>
          </div>

          <div className="p-4 rounded-xl bg-slate-800/60 border border-slate-700/80">
            <div className="flex items-center gap-2 mb-2 text-amber-400 font-semibold text-sm">
              <Cpu className="w-4 h-4" />
              <span>4. High-Density Base-91 Typography</span>
            </div>
            <p className="text-xs text-slate-300 leading-relaxed">
              Replaces Base64 with a safe, non-ambiguous 91-character ASCII alphabet that packs 13–14 bits across pairs. Achieves a 1.23× expansion ratio (superior to Base64’s 1.33× and Hex’s 2.0×), wrapped in distinct delimiter markers for fail-safe clipboard transfers.
            </p>
          </div>
        </div>

        {/* Data Pipeline Flow */}
        <div className="p-4 rounded-xl bg-slate-950 border border-slate-800">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-3 font-mono">
            Bidirectional Reversible Pipeline
          </h3>
          <div className="flex flex-wrap items-center gap-2 text-xs font-mono">
            <span className="px-2.5 py-1 bg-slate-800 rounded border border-slate-700 text-slate-200">
              Raw File Buffer
            </span>
            <ArrowRight className="w-3.5 h-3.5 text-slate-500" />
            <span className="px-2.5 py-1 bg-sky-950/80 border border-sky-800/80 text-sky-300 rounded">
              Deflate Compression
            </span>
            <ArrowRight className="w-3.5 h-3.5 text-slate-500" />
            <span className="px-2.5 py-1 bg-purple-950/80 border border-purple-800/80 text-purple-300 rounded">
              Chaos + Galois S-Box
            </span>
            <ArrowRight className="w-3.5 h-3.5 text-slate-500" />
            <span className="px-2.5 py-1 bg-emerald-950/80 border border-emerald-800/80 text-emerald-300 rounded">
              Avalanche Diffusion
            </span>
            <ArrowRight className="w-3.5 h-3.5 text-slate-500" />
            <span className="px-2.5 py-1 bg-amber-950/80 border border-amber-800/80 text-amber-300 rounded">
              Base-91 Stream
            </span>
          </div>
        </div>

        <div className="mt-6 flex justify-end">
          <button
            id="dismiss-algorithm-modal-btn"
            onClick={onClose}
            className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-medium rounded-xl transition-colors"
          >
            Understood
          </button>
        </div>
      </div>
    </div>
  );
}
