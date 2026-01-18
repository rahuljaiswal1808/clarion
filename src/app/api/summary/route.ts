/**
 * Clarion - Summary API Route
 * Generates reflection summary at end of session
 */

import { NextRequest, NextResponse } from 'next/server';
import { generateSummary } from '@/lib/llm';
import { getSession, endSession, getConversationHistory } from '@/lib/session';

export async function POST(request: NextRequest) {
    try {
        const { sessionId } = await request.json();

        if (!sessionId) {
            return NextResponse.json(
                { error: 'Session ID required' },
                { status: 400 }
            );
        }

        const session = getSession(sessionId);

        if (!session) {
            return NextResponse.json(
                { error: 'Session not found' },
                { status: 404 }
            );
        }

        // Get conversation history
        const history = getConversationHistory(sessionId);

        if (history.length === 0) {
            return NextResponse.json(
                { error: 'No conversation to summarize' },
                { status: 400 }
            );
        }

        // Generate summary
        const summary = await generateSummary(history);

        // End the session
        endSession(sessionId);

        return NextResponse.json({
            summary,
            messageCount: history.length,
        });
    } catch (error) {
        console.error('Error generating summary:', error);
        return NextResponse.json(
            { error: 'Failed to generate summary' },
            { status: 500 }
        );
    }
}
