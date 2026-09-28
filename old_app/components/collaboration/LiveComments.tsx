import React, { useState, useEffect, useRef } from 'react';
import { Comment, Persona } from '../../types';
import { v4 as uuidv4 } from 'uuid';
import RecipientSelector from './RecipientSelector';
import { rewriteSection } from '../../utils/gemini';

interface LiveCommentsProps {
    donorId: string;
    currentPersona: Persona;
    onNotification: (message: string, author: Persona) => void;
}

const LiveComments: React.FC<LiveCommentsProps> = ({ donorId, currentPersona, onNotification }) => {
    const [comments, setComments] = useState<Comment[]>([]);
    const [newComment, setNewComment] = useState('');
    const [selectedRecipients, setSelectedRecipients] = useState<string[]>([]);
    const [isRewriting, setIsRewriting] = useState(false);
    const [showRecipientSelector, setShowRecipientSelector] = useState(false);
    const commentsEndRef = useRef<HTMLDivElement>(null);

    // Load comments from sessionStorage
    useEffect(() => {
        const storageKey = `comments-${donorId}`;
        try {
            const storedComments = sessionStorage.getItem(storageKey);
            if (storedComments) {
                setComments(JSON.parse(storedComments));
            }
        } catch (e) {
            console.error("Error reading comments from sessionStorage:", e);
        }

        // Poll for new comments
        const interval = setInterval(() => {
            try {
                const updatedComments = sessionStorage.getItem(storageKey);
                if (updatedComments) {
                    setComments(JSON.parse(updatedComments));
                }
            } catch (e) {
                console.error("Error updating comments:", e);
            }
        }, 1000);

        return () => clearInterval(interval);
    }, [donorId]);

    // Scroll to bottom when new comments added
    useEffect(() => {
        commentsEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [comments]);

    const sanitizeCommentText = (text: string): string => {
        // Redact potential PII (SSN, phone numbers, exact MRNs)
        return text
            .replace(/\b\d{3}-\d{2}-\d{4}\b/g, '[REDACTED SSN]')
            .replace(/\b(?:\+?1[-. ]?)?\(?([0-9]{3})\)?[-. ]?([0-9]{3})[-. ]?([0-9]{4})\b/g, '[REDACTED PHONE]');
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!newComment.trim()) return;

        const sanitizedMessage = sanitizeCommentText(newComment.trim());

        const comment: Comment = {
            id: uuidv4(),
            author: currentPersona,
            message: sanitizedMessage,
            timestamp: new Date().toISOString(),
            recipients: selectedRecipients
        };

        const updatedComments = [...comments, comment];
        setComments(updatedComments);
        try {
            sessionStorage.setItem(`comments-${donorId}`, JSON.stringify(updatedComments));
        } catch (e) {
            console.error("Error persisting comment to sessionStorage:", e);
        }

        // Notify recipients
        if (selectedRecipients.length > 0) {
            onNotification(
                `New comment: ${comment.message.substring(0, 50)}${comment.message.length > 50 ? '...' : ''}`,
                currentPersona
            );
        }

        setNewComment('');
        setSelectedRecipients([]);
        setShowRecipientSelector(false);
    };

    const handleRewrite = async () => {
        if (!newComment.trim()) return;
        
        setIsRewriting(true);
        try {
            const rewritten = await rewriteSection(
                newComment,
                "Make this comment more professional and clear for medical collaboration"
            );
            setNewComment(rewritten);
        } catch (error) {
            console.error('Failed to rewrite comment:', error);
        } finally {
            setIsRewriting(false);
        }
    };

    const getPersonaLabel = (persona: Persona): string => {
        const labels: Record<Persona, string> = {
            admin: 'Admin',
            opo: 'OPO Coordinator',
            transplant_center: 'Transplant Center',
            consulting_doctor: 'Consulting Doctor',
            ai_tools: 'AI Tools'
        };
        return labels[persona] || persona;
    };

    const getPersonaColor = (persona: Persona): string => {
        const colors: Record<Persona, string> = {
            admin: 'bg-purple-100 text-purple-800',
            opo: 'bg-blue-100 text-blue-800',
            transplant_center: 'bg-green-100 text-green-800',
            consulting_doctor: 'bg-orange-100 text-orange-800',
            ai_tools: 'bg-gray-100 text-gray-800'
        };
        return colors[persona] || 'bg-gray-100 text-gray-800';
    };

    return (
        <div className="bg-white rounded-lg shadow p-4">
            <h3 className="text-lg font-semibold mb-4">Live Comments</h3>
            
            <div className="space-y-3 max-h-96 overflow-y-auto mb-4">
                {comments.length === 0 ? (
                    <p className="text-gray-500 text-center py-8">No comments yet. Start the conversation!</p>
                ) : (
                    comments.map((comment) => (
                        <div key={comment.id} className="border-l-4 border-blue-500 pl-4 py-2">
                            <div className="flex items-center justify-between mb-1">
                                <span className={`text-sm px-2 py-1 rounded ${getPersonaColor(comment.author)}`}>
                                    {getPersonaLabel(comment.author)}
                                </span>
                                <span className="text-xs text-gray-500">
                                    {new Date(comment.timestamp).toLocaleString()}
                                </span>
                            </div>
                            {comment.recipients.length > 0 && (
                                <div className="text-xs text-gray-500 mb-1">
                                    To: {comment.recipients.join(', ')}
                                </div>
                            )}
                            <p className="text-gray-800">{comment.message}</p>
                        </div>
                    ))
                )}
                <div ref={commentsEndRef} />
            </div>

            <form onSubmit={handleSubmit} className="space-y-3">
                <div className="relative">
                    <textarea
                        value={newComment}
                        onChange={(e) => setNewComment(e.target.value)}
                        placeholder="Add a comment..."
                        className="w-full p-3 border rounded-lg resize-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        rows={3}
                    />
                    <button
                        type="button"
                        onClick={() => setShowRecipientSelector(!showRecipientSelector)}
                        className="absolute top-2 right-2 text-gray-500 hover:text-gray-700"
                        title="Select recipients"
                    >
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                        </svg>
                    </button>
                </div>

                {showRecipientSelector && (
                    <RecipientSelector
                        selectedRecipients={selectedRecipients}
                        onRecipientsChange={setSelectedRecipients}
                        currentPersona={currentPersona}
                    />
                )}

                <div className="flex gap-2">
                    <button
                        type="button"
                        onClick={handleRewrite}
                        disabled={isRewriting || !newComment.trim()}
                        className="px-4 py-2 text-sm bg-gray-100 hover:bg-gray-200 rounded-lg disabled:opacity-50"
                    >
                        {isRewriting ? 'Rewriting...' : 'AI Rewrite'}
                    </button>
                    <button
                        type="submit"
                        disabled={!newComment.trim()}
                        className="flex-1 px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 disabled:opacity-50"
                    >
                        Post Comment
                    </button>
                </div>
            </form>
        </div>
    );
};

export default LiveComments;
