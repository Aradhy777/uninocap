import React, { useState, useEffect, useRef } from "react";
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer, 
  Legend
} from "recharts";
import { 
  Building2, 
  MapPin, 
  Compass, 
  GraduationCap, 
  Target, 
  Star, 
  Sparkles, 
  Send, 
  ShieldCheck, 
  PlusCircle, 
  DollarSign, 
  ArrowRightLeft, 
  AlertCircle,
  Plus,
  Trash2,
  Edit2,
  Check,
  X,
  Copy,
  ChevronRight,
  Menu,
  Database,
  Globe,
  ExternalLink,
  MessageSquare,
  HelpCircle
} from "lucide-react";
import { University, StudentReview, ChatMessage, ChatSession } from "./types";

export default function App() {
  // Navigation & UI View Mode State
  const [activeView, setActiveView] = useState<"chat" | "database">("chat");
  const [sidebarOpen, setSidebarOpen] = useState<boolean>(true);
  const [universities, setUniversities] = useState<University[]>([]);
  const [selectedUniId, setSelectedUniId] = useState<string>("apex-tech");
  const [selectedDeptName, setSelectedDeptName] = useState<string>("Computer Science & Engineering");
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [errorStatus, setErrorStatus] = useState<string | null>(null);

  // Compare Mode State inside DB view
  const [isCompareMode, setIsCompareMode] = useState<boolean>(false);
  const [compareUniId, setCompareUniId] = useState<string>("horizon-state");
  const [compareDeptName, setCompareDeptName] = useState<string>("Computer Science & Engineering");

  // Multi-Session Chat States
  const [sessions, setSessions] = useState<ChatSession[]>([]);
  const [activeSessionId, setActiveSessionId] = useState<string>("");
  const [chatInput, setChatInput] = useState<string>("");
  const [isChatLoading, setIsChatLoading] = useState<boolean>(false);
  
  // Renaming chat state
  const [renamingSessionId, setRenamingSessionId] = useState<string | null>(null);
  const [renameInput, setRenameInput] = useState<string>("");

  // Feedback Submission UI state
  const [showReviewForm, setShowReviewForm] = useState<boolean>(false);
  const [reviewForm, setReviewForm] = useState({
    author: "",
    role: "Prospective Student" as "Current Student" | "Alumni" | "Prospective Student",
    rating: 5,
    teachingQuality: 5,
    researchOutput: 5,
    careerOutcomes: 5,
    comment: "",
  });
  const [isSubmittingReview, setIsSubmittingReview] = useState<boolean>(false);
  const [submissionSuccess, setSubmissionSuccess] = useState<string | null>(null);

  // Copy Feedback state
  const [copiedMessageId, setCopiedMessageId] = useState<string | null>(null);

  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Load chat sessions from localStorage on mount
  useEffect(() => {
    try {
      const stored = localStorage.getItem("academic_chats");
      if (stored) {
        const parsed = JSON.parse(stored) as ChatSession[];
        if (parsed && parsed.length > 0) {
          setSessions(parsed);
          setActiveSessionId(parsed[0].id);
          setIsLoading(false);
          return;
        }
      }
    } catch (e) {
      console.error("Local storage read error, creating fresh state", e);
    }

    // Default Fallback Session
    const initialSession: ChatSession = {
      id: "session-default",
      title: "Introduction to Advisor",
      messages: [
        {
          id: "welcome",
          role: "model",
          text: "Hello! I am your AI Academic Advisor grounded in real-time university ratings and live google search. Ask me anything about university academic quality rankings, compare programs, or get a personalized career alignment summary!",
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        }
      ],
      createdAt: new Date().toLocaleDateString()
    };
    setSessions([initialSession]);
    setActiveSessionId(initialSession.id);
  }, []);

  // Save chat sessions configuration to localStorage when changed
  useEffect(() => {
    if (sessions.length > 0) {
      localStorage.setItem("academic_chats", JSON.stringify(sessions));
    }
  }, [sessions]);

  // Fetch current database of academic ratings from server
  const fetchUniversities = async () => {
    try {
      setIsLoading(true);
      const res = await fetch("/api/universities");
      if (!res.ok) throw new Error("Failed to load academic quality data");
      const data = await res.json();
      setUniversities(data);
      setErrorStatus(null);
    } catch (err: any) {
      console.error("Database fetch error:", err);
      setErrorStatus("Could not fetch the live academic ratings. Check if server is running.");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchUniversities();
  }, []);

  // Scroll active chat session feed whenever messages update
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [sessions, activeSessionId, isChatLoading]);

  // Retrieve current active session
  const activeSession = sessions.find(s => s.id === activeSessionId) || sessions[0];

  // Find currently active university list & structures
  const activeUni = universities.find(u => u.id === selectedUniId) || universities[0];
  const activeDeptList = activeUni ? activeUni.departments : [];
  const activeDept = activeDeptList.find(d => d.name === selectedDeptName) || activeDeptList[0];

  // Align comparison structures
  const compareUni = universities.find(u => u.id === compareUniId) || universities[1] || universities[0];
  const compareDeptList = compareUni ? compareUni.departments : [];
  const compareDept = compareDeptList.find(d => d.name === compareDeptName) || compareDeptList[0];

  // Switch university triggers safe department reselection
  const handleUniversityChange = (id: string) => {
    setSelectedUniId(id);
    const uni = universities.find(u => u.id === id);
    if (uni && uni.departments.length > 0) {
      setSelectedDeptName(uni.departments[0].name);
    }
  };

  const handleCompareUniversityChange = (id: string) => {
    setCompareUniId(id);
    const uni = universities.find(u => u.id === id);
    if (uni && uni.departments.length > 0) {
      setCompareDeptName(uni.departments[0].name);
    }
  };

  // Create a new session (ChatGPT "+" style)
  const handleCreateNewSession = () => {
    const newId = `session-${Date.now()}`;
    const newSession: ChatSession = {
      id: newId,
      title: `Advising Session ${sessions.length + 1}`,
      messages: [
        {
          id: `welcome-${Date.now()}`,
          role: "model",
          text: "I've started a new advising session! Ask me about academic quality ratings, teaching, research, placements, or search any university information you'd like me to fetch.",
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        }
      ],
      createdAt: new Date().toLocaleDateString()
    };

    setSessions(prev => [newSession, ...prev]);
    setActiveSessionId(newId);
    setActiveView("chat"); // Ensure active view transitions to chat
  };

  // Delete a session
  const handleDeleteSession = (idToDelete: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (sessions.length <= 1) {
      alert("You need to keep at least one active chat session.");
      return;
    }

    const filtered = sessions.filter(s => s.id !== idToDelete);
    setSessions(filtered);
    
    // If deleted session was active, fall back to first available inside filtered index
    if (activeSessionId === idToDelete) {
      setActiveSessionId(filtered[0].id);
    }
  };

  // Start renaming session state
  const startRenamingSession = (id: string, currentTitle: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setRenamingSessionId(id);
    setRenameInput(currentTitle);
  };

  // Confirm rename of session title
  const handleSaveRename = (idToRename: string) => {
    if (!renameInput.trim()) return;
    setSessions(prev => prev.map(s => {
      if (s.id === idToRename) {
        return { ...s, title: renameInput.trim() };
      }
      return s;
    }));
    setRenamingSessionId(null);
  };

  // Trigger inline keyboard action
  const handleKeyDownRename = (e: React.KeyboardEvent, id: string) => {
    if (e.key === "Enter") {
      handleSaveRename(id);
    } else if (e.key === "Escape") {
      setRenamingSessionId(null);
    }
  };

  // Submit dynamic rating review (Modifies DB on the fly)
  const handleReviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!reviewForm.author.trim() || !reviewForm.comment.trim()) {
      alert("Please provide your name and feedback.");
      return;
    }

    try {
      setIsSubmittingReview(true);
      const res = await fetch("/api/reviews", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          universityId: selectedUniId,
          departmentName: activeDept.name,
          author: reviewForm.author,
          role: reviewForm.role,
          rating: Number(reviewForm.rating),
          comment: reviewForm.comment,
          metricRatings: {
            teachingQuality: Number(reviewForm.teachingQuality),
            careerOutcomes: Number(reviewForm.careerOutcomes),
          }
        }),
      });

      if (!res.ok) throw new Error("Failed to post rating review");
      
      // Reload universities dataset to reflect ratings recalculated in real-time
      await fetchUniversities();
      
      setSubmissionSuccess("Feedback injected! Academic metrics recalculated in the database.");
      setReviewForm({
        author: "",
        role: "Prospective Student",
        rating: 5,
        teachingQuality: 5,
        researchOutput: 5,
        careerOutcomes: 5,
        comment: "",
      });

      setTimeout(() => {
        setSubmissionSuccess(null);
        setShowReviewForm(false);
      }, 3000);

    } catch (err: any) {
      alert("Error adding review: " + err.message);
    } finally {
      setIsSubmittingReview(false);
    }
  };

  // Custom send chat message using Grounding AI with real internet web lookups
  const handleSendMessage = async (textToSend?: string) => {
    const query = textToSend || chatInput;
    if (!query.trim()) return;

    // Create user message object
    const userMessage: ChatMessage = {
      id: `m-${Date.now()}`,
      role: "user",
      text: query,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    // Keep state fully responsive
    let updatedMessages: ChatMessage[] = [];
    
    setSessions(prev => prev.map(s => {
      if (s.id === activeSessionId) {
        updatedMessages = [...s.messages, userMessage];
        
        // Auto rename the session to first query if it was named default
        let updatedTitle = s.title;
        if (s.title.startsWith("Advising Session") || s.title === "New Advising Session") {
          updatedTitle = query.length > 28 ? query.substring(0, 25) + "..." : query;
        }

        return {
          ...s,
          title: updatedTitle,
          messages: updatedMessages
        };
      }
      return s;
    }));

    if (!textToSend) setChatInput("");
    setIsChatLoading(true);

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: updatedMessages,
          selectedUniversityId: selectedUniId,
          selectedDepartmentName: activeDept?.name,
        }),
      });

      if (!res.ok) throw new Error("Failed to trigger grounded advisor reply");
      const responseData = await res.json();

      const advisorMessage: ChatMessage = {
        id: `m-ai-${Date.now()}`,
        role: "model",
        text: responseData.text,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        searchSources: responseData.searchSources || []
      };

      setSessions(prev => prev.map(s => {
        if (s.id === activeSessionId) {
          return {
            ...s,
            messages: [...s.messages, advisorMessage]
          };
        }
        return s;
      }));

    } catch (error: any) {
      console.error("AI Advisor lookup failed:", error);
      setSessions(prev => prev.map(s => {
        if (s.id === activeSessionId) {
          return {
            ...s,
            messages: [
              ...s.messages,
              {
                id: `m-err-${Date.now()}`,
                role: "model",
                text: "I was unable to process this request. Please verify that your system environment is fully constructed.",
                timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
              }
            ]
          };
        }
        return s;
      }));
    } finally {
      setIsChatLoading(false);
    }
  };

  // Rapid suggestions clicked
  const handleSuggestedPromptClick = (promptText: string) => {
    handleSendMessage(promptText);
  };

  // Copy response text to clipboard
  const handleCopyToClipboard = (text: string, msgId: string) => {
    navigator.clipboard.writeText(text);
    setCopiedMessageId(msgId);
    setTimeout(() => setCopiedMessageId(null), 2000);
  };

  // Recharts score structure getter
  const getChartData = () => {
    if (!activeDept) return [];
    return [
      { name: "Teaching Quality", Score: activeDept.metrics.teachingQuality },
      { name: "Research Output", Score: activeDept.metrics.researchOutput },
      { name: "Placement Careers", Score: activeDept.metrics.careerOutcomes },
      { name: "Student Support", Score: activeDept.metrics.studentSupport },
      { name: "Facilities Labs", Score: activeDept.metrics.facilities },
      { name: "Diversity Culture", Score: activeDept.metrics.diversity },
    ];
  };

  const getComparisonChartData = () => {
    if (!activeDept || !compareDept) return [];
    return [
      { 
        name: "Teaching Quality", 
        [activeUni?.name.split(" ")[0]]: activeDept.metrics.teachingQuality,
        [compareUni?.name.split(" ")[0]]: compareDept.metrics.teachingQuality,
      },
      { 
        name: "Research Output", 
        [activeUni?.name.split(" ")[0]]: activeDept.metrics.researchOutput,
        [compareUni?.name.split(" ")[0]]: compareDept.metrics.researchOutput,
      },
      { 
        name: "Placements Rate", 
        [activeUni?.name.split(" ")[0]]: activeDept.metrics.careerOutcomes,
        [compareUni?.name.split(" ")[0]]: compareDept.metrics.careerOutcomes,
      },
      { 
        name: "Student Support", 
        [activeUni?.name.split(" ")[0]]: activeDept.metrics.studentSupport,
        [compareUni?.name.split(" ")[0]]: compareDept.metrics.studentSupport,
      },
      { 
        name: "Facilities Labs", 
        [activeUni?.name.split(" ")[0]]: activeDept.metrics.facilities,
        [compareUni?.name.split(" ")[0]]: compareDept.metrics.facilities,
      },
      { 
        name: "Diversity Culture", 
        [activeUni?.name.split(" ")[0]]: activeDept.metrics.diversity,
        [compareUni?.name.split(" ")[0]]: compareDept.metrics.diversity,
      },
    ];
  };

  // Markdown parser
  const renderAdvisorMessage = (text: string) => {
    const lines = text.split("\n");
    return lines.map((line, idx) => {
      let trimmed = line.trim();
      if (!trimmed) return <div key={idx} className="h-3" />;

      if (trimmed.startsWith("### ")) {
        return <h4 key={idx} className="text-xs font-bold text-slate-800 font-display mt-3 mb-1">{trimmed.replace("### ", "")}</h4>;
      }
      if (trimmed.startsWith("## ")) {
        return <h3 key={idx} className="text-sm font-extrabold text-slate-900 font-display mt-4 mb-2 border-b border-slate-100 pb-1">{trimmed.replace("## ", "")}</h3>;
      }
      if (trimmed.startsWith("# ")) {
        return <h2 key={idx} className="text-base font-extrabold text-slate-900 font-display mt-5 mb-2.5">{trimmed.replace("# ", "")}</h2>;
      }

      if (trimmed.startsWith("* ") || trimmed.startsWith("- ")) {
        return (
          <li key={idx} className="ml-5 list-disc text-xs text-slate-600 mb-1.5 leading-relaxed">
            {parseInlineDecorators(trimmed.substring(2))}
          </li>
        );
      }

      const numMatch = trimmed.match(/^\d+\.\s(.*)/);
      if (numMatch) {
        return (
          <li key={idx} className="ml-5 list-decimal text-xs text-slate-600 mb-1.5 leading-relaxed">
            {parseInlineDecorators(numMatch[1])}
          </li>
        );
      }

      return <p key={idx} className="text-xs text-slate-600 leading-relaxed mb-2.5">{parseInlineDecorators(trimmed)}</p>;
    });
  };

  const parseInlineDecorators = (chunk: string) => {
    const parts = chunk.split(/\*\*(.*?)\*\*/g);
    return parts.map((part, i) => {
      if (i % 2 === 1) {
        return <strong key={i} className="font-semibold text-slate-950">{part}</strong>;
      }
      const codeParts = part.split(/`(.*?)`/g);
      return codeParts.map((sub, j) => {
        if (j % 2 === 1) {
          return <code key={j} className="bg-slate-100/80 text-blue-600 px-1 py-0.5 rounded font-mono text-[10px]">{sub}</code>;
        }
        return sub;
      });
    });
  };

  return (
    <div className="h-screen bg-slate-50 text-slate-900 font-sans flex overflow-hidden">
      
      {/* 1. ChatGPT-style Left Sidebar */}
      <aside 
        id="chatgpt-left-sidebar"
        className={`bg-slate-900 text-slate-100 flex flex-col transition-all duration-300 relative z-30 shrink-0 ${
          sidebarOpen ? "w-72 border-r border-slate-800" : "w-0 overflow-hidden"
        }`}
      >
        {/* Sidebar Header */}
        <div className="p-4 border-b border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="bg-blue-600 text-white p-1.5 rounded-lg">
              <GraduationCap className="w-5 h-5" />
            </div>
            <div>
              <span className="font-bold text-sm tracking-tight block text-white font-display">Academic AI</span>
              <span className="text-[10px] text-slate-400 font-medium tracking-wider uppercase font-mono">Real-Time Advisor</span>
            </div>
          </div>
          
          <button 
            id="close-sidebar-inner"
            onClick={() => setSidebarOpen(false)}
            className="p-1 rounded-md text-slate-400 hover:text-white hover:bg-slate-800 transition"
          >
            <ChevronRight className="w-4 h-4 rotate-180" />
          </button>
        </div>

        {/* New Chat Button */}
        <div className="p-3">
          <button
            id="btn-new-chat-session"
            onClick={handleCreateNewSession}
            className="w-full border border-slate-705 text-white hover:bg-slate-800 rounded-lg p-2.5 text-xs font-semibold flex items-center justify-center gap-2 transition duration-200 border-dashed"
          >
            <Plus className="w-4 h-4 text-slate-350" />
            New Advising Session
          </button>
        </div>

        {/* Sessions scroll feed container */}
        <div className="flex-1 overflow-y-auto px-2 py-3 space-y-1 select-none">
          <div className="text-[10px] uppercase font-bold text-slate-550 px-3 py-1 cursor-default font-mono tracking-wider">
            History Sessions
          </div>
          
          {sessions.map((session) => {
            const isActive = session.id === activeSessionId;
            const isEditing = session.id === renamingSessionId;

            return (
              <div
                key={session.id}
                onClick={() => {
                  setActiveSessionId(session.id);
                  setActiveView("chat"); // Auto jump back into chat mode when switching historics
                }}
                className={`group flex items-center justify-between px-3 py-2.5 rounded-lg text-xs leading-none transition-all cursor-pointer relative ${
                  isActive 
                    ? "bg-slate-800 text-white font-medium" 
                    : "text-slate-300 hover:bg-slate-800/50 hover:text-white"
                }`}
              >
                <div className="flex items-center gap-2.5 min-w-0 flex-1">
                  <MessageSquare className={`w-3.5 h-3.5 shrink-0 ${isActive ? 'text-blue-400' : 'text-slate-400'}`} />
                  
                  {isEditing ? (
                    <input
                      type="text"
                      value={renameInput}
                      onChange={(e) => setRenameInput(e.target.value)}
                      onBlur={() => handleSaveRename(session.id)}
                      onKeyDown={(e) => handleKeyDownRename(e, session.id)}
                      autoFocus
                      className="bg-slate-950 text-white border border-blue-500 rounded px-1.5 py-0.5 text-xs font-medium w-full outline-hidden"
                      onClick={(e) => e.stopPropagation()}
                    />
                  ) : (
                    <span className="truncate pr-1 block text-left">
                      {session.title}
                    </span>
                  )}
                </div>

                {/* Session Action Control Buttons */}
                {!isEditing && (
                  <div className="opacity-0 group-hover:opacity-100 flex items-center gap-1 transition-opacity shrink-0 ml-1">
                    <button
                      onClick={(e) => startRenamingSession(session.id, session.title, e)}
                      title="Rename advising session"
                      className="p-1 rounded hover:bg-slate-700 text-slate-300 hover:text-white transition"
                    >
                      <Edit2 className="w-3 h-3" />
                    </button>
                    <button
                      onClick={(e) => handleDeleteSession(session.id, e)}
                      title="Delete advising chat"
                      className="p-1 rounded hover:bg-slate-700 text-slate-300 hover:text-red-400 transition"
                    >
                      <Trash2 className="w-3 h-3" />
                    </button>
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Sidebar Footer Navigation Switcher */}
        <div className="p-3 border-t border-slate-800 bg-slate-950/60 text-slate-300">
          <div className="flex flex-col gap-2">
            <div className="text-[10px] uppercase font-bold text-slate-400 px-1 cursor-default font-mono tracking-wider">
              Mode Selection
            </div>
            
            <button
              onClick={() => setActiveView("chat")}
              className={`w-full text-left p-2 rounded-lg flex items-center gap-2 text-xs transition font-semibold ${
                activeView === "chat" 
                  ? "bg-blue-600 text-white" 
                  : "hover:bg-slate-800 hover:text-white text-slate-300"
              }`}
            >
              <Sparkles className="w-4 h-4 shrink-0" />
              ChatGPT Advisor
            </button>
            
            <button
              onClick={() => setActiveView("database")}
              className={`w-full text-left p-2 rounded-lg flex items-center gap-2 text-xs transition font-semibold ${
                activeView === "database" 
                  ? "bg-blue-600 text-white" 
                  : "hover:bg-slate-800 hover:text-white text-slate-300"
              }`}
            >
              <Database className="w-4 h-4 shrink-0" />
              Academic Ratings DB
            </button>
          </div>

          <div className="mt-4 pt-3 border-t border-slate-805 flex items-center gap-2 text-3xs text-slate-400 font-medium">
            <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            <span>Search Grounding ACTIVE</span>
          </div>
        </div>
      </aside>

      {/* 2. Right Main Panel */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden relative">
        
        {/* Main Panel Top Bar */}
        <header className="bg-white border-b border-slate-200 h-14 min-h-14 shrink-0 px-4 md:px-6 flex items-center justify-between select-none">
          <div className="flex items-center gap-2.5">
            {!sidebarOpen && (
              <button
                id="open-sidebar-outer"
                onClick={() => setSidebarOpen(true)}
                className="p-1.5 rounded-lg border border-slate-250 text-slate-600 hover:bg-slate-50 transition"
              >
                <Menu className="w-4.5 h-4.5" />
              </button>
            )}
            
            <div>
              <h2 className="font-bold text-xs md:text-sm font-display tracking-tight text-slate-900 flex items-center gap-1.5">
                {activeView === "chat" ? activeSession?.title : "University Academic Rankings Database"}
                <span className="text-3xs font-mono uppercase bg-blue-100 text-blue-700 px-1.5 py-0.5 rounded font-bold">
                  {activeView}
                </span>
              </h2>
            </div>
          </div>

          {/* Clean Segmented Tab Control in Header */}
          <div className="flex items-center gap-1 bg-slate-100 p-1.5 rounded-lg border border-slate-200">
            <button
              onClick={() => setActiveView("chat")}
              className={`text-2xs font-semibold px-3 py-1 rounded transition-all ${
                activeView === "chat"
                  ? "bg-white text-slate-900 shadow-3xs"
                  : "text-slate-500 hover:text-slate-800"
              }`}
            >
              Advisor Chat
            </button>
            <button
              onClick={() => setActiveView("database")}
              className={`text-2xs font-semibold px-3 py-1 rounded transition-all ${
                activeView === "database"
                  ? "bg-white text-slate-900 shadow-3xs"
                  : "text-slate-500 hover:text-slate-800"
              }`}
            >
              Database Explorer
            </button>
          </div>
        </header>

        {/* 3. Central Working Canvas Area */}
        <div className="flex-1 overflow-y-auto min-w-0 flex flex-col bg-slate-50 relative">

          {/* MODE A: ChatGPT advisor chat */}
          {activeView === "chat" ? (
            <div className="flex-1 flex flex-col justify-between max-w-full h-full relative">
              
              {/* Message scroll container */}
              <div className="flex-1 overflow-y-auto p-4 md:p-6 lg:p-8 space-y-6">
                
                {/* ChatGPT Minimal Welcome Page Landing (No query has been asked yet except the welcome message) */}
                {activeSession?.messages.length <= 1 && (
                  <div className="max-w-2xl mx-auto py-8 md:py-12 text-center flex flex-col items-center">
                    <div className="w-12 h-12 rounded-xl bg-blue-100 text-blue-600 flex items-center justify-center mb-4 ring-8 ring-blue-50">
                      <GraduationCap className="w-7 h-7" />
                    </div>
                    <h3 className="text-lg md:text-xl font-bold font-display tracking-tight text-slate-950">
                      Which program would you like to advise today?
                    </h3>
                    <p className="text-xs text-slate-500 max-w-md mt-1 mb-8">
                      Grounded results pulling directly from the university metrics database with live Google Search support for recent events.
                    </p>

                    {/* Presets Grid */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 w-full max-w-xl text-left select-none">
                      <button
                        onClick={() => handleSuggestedPromptClick("Compare ApexTech vs Horizon State (HSU) Computer Science programs.")}
                        className="p-3.5 rounded-xl border border-slate-200 bg-white hover:border-blue-500 hover:bg-slate-50/50 hover:shadow-2xs transition-all text-xs"
                      >
                        <span className="font-semibold text-slate-800 block">Compare CS Rankings</span>
                        <span className="text-3xs text-slate-400 mt-1 block">Contrast curriculum, placements and selective rates.</span>
                      </button>

                      <button
                        onClick={() => handleSuggestedPromptClick("Which university has the best student support, and why?")}
                        className="p-3.5 rounded-xl border border-slate-200 bg-white hover:border-blue-500 hover:bg-slate-50/50 hover:shadow-2xs transition-all text-xs"
                      >
                        <span className="font-semibold text-slate-800 block">Evaluate Support Rating</span>
                        <span className="text-3xs text-slate-400 mt-1 block font-normal">Check student welfare reviews from the database.</span>
                      </button>

                      <button
                        onClick={() => handleSuggestedPromptClick("Contrast the career outcomes and tuition cost at Beacon Liberal Arts College vs ApexTech.")}
                        className="p-3.5 rounded-xl border border-slate-200 bg-white hover:border-blue-500 hover:bg-slate-50/50 hover:shadow-2xs transition-all text-xs"
                      >
                        <span className="font-semibold text-slate-800 block">Tuition vs Placements ROI</span>
                        <span className="text-3xs text-slate-400 mt-1 block">See tuition fee offsets against career outcome scores.</span>
                      </button>

                      <button
                        onClick={() => handleSuggestedPromptClick("Search the web for current updates or ratings of university ranking trends in MC.")}
                        className="p-3.5 rounded-xl border border-slate-200 bg-white hover:border-blue-500 hover:bg-slate-50/50 hover:shadow-2xs transition-all text-xs"
                      >
                        <span className="font-semibold text-slate-800 block">🔍 Web Search Trends</span>
                        <span className="text-3xs text-slate-400 mt-1 block">Uses live Google Grounding to fetch external ranks.</span>
                      </button>
                    </div>
                  </div>
                )}

                {/* Render messages sequentially */}
                {activeSession?.messages.map((msg) => {
                  const isModel = msg.role === "model";
                  return (
                    <div 
                      key={msg.id} 
                      className={`flex gap-4 max-w-3xl mx-auto items-start ${
                        isModel ? "" : "flex-row-reverse"
                      }`}
                    >
                      {/* Avatar */}
                      <div className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 border text-xs font-bold leading-none ${
                        isModel 
                          ? "bg-slate-900 border-slate-800 text-slate-100" 
                          : "bg-blue-100 border-blue-200 text-blue-700"
                      }`}>
                        {isModel ? <Sparkles className="w-4 h-4 text-amber-400 animate-pulse" /> : "ME"}
                      </div>

                      {/* Msg bubble container */}
                      <div className="flex-1 space-y-2 max-w-[calc(100%-3rem)] text-left">
                        
                        <div className={`p-4 rounded-2xl border text-left flex flex-col ${
                          isModel 
                            ? "bg-white border-slate-200 text-slate-800 shadow-2xs" 
                            : "bg-blue-600 border-blue-600 text-white shadow-2xs rounded-tr-none"
                        }`}>
                          
                          {/* Inner Text Block */}
                          <div className={`prose max-w-none ${!isModel && "text-white"}`}>
                            {isModel ? renderAdvisorMessage(msg.text) : (
                              <p className="text-xs font-sans leading-relaxed whitespace-pre-wrap">{msg.text}</p>
                            )}
                          </div>

                          {/* Grounding web resources block inside model answer */}
                          {isModel && msg.searchSources && msg.searchSources.length > 0 && (
                            <div className="border-t border-slate-100 pt-3 mt-3.5 bg-slate-50/50 p-2 text-left rounded-lg">
                              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 font-mono flex items-center gap-1.5 mb-2 select-none">
                                <Globe className="w-3.5 h-3.5 text-blue-500 animate-pulse" />
                                Grounded Web Search Sources
                              </span>
                              
                              <div className="flex flex-wrap gap-2 text-xs">
                                {msg.searchSources.map((src, srcIdx) => (
                                  <a
                                    key={srcIdx}
                                    href={src.uri}
                                    target="_blank"
                                    rel="noreferrer"
                                    className="inline-flex items-center gap-1 border border-slate-200 bg-white hover:bg-slate-100 hover:border-slate-300 text-[10px] text-blue-800 font-medium px-2 py-0.7 rounded-md transition-colors"
                                  >
                                    <span className="truncate max-w-[150px]">{src.title}</span>
                                    <ExternalLink className="w-2.5 h-2.5 text-slate-400 shrink-0" />
                                  </a>
                                ))}
                              </div>
                            </div>
                          )}
                        </div>

                        {/* Extra metadata and actions */}
                        <div className={`flex items-center gap-2 text-[10px] text-slate-500 font-mono px-1 select-none ${
                          isModel ? "" : "justify-end"
                        }`}>
                          <span className="text-4xs text-slate-400 uppercase">{msg.timestamp}</span>
                          
                          {isModel && (
                            <>
                              <button
                                onClick={() => handleCopyToClipboard(msg.text, msg.id)}
                                className="p-1 rounded hover:bg-slate-250 cursor-pointer text-slate-400 hover:text-slate-600 transition flex items-center gap-0.5"
                                title="Copy full response"
                              >
                                <Copy className="w-3 h-3" />
                                <span>{copiedMessageId === msg.id ? "Copied" : "Copy"}</span>
                              </button>
                            </>
                          )}
                        </div>

                      </div>
                    </div>
                  );
                })}

                {/* Inner loader indicator during generation request */}
                {isChatLoading && (
                  <div className="flex gap-4 max-w-3xl mx-auto items-start">
                    <div className="w-8 h-8 rounded-lg bg-slate-900 border border-slate-800 text-slate-100 flex items-center justify-center shrink-0">
                      <Sparkles className="w-4 h-4 text-amber-500 animate-pulse" />
                    </div>
                    <div className="flex-1 bg-white border border-slate-200 rounded-2xl p-4 shadow-3xs text-left max-w-[calc(100%-3rem)]">
                      <div className="flex items-center gap-3">
                        <div className="flex space-x-1">
                          <span className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                          <span className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                          <span className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
                        </div>
                        <span className="text-3xs text-slate-400 uppercase font-mono font-bold tracking-wider flex items-center gap-1 shrink-0">
                          <Globe className="w-3.5 h-3.5 animate-spin text-blue-500" /> Grounding internet resources & formulating summary...
                        </span>
                      </div>
                    </div>
                  </div>
                )}

                <div ref={messagesEndRef} />
              </div>

              {/* Bottom Fixed Chat Input Hanger area */}
              <div className="p-4 border-t border-slate-200 bg-white select-none shrink-0">
                <div className="max-w-3xl mx-auto">
                  <form
                    onSubmit={(e) => { e.preventDefault(); handleSendMessage(); }}
                    className="relative flex items-center bg-slate-100 border border-slate-250 hover:bg-slate-50 focus-within:bg-white focus-within:border-blue-500 focus-within:ring-2 focus-within:ring-blue-100 rounded-2xl transition duration-200"
                  >
                    <textarea
                      value={chatInput}
                      onChange={(e) => setChatInput(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter" && !e.shiftKey) {
                          e.preventDefault();
                          handleSendMessage();
                        }
                      }}
                      placeholder={`Message Advising AI, e.g. "Contrast modern facilities of ApexTech and Beacon College"`}
                      rows={1}
                      className="w-full bg-transparent resize-none text-xs text-slate-800 py-3.5 pl-4 pr-16 focus:outline-hidden leading-relaxed font-sans"
                    />

                    <div className="absolute right-3 flex items-center gap-2">
                      <button
                        type="submit"
                        disabled={isChatLoading || !chatInput.trim()}
                        className="bg-blue-600 hover:bg-blue-700 text-white rounded-xl p-2 transition disabled:opacity-40 disabled:hover:bg-blue-600 flex items-center justify-center"
                      >
                        <Send className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </form>
                  <p className="text-[10px] text-slate-400 text-center mt-2.5 font-sans">
                    Advisor is grounded in the live academic rating database on the next tab. Google Search is enabled dynamically to double-check ratings.
                  </p>
                </div>
              </div>

            </div>
          ) : (
            /* MODE B: Core Academic Ratings Database Explorer */
            <div className="p-4 md:p-6 lg:p-8 max-w-6xl mx-auto space-y-6">
              
              {/* Database Context selection picker row */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-left">
                {universities.map((uni) => (
                  <button
                    key={uni.id}
                    onClick={() => handleUniversityChange(uni.id)}
                    className={`relative p-4 rounded-xl border text-left transition-all ${
                      selectedUniId === uni.id
                        ? "border-blue-500 bg-blue-50/50 ring-2 ring-blue-500/20 shadow-xs"
                        : "border-slate-200 bg-white hover:border-slate-350 hover:bg-slate-50"
                    }`}
                  >
                    <div className="flex justify-between items-start mb-2">
                      <div className="p-1 rounded bg-slate-100 text-slate-600">
                        <Building2 className="w-4 h-4" />
                      </div>
                      <div className="flex items-center gap-1 bg-yellow-50 px-1.5 py-0.5 rounded border border-yellow-250 text-yellow-700">
                        <Star className="w-3 h-3 fill-yellow-400 text-yellow-600" />
                        <span className="text-3xs font-bold font-mono">{uni.overallRating}</span>
                      </div>
                    </div>
                    <h3 className="font-bold text-xs tracking-tight text-slate-900 font-display line-clamp-1">{uni.name}</h3>
                    <p className="text-[10px] text-slate-500 flex items-center gap-1 mt-1">
                      <MapPin className="w-3 h-3 shrink-0" /> {uni.location}
                    </p>
                  </button>
                ))}
              </div>

              {/* Department quality details panel */}
              <div className="bg-white rounded-2xl border border-slate-200 shadow-2xs overflow-hidden flex flex-col">
                
                {/* Header card controller */}
                <div className="p-4 md:p-5 border-b border-slate-200 bg-slate-50/80 flex flex-col md:flex-row md:items-center md:justify-between gap-4 text-left">
                  <div className="flex items-center gap-2">
                    <Compass className="w-5 h-5 text-gray-700" />
                    <div>
                      <h3 className="font-bold text-sm font-display text-slate-900">Department metrics interactive dashboard</h3>
                      <p className="text-3xs text-slate-500 mt-0.5">Explore curriculum evaluations, admissions selectivity & academic statistics</p>
                    </div>
                  </div>

                  {/* Mode Toggles */}
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      onClick={() => setIsCompareMode(false)}
                      className={`text-[10px] font-bold px-3 py-1.5 rounded-lg border transition ${
                        !isCompareMode
                          ? "bg-white border-slate-300 text-slate-800 shadow-3xs"
                          : "border-transparent text-slate-500 hover:text-slate-850"
                      }`}
                    >
                      Single View
                    </button>
                    <button
                      onClick={() => setIsCompareMode(true)}
                      className={`text-[10px] font-bold px-3 py-1.5 rounded-lg border transition flex items-center gap-1 ${
                        isCompareMode
                          ? "bg-white border-slate-300 text-slate-800 shadow-3xs"
                          : "border-transparent text-slate-500 hover:text-slate-850"
                      }`}
                    >
                      <ArrowRightLeft className="w-3 h-3" />
                      Comparison View
                    </button>
                  </div>
                </div>

                {/* Selected tab bar selection */}
                {!isCompareMode ? (
                  <div className="flex flex-wrap gap-1.5 p-3.5 bg-white border-b border-slate-100 select-none">
                    {activeDeptList.map((dept) => (
                      <button
                        key={dept.name}
                        onClick={() => setSelectedDeptName(dept.name)}
                        className={`text-2xs px-3 py-1.5 rounded-xl font-semibold transition-all ${
                          selectedDeptName === dept.name
                            ? "bg-slate-900 text-white shadow-2xs"
                            : "bg-slate-100 hover:bg-slate-200 text-slate-600"
                        }`}
                      >
                        {dept.name}
                      </button>
                    ))}
                  </div>
                ) : (
                  <div className="p-4 bg-slate-50/60 border-b border-slate-200 grid grid-cols-1 sm:grid-cols-2 gap-4 text-left">
                    <div>
                      <label className="block text-[10px] font-bold text-slate-500 mb-1 font-mono uppercase tracking-wider">PROGRAM A (Focus)</label>
                      <div className="flex gap-2">
                        <select
                          value={selectedUniId}
                          onChange={(e) => handleUniversityChange(e.target.value)}
                          className="bg-white border border-slate-250 text-2xs rounded-lg px-2 py-1.5 w-1/2 font-medium"
                        >
                          {universities.map(u => (
                            <option key={u.id} value={u.id}>{u.name.split(" ")[0]}</option>
                          ))}
                        </select>
                        <select
                          value={selectedDeptName}
                          onChange={(e) => setSelectedDeptName(e.target.value)}
                          className="bg-white border border-slate-250 text-2xs rounded-lg px-2 py-1.5 w-1/2 font-medium"
                        >
                          {activeDeptList.map(d => (
                            <option key={d.name} value={d.name}>{d.name}</option>
                          ))}
                        </select>
                      </div>
                    </div>

                    <div>
                      <label className="block text-[10px] font-bold text-slate-500 mb-1 font-mono uppercase tracking-wider">PROGRAM B (Comparison)</label>
                      <div className="flex gap-2">
                        <select
                          value={compareUniId}
                          onChange={(e) => handleCompareUniversityChange(e.target.value)}
                          className="bg-white border border-slate-250 text-2xs rounded-lg px-2 py-1.5 w-1/2 font-medium"
                        >
                          {universities.map(u => (
                            <option key={u.id} value={u.id}>{u.name.split(" ")[0]}</option>
                          ))}
                        </select>
                        <select
                          value={compareDeptName}
                          onChange={(e) => setCompareDeptName(e.target.value)}
                          className="bg-white border border-slate-250 text-2xs rounded-lg px-2 py-1.5 w-1/2 font-medium"
                        >
                          {compareDeptList.map(d => (
                            <option key={d.name} value={d.name}>{d.name}</option>
                          ))}
                        </select>
                      </div>
                    </div>
                  </div>
                )}

                {/* Content Pane details view rendering */}
                <div className="p-6 text-left">
                  {!isCompareMode && activeDept ? (
                    <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-start">
                      
                      {/* Left Block Ratings Card */}
                      <div className="md:col-span-4 flex flex-col gap-4">
                        <div className="bg-slate-50 rounded-xl p-4 border border-slate-200">
                          <span className="text-[10px] uppercase text-slate-400 font-bold tracking-wider font-mono block">Department Rating</span>
                          <div className="flex items-baseline gap-1 mt-1">
                            <span className="text-3xl font-extrabold font-display text-blue-600">{activeDept.rating}</span>
                            <span className="text-xs text-slate-400">/ 5.0 rating</span>
                          </div>
                          
                          <div className="flex items-center gap-1 mt-2.5">
                            <div className="flex">
                              {[1, 2, 3, 4, 5].map((s) => (
                                <Star 
                                  key={s} 
                                  className={`w-3.5 h-3.5 ${
                                    s <= Math.round(activeDept.rating)
                                      ? "fill-yellow-400 text-yellow-500" 
                                      : "text-slate-350"
                                  }`} 
                                />
                              ))}
                            </div>
                            <span className="text-[10px] font-semibold text-slate-500 ml-1">
                              ({activeDept.studentReviews.length} reviews)
                            </span>
                          </div>
                        </div>

                        <div className="grid grid-cols-2 gap-2.5">
                          <div className="bg-white p-3 rounded-xl border border-slate-150">
                            <div className="flex items-center gap-1 text-slate-500 mb-1 font-mono">
                              <Target className="w-3.5 h-3.5 text-slate-400" />
                              <span className="text-[9px] font-bold uppercase tracking-wider">Selective</span>
                            </div>
                            <span className="text-sm font-bold text-slate-850">{activeDept.admissionRatio}</span>
                          </div>

                          <div className="bg-white p-3 rounded-xl border border-slate-150">
                            <div className="flex items-center gap-1 text-slate-500 mb-1 font-mono">
                              <DollarSign className="w-3.5 h-3.5 text-slate-400" />
                              <span className="text-[9px] font-bold uppercase tracking-wider">Tuition Fees</span>
                            </div>
                            <span className="text-xs font-bold text-slate-850">${activeDept.annualTuition.toLocaleString()}</span>
                          </div>
                        </div>

                        <div className="bg-white p-3 rounded-xl border border-slate-150 text-left">
                          <div className="flex items-center gap-1 text-slate-500 mb-1 font-mono">
                            <ShieldCheck className="w-4 h-4 text-emerald-500" />
                            <span className="text-[9px] font-bold uppercase tracking-wider">Accreditations</span>
                          </div>
                          <p className="text-[10px] font-bold text-slate-700 leading-tight">{activeDept.acacreditation || activeDept.accreditation}</p>
                        </div>
                      </div>

                      {/* Right Block Recharts Evaluation Bar */}
                      <div className="md:col-span-8 flex flex-col gap-4">
                        <div className="bg-slate-50 rounded-xl p-4 border border-slate-200">
                          <h4 className="text-xs font-bold font-display text-slate-850 mb-3 flex items-center justify-between">
                            <span>Evaluated Academic Factors breakdown</span>
                            <span className="text-[10px] text-slate-400 font-mono font-medium">1.5 - 5.0 Quality Indices</span>
                          </h4>
                          
                          <div className="h-60 w-full mt-1.5">
                            <ResponsiveContainer width="100%" height="100%">
                              <BarChart data={getChartData()} margin={{ top: 5, right: 10, left: -25, bottom: 5 }}>
                                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                                <XAxis dataKey="name" tick={{ fontSize: 9, fill: '#64748b' }} axisLine={false} tickLine={false} />
                                <YAxis domain={[0, 5]} ticks={[1, 2, 3, 4, 5]} tick={{ fontSize: 9, fill: '#64748b' }} axisLine={false} tickLine={false} />
                                <Tooltip 
                                  contentStyle={{ background: '#0f172a', border: 'none', borderRadius: '8px', color: '#fff' }} 
                                  labelStyle={{ fontSize: '10px', fontWeight: 'bold' }}
                                  itemStyle={{ fontSize: '10px', color: '#60a5fa' }}
                                />
                                <Bar dataKey="Score" fill="#2563eb" radius={[4, 4, 0, 0]} barSize={32} />
                              </BarChart>
                            </ResponsiveContainer>
                          </div>
                        </div>
                      </div>

                    </div>
                  ) : (
                    /* Side component comparison renders */
                    <div className="flex flex-col gap-5">
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-left">
                        
                        <div className="bg-blue-50/20 border border-blue-200 rounded-xl p-4">
                          <div className="flex items-center gap-1.5 mb-2 select-none">
                            <span className="w-2.5 h-2.5 rounded-full bg-blue-600 shrink-0 animate-pulse" />
                            <h4 className="font-bold text-xs text-slate-800">{activeUni?.name.split(" ")[0]} - {activeDept?.name}</h4>
                          </div>
                          
                          <div className="grid grid-cols-3 gap-2">
                            <div className="bg-white p-2 rounded border border-slate-150">
                              <span className="text-[9px] text-slate-400 font-bold block font-mono">Rating</span>
                              <span className="text-xs font-bold text-blue-600 block">{activeDept?.rating}/5.0</span>
                            </div>
                            <div className="bg-white p-2 rounded border border-slate-150">
                              <span className="text-[9px] text-slate-400 font-bold block font-mono">Admission</span>
                              <span className="text-xs font-bold text-slate-700 block">{activeDept?.admissionRatio}</span>
                            </div>
                            <div className="bg-white p-2 rounded border border-slate-150">
                              <span className="text-[9px] text-slate-400 font-bold block font-mono">Cost</span>
                              <span className="text-xs font-bold text-slate-700 block">${activeDept?.annualTuition.toLocaleString()}</span>
                            </div>
                          </div>
                        </div>

                        <div className="bg-purple-50/20 border border-purple-200 rounded-xl p-4">
                          <div className="flex items-center gap-1.5 mb-2 select-none">
                            <span className="w-2.5 h-2.5 rounded-full bg-purple-600 shrink-0" />
                            <h4 className="font-bold text-xs text-slate-800">{compareUni?.name.split(" ")[0]} - {compareDept?.name}</h4>
                          </div>
                          
                          <div className="grid grid-cols-3 gap-2">
                            <div className="bg-white p-2 rounded border border-slate-150">
                              <span className="text-[9px] text-slate-400 font-bold block font-mono">Rating</span>
                              <span className="text-xs font-bold text-purple-600 block">{compareDept?.rating}/5.0</span>
                            </div>
                            <div className="bg-white p-2 rounded border border-slate-150">
                              <span className="text-[9px] text-slate-400 font-bold block font-mono">Admission</span>
                              <span className="text-xs font-bold text-slate-700 block">{compareDept?.admissionRatio}</span>
                            </div>
                            <div className="bg-white p-2 rounded border border-slate-150">
                              <span className="text-[9px] text-slate-400 font-bold block font-mono">Cost</span>
                              <span className="text-xs font-bold text-slate-700 block">${compareDept?.annualTuition.toLocaleString()}</span>
                            </div>
                          </div>
                        </div>

                      </div>

                      {/* Side by side chart */}
                      <div className="bg-slate-50 border border-slate-200 rounded-xl p-5">
                        <span className="text-xs font-bold text-slate-800 block mb-3 font-display">Side-by-Side Quality Index Comparison Charts</span>
                        <div className="h-64 w-full">
                          <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={getComparisonChartData()} margin={{ top: 5, right: 10, left: -25, bottom: 5 }}>
                              <CartesianGrid strokeDasharray="3 3" vertical={false} />
                              <XAxis dataKey="name" tick={{ fontSize: 9, fill: '#64748b' }} axisLine={false} tickLine={false} />
                              <YAxis domain={[0, 5]} ticks={[1, 2, 3, 4, 5]} tick={{ fontSize: 9, fill: '#64748b' }} axisLine={false} tickLine={false} />
                              <Tooltip 
                                contentStyle={{ background: '#0f172a', border: 'none', borderRadius: '8px', color: '#fff' }} 
                                labelStyle={{ fontSize: '10px', fontWeight: 'bold' }}
                              />
                              <Legend wrapperStyle={{ fontSize: '10px', paddingBefore: '10px' }} />
                              <Bar dataKey={activeUni?.name.split(" ")[0]} fill="#2563eb" radius={[3, 3, 0, 0]} />
                              <Bar dataKey={compareUni?.name.split(" ")[0]} fill="#8b5cf6" radius={[3, 3, 0, 0]} />
                            </BarChart>
                          </ResponsiveContainer>
                        </div>
                      </div>

                    </div>
                  )}

                  {/* Highlights Bulleting */}
                  {!isCompareMode && activeDept && (
                    <div className="border-t border-slate-105 pt-5 mt-5 text-left">
                      <h4 className="text-[10px] font-bold uppercase tracking-wider text-slate-400 font-mono mb-3">
                        Program Excellence Highlights
                      </h4>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-left">
                        {activeDept.highlights.map((hlt, i) => (
                          <div key={i} className="flex items-center gap-2 bg-slate-50 p-2.5 rounded-lg border border-slate-150">
                            <span className="w-1.5 h-1.5 rounded-full bg-blue-600 shrink-0" />
                            <span className="text-2xs font-medium text-slate-700">{hlt}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                </div>
              </div>

              {/* Dynamic review loop */}
              <div className="bg-white rounded-2xl border border-slate-200 shadow-2xs p-6 text-left">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-slate-100 pb-4 mb-4 select-none">
                  <div>
                    <h3 className="font-bold font-display text-sm md:text-base flex items-center gap-1.5">
                      <MessageSquare className="w-5 h-5 text-slate-600" />
                      Dynamic College Quality Review Loop
                    </h3>
                    <p className="text-3xs text-slate-500 mt-0.5">Submit real feedback to immediately trigger recalculated rating metrics in the database</p>
                  </div>
                  
                  <button
                    onClick={() => setShowReviewForm(!showReviewForm)}
                    className="bg-slate-900 hover:bg-slate-800 text-white font-medium text-xs px-3.5 py-2 rounded-lg flex items-center gap-1.5 transition-all self-start sm:self-auto cursor-pointer"
                  >
                    <PlusCircle className="w-4 h-4" />
                    Write Academic Feedback
                  </button>
                </div>

                {/* Submit Form overlay collapse */}
                {showReviewForm && (
                  <form onSubmit={handleReviewSubmit} className="bg-slate-50 p-4 rounded-xl border border-slate-150 mb-5 flex flex-col gap-4">
                    {submissionSuccess && (
                      <div className="bg-emerald-50 border border-emerald-250 text-emerald-800 text-xs px-3 py-2 rounded-lg flex items-center gap-1.5">
                        <ShieldCheck className="w-4.5 h-4.5 text-emerald-600" />
                        <span>{submissionSuccess}</span>
                      </div>
                    )}
                    
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      <div>
                        <label className="block text-[10px] font-bold text-slate-550 mb-1 uppercase tracking-wider font-mono">Your Name</label>
                        <input
                          type="text"
                          required
                          value={reviewForm.author}
                          onChange={(e) => setReviewForm({ ...reviewForm, author: e.target.value })}
                          placeholder="e.g. Michael Jordan"
                          className="w-full bg-white border border-slate-300 rounded-lg p-2 text-xs focus:outline-hidden focus:border-blue-500 font-sans font-medium"
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] font-bold text-slate-550 mb-1 uppercase tracking-wider font-mono">Status Role</label>
                        <select
                          value={reviewForm.role}
                          onChange={(e: any) => setReviewForm({ ...reviewForm, role: e.target.value })}
                          className="w-full bg-white border border-slate-300 rounded-lg p-2 text-xs focus:outline-hidden focus:border-blue-500 font-sans font-medium"
                        >
                          <option value="Prospective Student">Prospective Student</option>
                          <option value="Current Student">Current Student</option>
                          <option value="Alumni">Alumni</option>
                        </select>
                      </div>
                      <div>
                        <label className="block text-[10px] font-bold text-slate-550 mb-1 uppercase tracking-wider font-mono">Overall Rating</label>
                        <select
                          value={reviewForm.rating}
                          onChange={(e: any) => setReviewForm({ ...reviewForm, rating: Number(e.target.value) })}
                          className="w-full bg-white border border-slate-300 rounded-lg p-2 text-xs focus:outline-hidden focus:border-blue-500 font-sans font-medium"
                        >
                          <option value="5">5 / 5 (Highly Academic Outstanding)</option>
                          <option value="4">4 / 5 (Strong Quality of Studies)</option>
                          <option value="3">3 / 5 (Moderate Academic Depth)</option>
                          <option value="2">2 / 5 (Needs Curriculum Improvement)</option>
                          <option value="1">1 / 5 (Weak / Disorganized Classes)</option>
                        </select>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="block text-[10px] font-bold text-slate-550 mb-1 uppercase tracking-wider font-mono">Teaching Quality Rating</label>
                        <input
                          type="range"
                          min="1"
                          max="5"
                          step="1"
                          value={reviewForm.teachingQuality}
                          onChange={(e) => setReviewForm({ ...reviewForm, teachingQuality: Number(e.target.value) })}
                          className="w-full h-1.5 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-blue-600"
                        />
                        <div className="flex justify-between text-[10px] text-slate-500 font-bold mt-1">
                          <span>1 (Poor)</span>
                          <span className="text-blue-700 font-mono">Score: {reviewForm.teachingQuality}.0</span>
                          <span>5 (Excellent)</span>
                        </div>
                      </div>

                      <div>
                        <label className="block text-[10px] font-bold text-slate-550 mb-1 uppercase tracking-wider font-mono">Career Outcomes Rating</label>
                        <input
                          type="range"
                          min="1"
                          max="5"
                          step="1"
                          value={reviewForm.careerOutcomes}
                          onChange={(e) => setReviewForm({ ...reviewForm, careerOutcomes: Number(e.target.value) })}
                          className="w-full h-1.5 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-blue-600"
                        />
                        <div className="flex justify-between text-[10px] text-slate-500 font-bold mt-1">
                          <span>1 (Poor)</span>
                          <span className="text-blue-700 font-mono">Score: {reviewForm.careerOutcomes}.0</span>
                          <span>5 (Excellent)</span>
                        </div>
                      </div>
                    </div>

                    <div>
                      <label className="block text-[10px] font-bold text-slate-550 mb-1 uppercase tracking-wider font-mono">Written Feedback Message</label>
                      <textarea
                        required
                        value={reviewForm.comment}
                        onChange={(e) => setReviewForm({ ...reviewForm, comment: e.target.value })}
                        placeholder="Share highlights of the curriculum, facilities, professor engagement, or student culture..."
                        rows={3}
                        className="w-full bg-white border border-slate-300 rounded-lg p-2.5 text-xs focus:outline-hidden focus:border-blue-500 font-sans"
                      />
                    </div>

                    <button
                      type="submit"
                      disabled={isSubmittingReview}
                      className="bg-blue-600 hover:bg-blue-700 text-white font-mono text-xs font-bold uppercase tracking-wider py-2 rounded-lg transition-all cursor-pointer"
                    >
                      {isSubmittingReview ? "Submitting Quality Record..." : "Inject & Recalculate Rating"}
                    </button>
                  </form>
                )}

                {/* Render ratings list reviews */}
                {activeDept && activeDept?.studentReviews.length > 0 ? (
                  <div className="flex flex-col gap-3 max-h-80 overflow-y-auto pr-1">
                    {activeDept.studentReviews.map((rev) => (
                      <div key={rev.id} className="bg-slate-50 p-4 rounded-xl border border-slate-150 flex flex-col gap-2">
                        <div className="flex items-center justify-between selection:bg-slate-200">
                          <div className="flex items-center gap-2">
                            <div className="w-7 h-7 rounded-full bg-slate-200 text-slate-700 font-bold text-xs flex items-center justify-center">
                              {rev.author.charAt(0)}
                            </div>
                            <div>
                              <p className="text-xs font-bold text-slate-800">{rev.author}</p>
                              <span className="text-[9px] uppercase tracking-wider text-slate-500 font-bold font-mono">
                                {rev.role}
                              </span>
                            </div>
                          </div>
                          
                          <div className="flex flex-col items-end gap-0.5 select-none font-mono">
                            <div className="flex items-center gap-1bg-white border border-slate-200 px-2 py-0.5 rounded text-xs font-bold">
                              <Star className="w-3.5 h-3.5 text-yellow-500 fill-yellow-400" />
                              <span className="text-slate-800 ml-1">{rev.rating}.0</span>
                            </div>
                            <span className="text-[9px] text-slate-400">{rev.timestamp}</span>
                          </div>
                        </div>

                        <p className="text-2xs text-slate-700 italic bg-white p-2.5 rounded border border-slate-100 leading-relaxed font-sans">
                          &ldquo;{rev.comment}&rdquo;
                        </p>

                        <div className="flex gap-4 text-[9px] uppercase text-slate-400 font-bold tracking-wider mt-1 select-none font-mono">
                          <span>Teaching index: <strong className="text-slate-700">{rev.metricRatings.teachingQuality}/5</strong></span>
                          <span>Career outcomes index: <strong className="text-slate-700">{rev.metricRatings.careerOutcomes}/5</strong></span>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-xs text-slate-500 italic text-center py-4 bg-slate-50 rounded-lg">No reviews have been written. Post the first feedback to populate the live explorer!</p>
                )}
              </div>

            </div>
          )}

        </div>

      </div>

    </div>
  );
}

function DatabaseStatusIndicator() {
  return (
    <span className="inline-flex items-center gap-1">
      <span className="relative flex h-2 w-2">
        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
        <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
      </span>
    </span>
  );
}
