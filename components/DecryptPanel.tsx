'use client';

import React, { useState, useEffect, useRef } from 'react';
import { 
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
  ShieldCheck, 
  ShieldAlert, 
  ZoomIn, 
  ZoomOut, 
  RotateCcw, 
  ExternalLink,
  UploadCloud,
  FileCheck,
  Maximize2
} from 'lucide-react';
import { 
  decryptCustomCipherToFile, 
  validateCipherFormat, 
  copyImageBlobToClipboard,
  DecryptResult,
  FileMetadataHeader
} from '@/lib/cipher-engine';

interface DecryptPanelProps {
  initialCipherString?: string;
  initialPasskey?: string;
  onDecryptedRecord?: (item: {
    id: string;
    fileName: string;
    mimeType: string;
    size: number;
    timestamp: number;
  }) => void;
}

export function DecryptPanel({ initialCipherString = '', initialPasskey = '', onDecryptedRecord }: DecryptPanelProps) {
  const [cipherInput, setCipherInput] = useState(initialCipherString);
  const [passkey, setPasskey] = useState(initialPasskey);
  const [showPasskey, setShowPasskey] = useState(false);
  const [isDecrypting, setIsDecrypting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [decryptResult, setDecryptResult] = useState<DecryptResult | null>(null);
  const [prevInitialCipher, setPrevInitialCipher] = useState(initialCipherString);
  const [prevInitialPasskey, setPrevInitialPasskey] = useState(initialPasskey);

  const [detectedHeader, setDetectedHeader] = useState<FileMetadataHeader | null>(() => {
    if (initialCipherString) {
      const res = validateCipherFormat(initialCipherString);
      return res.valid && res.header ? res.header : null;
    }
    return null;
  });

  if (initialCipherString !== prevInitialCipher) {
    setPrevInitialCipher(initialCipherString);
    setCipherInput(initialCipherString);
    if (initialCipherString) {
      const res = validateCipherFormat(initialCipherString);
      if (res.valid && res.header) {
        setDetectedHeader(res.header);
        setErrorMsg(null);
      }
    }
  }

  if (initialPasskey !== prevInitialPasskey) {
    setPrevInitialPasskey(initialPasskey);
    setPasskey(initialPasskey);
  }

  // Image zoom state
  const [imageZoom, setImageZoom] = useState(1);
  const [imageDims, setImageDims] = useState<{ width: number; height: number } | null>(null);
  const [copiedImage, setCopiedImage] = useState(false);
  const [copiedDataUrl, setCopiedDataUrl] = useState(false);
  const [pdfRenderError, setPdfRenderError] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);

  // Clean up object URL when component unmounts or result changes
  useEffect(() => {
    return () => {
      if (decryptResult?.objectUrl) {
        URL.revokeObjectURL(decryptResult.objectUrl);
      }
    };
  }, [decryptResult]);

  const validateInput = (text: string) => {
    if (!text.trim()) {
      setDetectedHeader(null);
      setErrorMsg(null);
      return;
    }
    const res = validateCipherFormat(text);
    if (res.valid && res.header) {
      setDetectedHeader(res.header);
      setErrorMsg(null);
    } else {
      setDetectedHeader(null);
      if (text.length > 50) {
        setErrorMsg(res.error || 'Invalid cipher format.');
      }
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const val = e.target.value;
    setCipherInput(val);
    validateInput(val);
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const text = event.target?.result as string;
      if (text) {
        setCipherInput(text);
        validateInput(text);
      }
    };
    reader.readAsText(file);
  };

  const handleDecrypt = async () => {
    if (!cipherInput.trim()) {
      setErrorMsg('Please paste a custom cipher character string.');
      return;
    }

    setIsDecrypting(true);
    setErrorMsg(null);

    try {
      const result = await decryptCustomCipherToFile(cipherInput, passkey.trim() || undefined);
      setDecryptResult(result);
      setImageZoom(1);
      setPdfRenderError(false);

      if (result.mimeType.startsWith('image/')) {
        const img = new Image();
        img.onload = () => {
          setImageDims({ width: img.naturalWidth, height: img.naturalHeight });
        };
        img.src = result.objectUrl;
      }

      onDecryptedRecord?.({
        id: Math.random().toString(36).substring(2, 9),
        fileName: result.fileName,
        mimeType: result.mimeType,
        size: result.size,
        timestamp: Date.now(),
      });
    } catch (err) {
      console.error('Decryption failed:', err);
      setErrorMsg((err as Error).message || 'Decryption failed.');
    } finally {
      setIsDecrypting(false);
    }
  };

  const handleDownloadRestored = () => {
    if (!decryptResult) return;
    const a = document.createElement('a');
    a.href = decryptResult.objectUrl;
    a.download = decryptResult.fileName;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  const handleCopyImageBitmap = async () => {
    if (!decryptResult) return;
    const success = await copyImageBlobToClipboard(decryptResult.blob);
    if (success) {
      setCopiedImage(true);
      setTimeout(() => setCopiedImage(false), 2500);
    } else {
      setErrorMsg('Direct bitmap clipboard copy is restricted in this browser context. You can use the "Copy Data URL" or "Download" option.');
    }
  };

  const handleCopyDataUrl = async () => {
    if (!decryptResult) return;
    const reader = new FileReader();
    reader.onloadend = async () => {
      const base64 = reader.result as string;
      try {
        await navigator.clipboard.writeText(base64);
        setCopiedDataUrl(true);
        setTimeout(() => setCopiedDataUrl(false), 2500);
      } catch (err) {
        console.error('Failed to copy Data URL:', err);
      }
    };
    reader.readAsDataURL(decryptResult.blob);
  };

  const formatFileSize = (bytes: number): string => {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
  };

  const isImage = decryptResult?.mimeType.startsWith('image/');
  const isPdf = decryptResult?.mimeType === 'application/pdf';

  return (
    <div id="decrypt-panel-container" className="space-y-6">
      {/* Input Section */}
      <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-6 sm:p-8 shadow-xl backdrop-blur-sm">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-4">
          <div>
            <h2 className="text-xl font-bold text-white tracking-tight flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-emerald-400" />
              <span>2. Decrypt & Restore File</span>
            </h2>
            <p className="text-xs sm:text-sm text-slate-400 mt-1">
              Paste your custom character string or upload a saved .cipher file to restore your file
            </p>
          </div>

          <div className="flex items-center gap-2">
            <input
              id="cipher-file-upload-input"
              ref={fileInputRef}
              type="file"
              accept=".cipher,.txt"
              className="hidden"
              onChange={handleFileUpload}
            />
            <button
              id="upload-cipher-file-btn"
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 rounded-lg transition-colors cursor-pointer"
            >
              <UploadCloud className="w-3.5 h-3.5 text-indigo-400" />
              <span>Load .cipher File</span>
            </button>
          </div>
        </div>

        {/* Textarea for String */}
        <div className="relative">
          <textarea
            id="cipher-input-textarea"
            rows={6}
            value={cipherInput}
            onChange={handleInputChange}
            placeholder="Paste your custom character string here (starts with §Ω-CHRONO-LATTICE-v1§ and ends with §/Ω§)..."
            className="w-full bg-slate-950 border border-slate-800 rounded-xl p-4 text-xs font-mono text-emerald-300 placeholder-slate-600 focus:outline-none focus:border-emerald-500/80 transition-colors"
          />

          {cipherInput && (
            <button
              type="button"
              onClick={() => {
                setCipherInput('');
                setDetectedHeader(null);
                setErrorMsg(null);
                setDecryptResult(null);
              }}
              className="absolute top-3 right-3 text-xs text-slate-500 hover:text-white bg-slate-900/90 px-2 py-1 rounded border border-slate-800 transition-colors cursor-pointer"
            >
              Clear
            </button>
          )}
        </div>

        {/* Live Format Detection Badge */}
        {detectedHeader && (
          <div className="mt-3 p-3 rounded-xl bg-emerald-950/30 border border-emerald-500/30 flex flex-wrap items-center justify-between gap-3 text-xs">
            <div className="flex items-center gap-2 text-emerald-300">
              <FileCheck className="w-4 h-4 text-emerald-400 flex-shrink-0" />
              <span>
                Detected Payload: <strong>{detectedHeader.name}</strong> ({formatFileSize(detectedHeader.size)})
              </span>
            </div>
            {detectedHeader.hasKey && (
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-amber-500/20 text-amber-300 border border-amber-500/30 font-semibold font-mono text-[11px]">
                <Lock className="w-3 h-3" /> Passkey Required
              </span>
            )}
          </div>
        )}

        {/* Passkey Input (if cipher has key or user wants to specify) */}
        {(detectedHeader?.hasKey || cipherInput.length > 50) && (
          <div className="mt-4 pt-4 border-t border-slate-800/80 max-w-md">
            <label htmlFor="decrypt-passkey-input" className="block text-xs font-semibold uppercase tracking-wider text-slate-300 mb-1.5 flex items-center gap-1.5">
              <Lock className="w-3.5 h-3.5 text-emerald-400" />
              <span>Secret Passkey</span>
              {detectedHeader?.hasKey && (
                <span className="text-[10px] text-amber-400 font-semibold">(Mandatory for this cipher)</span>
              )}
            </label>
            <div className="relative">
              <input
                id="decrypt-passkey-input"
                type={showPasskey ? 'text' : 'password'}
                value={passkey}
                onChange={(e) => setPasskey(e.target.value)}
                placeholder="Enter the secret passkey used during encryption"
                className="w-full bg-slate-950 border border-slate-700 rounded-xl px-4 py-2.5 pr-10 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500 transition-colors"
              />
              <button
                type="button"
                onClick={() => setShowPasskey(!showPasskey)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white transition-colors cursor-pointer"
                aria-label="Toggle passkey visibility"
              >
                {showPasskey ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>
        )}

        {/* Error notification */}
        {errorMsg && (
          <div className="mt-4 p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs flex items-center gap-2">
            <ShieldAlert className="w-4 h-4 flex-shrink-0 text-rose-400" />
            <span>{errorMsg}</span>
          </div>
        )}

        {/* Action Button */}
        <div className="mt-6">
          <button
            id="start-decrypt-btn"
            type="button"
            disabled={!cipherInput.trim() || isDecrypting}
            onClick={handleDecrypt}
            className={`w-full sm:w-auto px-6 py-3 rounded-xl font-semibold text-sm flex items-center justify-center gap-2 transition-all cursor-pointer ${
              !cipherInput.trim() || isDecrypting
                ? 'bg-slate-800 text-slate-500 cursor-not-allowed'
                : 'bg-emerald-600 hover:bg-emerald-500 text-white shadow-lg shadow-emerald-600/30'
            }`}
          >
            {isDecrypting ? (
              <>
                <RefreshCw className="w-4 h-4 animate-spin" />
                <span>Decrypting & Inverting Lattice...</span>
              </>
            ) : (
              <>
                <ShieldCheck className="w-4 h-4 text-emerald-200" />
                <span>Restore Original File & Preview</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Decrypted Restored Result Section */}
      {decryptResult && (
        <div 
          id="restored-file-card"
          className="bg-slate-900 border border-emerald-500/40 rounded-2xl p-6 sm:p-8 shadow-2xl animate-in fade-in slide-in-from-bottom-3 duration-300"
        >
          {/* Header Bar */}
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-6 border-b border-slate-800">
            <div className="flex items-center gap-3">
              <div className="p-3 rounded-xl bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
                {isImage ? <ImageIcon className="w-6 h-6" /> : <FileText className="w-6 h-6" />}
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-xs font-mono px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 font-semibold">
                    Byte-Perfect Match
                  </span>
                  <span className="text-xs text-slate-400 font-mono">
                    {decryptResult.mimeType}
                  </span>
                </div>
                <h3 className="text-lg font-bold text-white tracking-tight mt-1 truncate max-w-md">
                  {decryptResult.fileName}
                </h3>
                <p className="text-xs text-slate-400">
                  {formatFileSize(decryptResult.size)} • Restored in {decryptResult.durationMs} ms
                </p>
              </div>
            </div>

            {/* Main Action Buttons */}
            <div className="flex flex-wrap items-center gap-2">
              {/* If Image, copy image button */}
              {isImage && (
                <button
                  id="copy-restored-image-btn"
                  type="button"
                  onClick={handleCopyImageBitmap}
                  className={`inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-xl transition-all cursor-pointer ${
                    copiedImage
                      ? 'bg-emerald-600 text-white'
                      : 'bg-indigo-600 hover:bg-indigo-500 text-white shadow-md shadow-indigo-600/20'
                  }`}
                  title="Copy image directly to clipboard to paste anywhere"
                >
                  {copiedImage ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                  <span>{copiedImage ? 'Image Copied to Clipboard!' : 'Copy Image'}</span>
                </button>
              )}

              {/* Download Button */}
              <button
                id="download-restored-file-btn"
                type="button"
                onClick={handleDownloadRestored}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl shadow-md shadow-emerald-600/20 transition-all cursor-pointer"
              >
                <Download className="w-4 h-4" />
                <span>Download {isImage ? 'Image' : isPdf ? 'PDF' : 'File'}</span>
              </button>

              {/* Open in New Tab */}
              <a
                id="open-restored-new-tab-btn"
                href={decryptResult.objectUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 rounded-xl transition-colors cursor-pointer"
              >
                <ExternalLink className="w-3.5 h-3.5" />
                <span>New Tab</span>
              </a>

              {/* Secondary Copy Data URL for Image */}
              {isImage && (
                <button
                  id="copy-data-url-btn"
                  type="button"
                  onClick={handleCopyDataUrl}
                  className="inline-flex items-center gap-1 px-3 py-2 text-xs font-medium bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 rounded-xl transition-colors cursor-pointer"
                  title="Copy as Base64 Data URL"
                >
                  {copiedDataUrl ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>Data URL</span>
                </button>
              )}
            </div>
          </div>

          {/* Verification Status Banner */}
          <div className="my-4 p-3 rounded-xl bg-slate-950 border border-slate-800 flex flex-wrap items-center justify-between gap-2 text-xs font-mono">
            <div className="flex items-center gap-2 text-emerald-400">
              <ShieldCheck className="w-4 h-4 text-emerald-400" />
              <span>SHA-256 Checksum Verified: 100% Lossless</span>
            </div>
            <div className="text-slate-400 text-[11px] truncate max-w-md">
              Hash: <span className="text-slate-300">{decryptResult.sha256}</span>
            </div>
          </div>

          {/* PREVIEW CONTAINER */}
          <div className="mt-6">
            <div className="flex items-center justify-between mb-3">
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-300 flex items-center gap-1.5">
                <Maximize2 className="w-3.5 h-3.5 text-indigo-400" />
                <span>Full Restored File Preview</span>
                {imageDims && (
                  <span className="text-slate-400 font-mono text-[11px] font-normal">
                    ({imageDims.width} × {imageDims.height} px)
                  </span>
                )}
              </h4>

              {/* Zoom Controls for Image */}
              {isImage && (
                <div className="flex items-center gap-1 bg-slate-950 p-1 rounded-lg border border-slate-800">
                  <button
                    type="button"
                    onClick={() => setImageZoom((z) => Math.max(0.25, Number((z - 0.25).toFixed(2))))}
                    className="p-1.5 text-slate-400 hover:text-white rounded hover:bg-slate-800 transition-colors cursor-pointer"
                    title="Zoom Out"
                  >
                    <ZoomOut className="w-3.5 h-3.5" />
                  </button>
                  <span className="text-xs font-mono text-slate-300 px-2">
                    {Math.round(imageZoom * 100)}%
                  </span>
                  <button
                    type="button"
                    onClick={() => setImageZoom((z) => Math.min(4, Number((z + 0.25).toFixed(2))))}
                    className="p-1.5 text-slate-400 hover:text-white rounded hover:bg-slate-800 transition-colors cursor-pointer"
                    title="Zoom In"
                  >
                    <ZoomIn className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setImageZoom(1)}
                    className="p-1.5 text-slate-400 hover:text-white rounded hover:bg-slate-800 transition-colors cursor-pointer"
                    title="Reset Zoom"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                  </button>
                </div>
              )}
            </div>

            {/* PREVIEW RENDERING */}
            {isImage && (
              <div 
                className="relative w-full min-h-[360px] max-h-[640px] overflow-auto rounded-xl border border-slate-800 bg-slate-950 flex items-center justify-center p-4"
                style={{
                  backgroundImage: 'radial-gradient(rgba(255, 255, 255, 0.05) 1px, transparent 1px)',
                  backgroundSize: '16px 16px',
                }}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  id="restored-image-preview"
                  src={decryptResult.objectUrl}
                  alt={decryptResult.fileName}
                  className="rounded shadow-2xl transition-transform duration-150 ease-out object-contain"
                  style={{
                    transform: `scale(${imageZoom})`,
                    transformOrigin: 'center center',
                    maxWidth: imageZoom <= 1 ? '100%' : 'none',
                    maxHeight: imageZoom <= 1 ? '580px' : 'none',
                  }}
                />
              </div>
            )}

            {isPdf && (
              <div className="relative w-full h-[650px] rounded-xl border border-slate-800 bg-slate-950 overflow-hidden shadow-2xl">
                {!pdfRenderError ? (
                  <object
                    id="restored-pdf-preview"
                    data={`${decryptResult.objectUrl}#toolbar=1&navpanes=1`}
                    type="application/pdf"
                    className="w-full h-full"
                    onError={() => setPdfRenderError(true)}
                  >
                    {/* Fallback iframe */}
                    <iframe
                      src={`${decryptResult.objectUrl}#toolbar=1`}
                      className="w-full h-full border-0"
                      title={decryptResult.fileName}
                    />
                  </object>
                ) : (
                  <div className="flex flex-col items-center justify-center h-full p-6 text-center">
                    <FileText className="w-16 h-16 text-purple-400 mb-4" />
                    <h4 className="text-base font-semibold text-white mb-2">
                      PDF Restored Successfully!
                    </h4>
                    <p className="text-xs text-slate-400 max-w-md mb-4">
                      Your browser embedded PDF viewer could not render the iframe inline, but your document is completely intact.
                    </p>
                    <div className="flex items-center gap-3">
                      <button
                        type="button"
                        onClick={handleDownloadRestored}
                        className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold rounded-lg"
                      >
                        Download PDF
                      </button>
                      <a
                        href={decryptResult.objectUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold rounded-lg border border-slate-700"
                      >
                        Open in New Tab
                      </a>
                    </div>
                  </div>
                )}
              </div>
            )}

            {!isImage && !isPdf && (
              <div className="p-8 rounded-xl bg-slate-950 border border-slate-800 text-center">
                <FileText className="w-12 h-12 text-slate-500 mx-auto mb-3" />
                <p className="text-sm font-semibold text-white">{decryptResult.fileName}</p>
                <p className="text-xs text-slate-400 mt-1">Binary file ready for download</p>
                <button
                  type="button"
                  onClick={handleDownloadRestored}
                  className="mt-4 px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold rounded-lg"
                >
                  Download File
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
