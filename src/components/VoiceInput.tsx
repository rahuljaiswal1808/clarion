'use client';

import { useState, useEffect, useCallback, useRef } from 'react';

interface VoiceInputProps {
    onTranscript: (transcript: string) => void;
    onInterimTranscript?: (transcript: string) => void;
    disabled?: boolean;
}

// Define a simple interface for our use case
interface SpeechRecognitionResult {
    isFinal: boolean;
    0: { transcript: string };
}

interface SpeechRecognitionEvent {
    resultIndex: number;
    results: {
        length: number;
        [index: number]: SpeechRecognitionResult;
    };
}

export default function VoiceInput({
    onTranscript,
    onInterimTranscript,
    disabled = false
}: VoiceInputProps) {
    const [isListening, setIsListening] = useState(false);
    const [isSupported, setIsSupported] = useState(true);
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const recognitionRef = useRef<any>(null);

    useEffect(() => {
        // Check for Web Speech API support
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const SpeechRecognitionAPI = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;

        if (!SpeechRecognitionAPI) {
            setIsSupported(false);
            return;
        }

        const recognition = new SpeechRecognitionAPI();
        recognition.continuous = true;
        recognition.interimResults = true;
        recognition.lang = 'en-US';

        recognition.onresult = (event: SpeechRecognitionEvent) => {
            let interimTranscript = '';
            let finalTranscript = '';

            for (let i = event.resultIndex; i < event.results.length; i++) {
                const result = event.results[i];
                const transcript = result[0].transcript;
                if (result.isFinal) {
                    finalTranscript += transcript;
                } else {
                    interimTranscript += transcript;
                }
            }

            if (interimTranscript && onInterimTranscript) {
                onInterimTranscript(interimTranscript);
            }

            if (finalTranscript) {
                onTranscript(finalTranscript);
            }
        };

        recognition.onerror = (event: { error: string }) => {
            console.error('Speech recognition error:', event.error);
            setIsListening(false);
        };

        recognition.onend = () => {
            setIsListening(false);
        };

        recognitionRef.current = recognition;

        return () => {
            recognition.stop();
        };
    }, [onTranscript, onInterimTranscript]);

    const toggleListening = useCallback(() => {
        if (!recognitionRef.current) return;

        if (isListening) {
            recognitionRef.current.stop();
            setIsListening(false);
        } else {
            recognitionRef.current.start();
            setIsListening(true);
        }
    }, [isListening]);

    if (!isSupported) {
        return (
            <div className="voice-input voice-input--unsupported">
                <p>Voice input not supported in this browser.</p>
                <p>Please use Chrome, Edge, or Safari.</p>
            </div>
        );
    }

    return (
        <button
            className={`voice-input-button ${isListening ? 'voice-input-button--active' : ''}`}
            onClick={toggleListening}
            disabled={disabled}
            aria-label={isListening ? 'Stop recording' : 'Start recording'}
        >
            <div className="voice-input-icon">
                {isListening ? (
                    <svg viewBox="0 0 24 24" fill="currentColor" className="icon-pulse">
                        <rect x="6" y="4" width="4" height="16" rx="2" />
                        <rect x="14" y="4" width="4" height="16" rx="2" />
                    </svg>
                ) : (
                    <svg viewBox="0 0 24 24" fill="currentColor">
                        <path d="M12 14c1.66 0 3-1.34 3-3V5c0-1.66-1.34-3-3-3S9 3.34 9 5v6c0 1.66 1.34 3 3 3z" />
                        <path d="M17 11c0 2.76-2.24 5-5 5s-5-2.24-5-5H5c0 3.53 2.61 6.43 6 6.92V21h2v-3.08c3.39-.49 6-3.39 6-6.92h-2z" />
                    </svg>
                )}
            </div>
            <span className="voice-input-label">
                {isListening ? 'Listening...' : 'Press to speak'}
            </span>
            {isListening && <div className="voice-input-pulse" />}
        </button>
    );
}
