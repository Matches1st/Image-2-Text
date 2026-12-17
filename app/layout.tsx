import type {Metadata} from 'next';
import './globals.css'; // Global styles

export const metadata: Metadata = {
  title: 'Novel Cipher Vault - Custom Image & PDF Encryption',
  description: 'Upload images or PDFs to generate a custom encrypted character string using a novel cryptographic algorithm, and decrypt it anytime to restore the original file with full preview, copy, and download.',
  openGraph: {
    title: 'Novel Cipher Vault - Custom Image & PDF Encryption',
    description: 'Upload images or PDFs to generate a custom encrypted character string using a novel cryptographic algorithm, and decrypt it anytime to restore the original file with full preview, copy, and download.',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Novel Cipher Vault - Custom Image & PDF Encryption',
    description: 'Upload images or PDFs to generate a custom encrypted character string using a novel cryptographic algorithm, and decrypt it anytime to restore the original file with full preview, copy, and download.',
  },
};

export default function RootLayout({children}: {children: React.ReactNode}) {
  return (
    <html lang="en">
      <body suppressHydrationWarning>{children}</body>
    </html>
  );
}
