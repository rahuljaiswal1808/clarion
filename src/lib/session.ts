/**
 * Clarion - Session Management
 * File-based session state to persist across API calls in Next.js dev mode
 */

import { v4 as uuidv4 } from 'uuid';
import { Message } from './llm';
import fs from 'fs';
import path from 'path';
import os from 'os';

export interface Session {
    id: string;
    createdAt: Date;
    messages: Message[];
    isActive: boolean;
}

// Persist sessions to a temp file
const SESSION_FILE = path.join(os.tmpdir(), 'clarion-sessions.json');

// Helper to load sessions from disk
function loadSessions(): Map<string, Session> {
    try {
        if (!fs.existsSync(SESSION_FILE)) {
            return new Map();
        }
        const data = fs.readFileSync(SESSION_FILE, 'utf-8');
        const parsed = JSON.parse(data, (key, value) => {
            if (key === 'createdAt') return new Date(value);
            return value;
        });

        // Convert array/object back to Map
        if (Array.isArray(parsed)) {
            return new Map(parsed); // If saved as entries array
        }
        // If saved as object (older version or simple object), convert to Map
        return new Map(Object.entries(parsed));
    } catch (error) {
        console.warn('Failed to load sessions, starting fresh:', error);
        return new Map();
    }
}

// Helper to save sessions to disk
function saveSessions(sessions: Map<string, Session>) {
    try {
        // Convert Map to Object for JSON stringify
        const obj = Object.fromEntries(sessions);
        fs.writeFileSync(SESSION_FILE, JSON.stringify(obj, null, 2));
    } catch (error) {
        console.error('Failed to save sessions:', error);
    }
}

/**
 * Create a new reflection session
 */
export function createSession(): Session {
    const sessions = loadSessions();
    const session: Session = {
        id: uuidv4(),
        createdAt: new Date(),
        messages: [],
        isActive: true,
    };

    sessions.set(session.id, session);
    saveSessions(sessions);
    return session;
}

/**
 * Get a session by ID
 */
export function getSession(sessionId: string): Session | undefined {
    const sessions = loadSessions();
    return sessions.get(sessionId);
}

/**
 * Add a message to a session
 */
export function addMessage(
    sessionId: string,
    role: 'user' | 'assistant',
    content: string
): Session | undefined {
    const sessions = loadSessions();
    const session = sessions.get(sessionId);
    if (!session) return undefined;

    session.messages.push({ role, content });
    saveSessions(sessions); // Persist update
    return session;
}

/**
 * End a session
 */
export function endSession(sessionId: string): Session | undefined {
    const sessions = loadSessions();
    const session = sessions.get(sessionId);
    if (!session) return undefined;

    session.isActive = false;
    saveSessions(sessions); // Persist update
    return session;
}

/**
 * Get conversation history for LLM calls
 */
export function getConversationHistory(sessionId: string): Message[] {
    const sessions = loadSessions();
    const session = sessions.get(sessionId);
    return session?.messages || [];
}
