'use client';

interface Message {
    role: 'user' | 'assistant';
    content: string;
}

interface ConversationDisplayProps {
    messages: Message[];
    isLoading?: boolean;
    interimTranscript?: string;
}

export default function ConversationDisplay({
    messages,
    isLoading = false,
    interimTranscript = '',
}: ConversationDisplayProps) {
    return (
        <div className="conversation-display">
            {messages.length === 0 && !interimTranscript && (
                <div className="conversation-empty">
                    <p>Start speaking to begin your reflection...</p>
                </div>
            )}

            {messages.map((message, index) => (
                <div
                    key={index}
                    className={`message message--${message.role}`}
                >
                    <div className="message-label">
                        {message.role === 'user' ? 'You' : 'Clarion'}
                    </div>
                    <div className="message-content">
                        {message.content}
                    </div>
                </div>
            ))}

            {interimTranscript && (
                <div className="message message--user message--interim">
                    <div className="message-label">You</div>
                    <div className="message-content">
                        {interimTranscript}
                        <span className="typing-indicator">|</span>
                    </div>
                </div>
            )}

            {isLoading && (
                <div className="message message--assistant message--loading">
                    <div className="message-label">Clarion</div>
                    <div className="message-content">
                        <span className="thinking-dots">
                            <span>.</span><span>.</span><span>.</span>
                        </span>
                    </div>
                </div>
            )}
        </div>
    );
}
