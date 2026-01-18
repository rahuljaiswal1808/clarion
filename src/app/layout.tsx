import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
    title: 'Clarion - AI Socratic Leadership Companion',
    description: 'An AI that helps leaders think clearly by asking better questions. Voice-first weekly reflection for engineering leaders.',
    keywords: ['leadership', 'reflection', 'AI', 'Socratic', 'coaching', 'engineering'],
};

export default function RootLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    return (
        <html lang="en" suppressHydrationWarning={true}>
            <body suppressHydrationWarning={true}>{children}</body>
        </html>
    );
}
