/**
 * Clarion - LLM Integration
 * Wrapper for OpenAI API calls with lazy initialization
 */

import OpenAI from 'openai';
import { SOCRATIC_SYSTEM_PROMPT, SUMMARY_SYSTEM_PROMPT } from './prompts';

// Lazy initialization to avoid errors during build
let openai: OpenAI | null = null;

function getOpenAI(): OpenAI {
    if (!openai) {
        openai = new OpenAI({
            apiKey: process.env.OPENAI_API_KEY,
        });
    }
    return openai;
}

export interface Message {
    role: 'user' | 'assistant' | 'system';
    content: string;
}

/**
 * Generate a Socratic response based on conversation history
 */
export async function generateSocraticResponse(
    conversationHistory: Message[],
    userInput: string
): Promise<string> {
    const messages: Message[] = [
        { role: 'system', content: SOCRATIC_SYSTEM_PROMPT },
        ...conversationHistory,
        { role: 'user', content: userInput },
    ];

    const response = await getOpenAI().chat.completions.create({
        model: 'gpt-4o',
        messages: messages,
        max_tokens: 150,
        temperature: 0.7,
    });

    return response.choices[0]?.message?.content || "What else is on your mind?";
}

/**
 * Generate a reflection summary from the full conversation
 */
export async function generateSummary(
    conversationHistory: Message[]
): Promise<string> {
    // Format conversation for summary
    const conversationText = conversationHistory
        .filter(m => m.role !== 'system')
        .map(m => `${m.role === 'user' ? 'Leader' : 'Clarion'}: ${m.content}`)
        .join('\n\n');

    const messages: Message[] = [
        { role: 'system', content: SUMMARY_SYSTEM_PROMPT },
        { role: 'user', content: `Here is the reflection session:\n\n${conversationText}\n\nGenerate the reflection summary.` },
    ];

    const response = await getOpenAI().chat.completions.create({
        model: 'gpt-4o',
        messages: messages,
        max_tokens: 500,
        temperature: 0.5,
    });

    return response.choices[0]?.message?.content || "Summary unavailable.";
}
