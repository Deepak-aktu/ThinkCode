import React, { useState, useEffect, useRef, useCallback } from 'react';
import axiosClient from '../utils/axiosClient';
import { useParams, useNavigate } from 'react-router';

// Check for SpeechRecognition API compatibility
const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;

// Character limit constant
const MAX_MESSAGE_LENGTH = 1000;

const StartInterviewPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  
  // State
  const [interview, setInterview] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [userMessage, setUserMessage] = useState('');
  const [isSendingMessage, setIsSendingMessage] = useState(false);
  const [statusDetails, setStatusDetails] = useState({
    connection: false,
    recording: false,
    status: 'Idle',
    duration: 0,
    questionsCount: 0,
    currentMessageCount: 0,
    currentQuestionIndex: 0,
    currentQuestionText: 'N/A'
  });

  // Audio/Speech State
  const [isListening, setIsListening] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);

  // Refs
  const chatMessagesRef = useRef(null);
  const recognitionRef = useRef(null);
  const finalTranscriptRef = useRef("");
  const interimTranscriptRef = useRef("");
  const isMounted = useRef(true);

  // IMPORTANT: Refs to track live state inside Speech Recognition callbacks
  const interviewStatusRef = useRef(interview?.status);
  const isSpeakingRef = useRef(isSpeaking);
  const isListeningRef = useRef(isListening);

  // Sync refs with state
  useEffect(() => {
    interviewStatusRef.current = interview?.status;
    isSpeakingRef.current = isSpeaking;
    isListeningRef.current = isListening;
  }, [interview?.status, isSpeaking, isListening]);

  // Handle unmount cleanup
  useEffect(() => {
    isMounted.current = true;
    return () => {
      isMounted.current = false;
      window.speechSynthesis.cancel(); // Stop talking on unmount
      if (recognitionRef.current) {
        recognitionRef.current.abort();
      }
    };
  }, []);

  // Handle user message input
  const handleUserMessageChange = (e) => {
    const text = e.target.value;
    if (text.length <= MAX_MESSAGE_LENGTH) {
      setUserMessage(text);
    }
  };

  const handlePaste = (e) => {
    const pastedText = e.clipboardData.getData('text');
    if (pastedText.length > MAX_MESSAGE_LENGTH) {
      e.preventDefault();
      setError(`Pasted text is too long. Maximum ${MAX_MESSAGE_LENGTH} characters allowed.`);
    }
  };

  // ----------------------------------------------------------------------
  // CORE FUNCTIONS
  // ----------------------------------------------------------------------

  // 1. Text-to-Speech (TTS)
  const speakAIResponse = useCallback((text) => {
    if (!isMounted.current) return;
    if ('speechSynthesis' in window) {
      // Stop any current speech
      window.speechSynthesis.cancel();
      
      // Don't speak if interview is completed
      if (interviewStatusRef.current === 'completed') return;
      
      setIsSpeaking(true);
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = 'en-US';
      utterance.rate = 1;
      utterance.pitch = 1;

      // Voice selection logic
      const voices = window.speechSynthesis.getVoices();
      const setVoice = (availableVoices) => {
        const googleVoice = availableVoices.find(v => v.name.includes('Google') && v.lang === 'en-US');
        utterance.voice = googleVoice || availableVoices.find(v => v.lang === 'en-US') || availableVoices[0];
      };

      if (voices.length > 0) {
        setVoice(voices);
      } else {
        window.speechSynthesis.onvoiceschanged = () => {
          setVoice(window.speechSynthesis.getVoices());
        };
      }

      setStatusDetails(prev => ({ ...prev, recording: true }));
      
      utterance.onend = () => {
        if (!isMounted.current) return;
        console.log('🗣️ TTS finished.');
        setIsSpeaking(false);
        setStatusDetails(prev => ({ ...prev, recording: false }));
        
        // Auto-start listening after AI finishes (if still active)
        if (interviewStatusRef.current !== 'completed') {
           setTimeout(() => {
             if (!isListeningRef.current && !isSpeakingRef.current && interviewStatusRef.current !== 'completed') {
               startListening();
             }
           }, 500);
        }
      };
      
      utterance.onerror = () => {
        if (!isMounted.current) return;
        setIsSpeaking(false);
        setStatusDetails(prev => ({ ...prev, recording: false }));
      };

      window.speechSynthesis.speak(utterance);
    }
  }, []); 

  // 2. Send Message Logic
  const sendMessageRef = useRef(null);

  const sendMessage = async (message) => {
    const msgToSend = message?.trim() || userMessage.trim();
    
    // Validation
    if (msgToSend.length > MAX_MESSAGE_LENGTH) {
      setError(`Message too long. Max ${MAX_MESSAGE_LENGTH} chars.`);
      return;
    }
    
    const status = interviewStatusRef.current || 'pending';
    const shouldSend = (msgToSend.length > 0) || (status === 'pending' || status === 'scheduled');

    if (!shouldSend || isSendingMessage) return;
    
    setIsSendingMessage(true);
    setError(null);
    setUserMessage(''); // Clear input immediately

    // Optimistic UI update
    if (msgToSend) {
      setInterview(prev => ({
        ...prev,
        interviewHistory: [...(prev.interviewHistory || []), { 
          speaker: 'user', 
          message: msgToSend, 
          timestamp: new Date() 
        }]
      }));
    }

    try {
      const response = await axiosClient.post(`/api/interviews/${id}/start-chat`, {
        userMessage: msgToSend
      });
      
      if (!isMounted.current) return;

      setInterview(prev => ({ 
        ...prev, 
        interviewHistory: response.data.interviewHistory, 
        status: response.data.interviewStatus,
        currentQuestionIndex: response.data.statusDetails.currentQuestionIndex
      }));

      setStatusDetails(prev => ({
        ...prev,
        ...response.data.statusDetails,
        currentMessageCount: response.data.interviewHistory?.length || 0,
        status: response.data.interviewStatus
      }));

      // Speak result
      speakAIResponse(response.data.aiResponse);

    } catch (err) {
      console.error('Error sending message:', err);
      if (isMounted.current) {
        setError(err.response?.data?.message || 'Failed to send message.');
        // Revert optimistic update if failed
        if (msgToSend) {
            setInterview(prev => ({
                ...prev,
                interviewHistory: prev.interviewHistory.slice(0, -1)
            }));
            setUserMessage(msgToSend); 
        }
      }
    } finally {
      if (isMounted.current) setIsSendingMessage(false);
    }
  };
  
  useEffect(() => {
    sendMessageRef.current = sendMessage;
  }, [userMessage, isSendingMessage, id]); 

  // 3. Speech Control Wrappers
  const startListening = () => {
    if (interviewStatusRef.current === 'completed') return;
    try {
      if (recognitionRef.current && !isListeningRef.current) {
        recognitionRef.current.start();
      }
    } catch (err) {
      if (err.error !== 'not-allowed' && err.message?.indexOf('already started') === -1) {
          console.error(err);
      }
    }
  };

  const stopListening = () => {
    try {
      if (recognitionRef.current && isListeningRef.current) {
        recognitionRef.current.stop();
      }
    } catch (err) { console.error(err); }
  };

  const handleMicClick = () => {
    if (isSpeaking) {
      window.speechSynthesis.cancel();
      setIsSpeaking(false);
      setTimeout(startListening, 100);
    } else if (isListening) {
      stopListening();
    } else {
      startListening();
    }
  };

  // ----------------------------------------------------------------------
  // EFFECTS
  // ----------------------------------------------------------------------

  // Initialize Speech Recognition
  useEffect(() => {
    if (SpeechRecognition) {
      const rec = new SpeechRecognition();
      recognitionRef.current = rec;

      rec.continuous = false;
      rec.interimResults = true;
      rec.lang = 'en-US';

      rec.onstart = () => {
        if (!isMounted.current) return;
        console.log('🎙️ Started');
        setIsListening(true);
        finalTranscriptRef.current = "";
        interimTranscriptRef.current = "";
      };

      rec.onresult = (event) => {
        let interim = "";
        let finalSoFar = finalTranscriptRef.current || "";

        for (let i = event.resultIndex; i < event.results.length; ++i) {
          const result = event.results[i];
          const transcript = result[0].transcript;
          if (result.isFinal) {
            finalSoFar = (finalSoFar + " " + transcript).trim();
          } else {
            interim += transcript;
          }
        }

        finalTranscriptRef.current = finalSoFar;
        
        const display = (finalSoFar + " " + interim).trim();
        if (display.length <= MAX_MESSAGE_LENGTH && isMounted.current) {
          setUserMessage(display);
        }
      };

      rec.onend = () => {
        if (!isMounted.current) return;
        console.log('🎤 Ended');
        setIsListening(false);

        const finalText = finalTranscriptRef.current.trim();
        
        if (finalText.length > 0 && interviewStatusRef.current !== 'completed') {
            if (sendMessageRef.current) {
                sendMessageRef.current(finalText);
            }
        } else if (finalText.length > MAX_MESSAGE_LENGTH) {
            setError('Speech too long.');
        }

        finalTranscriptRef.current = "";
      };

      rec.onerror = (event) => {
        if (!isMounted.current) return;
        if (event.error !== 'no-speech') {
            console.error('Speech error:', event.error);
            setError(`Microphone error: ${event.error}`);
        }
        setIsListening(false);
      };

    } else {
      setError('Browser not supported for voice.');
    }
  }, []); 

  // Fetch Data
  useEffect(() => {
    const fetchDetails = async () => {
      try {
        const response = await axiosClient.get(`/api/interviews/${id}`);
        if(isMounted.current) {
            setInterview(response.data);
            setStatusDetails(prev => ({
                ...prev,
                connection: true,
                status: response.data.status,
                duration: response.data.duration,
                questionsCount: response.data.questions.length,
                currentQuestionIndex: response.data.currentQuestionIndex || 0,
                currentQuestionText: response.data.questions[response.data.currentQuestionIndex || 0]?.questionText || 'N/A',
                currentMessageCount: response.data.interviewHistory?.length || 0
            }));
        }
      } catch (err) {
        if(isMounted.current) setError('Failed to load interview.');
      } finally {
        if(isMounted.current) setLoading(false);
      }
    };
    if (id) fetchDetails();
  }, [id]);

  // Scroll to bottom
  useEffect(() => {
    const scrollToBottom = () => {
        if (chatMessagesRef.current) {
            chatMessagesRef.current.scrollTop = chatMessagesRef.current.scrollHeight;
        }
    };
    scrollToBottom();
    const timeoutId = setTimeout(scrollToBottom, 100);
    return () => clearTimeout(timeoutId);
  }, [interview?.interviewHistory, isSendingMessage, loading]); 

  const handleStartInterviewClick = async () => {
    if (interview.status === 'pending' || interview.status === 'scheduled') {
      await sendMessage('');
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      if (isListening) stopListening();
      sendMessage(userMessage);
    }
  };

  // ----------------------------------------------------------------------
  // RENDER
  // ----------------------------------------------------------------------

  if (loading) {
    return (
      <div className="min-h-screen bg-base-100 flex items-center justify-center p-6">
        <span className="loading loading-spinner loading-lg text-primary"></span>
      </div>
    );
  }

  if (error && !interview) {
    return (
      <div className="min-h-screen bg-base-100 flex items-center justify-center p-6">
        <div className="card bg-base-200 border border-red-500/30 p-8">
            <h3 className="text-red-500 font-bold mb-2">Error</h3>
            <p>{error}</p>
            <button onClick={() => navigate(-1)} className="btn btn-sm mt-4">Go Back</button>
        </div>
      </div>
    );
  }

  const isInterviewReadyToStart = interview?.status === 'pending' || interview?.status === 'scheduled';
  const isInterviewActive = interview?.status === 'in-progress' || interview?.status === 'started';
  const isInterviewCompleted = interview?.status === 'completed';

  const getBorderColor = () => {
    if (userMessage.length >= MAX_MESSAGE_LENGTH) return 'border-red-500';
    if (userMessage.length > MAX_MESSAGE_LENGTH * 0.8) return 'border-yellow-500';
    return 'border-[#D4AF37]/30';
  };

  return (
    <div className="min-h-screen bg-base-100 text-base-content font-sans">
      {/* Header */}
      <div className="bg-base-200 border-b border-[#D4AF37]/30 p-4">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <button 
            onClick={() => navigate(-1)} 
            className="flex items-center gap-2 text-[#D4AF37] hover:text-amber-700 text-sm font-medium transition-all"
          >
            ← Back to Interviews
          </button>
          
          <div className="text-center">
            <h1 className="text-xl font-bold text-base-content">{interview.jobPosition}</h1>
            <p className="text-base-content opacity-70 text-sm">{interview.interviewType}</p>
          </div>
          
          <div className="badge badge-outline text-[#D4AF37] border-[#D4AF37]">
            {interview.status?.toUpperCase()}
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto p-6">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          
          {/* Main Area */}
          <div className="lg:col-span-2 space-y-6">
            
            {/* Start Screen */}
            {isInterviewReadyToStart && (
              <div className="card bg-base-200 border border-[#D4AF37]/30 rounded-xl shadow-lg p-8 text-center">
                  <h2 className="text-2xl font-bold mb-4">Ready to Start?</h2>
                  <div className="grid grid-cols-2 gap-4 mb-6 text-left bg-base-300 p-4 rounded-lg">
                    <div><span className="opacity-70">Position:</span> <p className="font-bold">{interview.jobPosition}</p></div>
                    <div><span className="opacity-70">Duration:</span> <p className="font-bold">{interview.duration} min</p></div>
                  </div>
                  
                  <button 
                    onClick={handleStartInterviewClick} 
                    className="btn border-none bg-linear-to-r from-yellow-500 to-amber-600 text-black hover:scale-105 w-full max-w-md mx-auto text-lg"
                  >
                    Start Interview
                  </button>
                  
                  <button onClick={handleMicClick} className="btn btn-ghost mt-4">
                     {isListening ? 'Stop Mic Test' : 'Test Microphone'}
                  </button>
              </div>
            )}

            {/* Active Interview Area */}
            {(isInterviewActive || isInterviewCompleted) && (
              <div className="space-y-6">
                
                {/* Chat History */}
                <div className="card bg-base-200 border border-[#D4AF37]/30 rounded-xl h-[500px] flex flex-col">
                    <div className="p-4 border-b border-base-300 font-semibold flex gap-2">
                        <span>Interview</span> Conversation
                    </div>
                    <div className="flex-1 overflow-y-auto p-4 space-y-4 scroll-smooth" ref={chatMessagesRef}>
                        {interview.interviewHistory?.map((msg, i) => (
                            <div key={i} className={`flex flex-col ${msg.speaker === 'user' ? 'items-end' : 'items-start'}`}>
                                <div className={`flex items-end gap-3 max-w-[85%] ${msg.speaker === 'user' ? 'flex-row-reverse' : 'flex-row'}`}>
                                  
                                  {/* Avatar Icon */}
                                  <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 border ${
                                    msg.speaker === 'user' 
                                      ? 'bg-blue-600 border-blue-500' 
                                      : 'bg-[#D4AF37] border-yellow-600'
                                  }`}>
                                    {msg.speaker === 'user' ? (
                                      // User Icon (Person)
                                      <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-white">
                                        <path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"/>
                                        <circle cx="12" cy="7" r="4"/>
                                      </svg>
                                    ) : (
                                      // NEW AI Icon (Robot Head)
                                      <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-black">
                                        <rect width="18" height="10" x="3" y="11" rx="2" />
                                        <circle cx="12" cy="5" r="2" />
                                        <path d="M12 7v4" />
                                        <line x1="8" x2="8.01" y1="16" y2="16" />
                                        <line x1="16" x2="16.01" y1="16" y2="16" />
                                      </svg>
                                    )}
                                  </div>

                                  {/* Message Bubble */}
                                  <div className={`rounded-2xl p-3 ${
                                      msg.speaker === 'user' 
                                      ? 'bg-blue-600/20 border border-blue-500/30 rounded-tr-none' 
                                      : 'bg-base-300 border border-base-content/10 rounded-tl-none'
                                  }`}>
                                      <p className="text-sm">{msg.message}</p>
                                  </div>
                                </div>

                                <span className="text-[10px] opacity-50 mt-1 px-1">
                                    {msg.speaker === 'ai' ? 'AI Interviewer' : 'You'} • {new Date(msg.timestamp).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                                </span>
                            </div>
                        ))}
                        {isSendingMessage && (
                            <div className="flex items-end justify-end gap-2 text-xs opacity-50">
                                <span className="loading loading-dots loading-xs"></span> Sending...
                            </div>
                        )}
                    </div>
                </div>

                {/* Input Area */}
                {!isInterviewCompleted && (
                  <div className="card bg-base-200 border border-[#D4AF37]/30 p-4">
                     <div className="relative">
                        <textarea
                            value={userMessage}
                            onChange={handleUserMessageChange}
                            onKeyPress={handleKeyPress}
                            onPaste={handlePaste}
                            placeholder={isListening ? '🎤 Listening... Speak now!' : 'Type your answer or click mic to speak...'}
                            rows="3"
                            className={`textarea w-full text-base pr-20 ${getBorderColor()} focus:outline-none focus:border-[#D4AF37]`}
                            disabled={isSendingMessage}
                        />
                        <div className="absolute right-2 bottom-2 text-xs opacity-50">
                            {userMessage.length}/{MAX_MESSAGE_LENGTH}
                        </div>
                     </div>

                     <div className="flex justify-between items-center mt-3">
                        <div className="text-xs opacity-60">
                           {isSpeaking ? '🔊 AI is speaking (Click mic to interrupt)' : 'Ready for input'}
                        </div>
                        <div className="flex gap-2">
                            {/* Mic Button */}
                            <button
                              onClick={handleMicClick}
                              className={`btn btn-circle ${
                                isListening ? 'btn-error animate-pulse' : 
                                isSpeaking ? 'btn-warning' : 'btn-neutral'
                              }`}
                              title={isSpeaking ? "Interrupt AI" : "Toggle Mic"}
                            >
                               {isListening ? (
                                   <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 10a1 1 0 011-1h4a1 1 0 011 1v4a1 1 0 01-1 1h-4a1 1 0 01-1-1v-4z" /></svg>
                               ) : (
                                   <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z" /></svg>
                               )}
                            </button>

                            {/* Send Button */}
                            <button 
                               onClick={() => sendMessage(userMessage)}
                               disabled={!userMessage.trim() || isSendingMessage}
                               className="btn bg-linear-to-r from-yellow-500 to-amber-600 border-none text-black px-6"
                            >
                                Send
                            </button>
                        </div>
                     </div>
                  </div>
                )}
                
                {/* Completed State */}
                {isInterviewCompleted && (
                    <div className="alert alert-success bg-linear-to-r from-green-500/10 to-emerald-500/10 border-green-500/30">
                        <div>
                            <h3 className="font-bold text-green-500">Interview Completed!</h3>
                            <div className="text-xs">Great job. Check your results below.</div>
                        </div>
                        <button onClick={() => navigate(`/interview-details/${id}`)} className="btn btn-sm btn-success">View Feedback</button>
                    </div>
                )}
              </div>
            )}
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
             <div className="card bg-base-200 border border-[#D4AF37]/30 p-6">
                <h3 className="font-bold mb-4 flex items-center gap-2">Status</h3>
                <div className="space-y-2 text-sm">
                   <div className="flex justify-between"><span>Status:</span> <span className="font-mono">{interview.status}</span></div>
                   <div className="flex justify-between"><span>Progress:</span> <span>{statusDetails.currentQuestionIndex + 1}/{statusDetails.questionsCount}</span></div>
                   <div className="flex justify-between"><span>AI Speaking:</span> <span className={isSpeaking ? "text-green-500" : "text-gray-500"}>{isSpeaking ? "Yes" : "No"}</span></div>
                   <div className="flex justify-between"><span>Listening:</span> <span className={isListening ? "text-red-500 animate-pulse" : "text-gray-500"}>{isListening ? "Yes" : "No"}</span></div>
                </div>
             </div>

             {(isInterviewActive || isInterviewCompleted) && (
                 <div className="card bg-base-200 border border-[#D4AF37]/30 p-6">
                    <h3 className="font-bold mb-2">Current Question</h3>
                    <div className="bg-base-300 p-3 rounded-lg text-sm italic border-l-4 border-amber-500">
                        {statusDetails.currentQuestionText}
                    </div>
                 </div>
             )}
          </div>

        </div>
      </div>
    </div>
  );
};

export default StartInterviewPage;