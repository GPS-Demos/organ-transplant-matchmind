import React, { useState, useEffect, useRef, useMemo } from 'react';
import { v4 as uuidv4 } from 'uuid';
import { Comment, Persona } from '../../types';
import Card from '../Card';
import Section from '../Section';
import { rewriteComment } from '../../utils/gemini';
import { getPersonaInfo } from '../../utils/personaUtils';
import RecipientSelector from './RecipientSelector';

// FIX: Add type definitions for the non-standard SpeechRecognition API to ensure TypeScript compatibility.
interface SpeechRecognition {
    continuous: boolean;
    interimResults: boolean;
    lang: string;
    onresult: (event: any) => void;
    onend: () => void;
    onerror: (event: any) => void;
    start: () => void;
    stop: () => void;
}

declare global {
    interface Window {
        SpeechRecognition: { new(): SpeechRecognition };
        webkitSpeechRecognition: { new(): SpeechRecognition };
    }
}


interface LiveCommentsProps {
    donorId: string;
    currentUser: Persona;
    comments: Comment[];
    onNewComment: (comment: Comment) => void;
    typingUsers: Persona[];
    onTyping: (isTyping: boolean) => void;
    presentUsers: Persona[];
}

const CommentItem: React.FC<{ comment: Comment; isCurrentUser: boolean }> = ({ comment, isCurrentUser }) => {
    const { name, color, initial } = getPersonaInfo(comment.author);
    const alignClass = isCurrentUser ? 'items-end' : 'items-start';
    const bubbleClass = isCurrentUser ? 'bg-blue-600 text-white' : 'bg-gray-200 dark:bg-gray-700 text-gray-800 dark:text-gray-200';
    const time = new Date(comment.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

    const showRecipients = !(comment.recipients.length === 1 && comment.recipients[0] === 'All');
    const recipientsText = comment.recipients.join(', ');

    return (
        <div className={`flex flex-col ${alignClass} space-y-1`}>
            <div className="flex items-center space-x-2">
                 {!isCurrentUser && (
                    <div title={name} className={`w-6 h-6 rounded-full flex items-center justify-center text-white text-xs font-bold ${color}`}>{initial}</div>
                 )}
                <span className="text-xs text-gray-500 dark:text-gray-400">{name}, {time}</span>
            </div>
            {showRecipients && <p className="text-xs text-gray-400 dark:text-gray-500 max-w-md truncate" title={`To: ${recipientsText}`}>To: {recipientsText}</p>}
            <div className={`max-w-md p-3 rounded-lg ${bubbleClass}`}>
                <p className="text-sm whitespace-pre-wrap">{comment.message}</p>
            </div>
        </div>
    );
};


const LiveComments: React.FC<LiveCommentsProps> = ({ donorId, currentUser, comments, onNewComment, typingUsers, onTyping, presentUsers }) => {
    const [newMessage, setNewMessage] = useState('');
    const [selectedRecipients, setSelectedRecipients] = useState<string[]>(['All']);
    const commentsEndRef = useRef<HTMLDivElement>(null);
    const typingTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

    const [isListening, setIsListening] = useState(false);
    const [isEditing, setIsEditing] = useState(false);
    const recognitionRef = useRef<SpeechRecognition | null>(null);

    useEffect(() => {
        commentsEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [comments, typingUsers]);

    useEffect(() => {
        const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
        if (!SpeechRecognition) {
            console.warn('Speech recognition is not supported in this browser.');
            return;
        }

        const recognition = new SpeechRecognition();
        recognition.continuous = true;
        recognition.interimResults = true;
        recognition.lang = 'en-US';

        recognition.onresult = (event) => {
            let finalTranscript = '';
            for (let i = event.resultIndex; i < event.results.length; ++i) {
                if (event.results[i].isFinal) {
                    finalTranscript += event.results[i][0].transcript + ' ';
                }
            }
            if (finalTranscript) {
                setNewMessage(prev => (prev.trim() ? prev.trim() + ' ' : '') + finalTranscript.trim());
            }
        };

        recognition.onend = () => setIsListening(false);
        recognition.onerror = (event) => {
            console.error('Speech recognition error:', event.error);
            setIsListening(false);
        };

        recognitionRef.current = recognition;
        
        return () => {
            if (recognitionRef.current) {
                recognitionRef.current.stop();
            }
        }
    }, []);

    const handleToggleListen = () => {
        const recognition = recognitionRef.current;
        if (!recognition) {
            alert('Speech recognition is not available.');
            return;
        }

        if (isListening) {
            recognition.stop();
        } else {
            recognition.start();
            setIsListening(true);
        }
    };

    const handleTyping = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
        setNewMessage(e.target.value);
        
        onTyping(true);
        if (typingTimeoutRef.current) {
            clearTimeout(typingTimeoutRef.current);
        }
        typingTimeoutRef.current = setTimeout(() => {
            onTyping(false);
        }, 1500); // Consider user stopped typing after 1.5s
    };

    const sanitizeCommentText = (text: string): string => {
        return text
            .replace(/\b\d{3}-\d{2}-\d{4}\b/g, '[REDACTED SSN]')
            .replace(/\b(?:\+?1[-. ]?)?\(?([0-9]{3})\)?[-. ]?([0-9]{3})[-. ]?([0-9]{4})\b/g, '[REDACTED PHONE]');
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (newMessage.trim()) {
            const sanitized = sanitizeCommentText(newMessage.trim());
            const newComment: Comment = {
                id: uuidv4(),
                author: currentUser,
                message: sanitized,
                timestamp: new Date().toISOString(),
                recipients: selectedRecipients,
            };
            onNewComment(newComment);
            setNewMessage('');
            setSelectedRecipients(['All']);
            onTyping(false);
            if (typingTimeoutRef.current) clearTimeout(typingTimeoutRef.current);
        }
    };
    
    const handleAiEdit = async () => {
        if (!newMessage.trim() || isEditing) return;
        
        setIsEditing(true);
        try {
            const editedMessage = await rewriteComment(newMessage);
            setNewMessage(editedMessage);
        } catch (error) {
            console.error("Failed to edit comment with AI:", error);
            // Optionally, show an error to the user.
        } finally {
            setIsEditing(false);
        }
    };

    const typingText = useMemo(() => {
        if (typingUsers.length === 0) return null;
        if (typingUsers.length === 1) return `${getPersonaInfo(typingUsers[0]).name} is typing...`;
        if (typingUsers.length === 2) return `${getPersonaInfo(typingUsers[0]).name} and ${getPersonaInfo(typingUsers[1]).name} are typing...`;
        return 'Several people are typing...';
    }, [typingUsers]);

    return (
        <Card>
            <Section title="Live Collaboration & Comments">
                <div className="flex flex-col h-[60vh]">
                    <div className="flex-grow overflow-y-auto p-4 space-y-6 bg-gray-50 dark:bg-gray-800/50 rounded-t-lg border-x border-t border-gray-200 dark:border-gray-700">
                        {comments.map(comment => (
                            <CommentItem key={comment.id} comment={comment} isCurrentUser={comment.author === currentUser} />
                        ))}
                         <div ref={commentsEndRef} />
                    </div>
                    <div className="flex-shrink-0 p-2 border-x border-b border-gray-200 dark:border-gray-700 rounded-b-lg">
                        {typingText && <p className="text-xs text-gray-500 dark:text-gray-400 italic h-4 px-2">{typingText}</p>}
                        {!typingText && <div className="h-4"></div>}
                    </div>

                    <form onSubmit={handleSubmit} className="flex-shrink-0 p-4 border-t border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 rounded-b-lg">
                        <div className="flex items-start space-x-3">
                             <div title={getPersonaInfo(currentUser).name} className={`w-8 h-8 rounded-full flex-shrink-0 flex items-center justify-center text-white font-bold ${getPersonaInfo(currentUser).color}`}>{getPersonaInfo(currentUser).initial}</div>
                             <div className="relative w-full">
                                <RecipientSelector
                                    presentUsers={presentUsers}
                                    selectedRecipients={selectedRecipients}
                                    onChange={setSelectedRecipients}
                                />
                                <textarea
                                    value={newMessage}
                                    onChange={handleTyping}
                                    onKeyDown={(e) => {
                                        if (e.key === 'Enter' && !e.shiftKey) {
                                            e.preventDefault();
                                            handleSubmit(e);
                                        }
                                    }}
                                    placeholder={isListening ? 'Listening...' : "Type or dictate your comment..."}
                                    className="w-full p-2 pr-10 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 text-sm dark:bg-gray-700 dark:text-gray-100 mt-2"
                                    rows={3}
                                    disabled={isEditing}
                                />
                                <button
                                    type="button"
                                    onClick={handleToggleListen}
                                    className={`absolute top-10 right-2 p-1 rounded-full transition-colors ${isListening ? 'bg-red-500 text-white animate-pulse' : 'text-gray-500 hover:bg-gray-200 dark:text-gray-400 dark:hover:bg-gray-600'}`}
                                    aria-label={isListening ? 'Stop dictation' : 'Start dictation'}
                                    disabled={isEditing}
                                >
                                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                                        <path strokeLinecap="round" strokeLinejoin="round" d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z" />
                                    </svg>
                                </button>
                            </div>
                        </div>
                        <div className="flex justify-end items-center mt-2 space-x-3">
                            <button
                                type="button"
                                onClick={handleAiEdit}
                                disabled={!newMessage.trim() || isEditing}
                                className="inline-flex items-center justify-center px-3 py-1.5 border border-gray-300 dark:border-gray-600 text-sm font-medium rounded-md text-gray-700 dark:text-gray-200 bg-white dark:bg-gray-800 hover:bg-gray-50 dark:hover:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50"
                            >
                                {isEditing ? (
                                    <svg className="animate-spin -ml-1 mr-2 h-4 w-4" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>
                                ) : (
                                    <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 mr-2 text-purple-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2"><path strokeLinecap="round" strokeLinejoin="round" d="M5 3v4M3 5h4M6 17v4m-2-2h4m5-16l2.286 6.857L21 12l-5.714 2.143L13 21l-2.286-6.857L5 12l5.714-2.143L13 3z" /></svg>
                                )}
                                AI Edit
                            </button>
                            <button
                                type="submit"
                                disabled={!newMessage.trim() || isEditing}
                                className="px-4 py-2 bg-blue-600 text-white font-semibold rounded-md shadow-sm hover:bg-blue-700 disabled:bg-gray-400 dark:disabled:bg-gray-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
                            >
                                Send
                            </button>
                        </div>
                    </form>
                </div>
            </Section>
        </Card>
    );
};

export default LiveComments;
