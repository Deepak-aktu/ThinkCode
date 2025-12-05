const express = require('express');
const router = express.Router();
const Interview = require('../models/Interview');

const { GoogleGenerativeAI } = require('@google/generative-ai');
const userMiddleware = require("../middleware/userMiddleware");


const genAI = new GoogleGenerativeAI(process.env.GEMINI_KEY);
const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });


function cleanAndParseAIResponse(text) {
  try {
    console.log('Raw AI response:', text);
    
    
    let cleanedText = text.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();
    

    const jsonMatch = cleanedText.match(/\[[\s\S]*\]/);
    if (jsonMatch) {
      cleanedText = jsonMatch[0];
    }
    
    
    const parsed = JSON.parse(cleanedText);
    
    
    if (!Array.isArray(parsed)) {
      throw new Error('AI response is not an array');
    }
    
   
    const validatedQuestions = parsed.map((q, index) => ({
      questionText: q.questionText || `Question ${index + 1}`,
      topic: q.topic || 'General',
      difficulty: q.difficulty || 'Medium'
    }));
    
    return validatedQuestions;
  } catch (parseError) {
    console.error('Error parsing AI response:', parseError);
    
    
    return getFallbackQuestions();
  }
}

// Fallback questions in case AI fails
function getFallbackQuestions() {
  return [
    {
      questionText: "Explain the purpose and common use cases for useState and useEffect hooks in React.",
      topic: "React Hooks",
      difficulty: "Medium"
    },
    {
      questionText: "How do you optimize performance in React applications?",
      topic: "Performance",
      difficulty: "Medium"
    },
    {
      questionText: "What are the different ways to manage state in React?",
      topic: "State Management",
      difficulty: "Medium"
    },
    {
      questionText: "Explain the component lifecycle in React.",
      topic: "React Fundamentals",
      difficulty: "Medium"
    },
    {
      questionText: "How do you handle forms in React?",
      topic: "Forms",
      difficulty: "Medium"
    }
  ];
}

// POST /api/interviews - Create a new interview and generate questions
router.post('/', userMiddleware, async (req, res) => {
  try {
    const { jobPosition, companyName, jobDescription, interviewType, duration, difficulty } = req.body;

    // Basic validation
    if (!jobPosition || !interviewType || !duration || !difficulty || !jobDescription) {
      return res.status(400).json({ message: 'Please provide all required interview details.' });
    }

    // --- AI Question Generation Logic ---
    let generatedQuestions = [];
    try {
      const prompt = `Generate exactly 5-7 interview questions for a ${difficulty} level ${jobPosition} role for a ${interviewType} interview at ${companyName || 'a company'}. The interview should last approximately ${duration} minutes. Focus on questions relevant to the following job description: "${jobDescription}".

IMPORTANT: Return ONLY a valid JSON array without any markdown formatting. Each object in the array should have:
- "questionText": the actual question
- "topic": the category/topic
- "difficulty": the difficulty level

Example format:
[
  {
    "questionText": "What is React?",
    "topic": "React Fundamentals",
    "difficulty": "Easy"
  }
]

Do not include any other text, explanations, or markdown code blocks.`;

      console.log('Sending prompt to Gemini...');
      const result = await model.generateContent(prompt);
      const response = await result.response;
      const text = response.text();

      console.log('Gemini raw response received');
      generatedQuestions = cleanAndParseAIResponse(text);

      console.log('Successfully parsed questions:', generatedQuestions.length);

    } catch (aiError) {
      console.error('Error generating questions with AI:', aiError);
      // Use fallback questions
      generatedQuestions = getFallbackQuestions();
      console.log('Using fallback questions');
    }
    // --- End AI Question Generation Logic ---

    const newInterview = new Interview({
      userId: req.result._id,
      jobPosition,
      companyName,
      jobDescription,
      interviewType,
      duration,
      difficulty,
      questions: generatedQuestions,
      status: 'scheduled',
      currentQuestionIndex: 0, // Initialize to 0
      interviewHistory: [] // Initialize empty history
    });

    await newInterview.save();
    
    res.status(201).json({
      message: 'Interview created successfully',
      interview: newInterview
    });
    
  } catch (error) {
    console.error('Server error creating interview:', error);
    res.status(500).json({ 
      message: 'Server error while creating interview.', 
      error: error.message 
    });
  }
});

