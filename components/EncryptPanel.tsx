'use client';

import React, { useState, useRef, useEffect } from 'react';
import { 
  Upload, 
  FileText, 
  ImageIcon, 
  Lock, 
  Eye, 
  EyeOff, 
  Copy, 
  Check, 
  Download, 
  Sparkles, 
  RefreshCw, 
  ArrowRight,
  ShieldAlert,
  FileCheck2,
  X
} from 'lucide-react';
import { 
  encryptFileToCustomCipher, 
  EncryptResult 
} from '@/lib/cipher-engine';
import { 
  createSampleImageFile, 
  createSamplePdfFile 
} from '@/lib/sample-files';

interface EncryptPanelProps {
  onTransferToDecrypt: (cipherString: string, passkey?: string) => void;
  onEncryptedRecord?: (item: {
    id: string;
    fileName: string;
    mimeType: string;
    cipherString: string;
    charCount: number;
    timestamp: number;
  }) => void;
}

export function EncryptPanel({ onTransferToDecrypt, onEncryptedRecord }: EncryptPanelProps) {
  const [file, setFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [imageDims, setImageDims] = useState<{ width: number; height: number } | null>(null);
  const [passkey, setPasskey] = useState('');
  const [showPasskey, setShowPasskey] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [isEncrypting, setIsEncrypting] = useState(false);
  const [progress, setProgress] = useState(0);
  const [progressStage, setProgressStage] = useState('');
  const [encryptResult, setEncryptResult] = useState<EncryptResult | null>(null);
  const [copied, setCopied] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);

  // Clean up preview object URL on unmount or file change
  useEffect(() => {
    return () => {
      if (previewUrl) {
        URL.revokeObjectURL(previewUrl);
      }
    };
  }, [previewUrl]);

  const handleSelectFile = (selectedFile: File) => {
    setErrorMsg(null);
    setEncryptResult(null);

    // Validate type (must be image or pdf)
    const isImage = selectedFile.type.startsWith('image/') || /\.(png|jpe?g|webp|gif|svg|bmp|ico)$/i.test(selectedFile.name);
    const isPdf = selectedFile.type === 'application/pdf' || /\.pdf$/i.test(selectedFile.name);

    if (!isImage && !isPdf) {
      setErrorMsg('Please select an Image (PNG, JPG, WEBP, GIF, SVG) or a PDF file.');
      return;
    }

    if (previewUrl) {
      URL.revokeObjectURL(previewUrl);
    }

    setFile(selectedFile);
    setImageDims(null);

    if (isImage) {
      const url = URL.createObjectURL(selectedFile);
      setPreviewUrl(url);

      const img = new Image();
      img.onload = () => {
        setImageDims({ width: img.naturalWidth, height: img.naturalHeight });
      };
      img.src = url;
    } else {
      setPreviewUrl(null);
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      handleSelectFile(e.dataTransfer.files[0]);
    }
  };

  const handleEncrypt = async () => {
    if (!file) return;

    setIsEncrypting(true);
    setProgress(0);
    setProgressStage('Initializing Chrono-Lattice transform...');
    setErrorMsg(null);

    try {
      const result = await encryptFileToCustomCipher(file, {
        passkey: passkey.trim() || undefined,
        onProgress: (p, stage) => {
          setProgress(p);
          setProgressStage(stage);
        },
      });

      setEncryptResult(result);
      onEncryptedRecord?.({
        id: Math.random().toString(36).substring(2, 9),
        fileName: file.name,
        mimeType: file.type || 'application/octet-stream',
        cipherString: result.cipherString,
        charCount: result.cipherString.length,
        timestamp: Date.now(),
      });
    } catch (err) {
      console.error('Encryption failed:', err);
      setErrorMsg(`Encryption error: ${(err as Error).message}`);
    } finally {
      setIsEncrypting(false);
    }
  };

  const handleCopyString = async () => {
    if (!encryptResult) return;
    try {
      await navigator.clipboard.writeText(encryptResult.cipherString);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch (err) {
      console.error('Failed to copy text:', err);
    }
  };

  const handleDownloadCipher = () => {
    if (!encryptResult || !file) return;
    const blob = new Blob([encryptResult.cipherString], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${file.name}.cipher`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleLoadSample = (type: 'image' | 'pdf') => {
    if (type === 'image') {
      const sample = createSampleImageFile();
      handleSelectFile(sample);
    } else {
      const sample = createSamplePdfFile();
      handleSelectFile(sample);
    }
  };

  const formatFileSize = (bytes: number): string => {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
  };

  return (
    <div id="encrypt-panel-container" className="space-y-6">
      {/* Upload Dropzone */}
      <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-6 sm:p-8 shadow-xl backdrop-blur-sm">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
          <div>
            <h2 className="text-xl font-bold text-white tracking-tight flex items-center gap-2">
              <Upload className="w-5 h-5 text-indigo-400" />
              <span>1. Select an Image or PDF</span>
            </h2>
            <p className="text-xs sm:text-sm text-slate-400 mt-1">
              Any PNG, JPG, WEBP, GIF, SVG, or PDF document of any size
            </p>
          </div>

          {/* Quick Sample Buttons */}
          <div className="flex items-center gap-2">
            <span className="text-xs text-slate-400 font-medium hidden md:inline">Quick Test:</span>
            <button
              id="load-sample-image-btn"
              type="button"
              onClick={() => handleLoadSample('image')}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-slate-800 hover:bg-slate-700 text-sky-300 border border-slate-700 rounded-lg transition-colors cursor-pointer"
            >
              <ImageIcon className="w-3.5 h-3.5" />
              <span>Sample Image</span>
            </button>
            <button
              id="load-sample-pdf-btn"
              type="button"
              onClick={() => handleLoadSample('pdf')}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-slate-800 hover:bg-slate-700 text-purple-300 border border-slate-700 rounded-lg transition-colors cursor-pointer"
            >
              <FileText className="w-3.5 h-3.5" />
              <span>Sample PDF</span>
            </button>
          </div>
        </div>

        {/* Drop Box */}
        <div
          id="dropzone-area"
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          onClick={() => fileInputRef.current?.click()}
          className={`relative border-2 border-dashed rounded-xl p-6 sm:p-8 transition-all cursor-pointer text-center ${
            isDragging
              ? 'border-indigo-500 bg-indigo-500/10'
              : file
              ? 'border-emerald-500/50 bg-emerald-950/10 hover:border-emerald-500'
              : 'border-slate-700 hover:border-indigo-500/80 bg-slate-950/50 hover:bg-slate-950'
          }`}
        >
          <input
            id="hidden-file-input"
            ref={fileInputRef}
            type="file"
            accept="image/*,application/pdf"
            className="hidden"
            onChange={(e) => {
              if (e.target.files && e.target.files.length > 0) {
                handleSelectFile(e.target.files[0]);
              }
            }}
          />

          {!file ? (
            <div className="flex flex-col items-center justify-center gap-3">
              <div className="p-3.5 rounded-2xl bg-indigo-600/10 border border-indigo-500/20 text-indigo-400">
                <Upload className="w-8 h-8" />
              </div>
              <div>
                <p className="text-base font-semibold text-white">
                  Drop your Image or PDF here, or <span className="text-indigo-400 underline">browse</span>
                </p>
                <p className="text-xs text-slate-400 mt-1">
                  Supported formats: PNG, JPG, JPEG, WEBP, GIF, SVG, and PDF
                </p>
              </div>
            </div>
          ) : (
            <div className="flex flex-col sm:flex-row items-center justify-between gap-4 text-left">
              <div className="flex items-center gap-4 w-full sm:w-auto">
                {/* Visual Thumbnail */}
                {previewUrl ? (
                  <div className="relative w-16 h-16 sm:w-20 sm:h-20 rounded-lg overflow-hidden border border-slate-700 bg-slate-950 flex-shrink-0">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={previewUrl}
                      alt="Uploaded preview"
                      className="w-full h-full object-cover"
                    />
                  </div>
                ) : (
                  <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-lg bg-purple-500/10 border border-purple-500/30 flex items-center justify-center flex-shrink-0 text-purple-400">
                    <FileText className="w-9 h-9" />
                  </div>
                )}

                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-mono px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 font-semibold">
                      Ready
                    </span>
                    <span className="text-xs text-slate-400 font-mono">
                      {file.type || 'file'}
                    </span>
                  </div>
                  <h3 className="text-sm sm:text-base font-semibold text-white truncate mt-1">
                    {file.name}
                  </h3>
                  <div className="flex flex-wrap items-center gap-3 text-xs text-slate-400 mt-1">
                    <span>{formatFileSize(file.size)}</span>
                    {imageDims && (
                      <>
                        <span>•</span>
                        <span>{imageDims.width} × {imageDims.height} px</span>
                      </>
                    )}
                  </div>
                </div>
              </div>

              <button
                id="remove-selected-file-btn"
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setFile(null);
                  if (previewUrl) URL.revokeObjectURL(previewUrl);
                  setPreviewUrl(null);
                  setEncryptResult(null);
                }}
                className="p-2 text-slate-400 hover:text-rose-400 rounded-lg hover:bg-slate-800 transition-colors"
                title="Choose different file"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          )}
        </div>

        {/* Optional Passphrase */}
        <div className="mt-6 pt-6 border-t border-slate-800">
          <div className="max-w-md">
            <label htmlFor="optional-passkey-input" className="block text-xs font-semibold uppercase tracking-wider text-slate-300 mb-1.5 flex items-center gap-1.5">
              <Lock className="w-3.5 h-3.5 text-indigo-400" />
              <span>Optional Secret Passkey</span>
              <span className="text-[10px] text-slate-500 lowercase font-normal">(leave blank for keyless auto-restore)</span>
            </label>
            <div className="relative">
              <input
                id="optional-passkey-input"
                type={showPasskey ? 'text' : 'password'}
                value={passkey}
                onChange={(e) => setPasskey(e.target.value)}
                placeholder="Optional passphrase to lock the cipher string"
                className="w-full bg-slate-950 border border-slate-700 rounded-xl px-4 py-2.5 pr-10 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500 transition-colors"
              />
              <button
                type="button"
                onClick={() => setShowPasskey(!showPasskey)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white transition-colors"
                aria-label="Toggle password visibility"
              >
                {showPasskey ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
            <p className="text-[11px] text-slate-500 mt-1">
              If set, anyone restoring the file will also need this exact passkey. If left blank, the cipher will be autonomous.
            </p>
          </div>
        </div>

        {/* Error notification */}
        {errorMsg && (
          <div className="mt-4 p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs flex items-center gap-2">
            <ShieldAlert className="w-4 h-4 flex-shrink-0 text-rose-400" />
            <span>{errorMsg}</span>
          </div>
        )}

        {/* Encrypt Action Button */}
        <div className="mt-6 flex flex-col sm:flex-row items-center gap-4">
          <button
            id="start-encrypt-btn"
            type="button"
            disabled={!file || isEncrypting}
            onClick={handleEncrypt}
            className={`w-full sm:w-auto px-6 py-3 rounded-xl font-semibold text-sm flex items-center justify-center gap-2 transition-all cursor-pointer ${
              !file || isEncrypting
                ? 'bg-slate-800 text-slate-500 cursor-not-allowed'
                : 'bg-indigo-600 hover:bg-indigo-500 text-white shadow-lg shadow-indigo-600/30'
            }`}
          >
            {isEncrypting ? (
              <>
                <RefreshCw className="w-4 h-4 animate-spin" />
                <span>Encrypting Binary Stream...</span>
              </>
            ) : (
              <>
                <Sparkles className="w-4 h-4 text-indigo-300" />
                <span>Generate Novel Cipher String</span>
              </>
            )}
          </button>

          {isEncrypting && (
            <div className="w-full flex-1">
              <div className="flex items-center justify-between text-xs text-slate-400 mb-1">
                <span className="truncate">{progressStage}</span>
                <span className="font-mono">{progress}%</span>
              </div>
              <div className="w-full h-1.5 bg-slate-800 rounded-full overflow-hidden">
                <div
                  className="h-full bg-indigo-500 transition-all duration-200 ease-out"
                  style={{ width: `${progress}%` }}
                />
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Generated String Result Section */}
      {encryptResult && (
        <div 
          id="cipher-result-card"
          className="bg-slate-900 border border-indigo-500/40 rounded-2xl p-6 sm:p-8 shadow-2xl animate-in fade-in slide-in-from-bottom-3 duration-300"
        >
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
            <div className="flex items-center gap-2.5">
              <div className="p-2 rounded-lg bg-indigo-500/20 text-indigo-400 border border-indigo-500/30">
                <FileCheck2 className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-lg font-bold text-white tracking-tight">
                  Novel Custom Cipher String
                </h3>
                <p className="text-xs text-slate-400">
                  Encoded using Chrono-Lattice Poly-Orbital Cipher (CL-POC-92)
                </p>
              </div>
            </div>

            {/* Quick Action Buttons */}
            <div className="flex flex-wrap items-center gap-2">
              <button
                id="copy-cipher-string-btn"
                type="button"
                onClick={handleCopyString}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-xl transition-all cursor-pointer ${
                  copied
                    ? 'bg-emerald-600 text-white'
                    : 'bg-indigo-600 hover:bg-indigo-500 text-white shadow-md shadow-indigo-600/20'
                }`}
              >
                {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                <span>{copied ? 'Copied to Clipboard!' : 'Copy String'}</span>
              </button>

              <button
                id="download-cipher-file-btn"
                type="button"
                onClick={handleDownloadCipher}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 rounded-xl transition-colors cursor-pointer"
              >
                <Download className="w-4 h-4" />
                <span>Save .cipher File</span>
              </button>

              <button
                id="send-to-decrypt-tab-btn"
                type="button"
                onClick={() => onTransferToDecrypt(encryptResult.cipherString, passkey)}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold bg-emerald-700 hover:bg-emerald-600 text-white rounded-xl transition-colors cursor-pointer"
              >
                <span>Test Restore File</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Metrics Row */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 my-4">
            <div className="p-3 rounded-xl bg-slate-950 border border-slate-800">
              <span className="text-[11px] text-slate-400 font-mono block">Cipher Length</span>
              <span className="text-base font-bold text-sky-400 font-mono">
                {encryptResult.metrics.cipherCharCount.toLocaleString()} chars
              </span>
            </div>
            <div className="p-3 rounded-xl bg-slate-950 border border-slate-800">
              <span className="text-[11px] text-slate-400 font-mono block">Shannon Entropy</span>
              <span className="text-base font-bold text-purple-400 font-mono">
                {encryptResult.metrics.entropyEstimate} / 8.00 bits
              </span>
            </div>
            <div className="p-3 rounded-xl bg-slate-950 border border-slate-800">
              <span className="text-[11px] text-slate-400 font-mono block">Original Payload</span>
              <span className="text-base font-bold text-emerald-400 font-mono">
                {formatFileSize(encryptResult.metrics.originalBytes)}
              </span>
            </div>
            <div className="p-3 rounded-xl bg-slate-950 border border-slate-800">
              <span className="text-[11px] text-slate-400 font-mono block">Speed</span>
              <span className="text-base font-bold text-amber-400 font-mono">
                {encryptResult.metrics.durationMs} ms
              </span>
            </div>
          </div>

          {/* Cipher Text Area Display */}
          <div className="relative mt-4">
            <textarea
              id="generated-cipher-textarea"
              readOnly
              value={encryptResult.cipherString}
              rows={8}
              className="w-full bg-slate-950 border border-slate-800 rounded-xl p-4 text-xs font-mono text-indigo-300 leading-relaxed focus:outline-none select-all selection:bg-indigo-500 selection:text-white"
            />
            <div className="absolute top-3 right-3 text-[10px] font-mono text-slate-500 bg-slate-900/80 px-2 py-1 rounded border border-slate-800 pointer-events-none">
              Safe Base-91 Stream
            </div>
          </div>

          {/* Technical Telemetry */}
          <div className="mt-4 pt-4 border-t border-slate-800/80 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-400 font-mono">
            <div className="truncate max-w-full">
              <span className="text-slate-400">Integrity Hash: </span>
              <span className="text-slate-300">{encryptResult.metrics.hash}</span>
            </div>
            <span className="text-emerald-400 flex items-center gap-1">
              <Check className="w-3.5 h-3.5" /> Fully Reversible & Lossless
            </span>
          </div>
        </div>
      )}
    </div>
  );
}
