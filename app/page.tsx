'use client';

import React, { useState } from 'react';
import { 
  ShieldCheck, 
  Lock, 
  Unlock, 
  Cpu, 
  Sparkles, 
  FileCode2, 
  History, 
  Layers,
  CheckCircle2,
  Trash2,
  ArrowRight
} from 'lucide-react';
import { EncryptPanel } from '@/components/EncryptPanel';
import { DecryptPanel } from '@/components/DecryptPanel';
import { AlgorithmModal } from '@/components/AlgorithmModal';

interface SessionItem {
  id: string;
  type: 'encrypt' | 'decrypt';
  fileName: string;
  mimeType: string;
  size?: number;
  charCount?: number;
  cipherString?: string;
  timestamp: number;
}

export default function HomePage() {
  const [activeTab, setActiveTab] = useState<'encrypt' | 'decrypt'>('encrypt');
  const [showAlgoModal, setShowAlgoModal] = useState(false);
  const [transferCipher, setTransferCipher] = useState('');
  const [transferPasskey, setTransferPasskey] = useState('');
  const [sessionHistory, setSessionHistory] = useState<SessionItem[]>([]);
  const [showHistory, setShowHistory] = useState(false);

  const handleTransferToDecrypt = (cipherString: string, passkey?: string) => {
    setTransferCipher(cipherString);
    if (passkey) setTransferPasskey(passkey);
    setActiveTab('decrypt');
  };

  const handleEncryptedRecord = (record: {
    id: string;
    fileName: string;
    mimeType: string;
    cipherString: string;
    charCount: number;
    timestamp: number;
  }) => {
    setSessionHistory((prev) => [
      {
        id: record.id,
        type: 'encrypt',
        fileName: record.fileName,
        mimeType: record.mimeType,
        charCount: record.charCount,
        cipherString: record.cipherString,
        timestamp: record.timestamp,
      },
      ...prev.slice(0, 9),
    ]);
  };

  const handleDecryptedRecord = (record: {
    id: string;
    fileName: string;
    mimeType: string;
    size: number;
    timestamp: number;
  }) => {
    setSessionHistory((prev) => [
      {
        id: record.id,
        type: 'decrypt',
        fileName: record.fileName,
        mimeType: record.mimeType,
        size: record.size,
        timestamp: record.timestamp,
      },
      ...prev.slice(0, 9),
    ]);
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col selection:bg-indigo-500 selection:text-white">
      {/* Top Header Bar */}
      <header id="main-header" className="border-b border-slate-800/80 bg-slate-900/60 backdrop-blur-md sticky top-0 z-30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-xl bg-gradient-to-br from-indigo-500/20 to-purple-500/20 border border-indigo-500/30 text-indigo-400">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-base sm:text-lg font-bold text-white tracking-tight">
                  Novel Cipher Vault
                </h1>
                <span className="hidden sm:inline-flex items-center px-2 py-0.5 rounded text-[10px] font-mono font-semibold bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
                  CL-POC-92
                </span>
              </div>
              <p className="text-[11px] text-slate-400 hidden sm:block">
                Coupled Chaotic Attractor & Galois-Field S-Box Encoding for Images & PDFs
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            {/* Algorithm Info Button */}
            <button
              id="view-algorithm-btn"
              type="button"
              onClick={() => setShowAlgoModal(true)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold bg-slate-800 hover:bg-slate-700 text-indigo-300 border border-slate-700 rounded-xl transition-colors cursor-pointer"
              title="Inspect novel cryptographic algorithm architecture"
            >
              <Cpu className="w-3.5 h-3.5" />
              <span className="hidden xs:inline">Algorithm Blueprint</span>
            </button>

            {/* Session History Toggle */}
            {sessionHistory.length > 0 && (
              <button
                id="toggle-history-btn"
                type="button"
                onClick={() => setShowHistory(!showHistory)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 rounded-xl transition-colors cursor-pointer"
              >
                <History className="w-3.5 h-3.5" />
                <span>History ({sessionHistory.length})</span>
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Main Content Area */}
      <main id="main-content" className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-6">
        
        {/* Navigation Tabs */}
        <div id="navigation-tabs" className="flex items-center justify-center">
          <div className="inline-flex p-1.5 bg-slate-900 border border-slate-800 rounded-2xl shadow-lg">
            <button
              id="tab-encrypt-btn"
              type="button"
              onClick={() => setActiveTab('encrypt')}
              className={`flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs sm:text-sm font-semibold transition-all cursor-pointer ${
                activeTab === 'encrypt'
                  ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/25'
                  : 'text-slate-400 hover:text-white hover:bg-slate-800/60'
              }`}
            >
              <Lock className="w-4 h-4" />
              <span>Encrypt Image / PDF</span>
            </button>

            <button
              id="tab-decrypt-btn"
              type="button"
              onClick={() => setActiveTab('decrypt')}
              className={`flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs sm:text-sm font-semibold transition-all cursor-pointer ${
                activeTab === 'decrypt'
                  ? 'bg-emerald-600 text-white shadow-md shadow-emerald-600/25'
                  : 'text-slate-400 hover:text-white hover:bg-slate-800/60'
              }`}
            >
              <Unlock className="w-4 h-4" />
              <span>Decrypt & Restore</span>
            </button>
          </div>
        </div>

        {/* Session History Drawer (Collapsible) */}
        {showHistory && sessionHistory.length > 0 && (
          <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-4 sm:p-5 shadow-xl animate-in fade-in duration-200">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-300 flex items-center gap-1.5">
                <History className="w-3.5 h-3.5 text-indigo-400" />
                <span>Recent Session Activity</span>
              </h3>
              <button
                type="button"
                onClick={() => setSessionHistory([])}
                className="text-xs text-slate-500 hover:text-rose-400 flex items-center gap-1 transition-colors cursor-pointer"
              >
                <Trash2 className="w-3 h-3" />
                <span>Clear</span>
              </button>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {sessionHistory.map((item) => (
                <div
                  key={item.id}
                  className="p-3 rounded-xl bg-slate-950 border border-slate-800/80 flex items-center justify-between gap-3 text-xs"
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-1.5">
                      <span
                        className={`text-[10px] font-mono px-1.5 py-0.5 rounded font-semibold uppercase ${
                          item.type === 'encrypt'
                            ? 'bg-indigo-500/20 text-indigo-300 border border-indigo-500/30'
                            : 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                        }`}
                      >
                        {item.type}
                      </span>
                      <span className="font-semibold text-white truncate">{item.fileName}</span>
                    </div>
                    <p className="text-[11px] text-slate-400 mt-1 truncate">
                      {item.charCount ? `${item.charCount.toLocaleString()} chars` : item.mimeType}
                    </p>
                  </div>

                  {item.cipherString && (
                    <button
                      type="button"
                      onClick={() => handleTransferToDecrypt(item.cipherString!)}
                      className="px-2.5 py-1 text-xs font-medium bg-slate-800 hover:bg-slate-700 text-indigo-300 rounded-lg transition-colors cursor-pointer flex-shrink-0"
                    >
                      Restore
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Active View */}
        {activeTab === 'encrypt' ? (
          <EncryptPanel
            onTransferToDecrypt={handleTransferToDecrypt}
            onEncryptedRecord={handleEncryptedRecord}
          />
        ) : (
          <DecryptPanel
            initialCipherString={transferCipher}
            initialPasskey={transferPasskey}
            onDecryptedRecord={handleDecryptedRecord}
          />
        )}

        {/* Cryptographic Guarantee Card */}
        <div className="rounded-2xl border border-slate-800/80 bg-slate-900/40 p-5 sm:p-6 text-slate-400 text-xs">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1">
              <h4 className="text-sm font-semibold text-slate-200 flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                <span>100% Client-Side Reversibility & Zero-Knowledge Architecture</span>
              </h4>
              <p className="text-slate-400 max-w-2xl leading-relaxed">
                All transformations take place in memory inside your browser. No file data, character strings, or images are ever transmitted to an external server. The output string contains the full self-contained encrypted payload with embedded cryptographic header, checksum verification, and dynamic reconstruction tables.
              </p>
            </div>
            <div className="flex-shrink-0">
              <button
                type="button"
                onClick={() => setShowAlgoModal(true)}
                className="text-xs text-indigo-400 hover:text-indigo-300 underline font-medium cursor-pointer"
              >
                Learn how the cipher works →
              </button>
            </div>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t border-slate-900 py-6 text-center text-xs text-slate-400">
        <p>Novel Cipher Vault • Chrono-Lattice Poly-Orbital Cipher (CL-POC-92) • Fully Reversible Image & PDF Encryption</p>
      </footer>

      {/* Algorithm Modal */}
      <AlgorithmModal
        isOpen={showAlgoModal}
        onClose={() => setShowAlgoModal(false)}
      />
    </div>
  );
}
