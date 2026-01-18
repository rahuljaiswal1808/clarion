/**
 * Clarion - Respond API Route
 * Generates Socratic responses to user input
 */

import { NextRequest, NextResponse } from 'next/server';
import { generateSocraticResponse } from '@/lib/llm';
import { getSession, addMessage, getConversationHistory } from '@/lib/session';

export async function POST(request: NextRequest) {
    try {
        const { sessionId, userInput } = await request.json();

        if (!sessionId || !userInput) {
            return NextResponse.json(
                { error: 'Session ID and user input required' },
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

        if (!session.isActive) {
            return NextResponse.json(
                { error: 'Session has ended' },
                { status: 400 }
            );
        }

        // Add user message to session
        addMessage(sessionId, 'user', userInput);

        // Get conversation history for context
        const history = getConversationHistory(sessionId);

        // Generate Socratic response
        const response = await generateSocraticResponse(
            history.slice(0, -1), // Exclude the message we just added
            userInput
        );

        // Add assistant response to session
        addMessage(sessionId, 'assistant', response);

        return NextResponse.json({
            response,
            messageCount: history.length + 1,
        });
    } catch (error) {
        console.error('Error generating response details:', {
            message: error instanceof Error ? error.message : 'Unknown error',
            name: error instanceof Error ? error.name : 'Unknown',
            stack: error instanceof Error ? error.stack : undefined,
            error
        });
        return NextResponse.json(
            { error: 'Failed to generate response' },
            { status: 500 }
        );
    }
}