// GET /api/interviews - Get all interviews for the authenticated user
router.get('/', userMiddleware, async (req, res) => {
  try {
    const interviews = await Interview.find({ userId: req.result._id }).sort({ createdAt: -1 });
    res.status(200).json(interviews);
  } catch (error) {
    console.error('Error fetching interviews:', error);
    res.status(500).json({ message: 'Server error while fetching interviews.', error: error.message });
  }
});

// GET /api/interviews/:id - Get a single interview by ID
router.get('/:id', userMiddleware, async (req, res) => {
  try {
    const interview = await Interview.findOne({ _id: req.params.id, userId: req.result._id });

    if (!interview) {
      return res.status(404).json({ message: 'Interview not found or you do not have permission to view it.' });
    }
    res.status(200).json(interview);
  } catch (error) {
    console.error('Error fetching single interview:', error);
    res.status(500).json({ message: 'Server error while fetching interview.', error: error.message });
  }
});

// POST /api/interviews/:id/start-chat - Handle interview chat
router.post('/:id/start-chat', userMiddleware, async (req, res) => {
  try {
    const interviewId = req.params.id;
    const { userMessage } = req.body;

    const interview = await Interview.findOne({ _id: interviewId, userId: req.result._id });

    if (!interview) {
      return res.status(404).json({ message: 'Interview not found or unauthorized.' });
    }

    let aiResponseText = '';
    let currentQuestion = interview.questions[interview.currentQuestionIndex];

    // Handle initial interview start (no user message yet)
    if ((interview.status === 'pending' || interview.status === 'scheduled') && (!userMessage || userMessage.trim() === '')) {
      // If interview is just starting, provide AI's intro
      aiResponseText = `Hi there! I'm your AI interviewer. I'll be asking you questions for the ${interview.jobPosition} role at ${interview.companyName || 'a company'}. Let's begin.`;
      if (currentQuestion) {
        aiResponseText += ` My first question is: ${currentQuestion.questionText}`;
      } else {
        aiResponseText += ` We don't have specific questions yet, but feel free to introduce yourself.`;
      }
      interview.status = 'started';
      
      // Add AI's initial message to history
      interview.interviewHistory.push({ 
        speaker: 'ai', 
        message: aiResponseText,
        timestamp: new Date()
      });
      
      await interview.save();

      const currentStatus = {
        connection: true,
        recording: true,
        status: interview.status,
        duration: interview.duration,
        questionsCount: interview.questions.length,
        currentMessageCount: interview.interviewHistory.length,
        currentQuestionIndex: interview.currentQuestionIndex,
        currentQuestionText: interview.questions[interview.currentQuestionIndex]?.questionText || 'N/A'
      };

      return res.status(200).json({
        aiResponse: aiResponseText,
        interviewHistory: interview.interviewHistory,
        statusDetails: currentStatus,
        interviewStatus: interview.status
      });
    }

    // If we have a user message, process it
    if (userMessage && userMessage.trim().length > 0) {
      // Add user message to history first
      interview.interviewHistory.push({ 
        speaker: 'user', 
        message: userMessage.trim(),
        timestamp: new Date()
      });

      // Prepare conversation history for Gemini (last 6 messages for context)
      let conversationHistory = interview.interviewHistory
        .slice(-6)
        .map(entry => ({
          role: entry.speaker === 'ai' ? 'model' : 'user',
          parts: [{ text: entry.message }]
        }));

      // Create prompt for AI based on interview context
      let promptForAI = `You are an AI interviewer for a ${interview.jobPosition} role.
The current interview type is ${interview.interviewType} and difficulty is ${interview.difficulty}.
The job description is: "${interview.jobDescription}".

Current question: "${currentQuestion ? currentQuestion.questionText : 'Introduction phase'}"
User's response: "${userMessage}"

Based on the user's response, you should:
1. FIRST provide brief, constructive feedback on their answer (1-2 sentences)
2. THEN either:
   - Ask a follow-up question to delve deeper into the current topic, OR
   - If the answer is satisfactory, move to the next question
3. Keep your responses concise and professional.

Available questions: ${interview.questions.map(q => q.questionText).join(' | ')}

Current question index: ${interview.currentQuestionIndex}
Total questions: ${interview.questions.length}`;

      try {
        // Use generateContent with error handling
        const result = await model.generateContent(promptForAI);
        const response = await result.response;
        aiResponseText = response.text();

        // Improved logic to determine if we should advance to next question
        const isFollowUp = aiResponseText.toLowerCase().includes('follow-up') || 
                          aiResponseText.toLowerCase().includes('expand on that') || 
                          aiResponseText.toLowerCase().includes('tell me more') ||
                          aiResponseText.toLowerCase().includes('can you elaborate') ||
                          aiResponseText.toLowerCase().includes('could you explain') ||
                          aiResponseText.toLowerCase().includes('another example') ||
                          aiResponseText.toLowerCase().includes('further explanation');

        const isNextQuestion = aiResponseText.toLowerCase().includes('next question') ||
                             aiResponseText.toLowerCase().includes('moving on') ||
                             aiResponseText.toLowerCase().includes('let\'s move to') ||
                             (aiResponseText.includes(interview.questions[interview.currentQuestionIndex + 1]?.questionText) && interview.currentQuestionIndex < interview.questions.length - 1);

        // Advance question index only when explicitly moving to next question
        if (isNextQuestion && !isFollowUp && interview.currentQuestionIndex < interview.questions.length - 1) {
          interview.currentQuestionIndex++;
          console.log(`Advanced to question ${interview.currentQuestionIndex + 1} of ${interview.questions.length}`);
        } else if (interview.currentQuestionIndex >= interview.questions.length - 1 && !isFollowUp) {
          // Check if this seems like a natural conclusion
          const isConclusion = aiResponseText.toLowerCase().includes('thank you') ||
                              aiResponseText.toLowerCase().includes('conclude') ||
                              aiResponseText.toLowerCase().includes('final question') ||
                              aiResponseText.toLowerCase().includes('wrap up');
          
          if (isConclusion) {
            interview.status = 'completed';
            aiResponseText += "\n\nThank you for your time. The interview has concluded. You can now generate feedback to see your results.";
            console.log('Interview marked as completed');
          }
        }

      } catch (aiChatError) {
        console.error('Error in AI chat response:', aiChatError);
        
        // Handle specific Gemini API errors
        if (aiChatError.status === 503) {
          aiResponseText = "I apologize, the AI service is currently overloaded. Please try again in a few moments.";
        } else {
          aiResponseText = "I apologize, I encountered an issue processing your response. Let's continue with the interview.";
          // Provide current question again
          if (currentQuestion) {
            aiResponseText += ` Let me repeat the question: ${currentQuestion.questionText}`;
          }
        }
      }
    }

    // Add AI response to history
    if (aiResponseText && aiResponseText.trim().length > 0) {
      interview.interviewHistory.push({ 
        speaker: 'ai', 
        message: aiResponseText.trim(),
        timestamp: new Date()
      });
    }

    await interview.save();

    // Prepare status object
    const currentStatus = {
      connection: true,
      recording: true,
      status: interview.status,
      duration: interview.duration,
      questionsCount: interview.questions.length,
      currentMessageCount: interview.interviewHistory.length,
      currentQuestionIndex: interview.currentQuestionIndex,
      currentQuestionText: interview.questions[interview.currentQuestionIndex]?.questionText || 'N/A'
    };

    res.status(200).json({
      aiResponse: aiResponseText,
      interviewHistory: interview.interviewHistory,
      statusDetails: currentStatus,
      interviewStatus: interview.status
    });

  } catch (error) {
    console.error('Server error during chat:', error);
    res.status(500).json({ 
      message: 'Server error during interview chat.', 
      error: error.message 
    });
  }
});

