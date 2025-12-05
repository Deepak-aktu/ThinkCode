import { useState, useEffect, useRef, useCallback } from 'react';
import Editor from '@monaco-editor/react';
import { useParams } from 'react-router';
import axiosClient from "../utils/axiosClient";
import SubmissionHistory from "../components/SubmissionHistory";
import ChatAi from '../components/ChatAi';
import Editorial from '../components/Editorial';
import LoadingSpinner from "../components/common/LoadingSpinner";
import Badge from "../components/common/Badge";
import Solutions from "../components/Solutions";
import {
  FiThumbsUp, FiThumbsDown, FiXCircle, FiCheckCircle, FiAlertTriangle, FiCode,
  FiBookOpen, FiClock, FiHelpCircle, FiMessageSquare, FiMenu, FiChevronLeft, FiChevronRight,
  FiSettings,
  FiFeather,
  FiMoon,
  FiSun,
  FiUser,
  FiLogOut,
  FiChevronDown,
  FiPlay,
  FiSend
} from 'react-icons/fi';
import { MdClose } from 'react-icons/md';
import { Link } from 'react-router-dom';

// Simple Toast Notification Component
const Toast = ({ message, type, onClose }) => (
  <div className={`toast toast-end z-50`}>
    <div className={`alert alert-${type} shadow-lg`}>
      <div>
        <span>{message}</span>
        <button className="btn btn-ghost btn-sm" onClick={onClose}>✕</button>
      </div>
    </div>
  </div>
);

// Map for Monaco themes
const monacoThemes = {
  vs: 'vs',
  'vs-dark': 'vs-dark',
  'hc-black': 'hc-black',
};

const langMap = {
  cpp: 'C++',
  java: 'Java',
  javascript: 'JavaScript'
};

const getLanguageForMonaco = (lang) => {
  switch (lang) {
    case 'javascript': return 'javascript';
    case 'java': return 'java';
    case 'cpp': return 'cpp';
    default: return 'javascript';
  }
};

const getDifficultyBadgeColor = (difficulty) => {
  switch (difficulty?.toLowerCase()) {
    case 'easy': return 'success';
    case 'medium': return 'warning';
    case 'hard': return 'error';
    default: return 'neutral';
  }
};

// Fixed formatter functions
const formatJavaScript = (code) => {
  try {
    // Remove extra whitespace and format basic structure
    let formatted = code
      .replace(/\s*{\s*/g, ' {\n')
      .replace(/\s*}\s*/g, '\n}\n')
      .replace(/\s*;\s*/g, ';\n')
      .replace(/\s*,\s*/g, ', ')
      .replace(/\s*\(\s*/g, '(')
      .replace(/\s*\)\s*/g, ')')
      .replace(/\n\s*\n/g, '\n')
      .replace(/^\s+|\s+$/g, '');

    let lines = formatted.split('\n');
    let indentLevel = 0;
    const indentSize = 2;

    lines = lines.map(line => {
      line = line.trim();
      
      // Decrease indent before line if it contains closing brace
      if (line.includes('}') && !line.includes('{')) {
        indentLevel = Math.max(0, indentLevel - 1);
      }
      
      const indentedLine = ' '.repeat(indentLevel * indentSize) + line;
      
      // Increase indent after line if it contains opening brace
      if (line.includes('{') && !line.includes('}')) {
        indentLevel++;
      }
      
      return indentedLine;
    });

    return lines.join('\n');
  } catch (error) {
    console.error('JavaScript formatting error:', error);
    return code;
  }
};

const formatJava = (code) => {
  try {
    let formatted = code
      .replace(/\s*{\s*/g, ' {\n')
      .replace(/\s*}\s*/g, '\n}\n')
      .replace(/\s*;\s*/g, ';\n')
      .replace(/\s*,\s*/g, ', ')
      .replace(/\s*\(\s*/g, '(')
      .replace(/\s*\)\s*/g, ')')
      .replace(/\n\s*\n/g, '\n')
      .replace(/^\s+|\s+$/g, '');

    let lines = formatted.split('\n');
    let indentLevel = 0;
    const indentSize = 2;

    lines = lines.map(line => {
      line = line.trim();
      if (line.includes('}') && !line.includes('{')) {
        indentLevel = Math.max(0, indentLevel - 1);
      }
      
      const indentedLine = ' '.repeat(indentLevel * indentSize) + line;
      
      if (line.includes('{') && !line.includes('}')) {
        indentLevel++;
      }
      
      return indentedLine;
    });

    return lines.join('\n');
  } catch (error) {
    console.error('Java formatting error:', error);
    return code;
  }
};

const formatCpp = (code) => {
  try {
    let formatted = code
      .replace(/\s*{\s*/g, ' {\n')
      .replace(/\s*}\s*/g, '\n}\n')
      .replace(/\s*;\s*/g, ';\n')
      .replace(/\s*,\s*/g, ', ')
      .replace(/\s*\(\s*/g, '(')
      .replace(/\s*\)\s*/g, ')')
      .replace(/#include\s+</g, '#include <')
      .replace(/\n\s*\n/g, '\n')
      .replace(/^\s+|\s+$/g, '');

    let lines = formatted.split('\n');
    let indentLevel = 0;
    const indentSize = 2;

    lines = lines.map(line => {
      line = line.trim();
      if (line.includes('}') && !line.includes('{')) {
        indentLevel = Math.max(0, indentLevel - 1);
      }
      
      const indentedLine = ' '.repeat(indentLevel * indentSize) + line;
      
      if (line.includes('{') && !line.includes('}')) {
        indentLevel++;
      }
      
      return indentedLine;
    });

    return lines.join('\n');
  } catch (error) {
    console.error('C++ formatting error:', error);
    return code;
  }
};

// Custom hook for debounced resize
const useDebouncedResize = (callback, delay) => {
  const timeoutRef = useRef(null);
  
  return useCallback(() => {
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
    }
    timeoutRef.current = setTimeout(callback, delay);
  }, [callback, delay]);
};

