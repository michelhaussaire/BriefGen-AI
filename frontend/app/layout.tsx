import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';

const inter = Inter({ subsets: ['latin'] });

export const metadata: Metadata = {
  title: 'BriefGen AI - Intelligent Document Analysis',
  description: 'AI-powered analysis of project briefs and RFPs. Upload your PDF documents and get instant insights on requirements, technology stack, and potential risks.',
  keywords: ['AI', 'document analysis', 'PDF', 'project brief', 'RFP', 'requirements analysis'],
  authors: [{ name: 'BriefGen AI Team' }],
  viewport: 'width=device-width, initial-scale=1',
};

/**
 * Root Layout Component
 * 
 * Provides the basic HTML structure and global styles for the application.
 * Includes proper metadata for SEO and accessibility.
 */
export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className={inter.className}>
        <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100">
          {children}
        </div>
      </body>
    </html>
  );
}
