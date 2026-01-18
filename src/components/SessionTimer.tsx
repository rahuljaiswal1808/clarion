'use client';

import { useState, useEffect } from 'react';

interface SessionTimerProps {
    targetMinutes?: number;
    onTimeUp?: () => void;
    isRunning: boolean;
}

export default function SessionTimer({
    targetMinutes = 10,
    onTimeUp,
    isRunning,
}: SessionTimerProps) {
    const [elapsedSeconds, setElapsedSeconds] = useState(0);

    useEffect(() => {
        if (!isRunning) return;

        const interval = setInterval(() => {
            setElapsedSeconds((prev) => {
                const next = prev + 1;
                if (next >= targetMinutes * 60 && onTimeUp) {
                    onTimeUp();
                }
                return next;
            });
        }, 1000);

        return () => clearInterval(interval);
    }, [isRunning, targetMinutes, onTimeUp]);

    const minutes = Math.floor(elapsedSeconds / 60);
    const seconds = elapsedSeconds % 60;
    const progress = Math.min(elapsedSeconds / (targetMinutes * 60), 1);

    return (
        <div className="session-timer">
            <div className="timer-display">
                <span className="timer-time">
                    {String(minutes).padStart(2, '0')}:{String(seconds).padStart(2, '0')}
                </span>
                <span className="timer-target">/ {targetMinutes}:00</span>
            </div>
            <div className="timer-progress">
                <div
                    className="timer-progress-bar"
                    style={{ width: `${progress * 100}%` }}
                />
            </div>
        </div>
    );
}