const ProblemPage = () => {
  const [problem, setProblem] = useState(null);
  const [selectedLanguage, setSelectedLanguage] = useState('javascript');
  const [code, setCode] = useState('');
  const [loading, setLoading] = useState(true);
  const [runLoading, setRunLoading] = useState(false);
  const [submitLoading, setSubmitLoading] = useState(false);
  const [runResult, setRunResult] = useState(null);
  const [submitResult, setSubmitResult] = useState(null);
  const [activeLeftTab, setActiveLeftTab] = useState('description');
  const [activeRightTab, setActiveRightTab] = useState('code');
  const [currentHintIndex, setCurrentHintIndex] = useState(0);
  const [likeStatus, setLikeStatus] = useState(null);
  const [leftPanelWidth, setLeftPanelWidth] = useState(50);
  const [isChangingLanguage, setIsChangingLanguage] = useState(false);
  const [codeByLanguage, setCodeByLanguage] = useState({});
  const [editorSettings, setEditorSettings] = useState(() => {
    const savedSettings = localStorage.getItem('editorSettings');
    return savedSettings ? JSON.parse(savedSettings) : {
      theme: 'vs-dark',
      fontSize: 14,
      tabSize: 2,
      minimapEnabled: false,
    };
  });
  const [showSettingsPopover, setShowSettingsPopover] = useState(false);
  const [isMobileView, setIsMobileView] = useState(false);
  const [showMobileLeftPanel, setShowMobileLeftPanel] = useState(true);
  const [isEditorFocused, setIsEditorFocused] = useState(false);
  const [showLanguageDropdown, setShowLanguageDropdown] = useState(false); // NEW: For dropdown
  const settingsRef = useRef(null);
  const languageDropdownRef = useRef(null); // NEW: For language dropdown
  const [toast, setToast] = useState(null);
  const editorRef = useRef(null);
  const { problemId } = useParams();
  const resizerRef = useRef(null);
  
  // Refs for scrolling to sections
  const topicsRef = useRef(null);
  const companiesRef = useRef(null);
  const hintsRef = useRef(null);
  const constraintsRef = useRef(null);
  
  // New State for Navbar and Sidebar
  const [isProblemListOpen, setIsProblemListOpen] = useState(false);
  const [allProblems, setAllProblems] = useState([]);
  const [isDarkMode, setIsDarkMode] = useState(() => {
    const savedTheme = localStorage.getItem('theme');
    return savedTheme ? savedTheme === 'dark' : true;
  });
  const problemListRef = useRef(null);

  // Use debounced resize hook
  const debouncedResize = useDebouncedResize(() => {
    if (editorRef.current) {
      editorRef.current.layout();
    }
  }, 100);

  // Check screen size for mobile view - FIXED: Removed auto panel reset
  useEffect(() => {
    const checkScreenSize = () => {
      setIsMobileView(window.innerWidth < 1024);
      // Don't auto-reset panel on resize to prevent editor from closing
    };

    checkScreenSize();
    window.addEventListener('resize', checkScreenSize);
    return () => window.removeEventListener('resize', checkScreenSize);
  }, []);

  // Close language dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (languageDropdownRef.current && !languageDropdownRef.current.contains(event.target) &&
          !event.target.closest('#language-dropdown-button')) {
        setShowLanguageDropdown(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Theme Toggling Effect
  useEffect(() => {
    if (isDarkMode) {
      document.documentElement.setAttribute('data-theme', 'dark');
      localStorage.setItem('theme', 'dark');
      setEditorSettings(prev => ({ ...prev, theme: 'vs-dark' }));
    } else {
      document.documentElement.setAttribute('data-theme', 'light');
      localStorage.setItem('theme', 'light');
      setEditorSettings(prev => ({ ...prev, theme: 'vs' }));
    }
  }, [isDarkMode]);

  // Fetch all problems for sidebar
  useEffect(() => {
    const fetchAllProblems = async () => {
      try {
        const response = await axiosClient.get('/problem/getAllProblem');
        setAllProblems(response.data);
      } catch (error) {
        console.error('Error fetching all problems:', error);
        showToast('Failed to load problem list.', 'error');
      }
    };
    fetchAllProblems();
  }, []);

  // Close problem list when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (problemListRef.current &&
          !problemListRef.current.contains(event.target) &&
          !event.target.closest('#hamburger-menu-button')) {
        setIsProblemListOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Panel resizing logic for desktop
  const handleMouseDown = useCallback((e) => {
    if (isMobileView) return;
    
    e.preventDefault();
    const onMouseMove = (moveEvent) => handleMouseMove(moveEvent);
    const onMouseUp = () => {
      document.removeEventListener('mousemove', onMouseMove);
      document.removeEventListener('mouseup', onMouseUp);
    };
    
    document.addEventListener('mousemove', onMouseMove);
    document.addEventListener('mouseup', onMouseUp);
  }, [isMobileView]);

  const handleMouseMove = useCallback((e) => {
    if (isMobileView) return;
    
    const totalWidth = resizerRef.current?.parentNode?.offsetWidth || window.innerWidth;
    const newLeftWidth = (e.clientX / totalWidth) * 100;
    if (newLeftWidth > 25 && newLeftWidth < 75) {
      setLeftPanelWidth(newLeftWidth);
      debouncedResize();
    }
  }, [isMobileView, debouncedResize]);

  // Close settings popover when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (settingsRef.current && !settingsRef.current.contains(event.target)) {
        setShowSettingsPopover(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [settingsRef]);

  // Persist editor settings to localStorage
  useEffect(() => {
    localStorage.setItem('editorSettings', JSON.stringify(editorSettings));
  }, [editorSettings]);

  // Cleanup editor on unmount
  useEffect(() => {
    return () => {
      if (editorRef.current && editorRef.current.cleanup) {
        editorRef.current.cleanup();
      }
    };
  }, []);

  const showToast = (message, type = 'info') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3000);
  };

  // Enhanced language change handler
  const handleLanguageChange = useCallback(async (language) => {
    if (selectedLanguage === language || isChangingLanguage) return;

    setIsChangingLanguage(true);
    setShowLanguageDropdown(false); // Close dropdown after selection

    try {
      const currentCode = code;
      const hasUnsavedChanges = currentCode.trim() && 
        !currentCode.includes('// Write your code here') && 
        !currentCode.includes(`// Write your ${langMap[selectedLanguage]} code here`);
      
      if (hasUnsavedChanges) {
        const confirmChange = window.confirm(
          `Changing language will reset your current code. Do you want to continue?`
        );
        if (!confirmChange) {
          setIsChangingLanguage(false);
          return;
        }
      }

      setCodeByLanguage(prev => ({
        ...prev,
        [selectedLanguage]: code
      }));
      
      setSelectedLanguage(language);
      
      const savedCode = codeByLanguage[language];
      if (savedCode) {
        setCode(savedCode);
      } else if (problem && problem.startCode) {
        const initialCodeObj = problem.startCode.find(sc => sc.language === langMap[language]);
        if (initialCodeObj) {
          setCode(initialCodeObj.initialCode);
        } else {
          setCode(`// Write your ${langMap[language]} code here\n\nfunction solution(nums) {\n    // Your code here\n}`);
        }
      } else {
        setCode(`// Write your ${langMap[language]} code here\n\nfunction solution(nums) {\n    // Your code here\n}`);
      }

      showToast(`Switched to ${langMap[language]}`, 'success');
      
    } catch (error) {
      console.error('Error changing language:', error);
      showToast('Failed to change language', 'error');
    } finally {
      setIsChangingLanguage(false);
    }
  }, [selectedLanguage, problem, code, isChangingLanguage, codeByLanguage]);

  // Keyboard shortcuts for language switching
  useEffect(() => {
    const handleKeyPress = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.shiftKey && !isChangingLanguage) {
        switch(e.key) {
          case 'J':
            e.preventDefault();
            handleLanguageChange('javascript');
            break;
          case 'C':
            e.preventDefault();
            handleLanguageChange('cpp');
            break;
          case 'A':
            e.preventDefault();
            handleLanguageChange('java');
            break;
        }
      }
    };

    document.addEventListener('keydown', handleKeyPress);
    return () => document.removeEventListener('keydown', handleKeyPress);
  }, [handleLanguageChange, isChangingLanguage]);

  // Fetch current problem
  useEffect(() => {
    const fetchProblem = async () => {
      setLoading(true);
      try {
        const response = await axiosClient.get(`/problem/problemById/${problemId}`);
        const problemData = response.data;

        const startCode = problemData.startCode || [];
        const initialCodeObj = startCode.find(sc => sc.language === langMap[selectedLanguage]);
        const initialCode = initialCodeObj ? initialCodeObj.initialCode : 
          `// Write your ${langMap[selectedLanguage]} code here\n\nfunction solution(nums) {\n    // Your code here\n}`;

        setProblem(problemData);
        setCode(initialCode);
        setLikeStatus(problemData.userLikeStatus || null);
      } catch (error) {
        console.error('Error fetching problem:', error);
        showToast('Failed to load problem details.', 'error');
      } finally {
        setLoading(false);
      }
    };
    fetchProblem();
  }, [problemId]);

  // Language selector component - Updated to Dropdown
  const LanguageSelector = () => (
    <div className="relative" ref={languageDropdownRef}>
      <button
        id="language-dropdown-button"
        type="button"
        className={`btn btn-sm sm:btn-md ${isChangingLanguage ? 'btn-disabled' : 'btn-outline'} flex items-center gap-2`}
        onClick={() => setShowLanguageDropdown(!showLanguageDropdown)}
        disabled={runLoading || submitLoading || isChangingLanguage}
        title={isChangingLanguage ? 'Changing language...' : `Current: ${langMap[selectedLanguage]}`}
      >
        <span className="text-xs sm:text-sm font-medium">{langMap[selectedLanguage]}</span>
        {isChangingLanguage ? (
          <span className="loading loading-spinner loading-xs"></span>
        ) : (
          <FiChevronDown className="w-3 h-3 sm:w-4 sm:h-4" />
        )}
      </button>
      
      {showLanguageDropdown && !isChangingLanguage && (
        <div className="absolute top-full left-0 mt-1 w-40 bg-base-100 border border-base-300 rounded-lg shadow-lg z-50">
          <div className="py-1">
            {['javascript', 'java', 'cpp'].map((lang) => (
              <button
                key={lang}
                type="button"
                className={`w-full text-left px-4 py-2 hover:bg-base-300 transition-colors ${
                  selectedLanguage === lang ? 'bg-primary text-primary-content' : ''
                }`}
                onClick={() => handleLanguageChange(lang)}
              >
                <div className="flex items-center justify-between">
                  <span className="text-sm">{langMap[lang]}</span>
                  {selectedLanguage === lang && (
                    <span className="text-xs">✓</span>
                  )}
                </div>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );

  const handleEditorChange = (value) => {
    setCode(value || '');
  };

  const handleEditorDidMount = (editor, monaco) => {
    editorRef.current = editor;
    
    // Add focus/blur handlers
    editor.onDidFocusEditorWidget(() => {
      setIsEditorFocused(true);
    });
    
    editor.onDidBlurEditorWidget(() => {
      setIsEditorFocused(false);
    });
    
    // Add resize observer for stable layout
    const resizeObserver = new ResizeObserver(() => {
      setTimeout(() => {
        editor.layout();
      }, 50);
    });
    
    if (editor.getDomNode()) {
      resizeObserver.observe(editor.getDomNode());
    }
    
    editor.addCommand(monaco.KeyMod.CtrlCmd | monaco.KeyMod.Shift | monaco.KeyCode.KeyF, () => {
      handleFormatCode();
    });
    
    // Store cleanup function
    editor.cleanup = () => {
      resizeObserver.disconnect();
    };
  };

  const handleFormatCode = () => {
    if (!editorRef.current) {
      showToast('Editor not ready', 'warning');
      return;
    }
    
    try {
      const editor = editorRef.current;
      const model = editor.getModel();
      
      if (!model) {
        showToast('No code to format', 'warning');
        return;
      }

      const currentCode = model.getValue();
      let formattedCode = currentCode;

      switch (selectedLanguage) {
        case 'javascript':
          formattedCode = formatJavaScript(currentCode);
          break;
        case 'java':
          formattedCode = formatJava(currentCode);
          break;
        case 'cpp':
          formattedCode = formatCpp(currentCode);
          break;
        default:
          formattedCode = currentCode;
      }

      if (formattedCode !== currentCode) {
        editor.executeEdits('format', [{
          range: model.getFullModelRange(),
          text: formattedCode,
          forceMoveMarkers: true
        }]);
        
        editor.setSelection({
          startLineNumber: 1,
          startColumn: 1,
          endLineNumber: 1,
          endColumn: 1
        });
        
        showToast('Code formatted successfully!', 'success');
      } else {
        showToast('Code is already properly formatted', 'info');
      }
    } catch (error) {
      console.error('Formatting error:', error);
      showToast('Formatting failed. Please check your code syntax.', 'error');
    }
  };

  const handleRun = async () => {
    if (!code.trim()) {
      showToast('Please write some code before running', 'warning');
      return;
    }
    
    setRunLoading(true);
    setRunResult(null);
    setActiveRightTab('testcase');

    try {
      const response = await axiosClient.post(`/submission/run/${problemId}`, {
        code: code,
        language: selectedLanguage
      });

      setRunResult(response.data);
      if (response.data.success) {
        showToast('Run successful!', 'success');
      } else {
        showToast('Run failed!', 'error');
      }
    } catch (error) {
      console.error('Error running code:', error);
      setRunResult({
        success: false,
        errorMessage: error.response?.data?.message || 'Failed to run code',
        testCases: error.response?.data?.testCases || []
      });
      showToast(error.response?.data?.message || 'Failed to run code', 'error');
    } finally {
      setRunLoading(false);
    }
  };

  const handleSubmitCode = async () => {
    if (!code.trim()) {
      showToast('Please write some code before submitting', 'warning');
      return;
    }
    
    setSubmitLoading(true);
    setSubmitResult(null);
    setActiveRightTab('result');

    try {
      const response = await axiosClient.post(`/submission/submit/${problemId}`, {
        code: code,
        language: selectedLanguage
      });

      setSubmitResult(response.data);

      if (response.data.accepted) {
        showToast('Solution Accepted! 🎉', 'success');
        const problemResponse = await axiosClient.get(`/problem/problemById/${problemId}`);
        setProblem(problemResponse.data);
      } else {
        showToast('Submission Failed.', 'error');
      }
    } catch (error) {
      console.error('Error submitting code:', error);
      setSubmitResult({
        accepted: false,
        error: error.response?.data?.message || 'Failed to submit code',
        passedTestCases: error.response?.data?.passedTestCases || 0,
        totalTestCases: error.response?.data?.totalTestCases || 0
      });
      showToast(error.response?.data?.message || 'Failed to submit code', 'error');
    } finally {
      setSubmitLoading(false);
    }
  };

  const handleLike = async (type) => {
    try {
      if (likeStatus === type) {
        await axiosClient.delete(`/problem/like/${problemId}`);
        setLikeStatus(null);
        setProblem(prev => ({
          ...prev,
          likes: type === 'like' ? Math.max(0, (prev.likes || 0) - 1) : (prev.likes || 0),
          dislikes: type === 'dislike' ? Math.max(0, (prev.dislikes || 0) - 1) : (prev.dislikes || 0)
        }));
        showToast(`Removed ${type}.`, 'info');
      } else {
        const response = await axiosClient.post(`/problem/like/${problemId}`, { type });
        setLikeStatus(type);
        setProblem(prev => ({
          ...prev,
          likes: response.data.likes,
          dislikes: response.data.dislikes
        }));
        showToast(`Problem ${type === 'like' ? 'liked' : 'disliked'}!`, 'success');
      }
    } catch (error) {
      console.error('Error updating like:', error);
      showToast('Failed to update like status.', 'error');
    }
  };

  const showNextHint = () => {
    if (problem?.hints && currentHintIndex < problem.hints.length - 1) {
      setCurrentHintIndex(currentHintIndex + 1);
    }
  };

  const showPreviousHint = () => {
    if (currentHintIndex > 0) {
      setCurrentHintIndex(currentHintIndex - 1);
    }
  };

  const scrollToRef = (ref) => {
    if (ref.current) {
      ref.current.scrollIntoView({ behavior: 'smooth', block: 'start' });
      if (ref.current.tagName === 'DETAILS' && !ref.current.open) {
        ref.current.open = true;
      }
    }
  };

  // Mobile panel toggle - FIXED: Prevent toggle while typing
  const toggleMobilePanels = () => {
    if (isEditorFocused) return; // Prevent auto switch while typing
    setShowMobileLeftPanel(prev => !prev);
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-screen bg-base-100">
        <LoadingSpinner message="Loading problem details..." />
      </div>
    );
  }

  if (!problem) {
    return (
      <div className="flex justify-center items-center min-h-screen bg-base-100">
        <div className="alert alert-error text-center shadow-lg max-w-md">
          <div>
            <FiAlertTriangle className="h-6 w-6" />
            <span>Problem not found. Please check the URL.</span>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="h-screen flex flex-col bg-base-100 text-base-content relative overflow-hidden">
      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}

      {/* Navbar Section */}
      <nav className="navbar bg-base-300 border-b border-base-content/10 px-3 py-1.5 shrink-0 min-h-12">
        <div className="flex-1 flex items-center gap-2">
          <button
            id="hamburger-menu-button"
            className="btn btn-ghost btn-circle h-9 w-9"
            onClick={() => setIsProblemListOpen(!isProblemListOpen)}
            aria-label="Open problem list"
          >
            <FiMenu className="h-5 w-5" />
          </button>

          <Link to="/" className="text-lg font-bold tracking-tight">
            Think<span className="text-primary">Code</span>
          </Link>
        </div>
        
        {/* Mobile view toggle button */}
        {isMobileView && (
          <div className="flex-none">
            <button
              className="btn btn-ghost btn-sm"
              onClick={toggleMobilePanels}
              aria-label={showMobileLeftPanel ? "Show code editor" : "Show problem description"}
            >
              {showMobileLeftPanel ? <FiCode className="w-4 h-4" /> : <FiBookOpen className="w-4 h-4" />}
            </button>
          </div>
        )}

        <div className="flex-none gap-2">
          <button
            className="btn btn-ghost btn-circle h-9 w-9"
            onClick={() => setIsDarkMode(!isDarkMode)}
            aria-label={isDarkMode ? "Switch to light mode" : "Switch to dark mode"}
          >
            {isDarkMode ? (
              <FiSun className="h-5 w-5" />
            ) : (
              <FiMoon className="h-5 w-5" />
            )}
          </button>
        </div>
      </nav>

      {/* Problem List Sidebar */}
      <div
        ref={problemListRef}
        className={`fixed inset-y-0 left-0 w-80 bg-base-200 shadow-lg transform ${
          isProblemListOpen ? 'translate-x-0' : '-translate-x-full'
        } transition-transform duration-300 ease-in-out z-30 flex flex-col`}
      >
        <div className="flex justify-between items-center p-4 border-b border-base-300 shrink-0">
          <h2 className="text-xl font-bold flex items-center gap-2">
            <FiMenu className="h-6 w-6" /> Problem List
          </h2>
          <button
            className="btn btn-ghost btn-circle"
            onClick={() => setIsProblemListOpen(false)}
            aria-label="Close problem list"
          >
            <MdClose className="h-6 w-6" />
          </button>
        </div>
        <div className="flex-1 overflow-y-auto p-4 custom-scrollbar">
          {allProblems.length > 0 ? (
            <ul className="space-y-2">
              {allProblems.map((p) => (
                <li key={p._id}>
                  <Link
                    to={`/problem/${p._id}`}
                    className={`flex items-center justify-between p-3 rounded-lg hover:bg-base-300 transition-colors ${
                      problemId === p._id ? 'bg-primary text-primary-content font-semibold' : ''
                    }`}
                    onClick={() => setIsProblemListOpen(false)}
                  >
                    <span className="truncate">{p.title}</span>
                    <Badge
                      className={`rounded-full px-3 py-1 text-xs font-medium bg-transparent btn btn-xs btn-outline ${
                        p.difficulty === 'easy' ? 'text-green-500' : 
                        p.difficulty === 'medium' ? 'text-yellow-500' : 'text-red-500'
                      }`}
                    >
                      {p.difficulty?.charAt(0)?.toUpperCase() + p.difficulty?.slice(1)}
                    </Badge>
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-gray-500 text-center py-4">No problems found.</p>
          )}
        </div>
      </div>

      {/* Overlay for when sidebar is open */}
      {isProblemListOpen && (
        <div
          className="fixed inset-0 bg-black bg-opacity-50 z-20 lg:hidden"
          onClick={() => setIsProblemListOpen(false)}
        ></div>
      )}

      {/* Main Content Area */}
      <div className="flex h-full max-h-screen overflow-hidden">

        {/* Left Panel - Problem Description */}
        <div
          className={`flex flex-col border-b lg:border-r lg:border-b-0 border-base-300 panel-transition ${
            isMobileView 
              ? showMobileLeftPanel ? 'flex' : 'hidden' 
              : 'flex'
          } h-full overflow-hidden`}
          style={!isMobileView ? { width: `${leftPanelWidth}%` } : {}}
        >

          {/* Left Tabs */}
          <div className="tabs tabs-boxed bg-base-200 p-1 sm:p-2 shrink-0 overflow-x-auto">
            <div className="flex space-x-1 min-w-max">
              <button
                className={`tab tab-sm sm:tab-lg ${activeLeftTab === 'description' ? 'tab-active' : ''}`}
                onClick={() => setActiveLeftTab('description')}
              >
                <FiBookOpen className="w-4 h-4 sm:w-5 sm:h-5 mr-1 sm:mr-2" /> 
                <span className="text-xs sm:text-sm">Description</span>
              </button>
              <button
                className={`tab tab-sm sm:tab-lg ${activeLeftTab === 'editorial' ? 'tab-active' : ''}`}
                onClick={() => setActiveLeftTab('editorial')}
              >
                <FiHelpCircle className="w-4 h-4 sm:w-5 sm:h-5 mr-1 sm:mr-2" /> 
                <span className="text-xs sm:text-sm">Editorial</span>
              </button>
              <button
                className={`tab tab-sm sm:tab-lg ${activeLeftTab === 'solutions' ? 'tab-active' : ''}`}
                onClick={() => setActiveLeftTab('solutions')}
              >
                <FiCode className="w-4 h-4 sm:w-5 sm:h-5 mr-1 sm:mr-2" /> 
                <span className="text-xs sm:text-sm">Solutions</span>
              </button>
              <button
                className={`tab tab-sm sm:tab-lg ${activeLeftTab === 'submissions' ? 'tab-active' : ''}`}
                onClick={() => setActiveLeftTab('submissions')}
              >
                <FiClock className="w-4 h-4 sm:w-5 sm:h-5 mr-1 sm:mr-2" /> 
                <span className="text-xs sm:text-sm">Submissions</span>
              </button>
              <button
                className={`tab tab-sm sm:tab-lg ${activeLeftTab === 'chatAI' ? 'tab-active' : ''}`}
                onClick={() => setActiveLeftTab('chatAI')}
              >
                <FiMessageSquare className="w-4 h-4 sm:w-5 sm:h-5 mr-1 sm:mr-2" /> 
                <span className="text-xs sm:text-sm">Ask AI</span>
              </button>
            </div>
          </div>

          {/* Left Content */}
          <div className="flex-1 overflow-y-auto p-4 sm:p-6 custom-scrollbar">
            {activeLeftTab === 'description' && (
              <div className="space-y-6">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                  <div className="flex items-center gap-4">
                    <h1 className="text-xl sm:text-2xl lg:text-3xl font-bold">{problem.title}</h1>
                  </div>

                  <div className="flex items-center gap-3 text-lg">
                    <button
                      className={`btn btn-xs sm:btn-sm btn-ghost ${likeStatus === 'like' ? 'btn-primary' : ''} transition-colors`}
                      onClick={() => handleLike('like')}
                      aria-label="Like problem"
                    >
                      <FiThumbsUp className="w-4 h-4 sm:w-5 sm:h-5" /> 
                      <span className="text-xs sm:text-sm">{problem.likes || 0}</span>
                    </button>
                    <button
                      className={`btn btn-xs sm:btn-sm btn-ghost ${likeStatus === 'dislike' ? 'btn-primary' : ''} transition-colors`}
                      onClick={() => handleLike('dislike')}
                      aria-label="Dislike problem"
                    >
                      <FiThumbsDown className="w-4 h-4 sm:w-5 sm:h-5" /> 
                      <span className="text-xs sm:text-sm">{problem.dislikes || 0}</span>
                    </button>
                  </div>
                </div>

                <div className="flex flex-wrap gap-2">
                  <Badge
                    className={`rounded-full px-3 sm:px-5 py-1 text-xs sm:text-sm font-medium bg-transparent btn btn-xs sm:btn-sm btn-outline ${
                      problem.difficulty === 'easy'
                        ? 'text-green-500'
                        : problem.difficulty === 'medium'
                        ? 'text-yellow-500'
                        : 'text-red-500'
                    }`}
                  >
                    {problem.difficulty?.charAt(0)?.toUpperCase() + problem.difficulty?.slice(1)}
                  </Badge>

                  {problem.tags && problem.tags.length > 0 && (
                    <button 
                      className="btn btn-xs sm:btn-sm btn-outline rounded-full px-3 sm:px-5"
                      onClick={() => scrollToRef(topicsRef)}
                    >
                      Topics
                    </button>
                  )}
                  {problem.companies && problem.companies.length > 0 && (
                    <button className="btn btn-xs sm:btn-sm btn-outline rounded-full px-3 sm:px-5" onClick={() => scrollToRef(companiesRef)}>
                      Companies
                    </button>
                  )}
                  {problem.hints && problem.hints.length > 0 && (
                    <button className="btn btn-xs sm:btn-sm btn-outline rounded-full px-3 sm:px-5" onClick={() => scrollToRef(hintsRef)}>
                      Hints
                    </button>
                  )}
                </div>

                <div className="p-3 sm:p-4 bg-base-200 rounded-lg shadow-inner">
                  <h3 className="font-semibold mb-3 text-lg">Question:</h3>
                  <div className="whitespace-pre-wrap text-sm sm:text-base leading-relaxed text-base-content/90">
                    {problem.description}
                  </div>
                </div>

                {problem.visibleTestCases && problem.visibleTestCases.length > 0 && (
                  <div className="border-t border-base-300 pt-4 sm:pt-6">
                    <h3 className="text-lg sm:text-xl font-semibold mb-4">Examples:</h3>
                    <div className="space-y-4">
                      {problem.visibleTestCases.map((example, index) => (
                        <div key={index} className="bg-base-200 p-3 sm:p-4 rounded-lg shadow-sm">
                          <h4 className="font-semibold mb-2 text-md sm:text-lg">Example {index + 1}:</h4>
                          <div className="space-y-2 text-xs sm:text-sm font-mono bg-base-300 p-2 sm:p-3 rounded">
                            <div><strong>Input:</strong> <span className="text-primary break-all">{example.input}</span></div>
                            <div><strong>Output:</strong> <span className="text-success break-all">{example.output}</span></div>
                            {example.explanation && (
                              <div><strong>Explanation:</strong> <span className="text-base-content/80">{example.explanation}</span></div>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {problem.tags && problem.tags.length > 0 && (
                  <details ref={topicsRef} className="collapse collapse-arrow bg-base-200">
                    <summary className="collapse-title text-lg sm:text-xl font-medium">Topics</summary>
                    <div className="collapse-content">
                      <div className="flex flex-wrap gap-2 pt-2">
                        {problem.tags.map((tag, index) => (
                          <Badge key={index} type="neutral" className="text-xs sm:text-sm px-2 sm:px-3 py-1">
                            {tag}
                          </Badge>
                        ))}
                      </div>
                    </div>
                  </details>
                )}

                {problem.companies && problem.companies.length > 0 && (
                  <details ref={companiesRef} className="collapse collapse-arrow bg-base-200">
                    <summary className="collapse-title text-lg sm:text-xl font-medium">Asked By</summary>
                    <div className="collapse-content">
                      <div className="flex flex-wrap gap-2 pt-2">
                        {problem.companies.map((company, index) => (
                          <Badge key={index} type="primary" className="text-xs sm:text-sm px-2 sm:px-3 py-1">
                            {company}
                          </Badge>
                        ))}
                      </div>
                    </div>
                  </details>
                )}

                {problem.hints && problem.hints.length > 0 && (
                  <details ref={hintsRef} className="collapse collapse-arrow bg-base-200">
                    <summary className="collapse-title text-lg sm:text-xl font-medium">Hints</summary>
                    <div className="collapse-content">
                      <div className="bg-info/10 p-3 sm:p-4 rounded-lg border border-info mt-2">
                        <div className="text-xs sm:text-sm mb-2 text-info-content/80">
                          Hint {currentHintIndex + 1} of {problem.hints.length}:
                        </div>
                        <div className="text-sm sm:text-base text-info-content">{problem.hints[currentHintIndex]}</div>
                        <div className="flex gap-2 mt-4">
                          <button
                            className="btn btn-xs btn-outline btn-info"
                            onClick={showPreviousHint}
                            disabled={currentHintIndex === 0}
                          >
                            <FiChevronLeft className="w-3 h-3" /> Previous
                          </button>
                          <button
                            className="btn btn-xs btn-outline btn-info"
                            onClick={showNextHint}
                            disabled={currentHintIndex === problem.hints.length - 1}
                          >
                            Next <FiChevronRight className="w-3 h-3" />
                          </button>
                        </div>
                      </div>
                    </div>
                  </details>
                )}

                {problem.constraints && (
                  <details ref={constraintsRef} className="collapse collapse-arrow bg-base-200">
                    <summary className="collapse-title text-lg sm:text-xl font-medium">Constraints</summary>
                    <div className="collapse-content">
                      <pre className="text-xs sm:text-sm whitespace-pre-wrap font-mono text-base-content/80 pt-2">{problem.constraints}</pre>
                    </div>
                  </details>
                )}
              </div>
            )}

            {activeLeftTab === 'editorial' && (
              <div className="prose prose-sm sm:prose-base max-w-none text-base-content">
                <h2 className="text-lg sm:text-xl font-bold mb-4">{problem.title}</h2>
                <p className="text-lg sm:text-xl font-bold mb-4 flex items-center gap-2">
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    viewBox="0 0 24 24"
                    className="w-6 h-6 sm:w-7 sm:h-7"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.7"
                  >
                    <rect x="3" y="7" width="12" height="10" rx="2"></rect>
                    <path d="M15 10l6-3v10l-6-3z"></path>
                  </svg>
                  Video Solution
                </p>
                <div className="whitespace-pre-wrap text-sm sm:text-base leading-relaxed">
                  {problem.secureUrl || problem.thumbnailUrl ? (
                    <Editorial secureUrl={problem.secureUrl} thumbnailUrl={problem.thumbnailUrl} duration={problem.duration} />
                  ) : (
                    <p className="text-gray-500">No editorial available yet.</p>
                  )}
                </div>
              </div>
            )}

            {activeLeftTab === 'solutions' && (
              <Solutions problem={problem} />
            )}

            {activeLeftTab === 'submissions' && (
              <div>
                <h2 className="text-lg sm:text-xl font-bold mb-4">My Submissions</h2>
                <div className="text-base-content/70">
                  <SubmissionHistory problemId={problemId} />
                </div>
              </div>
            )}

            {activeLeftTab === 'chatAI' && (
              <div className="prose prose-sm sm:prose-base max-w-none text-base-content">
                <p className="text-lg sm:text-xl font-bold mb-4">Ask AI about "{problem.title}"</p>
                <div className="whitespace-pre-wrap text-sm sm:text-base leading-relaxed">
                  <ChatAi problem={problem}></ChatAi>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Resizer - Only show on desktop, with mobile prevention */}
        {!isMobileView && (
          <div
            ref={resizerRef}
            className="hidden lg:flex w-2 bg-base-300 hover:bg-primary cursor-col-resize transition-colors duration-200 shrink-0"
            onMouseDown={isMobileView ? undefined : handleMouseDown}
          ></div>
        )}

        {/* Right Panel - Code Editor - FIXED: Use style for display */}
        <div
          className="flex flex-col flex-1"
          style={{
            display: isMobileView
              ? showMobileLeftPanel
                ? 'none'
                : 'flex'
              : 'flex',
            width: !isMobileView ? `${100 - leftPanelWidth}%` : '100%'
          }}
        >
          {/* Right Tabs */}
          <div className="tabs tabs-boxed bg-base-200 p-1 sm:p-2 shrink-0 overflow-x-auto">
            <div className="flex space-x-1 min-w-max">
              <button
                className={`tab tab-sm sm:tab-lg ${activeRightTab === 'code' ? 'tab-active' : ''}`}
                onClick={() => setActiveRightTab('code')}
              >
                <FiCode className="w-4 h-4 sm:w-5 sm:h-5 mr-1 sm:mr-2" /> 
                <span className="text-xs sm:text-sm">Code</span>
              </button>
              <button
                className={`tab tab-sm sm:tab-lg ${activeRightTab === 'testcase' ? 'tab-active' : ''}`}
                onClick={() => setActiveRightTab('testcase')}
              >
                <FiMenu className="w-4 h-4 sm:w-5 sm:h-5 mr-1 sm:mr-2" /> 
                <span className="text-xs sm:text-sm">Testcase</span>
              </button>
              <button
                className={`tab tab-sm sm:tab-lg ${activeRightTab === 'result' ? 'tab-active' : ''}`}
                onClick={() => setActiveRightTab('result')}
              >
                <FiCheckCircle className="w-4 h-4 sm:w-5 sm:h-5 mr-1 sm:mr-2" /> 
                <span className="text-xs sm:text-sm">Result</span>
              </button>
            </div>
          </div>

          {/* Right Content */}
          <div className="flex-1 flex flex-col">
            {activeRightTab === 'code' && (
              <div className="flex-1 flex flex-col h-[calc(100dvh-180px)]">
                {/* Top Action Bar with Language Dropdown, Run/Submit Buttons */}
                <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center p-2 sm:p-4 border-b border-base-300 bg-base-200 shrink-0 relative gap-3">
                  {/* Left side: Language dropdown */}
                  <div className="flex items-center gap-2">
                    <LanguageSelector />
                    
                    <button 
                      type="button"
                      className="btn btn-xs sm:btn-sm btn-ghost" 
                      onClick={handleFormatCode} 
                      disabled={runLoading || submitLoading || isChangingLanguage}
                      title="Format code (Ctrl+Shift+F)"
                    >
                      <FiFeather className="w-3 h-3 sm:w-4 sm:h-4 mr-1" /> 
                      <span className="text-xs sm:text-sm hidden sm:inline">Format</span>
                    </button>
                    
                    <div ref={settingsRef} className="relative">
                      <button
                        type="button"
                        className="btn btn-xs sm:btn-sm btn-ghost"
                        onClick={() => setShowSettingsPopover(!showSettingsPopover)}
                        aria-label="Editor Settings"
                        disabled={isChangingLanguage}
                      >
                        <FiSettings className="w-3 h-3 sm:w-4 sm:h-4" />
                        <span className="text-xs sm:text-sm hidden sm:inline ml-1">Settings</span>
                      </button>
                      {showSettingsPopover && (
                        <div className="absolute left-0 sm:left-auto sm:right-0 top-full mt-2 w-64 sm:w-72 bg-base-300 rounded-lg shadow-xl p-3 sm:p-4 z-20">
                          <h4 className="font-bold text-md sm:text-lg mb-3 sm:mb-4 text-center">Editor Settings</h4>

                          <div className="mb-3 sm:mb-4">
                            <label className="label py-1">
                              <span className="label-text text-xs sm:text-sm">Theme</span>
                            </label>
                            <div className="flex gap-1 sm:gap-2 justify-center">
                              {Object.entries(monacoThemes).map(([key, value]) => (
                                <button
                                  key={key}
                                  type="button"
                                  className={`btn btn-xs sm:btn-sm ${editorSettings.theme === value ? 'btn-primary' : 'btn-ghost'} flex-1`}
                                  onClick={() => setEditorSettings(prev => ({ ...prev, theme: value }))}
                                >
                                  <span className="text-xs">{key.replace('vs-', '').replace('hc-', '').toUpperCase()}</span>
                                </button>
                              ))}
                            </div>
                          </div>

                          <div className="mb-3 sm:mb-4">
                            <label className="label py-1">
                              <span className="label-text text-xs sm:text-sm">Font Size</span>
                            </label>
                            <div className="flex items-center gap-1 sm:gap-2 justify-center">
                              <button
                                type="button"
                                className="btn btn-xs sm:btn-sm btn-ghost"
                                onClick={() => setEditorSettings(prev => ({ ...prev, fontSize: Math.max(8, prev.fontSize - 1) }))}
                              >
                                -
                              </button>
                              <span className="font-semibold w-8 sm:w-12 text-center text-xs sm:text-sm">{editorSettings.fontSize}px</span>
                              <button
                                type="button"
                                className="btn btn-xs sm:btn-sm btn-ghost"
                                onClick={() => setEditorSettings(prev => ({ ...prev, fontSize: Math.min(24, prev.fontSize + 1) }))}
                              >
                                +
                              </button>
                            </div>
                          </div>

                          <div className="mb-3 sm:mb-4">
                            <label className="label py-1">
                              <span className="label-text text-xs sm:text-sm">Tab Size</span>
                            </label>
                            <div className="flex items-center gap-1 sm:gap-2 justify-center">
                              <button
                                type="button"
                                className="btn btn-xs sm:btn-sm btn-ghost"
                                onClick={() => setEditorSettings(prev => ({ ...prev, tabSize: Math.max(1, prev.tabSize - 1) }))}
                              >
                                -
                              </button>
                              <span className="font-semibold w-8 sm:w-12 text-center text-xs sm:text-sm">{editorSettings.tabSize}</span>
                              <button
                                type="button"
                                className="btn btn-xs sm:btn-sm btn-ghost"
                                onClick={() => setEditorSettings(prev => ({ ...prev, tabSize: Math.min(8, prev.tabSize + 1) }))}
                              >
                                +
                              </button>
                            </div>
                          </div>

                          <div className="flex items-center justify-between py-1">
                            <span className="label-text text-xs sm:text-sm">Minimap</span>
                            <input
                              type="checkbox"
                              className="toggle toggle-primary toggle-sm sm:toggle-md"
                              checked={editorSettings.minimapEnabled}
                              onChange={() => setEditorSettings(prev => ({ ...prev, minimapEnabled: !prev.minimapEnabled }))}
                            />
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                  
                  {/* Right side: Run and Submit buttons */}
                  <div className="flex gap-2 justify-end">
                    <button
                      type="button"
                      className={`btn btn-sm sm:btn-md btn-outline btn-info ${runLoading ? 'loading' : ''} flex items-center gap-2`}
                      onClick={handleRun}
                      disabled={runLoading || submitLoading || isChangingLanguage}
                    >
                      <FiPlay className="w-3 h-3 sm:w-4 sm:h-4" />
                      <span className="text-xs sm:text-sm">{runLoading ? 'Running...' : 'Run'}</span>
                    </button>
                    <button
                      type="button"
                      className={`btn btn-sm sm:btn-md btn-primary ${submitLoading ? 'loading' : ''} flex items-center gap-2`}
                      onClick={handleSubmitCode}
                      disabled={runLoading || submitLoading || isChangingLanguage}
                    >
                      <FiSend className="w-3 h-3 sm:w-4 sm:h-4" />
                      <span className="text-xs sm:text-sm">{submitLoading ? 'Submitting...' : 'Submit'}</span>
                    </button>
                  </div>
                </div>

                {/* Editor Container - Fixed height for mobile */}
                <div className="flex-1 border-b border-base-300 relative min-h-[300px] sm:min-h-[400px]">
                  <div className="absolute inset-0">
                    <Editor
                      height="100%"
                      language={getLanguageForMonaco(selectedLanguage)}
                      value={code}
                      onChange={handleEditorChange}
                      onMount={handleEditorDidMount}
                      theme={editorSettings.theme}
                      options={{
                        fontSize: editorSettings.fontSize,
                        minimap: { enabled: editorSettings.minimapEnabled },
                        tabSize: editorSettings.tabSize,
                        scrollBeyondLastLine: false,
                        automaticLayout: true, // Always true for mobile compatibility
                        wordWrap: 'on',
                        
                        scrollbar: {
                          vertical: 'visible',
                          horizontal: 'visible',
                          verticalScrollbarSize: 10,
                          horizontalScrollbarSize: 10,
                          alwaysConsumeMouseWheel: false, // Prevents scroll hijacking
                        },

                        lineNumbers: isMobileView ? 'off' : 'on',
                        folding: !isMobileView,
                        glyphMargin: false,
                        lineDecorationsWidth: isMobileView ? 5 : 10,
                        lineNumbersMinChars: isMobileView ? 2 : 3,

                        readOnly: false,
                        mouseWheelZoom: false, // Disable zoom on mobile
                        formatOnPaste: true,
                        formatOnType: false,
                        bracketPairColorization: {
                          enabled: true
                        },
                      }}
                    />
                  </div>
                </div>

                {/* Bottom console toggle (optional) */}
                <div className="p-2 sm:p-4 border-t border-base-300 flex flex-col sm:flex-row sm:justify-between gap-2 bg-base-200 shrink-0">
                  <div className="flex gap-2">
                    <button
                      type="button"
                      className="btn btn-xs sm:btn-sm btn-ghost"
                      onClick={() => setActiveRightTab('testcase')}
                    >
                      View Console
                    </button>
                  </div>
                  <div className="flex gap-2 justify-end text-xs sm:text-sm text-base-content/70">
                    <span>Press Ctrl+Shift+F to format code</span>
                  </div>
                </div>
              </div>
            )}

            {activeRightTab === 'testcase' && (
              <div className="flex-1 p-3 sm:p-4 overflow-y-auto custom-scrollbar bg-base-100">
                <h3 className="font-semibold text-lg sm:text-xl mb-4">Test Results</h3>
                {runLoading ? (
                  <LoadingSpinner message="Running test cases..." />
                ) : runResult ? (
                  <div className={`alert ${runResult.success ? 'alert-success' : 'alert-error'} shadow-lg mb-4 text-base-content`}>
                    <div>
                      {runResult.success ? (
                        <div>
                          <h4 className="font-bold text-md sm:text-lg flex items-center gap-2"><FiCheckCircle className="h-5 w-5 sm:h-6 sm:w-6" /> All test cases passed!</h4>
                          <p className="text-xs sm:text-sm mt-2">Runtime: <span className="font-mono">{runResult.runtime} ms</span></p>
                          <p className="text-xs sm:text-sm">Memory: <span className="font-mono">{runResult.memory} KB</span></p>

                          <div className="mt-4 space-y-3">
                            <div className="collapse collapse-arrow bg-base-200">
                              <input type="checkbox" className="peer" />
                              <div className="collapse-title text-sm sm:text-md font-medium">
                                View all {runResult.testCases?.length || 0} Test Cases
                              </div>
                              <div className="collapse-content">
                                {runResult.testCases?.map((tc, i) => (
                                  <div key={i} className="bg-base-300 p-2 sm:p-3 rounded text-xs font-mono border border-base-400 mb-2">
                                    <h5 className="font-bold mb-1">Test Case {i + 1}</h5>
                                    <div><strong>Input:</strong> <span className="text-primary break-all">{tc.stdin || 'N/A'}</span></div>
                                    <div><strong>Expected Output:</strong> <span className="text-success break-all">{tc.expected_output || 'N/A'}</span></div>
                                    <div><strong>Your Output:</strong> <span className="text-base-content break-all">{tc.stdout || 'N/A'}</span></div>
                                    <div className={`mt-1 ${tc.status_id === 3 ? 'text-green-600' : 'text-red-600'}`}>
                                      {tc.status_id === 3 ? '✓ Passed' : '✗ Failed'}
                                      {tc.stderr && <pre className="text-error text-xs mt-1 bg-base-content/10 p-1 sm:p-2 rounded break-all">Error: {tc.stderr}</pre>}
                                    </div>
                                  </div>
                                ))}
                              </div>
                            </div>
                          </div>
                        </div>
                      ) : (
                        <div>
                          <h4 className="font-bold text-md sm:text-lg flex items-center gap-2"><FiXCircle className="h-5 w-5 sm:h-6 sm:w-6" /> Error / Failed Test Cases</h4>
                          <p className="text-xs sm:text-sm mt-2 font-mono text-error break-all">{runResult.errorMessage}</p>

                          {runResult.testCases && runResult.testCases.length > 0 && (
                            <div className="mt-4 space-y-3">
                              {runResult.testCases.find(tc => tc.status_id !== 3) && (
                                <div className="bg-base-200 p-3 sm:p-4 rounded text-xs sm:text-sm font-mono border border-error mb-4">
                                  <h5 className="font-bold text-error mb-2">First Failed Test Case:</h5>
                                  {runResult.testCases.map((tc, i) => tc.status_id !== 3 && (
                                    <div key={`failed-${i}`}>
                                      <div><strong>Input:</strong> <span className="text-primary break-all">{tc.stdin || 'N/A'}</span></div>
                                      <div><strong>Expected Output:</strong> <span className="text-success break-all">{tc.expected_output || 'N/A'}</span></div>
                                      <div><strong>Your Output:</strong> <span className="text-base-content break-all">{tc.stdout || 'N/A'}</span></div>
                                      <div className="text-red-600">
                                        {tc.stderr && <pre className="text-error text-xs mt-1 bg-base-content/10 p-1 sm:p-2 rounded break-all">Error: {tc.stderr}</pre>}
                                      </div>
                                      <div className="font-bold text-red-600 mt-2">Status: ✗ Failed</div>
                                    </div>
                                  )).filter(Boolean)[0]}
                                </div>
                              )}

                              <div className="collapse collapse-arrow bg-base-200">
                                <input type="checkbox" className="peer" />
                                <div className="collapse-title text-sm sm:text-md font-medium">
                                  View all {runResult.testCases?.length || 0} Test Cases
                                </div>
                                <div className="collapse-content">
                                  {runResult.testCases.map((tc, i) => (
                                    <div key={i} className="bg-base-300 p-2 sm:p-3 rounded text-xs font-mono border border-base-400 mb-2">
                                      <h5 className="font-bold mb-1">Test Case {i + 1}</h5>
                                      <div><strong>Input:</strong> <span className="text-primary break-all">{tc.stdin || 'N/A'}</span></div>
                                      <div><strong>Expected Output:</strong> <span className="text-success break-all">{tc.expected_output || 'N/A'}</span></div>
                                      <div><strong>Your Output:</strong> <span className="text-base-content break-all">{tc.stdout || 'N/A'}</span></div>
                                      <div className={`mt-1 ${tc.status_id === 3 ? 'text-green-600' : 'text-red-600'}`}>
                                        {tc.status_id === 3 ? '✓ Passed' : '✗ Failed'}
                                        {tc.stderr && <pre className="text-error text-xs mt-1 bg-base-content/10 p-1 sm:p-2 rounded break-all">Error: {tc.stderr}</pre>}
                                      </div>
                                    </div>
                                  ))}
                                </div>
                              </div>
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                ) : (
                  <div className="text-gray-500 text-center py-8 sm:py-10">
                    <p className="text-sm sm:text-base">Click "Run" to test your code with the example test cases.</p>
                    <p className="mt-2 text-xs sm:text-sm">Output and errors will appear here.</p>
                  </div>
                )}
              </div>
            )}

            {activeRightTab === 'result' && (
              <div className="flex-1 p-3 sm:p-4 overflow-y-auto custom-scrollbar bg-base-100">
                <h3 className="font-semibold text-lg sm:text-xl mb-4">Submission Result</h3>
                {submitLoading ? (
                  <LoadingSpinner message="Submitting your solution..." />
                ) : submitResult ? (
                  <div className={`alert ${submitResult.accepted ? 'alert-success' : 'alert-error'} shadow-lg text-base-content`}>
                    <div>
                      {submitResult.accepted ? (
                        <div>
                          <h4 className="font-bold text-md sm:text-lg flex items-center gap-2"><FiCheckCircle className="h-5 w-5 sm:h-6 sm:w-6" /> Accepted 🎉</h4>
                          <div className="mt-4 space-y-2">
                            <p className="text-sm sm:text-base">Test Cases Passed: <span className="font-mono">{submitResult.passedTestCases}/{submitResult.totalTestCases}</span></p>
                            <p className="text-sm sm:text-base">Runtime: <span className="font-mono">{submitResult.runtime} ms</span></p>
                            <p className="text-sm sm:text-base">Memory: <span className="font-mono">{submitResult.memory} KB</span></p>
                          </div>
                        </div>
                      ) : (
                        <div>
                          <h4 className="font-bold text-md sm:text-lg flex items-center gap-2"><FiXCircle className="h-5 w-5 sm:h-6 sm:w-6" /> Submission Failed</h4>
                          <p className="text-xs sm:text-sm mt-2 font-mono text-error break-all">{submitResult.error}</p>
                          <div className="mt-4 space-y-2">
                            <p className="text-sm sm:text-base">Test Cases Passed: <span className="font-mono">{submitResult.passedTestCases}/{submitResult.totalTestCases}</span></p>
                            {submitResult.totalTestCases > submitResult.passedTestCases && (
                              <p className="text-xs sm:text-sm text-error">
                                Failed on Test Case {submitResult.passedTestCases + 1} (or earlier).
                                Check the "Testcase" tab for details after running.
                              </p>
                            )}
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                ) : (
                  <div className="text-gray-500 text-center py-8 sm:py-10">
                    <p className="text-sm sm:text-base">Click "Submit" to send your solution for evaluation.</p>
                    <p className="mt-2 text-xs sm:text-sm">The final result will appear here.</p>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProblemPage;