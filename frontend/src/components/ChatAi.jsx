import { useState, useRef, useEffect, useCallback } from "react";
import { useForm } from "react-hook-form";
import axiosClient from "../utils/axiosClient";
import { Send, User, Bot } from 'lucide-react'; 
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter';
import { solarizedlight } from 'react-syntax-highlighter/dist/cjs/styles/prism'; 

function ChatAi({ problem }) {
    const [messages, setMessages] = useState([
        { role: 'model', parts: [{ text: `Hello! I'm your expert DSA tutor for **${problem.title}**. How can I help you understand and solve this problem today? Feel free to ask for hints, code reviews, optimal solutions, or complexity analysis!` }] },
    ]);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState(null);

    const { register, handleSubmit, reset, watch, formState: { errors, isSubmitting } } = useForm();
    const messagesEndRef = useRef(null);
    const textareaRef = useRef(null); // Ref for textarea auto-resize
    const messageInputValue = watch("message"); // Watch the input value for auto-resize

    // Scroll to the latest message
    useEffect(() => {
        if (messagesEndRef.current) {
            messagesEndRef.current.scrollIntoView({ behavior: "smooth" });
        }
    }, [messages, isLoading]); // Scroll when messages change or loading state changes

    // Auto-resize textarea logic
    useEffect(() => {
        if (textareaRef.current) {
            textareaRef.current.style.height = 'auto'; // Reset height to recalculate
            textareaRef.current.style.height = `${textareaRef.current.scrollHeight}px`;
        }
    }, [messageInputValue]); // Re-run when the input value changes

    const onSubmit = useCallback(async (data) => {
        if (!data.message.trim()) { // Prevent sending empty or whitespace-only messages
            return;
        }

        setError(null);
        setIsLoading(true);

        const userMessage = { role: 'user', parts: [{ text: data.message }] };
        setMessages(prev => [...prev, userMessage]);
        reset(); // Clear input field immediately

        try {
            const formattedMessages = [...messages, userMessage].map(msg => ({
                role: msg.role,
                parts: msg.parts
            }));

            const response = await axiosClient.post("/ai/chat", {
                messages: formattedMessages,
                title: problem.title,
                description: problem.description,
                testCases: problem.visibleTestCases,
                startCode: problem.startCode
            });

            setMessages(prev => [...prev, {
                role: 'model',
                parts: [{ text: response.data.message }]
            }]);
        } catch (err) {
            console.error("API Error:", err);
            setError("Failed to get a response from the AI. Please try again.");
            setMessages(prev => [...prev, {
                role: 'model',
                parts: [{ text: "Oops! I encountered an error. Please try again or rephrase your question." }]
            }]);
        } finally {
            setIsLoading(false);
        }
    }, [messages, problem, reset, messageInputValue]); // Added messageInputValue as dependency for completeness

    const handleKeyDown = (event) => {
        if (event.key === 'Enter' && !event.shiftKey) {
            event.preventDefault(); // Prevent new line
            handleSubmit(onSubmit)(); // Submit the form
        }
        // If Shift+Enter, allow default behavior (new line)
    };

    // Custom renderer for ReactMarkdown to handle code blocks with syntax highlighting
    const components = {
        code({ node, inline, className, children, ...props }) {
            const match = /language-(\w+)/.exec(className || '');
            return !inline && match ? (
                <SyntaxHighlighter
                    style={solarizedlight} // Choose your preferred style
                    language={match[1]}
                    PreTag="div"
                    {...props}
                >
                    {String(children).replace(/\n$/, '')}
                </SyntaxHighlighter>
            ) : (
                <code className={className} {...props}>
                    {children}
                </code>
            );
        },
        // You can add more custom components here to style other Markdown elements
        // For example, to make headings inside chat bubbles look different:
        // h1: ({node, ...props}) => <h1 className="text-xl font-bold mb-2" {...props} />,
        // p: ({node, ...props}) => <p className="mb-1" {...props} />,
        // ul: ({node, ...props}) => <ul className="list-disc list-inside mb-1" {...props} />,
    };

    return (
        <div className="flex flex-col h-screen max-h-[80vh] min-h-[500px] bg-base-100 rounded-lg shadow-xl overflow-hidden">
            {/* Chat Header */}
            <div className="chat-header p-4 bg-base-200 text-base-content border-b border-base-300 flex items-center gap-3">
                <Bot size={24} className="text-secondary" />
                <h3 className="text-lg font-semibold grow">DSA Tutor</h3>
                {isLoading && (
                    <span className="text-sm text-gray-500 flex items-center">
                        AI is thinking
                        <span className="loading loading-dots loading-xs ml-2"></span> {/* DaisyUI dots loader */}
                    </span>
                )}
            </div>

            {/* Chat Messages Area */}
            <div className="flex-1 overflow-y-auto p-4 space-y-4 custom-scrollbar">
                {messages.map((msg, index) => (
                    <div
                        key={index}
                        className={`chat ${msg.role === "user" ? "chat-end" : "chat-start"}`}
                    >
                        {/* Avatar for AI messages */}
                        {msg.role === "model" && (
                            <div className="chat-image avatar">
                                <div className="w-10 rounded-full bg-base-300 p-2 flex items-center justify-center">
                                    <Bot size={20} className="text-accent" />
                                </div>
                            </div>
                        )}
                        <div className={`chat-bubble ${msg.role === "user" ? "bg-primary text-primary-content" : "bg-base-200 text-base-content"} max-w-lg wrap-break-word`}>
                            <ReactMarkdown
                                remarkPlugins={[remarkGfm]}
                                components={components}
                            >
                                {msg.parts[0].text}
                            </ReactMarkdown>
                        </div>
                        {/* Avatar for User messages */}
                        {msg.role === "user" && (
                            <div className="chat-image avatar">
                                <div className="w-10 rounded-full bg-primary-focus p-2 flex items-center justify-center">
                                    <User size={20} className="text-primary-content" />
                                </div>
                            </div>
                        )}
                    </div>
                ))}
                {/* Error message bubble */}
                {error && (
                    <div className="chat chat-start">
                         <div className="chat-image avatar">
                            <div className="w-10 rounded-full bg-error-content p-2 flex items-center justify-center">
                                <Bot size={20} className="text-error" /> {/* Using Bot icon for AI error */}
                            </div>
                        </div>
                        <div className="chat-bubble bg-error text-error-content">
                            {error}
                        </div>
                    </div>
                )}
                <div ref={messagesEndRef} />
            </div>

            {/* Chat Input Area */}
            <form
                onSubmit={handleSubmit(onSubmit)}
                className="sticky bottom-0 p-4 bg-base-100 border-t border-base-300 flex items-end" // Align items to end for textarea
            >
                <textarea
                    ref={textareaRef}
                    placeholder={isLoading ? "AI is typing..." : "Ask me anything about this problem..."}
                    className="textarea textarea-bordered flex-1 min-h-10 max-h-40 resize-none overflow-y-auto leading-tight" // min-h and max-h for controlled growth
                    {...register("message", { required: true, minLength: 1 })}
                    disabled={isLoading || isSubmitting}
                    autoFocus
                    onKeyDown={handleKeyDown}
                    rows={1} // Start with 1 row, let JS resize
                />
                <button
                    type="submit"
                    className="btn btn-primary ml-2 btn-md"
                    disabled={isLoading || isSubmitting || errors.message}
                >
                    {isLoading || isSubmitting ? (
                        <span className="loading loading-spinner loading-xs"></span>
                    ) : (
                        <Send size={20} />
                    )}
                </button>
            </form>
            {/* Error message for input */}
            {errors.message && <p className="text-error text-sm mt-1 px-4 pb-2">Message cannot be empty.</p>}
        </div>
    );
}

export default ChatAi;