router.post('/:id/generate-feedback', userMiddleware, async (req, res) => {
  try {
    const interviewId = req.params.id;
    const interview = await Interview.findOne({ _id: interviewId, userId: req.result._id });
    if (!interview) {
      return res.status(404).json({ message: 'Interview not found or unauthorized.' });
    }
    if (interview.status !== 'completed') {
      return res.status(400).json({ message: 'Feedback can only be generated for completed interviews.' });
    }
    if (interview.feedback && interview.score !== undefined) {
      return res.status(200).json({ message: 'Feedback already generated for this interview.', interview });
    }

    // --- AI Feedback Generation Logic ---
    let generatedFeedback = 'No feedback generated.';
    let generatedScore = null;
    let generatedEvaluationDetails = {};

    try {
      const conversationTranscript = interview.interviewHistory.map(entry => `${entry.speaker.toUpperCase()}: ${entry.message}`).join('\n');
      
      const feedbackPrompt = `You are an expert interviewer and career coach.
Evaluate the following interview transcript for a "${interview.jobPosition}" role, which was a "${interview.interviewType}" interview at "${interview.companyName || 'a company'}" with "${interview.difficulty}" difficulty.
The job description was: "${interview.jobDescription}".

Interview Transcript:
${conversationTranscript}

Provide comprehensive feedback based on:
1.  Overall Performance: A summary of strengths and areas for improvement.
2.  Technical Knowledge/System Design: (If applicable) Assess the depth and accuracy of technical answers, problem-solving approach.
3.  Communication Skills: Clarity, conciseness, ability to articulate thoughts.
4.  Behavioral Aspects: (If applicable) How well they answered behavioral questions, demonstrated relevant soft skills.
5.  Specific Recommendations: Actionable advice for improvement.

Finally, provide an overall score out of 100.

CRITICAL: Return ONLY a valid JSON object without any markdown formatting, code blocks, or additional text. Do not use \`\`\`json or any other markdown.

Use this exact JSON structure:
{
  "summary": "Overall performance summary...",
  "technical_feedback": "Feedback on technical aspects...",
  "communication_feedback": "Feedback on communication...",
  "behavioral_feedback": "Feedback on behavioral aspects...",
  "recommendations": "Actionable recommendations...",
  "overall_score": 75,
  "detailed_scores": {
    "technical": 80,
    "communication": 70,
    "problem_solving": 75,
    "clarity": 72
  }
}

If a category is not applicable, use "N/A".`;

      console.log('Sending feedback prompt to Gemini...');
      const result = await model.generateContent(feedbackPrompt);
      const response = await result.response;
      let text = response.text();
      console.log('Gemini raw feedback response:', text);

      // --- IMPROVED JSON EXTRACTION ---
      // Remove ALL possible markdown code blocks
      text = text
        .replace(/```json\s*/g, '') // Remove ```json
        .replace(/```\s*/g, '')     // Remove ```
        .replace(/`/g, '')          // Remove any remaining backticks
        .trim();

      // Try to find JSON object in the text
      const jsonMatch = text.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        text = jsonMatch[0];
      }

      console.log('Cleaned text for JSON parsing:', text);

      // Validate and parse JSON
      if (!text.startsWith('{') || !text.endsWith('}')) {
        throw new Error('Response is not a valid JSON object');
      }

      const parsedFeedback = JSON.parse(text);
      
      // Validate required fields
      if (!parsedFeedback.summary || typeof parsedFeedback.overall_score !== 'number') {
        throw new Error('Missing required fields in AI response');
      }
      
      // Build the feedback string
      let feedbackParts = [];
      feedbackParts.push(`**Overall Performance:**\n${parsedFeedback.summary}`);
      
      if (parsedFeedback.technical_feedback && parsedFeedback.technical_feedback !== 'N/A') {
        feedbackParts.push(`**Technical/System Design:**\n${parsedFeedback.technical_feedback}`);
      }
      
      if (parsedFeedback.communication_feedback && parsedFeedback.communication_feedback !== 'N/A') {
        feedbackParts.push(`**Communication Skills:**\n${parsedFeedback.communication_feedback}`);
      }
      
      if (parsedFeedback.behavioral_feedback && parsedFeedback.behavioral_feedback !== 'N/A') {
        feedbackParts.push(`**Behavioral Aspects:**\n${parsedFeedback.behavioral_feedback}`);
      }
      
      if (parsedFeedback.recommendations && parsedFeedback.recommendations !== 'N/A') {
        feedbackParts.push(`**Recommendations:**\n${parsedFeedback.recommendations}`);
      }

      generatedFeedback = feedbackParts.join('\n\n');
      generatedScore = parsedFeedback.overall_score;
      generatedEvaluationDetails = parsedFeedback.detailed_scores || {};

      console.log('Successfully generated feedback with score:', generatedScore);

    } catch (aiError) {
      console.error('Error generating feedback with AI:', aiError);
      
      // Fallback feedback
      generatedFeedback = `**Overall Performance:**\nUnable to generate detailed AI feedback due to technical issues with the AI service. Please try again later.\n\n**Recommendations:**\nConsider reviewing the interview transcript manually and focusing on areas where you felt less confident. Practice common interview questions and technical concepts related to ${interview.jobPosition}.`;
      generatedScore = null;
      generatedEvaluationDetails = {};
    }
    // --- End AI Feedback Generation Logic ---

    interview.feedback = generatedFeedback;
    interview.score = generatedScore;
    interview.evaluationDetails = generatedEvaluationDetails;
    await interview.save();
    
    res.status(200).json(interview);
    
  } catch (error) {
    console.error('Server error generating feedback:', error);
    res.status(500).json({ 
      message: 'Server error while generating interview feedback.', 
      error: error.message 
    });
  }
});

module.exports = router;



// 513 proper work 