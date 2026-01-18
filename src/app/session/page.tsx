'use client';

import { useEffect, useState, useCallback, useRef } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { Suspense } from 'react';
import VoiceInput from '@/components/VoiceInput';
import ConversationDisplay from '@/components/ConversationDisplay';
import SessionTimer from '@/components/SessionTimer';

interface Message {
    role: 'user' | 'assistant';
    content: string;
}

function SessionContent() {
    const router = useRouter();
    const searchParams = useSearchParams();
    const sessionId = searchParams.get('id');

    const [messages, setMessages] = useState<Message[]>([]);
    const [isLoading, setIsLoading] = useState(false);
    const [inputText, setInputText] = useState('');
    const [interimTranscript, setInterimTranscript] = useState('');
    const [greeting, setGreeting] = useState('');
    const [isSessionActive, setIsSessionActive] = useState(true);

    const pendingTranscriptRef = useRef('');
    const debounceTimeoutRef = useRef<NodeJS.Timeout | null>(null);

    useEffect(() => {
        if (!sessionId) {
            router.push('/');
            return;
        }

        // Fetch initial greeting
        fetch(`/api/session?sessionId=${sessionId}`)
            .then(res => res.json())
            .then(data => {
                if (data.error) {
                    router.push('/');
                }
            })
            .catch(() => router.push('/'));

        setGreeting("What's on your mind? Describe the situation you're reflecting on.");
    }, [sessionId, router]);

    const sendMessage = useCallback(async (text: string) => {
        if (!sessionId || !text.trim() || isLoading) return;

        setIsLoading(true);
        setInterimTranscript('');

        try {
            const response = await fetch('/api/respond', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ sessionId, userInput: text.trim() }),
            });

            if (!response.ok) {
                const errorData = await response.json().catch(() => ({}));
                console.error('API Error:', {
                    status: response.status,
                    statusText: response.statusText,
                    data: errorData
                });
                throw new Error(`Failed to get response: ${response.status} ${response.statusText}`);
            }

            const { response: aiResponse } = await response.json();

            setMessages(prev => [
                ...prev,
                { role: 'user', content: text.trim() },
                { role: 'assistant', content: aiResponse },
            ]);
        } catch (error) {
            console.error('Error sending message:', error);
        } finally {
            setIsLoading(false);
        }
    }, [sessionId, isLoading]);

    const handleTranscript = useCallback((transcript: string) => {
        pendingTranscriptRef.current += ' ' + transcript;

        // Clear existing timeout
        if (debounceTimeoutRef.current) {
            clearTimeout(debounceTimeoutRef.current);
        }

        // Set new timeout - send after 1.5 seconds of silence
        debounceTimeoutRef.current = setTimeout(() => {
            const fullText = pendingTranscriptRef.current.trim();
            if (fullText) {
                sendMessage(fullText);
                pendingTranscriptRef.current = '';
                setInputText(''); // Clear text input if voice sent something
            }
        }, 1500);
    }, [sendMessage]);

    const handleInterimTranscript = useCallback((transcript: string) => {
        const combined = (pendingTranscriptRef.current + ' ' + transcript).trim();
        setInterimTranscript(combined);
    }, []);

    const handleEndSession = async () => {
        if (!sessionId) return;

        setIsSessionActive(false);
        router.push(`/summary?id=${sessionId}`);
    };

    if (!sessionId) {
        return (
            <div className="loading">
                <div className="loading-spinner" />
                <p>Loading...</p>
            </div>
        );
    }

    return (
        <main className="session">
            <header className="session-header">
                <h1 className="session-logo">Clarion</h1>
                <SessionTimer isRunning={isSessionActive} />
            </header>

            <div className="session-content">
                {messages.length === 0 && !interimTranscript && (
                    <div className="greeting">
                        <p className="greeting-message">{greeting}</p>
                    </div>
                )}

                <ConversationDisplay
                    messages={messages}
                    isLoading={isLoading}
                    interimTranscript={interimTranscript}
                />
            </div>

            <footer className="session-footer">
                <div className="chat-input-container">
                    <input
                        type="text"
                        className="chat-input"
                        placeholder="Type your reflection or use voice..."
                        value={interimTranscript || inputText}
                        onChange={(e) => setInputText(e.target.value)}
                        onKeyDown={(e) => {
                            if (e.key === 'Enter' && !e.shiftKey) {
                                e.preventDefault();
                                if (inputText.trim()) {
                                    sendMessage(inputText);
                                    setInputText('');
                                }
                            }
                        }}
                        disabled={isLoading || !isSessionActive}
                    />
                    <div className="voice-input-button-wrapper">
                        <VoiceInput
                            onTranscript={handleTranscript}
                            onInterimTranscript={handleInterimTranscript}
                            disabled={isLoading || !isSessionActive}
                        />
                    </div>
                </div>

                {messages.length >= 2 && (
                    <button
                        className="btn btn-secondary"
                        onClick={handleEndSession}
                    >
                        End Session & Get Summary
                    </button>
                )}
            </footer>
        </main>
    );
}

export default function SessionPage() {
    return (
        <Suspense fallback={
            <div className="loading">
                <div className="loading-spinner" />
                <p>Loading session...</p>
            </div>
        }>
            <SessionContent />
        </Suspense>
    );
}
