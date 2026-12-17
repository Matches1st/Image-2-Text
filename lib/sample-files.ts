// Provides sample image and PDF generators for quick testing

export function createSampleImageFile(): File {
  const canvas = document.createElement('canvas');
  canvas.width = 1000;
  canvas.height = 700;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    // Fallback simple SVG
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="600" viewBox="0 0 800 600">
      <rect width="800" height="600" fill="#0f172a"/>
      <circle cx="400" cy="300" r="180" fill="none" stroke="#38bdf8" stroke-width="4"/>
      <text x="400" y="310" fill="#f8fafc" font-size="28" text-anchor="middle" font-family="sans-serif">Chrono-Lattice Cipher Test</text>
    </svg>`;
    const blob = new Blob([svg], { type: 'image/svg+xml' });
    return new File([blob], 'sample-orbital-cipher.svg', { type: 'image/svg+xml' });
  }

  // Draw rich cryptographic artwork
  const grad = ctx.createLinearGradient(0, 0, 1000, 700);
  grad.addColorStop(0, '#090d16');
  grad.addColorStop(0.5, '#111827');
  grad.addColorStop(1, '#0b132b');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 1000, 700);

  // Background subtle grid
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.05)';
  ctx.lineWidth = 1;
  for (let x = 0; x < 1000; x += 40) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, 700);
    ctx.stroke();
  }
  for (let y = 0; y < 700; y += 40) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(1000, y);
    ctx.stroke();
  }

  // Sacred geometry / cipher circles
  const cx = 500;
  const cy = 350;
  const radii = [240, 190, 140, 90, 45];
  
  ctx.strokeStyle = '#38bdf8';
  ctx.lineWidth = 2;

  radii.forEach((r, idx) => {
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.strokeStyle = idx % 2 === 0 ? 'rgba(56, 189, 248, 0.6)' : 'rgba(168, 85, 247, 0.6)';
    ctx.stroke();

    // Radial notches
    const count = 12 + idx * 6;
    for (let i = 0; i < count; i++) {
      const angle = (i * Math.PI * 2) / count;
      const x1 = cx + Math.cos(angle) * (r - 6);
      const y1 = cy + Math.sin(angle) * (r - 6);
      const x2 = cx + Math.cos(angle) * (r + 6);
      const y2 = cy + Math.sin(angle) * (r + 6);
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.lineTo(x2, y2);
      ctx.stroke();
    }
  });

  // Central emblem
  ctx.beginPath();
  ctx.arc(cx, cy, 25, 0, Math.PI * 2);
  ctx.fillStyle = '#6366f1';
  ctx.fill();
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 3;
  ctx.stroke();

  // Typography
  ctx.fillStyle = '#f8fafc';
  ctx.font = 'bold 32px system-ui, -apple-system, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('CHRONO-LATTICE CIPHER VAULT', cx, 90);

  ctx.fillStyle = '#94a3b8';
  ctx.font = '16px monospace';
  ctx.fillText('SAMPLE EMBEDDED HIGH-RES TEST ARTIFACT • 1000 × 700 px', cx, 125);

  ctx.fillStyle = '#38bdf8';
  ctx.font = '15px monospace';
  ctx.fillText('STATUS: VERIFIED SECURE & LOSSLESS', cx, 630);

  // Convert canvas to png blob
  const dataUrl = canvas.toDataURL('image/png');
  const byteString = atob(dataUrl.split(',')[1]);
  const ab = new ArrayBuffer(byteString.length);
  const ia = new Uint8Array(ab);
  for (let i = 0; i < byteString.length; i++) {
    ia[i] = byteString.charCodeAt(i);
  }
  const blob = new Blob([ab], { type: 'image/png' });
  return new File([blob], 'sample-orbital-cipher.png', { type: 'image/png' });
}

export function createSamplePdfFile(): File {
  // A clean, valid PDF-1.4 file format containing structured text
  const pdfContent = `%PDF-1.4
%âãÏÓ
1 0 obj
<<
  /Type /Catalog
  /Pages 2 0 R
>>
endobj
2 0 obj
<<
  /Type /Pages
  /Kids [3 0 R]
  /Count 1
>>
endobj
3 0 obj
<<
  /Type /Page
  /Parent 2 0 R
  /MediaBox [0 0 612 792]
  /Contents 4 0 R
  /Resources <<
    /Font <<
      /F1 5 0 R
      /F2 6 0 R
    >>
  >>
>>
endobj
4 0 obj
<<
  /Length 720
>>
stream
BT
/F1 24 Tf
50 720 Td
(CHRONO-LATTICE CIPHER :: CONFIDENTIAL SPECIFICATION) Tj
0 -40 Td
/F2 12 Tf
(Classification: Ultra-Secure Single-Session Quantum Chaos Lattice) Tj
0 -24 Td
(Generated Timestamp: ) Tj (2026-09-10 08:00 UTC) Tj
0 -36 Td
/F1 16 Tf
(1. Theoretical Cryptographic Blueprint) Tj
0 -22 Td
/F2 11 Tf
(This document verifies the end-to-end byte-for-byte lossless preservation) Tj
0 -16 Td
(of PDF file structures passing through the Chrono-Lattice Poly-Orbital Cipher.) Tj
0 -16 Td
(The algorithm employs coupled Chebyshev-Logistic chaotic attractors, non-linear) Tj
0 -16 Td
(dynamic Galois Field GF(2^8) S-Box synthesis, and 3-pass spiral diffusion.) Tj
0 -30 Td
/F1 16 Tf
(2. File Integrity Verification Protocol) Tj
0 -22 Td
/F2 11 Tf
(- Direct binary stream encoding into custom safe Base-91 typography.) Tj
0 -16 Td
(- Full embedded metadata restoration (MIME headers, timestamps, CRC checksum).) Tj
0 -16 Td
(- Integrated preview rendering with zero loss of vector paths or glyph tables.) Tj
0 -40 Td
/F2 10 Tf
(Notice: This PDF was dynamically generated to test file ciphering and restoration.) Tj
ET
endstream
endobj
5 0 obj
<<
  /Type /Font
  /Subtype /Type1
  /BaseFont /Helvetica-Bold
>>
endobj
6 0 obj
<<
  /Type /Font
  /Subtype /Type1
  /BaseFont /Helvetica
>>
endobj
xref
0 7
0000000000 65535 f 
0000000015 00000 n 
0000000068 00000 n 
0000000125 00000 n 
0000000282 00000 n 
0000001053 00000 n 
0000001124 00000 n 
trailer
<<
  /Size 7
  /Root 1 0 R
>>
startxref
1190
%%EOF`;

  const blob = new Blob([pdfContent], { type: 'application/pdf' });
  return new File([blob], 'chrono-lattice-verification-report.pdf', { type: 'application/pdf' });
}
