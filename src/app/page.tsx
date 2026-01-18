'use client';

import { useRouter } from 'next/navigation';

export default function Home() {
    const router = useRouter();

    const handleStartReflection = async () => {
        try {
            // Create a new session
            const response = await fetch('/api/session', {
                method: 'POST',
            });

            if (!response.ok) {
                throw new Error('Failed to create session');
            }

            const { sessionId } = await response.json();

            // Navigate to session page
            router.push(`/session?id=${sessionId}`);
        } catch (error) {
            console.error('Error starting reflection:', error);
        }
    };

    return (
        <main className="landing">
            <h1 className="landing-logo">Clarion</h1>
            <p className="landing-tagline">
                An AI that helps leaders think clearly by asking better questions.
            </p>
            <p className="landing-description">
                Voice-first weekly reflection for engineering leaders.
                Take 10 minutes to gain clarity on your toughest decisions.
            </p>
            <button
                className="btn btn-primary"
                onClick={handleStartReflection}
            >
                <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M12 14c1.66 0 3-1.34 3-3V5c0-1.66-1.34-3-3-3S9 3.34 9 5v6c0 1.66 1.34 3 3 3z" />
                    <path d="M17 11c0 2.76-2.24 5-5 5s-5-2.24-5-5H5c0 3.53 2.61 6.43 6 6.92V21h2v-3.08c3.39-.49 6-3.39 6-6.92h-2z" />
                </svg>
                Start Reflection
            </button>
        </main>
    );
}
