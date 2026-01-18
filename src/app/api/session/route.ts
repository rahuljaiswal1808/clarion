/**
 * Clarion - Session API Route
 * Handles session creation and retrieval
 */

import { NextRequest, NextResponse } from 'next/server';
import { createSession, getSession } from '@/lib/session';
import { GREETING_MESSAGE } from '@/lib/prompts';

export async function POST() {
    const session = createSession();

    return NextResponse.json({
        sessionId: session.id,
        greeting: GREETING_MESSAGE,
    });
}

export async function GET(request: NextRequest) {
    const sessionId = request.nextUrl.searchParams.get('sessionId');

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

    return NextResponse.json({
        sessionId: session.id,
        messages: session.messages,
        isActive: session.isActive,
    });
}
