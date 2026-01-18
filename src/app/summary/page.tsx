'use client';

import { useEffect, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { Suspense } from 'react';

function SummaryContent() {
    const router = useRouter();
    const searchParams = useSearchParams();
    const sessionId = searchParams.get('id');

    const [summary, setSummary] = useState('');
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        if (!sessionId) {
            router.push('/');
            return;
        }

        const generateSummary = async () => {
            try {
                const response = await fetch('/api/summary', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ sessionId }),
                });

                if (!response.ok) {
                    const data = await response.json();
                    throw new Error(data.error || 'Failed to generate summary');
                }

                const { summary } = await response.json();
                setSummary(summary);
            } catch (err) {
                setError(err instanceof Error ? err.message : 'An error occurred');
            } finally {
                setIsLoading(false);
            }
        };

        generateSummary();
    }, [sessionId, router]);

    const handleNewSession = () => {
        router.push('/');
    };

    if (isLoading) {
        return (
            <div className="loading">
                <div className="loading-spinner" />
                <p>Generating your reflection summary...</p>
            </div>
        );
    }

    if (error) {
        return (
            <main className="summary">
                <div className="summary-header">
                    <h1 className="summary-title">Something went wrong</h1>
                    <p className="summary-subtitle">{error}</p>
                </div>
                <div className="summary-actions">
                    <button className="btn btn-primary" onClick={handleNewSession}>
                        Start New Reflection
                    </button>
                </div>
            </main>
        );
    }

    // Parse markdown-style summary into HTML
    const formatSummary = (text: string) => {
        return text
            .replace(/## (.+)/g, '<h2>$1</h2>')
            .replace(/- (.+)/g, '<li>$1</li>')
            .replace(/(<li>[\s\S]*<\/li>)/g, '<ul>$1</ul>')
            .replace(/<\/ul>\s*<ul>/g, '')
            .replace(/\n\n/g, '</p><p>')
            .replace(/^(?!<)(.+)$/gm, (match) => {
                if (match.startsWith('<')) return match;
                return `<p>${match}</p>`;
            });
    };

    return (
        <main className="summary">
            <div className="summary-header">
                <h1 className="summary-title">Your Reflection Summary</h1>
                <p className="summary-subtitle">Here's what emerged from your session</p>
            </div>

            <div
                className="summary-content"
                dangerouslySetInnerHTML={{ __html: formatSummary(summary) }}
            />

            <div className="summary-actions">
                <button className="btn btn-primary" onClick={handleNewSession}>
                    Start New Reflection
                </button>
            </div>
        </main>
    );
}

export default function SummaryPage() {
    return (
        <Suspense fallback={
            <div className="loading">
                <div className="loading-spinner" />
                <p>Loading summary...</p>
            </div>
        }>
            <SummaryContent />
        </Suspense>
    );
}
