import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";
import { initialUniversities } from "./src/data";
import { StudentReview } from "./src/types";

dotenv.config();

const app = express();
const PORT = process.env.PORT ? Number(process.env.PORT) : 3000;

// Enable JSON body parsing large enough for payloads
app.use(express.json());

// Realtime temporary in-memory database of universities
let universityDb = JSON.parse(JSON.stringify(initialUniversities));

// Initialize Gemini Client
const apiKey = process.env.GEMINI_API_KEY;
if (!apiKey) {
  console.warn("WARNING: GEMINI_API_KEY environment variable is missing.");
}

const ai = new GoogleGenAI({
  apiKey: apiKey || "",
  httpOptions: {
    headers: {
      "User-Agent": "aistudio-build",
    },
  },
});

// Gemini API availability caching system to handle quota limits gracefully
let isApiAvailable = true;
let apiUnavailableUntil = 0;

function markApiUnavailable(durationMs = 60000) {
  isApiAvailable = false;
  apiUnavailableUntil = Date.now() + durationMs;
  console.warn(`[API Status] Gemini API marked as UNAVAILABLE for next ${durationMs / 1000}s due to quota limits.`);
}

function checkApiAvailable(): boolean {
  if (!isApiAvailable && Date.now() > apiUnavailableUntil) {
    isApiAvailable = true;
    console.info("[API Status] Gemini API cooldown expired. Attempting to use API again.");
  }
  return isApiAvailable;
}

// API Routes
// 1. Get current state of the database
app.get("/api/universities", (req, res) => {
  res.json(universityDb);
});

// 2. Submit a new review (Write to "real-time database")
app.post("/api/reviews", (req, res) => {
  const { universityId, departmentName, author, role, rating, comment, metricRatings } = req.body;

  if (!universityId || !departmentName || !author || !role || !comment) {
    return res.status(400).json({ error: "Missing required fields" });
  }

  const university = universityDb.find((u: any) => u.id === universityId);
  if (!university) {
    return res.status(404).json({ error: "University not found" });
  }

  const department = university.departments.find((d: any) => d.name === departmentName);
  if (!department) {
    return res.status(404).json({ error: "Department not found" });
  }

  // Create new review
  const newReview: StudentReview = {
    id: `review-${Date.now()}`,
    author,
    role,
    rating: Number(rating),
    comment,
    metricRatings: {
      teachingQuality: Number(metricRatings?.teachingQuality || rating),
      careerOutcomes: Number(metricRatings?.careerOutcomes || rating),
    },
    timestamp: new Date().toISOString().split("T")[0],
  };

  // Append review to list
  department.studentReviews = [newReview, ...department.studentReviews];

  // Recalculate metrics based on new inputs to make it dynamic!
  const allReviews = department.studentReviews;
  const avgRating = allReviews.reduce((sum: number, r: any) => sum + r.rating, 0) / allReviews.length;
  department.rating = Number(avgRating.toFixed(1));

  // Dynamically update metrics slightly based on review
  if (metricRatings) {
    department.metrics.teachingQuality = Number(
      ((department.metrics.teachingQuality * 4 + Number(metricRatings.teachingQuality)) / 5).toFixed(1)
    );
    department.metrics.careerOutcomes = Number(
      ((department.metrics.careerOutcomes * 4 + Number(metricRatings.careerOutcomes)) / 5).toFixed(1)
    );
  }

  // Recalculate university overall level
  const deptAvg = university.departments.reduce((sum: number, d: any) => sum + d.rating, 0) / university.departments.length;
  university.overallRating = Number(deptAvg.toFixed(1));

  res.json({
    success: true,
    message: "Review submitted successfully and ratings recalculated in real-time!",
    review: newReview,
    updatedUniversity: university,
  });
});

// Helper function to generate advising response in local/fallback mode when API is limited or key is invalid
function generateMockResponse(userQuery: string, selectedUniId?: string, selectedDeptName?: string): string {
  const query = userQuery.toLowerCase();
  
  let response = `### 🤖 Academic Advisor (Local Offline Mode)\n\n*Note: The system is currently running in local fallback mode because the Gemini API quota is exceeded or unavailable. I have analyzed our local database to answer your query.* \n\n`;

  // Check if they want to compare universities or programs
  if (query.includes("compare") || query.includes("difference") || query.includes("vs")) {
    response += `Here is an academic comparison based on current database metrics:\n\n`;
    
    response += `| University | Department / Program | Overall Rating | Annual Tuition | Admission Ratio | Key Strengths |\n`;
    response += `| :--- | :--- | :---: | :---: | :---: | :--- |\n`;
    
    universityDb.forEach((uni: any) => {
      uni.departments.forEach((dept: any) => {
        response += `| **${uni.name}** | ${dept.name} | ${dept.rating}/5.0 | $${dept.annualTuition.toLocaleString()} | ${dept.admissionRatio} | ${dept.highlights[0]} |\n`;
      });
    });
    
    response += `\n**Key Takeaways for Comparison:**\n`;
    response += `- **Best for Research & Placement (Tech):** **Apex Technology Institute** has a top-ranked CS program (4.9/5.0) and $115,000 average starting salary, but tuition is high ($54,000/year) and admission is highly competitive (9% acceptance).\n`;
    response += `- **Best Value/Affordability:** **Horizon State University** offers highly affordable tuition ($12,500/year for instate) with strong regional placement and high student support (4.5/5.0).\n`;
    response += `- **Best for Mentorship & Interdisciplinary Studies:** **Beacon Liberal Arts College** offers exceptionally low class sizes (under 15) and stellar teaching quality (5.0/5.0 in Humanities, 4.7/5.0 in CS).`;
    return response;
  }

  // Check if they are interested in tuition or fees
  if (query.includes("tuition") || query.includes("cost") || query.includes("fee") || query.includes("price") || query.includes("expensive") || query.includes("cheap")) {
    response += `Here are the tuition details for the academic programs in our database:\n\n`;
    response += `| University | Department | Annual Tuition | Admission Ratio | Overall Rating |\n`;
    response += `| :--- | :--- | :---: | :---: | :---: |\n`;
    
    const list: any[] = [];
    universityDb.forEach((uni: any) => {
      uni.departments.forEach((dept: any) => {
        list.push({ uniName: uni.name, deptName: dept.name, tuition: dept.annualTuition, ratio: dept.admissionRatio, rating: dept.rating });
      });
    });
    list.sort((a, b) => a.tuition - b.tuition);
    list.forEach(item => {
      response += `| **${item.uniName}** | ${item.deptName} | $${item.tuition.toLocaleString()} | ${item.ratio} | ${item.rating}/5.0 |\n`;
    });
    
    response += `\n* **Budget Choice:** **Horizon State University** is the most budget-friendly option at $12,500 - $13,500 per year.\n`;
    response += `* **Premium Choice:** **Apex Technology Institute** is the most expensive at $52,000 - $54,000 per year but offers top-tier labs, research facilities, and silicon valley connections.`;
    return response;
  }

  // Check if they are interested in careers or placement or salary
  if (query.includes("career") || query.includes("placement") || query.includes("job") || query.includes("salary") || query.includes("outcome") || query.includes("work")) {
    response += `Here are the career placement rates and starting salary outcomes recorded in the database:\n\n`;
    
    universityDb.forEach((uni: any) => {
      response += `#### **${uni.name}**\n`;
      uni.departments.forEach((dept: any) => {
        response += `- **${dept.name}** (Rating: ${dept.metrics.careerOutcomes}/5.0 in Careers):\n`;
        dept.highlights.forEach((h: string) => {
          if (h.toLowerCase().includes("placement") || h.toLowerCase().includes("salary") || h.toLowerCase().includes("employer") || h.toLowerCase().includes("internship")) {
            response += `  * ${h}\n`;
          }
        });
        const careerReviews = dept.studentReviews.filter((r: any) => r.comment.toLowerCase().includes("job") || r.comment.toLowerCase().includes("recruit") || r.comment.toLowerCase().includes("career") || r.comment.toLowerCase().includes("interview") || r.comment.toLowerCase().includes("outcome"));
        if (careerReviews.length > 0) {
          response += `  * *Student Feedback:* "${careerReviews[0].comment}" - ${careerReviews[0].author} (${careerReviews[0].role})\n`;
        }
      });
      response += `\n`;
    });
    return response;
  }

  // Check if they are interested in specific university or current state
  let targetUni = selectedUniId;
  let targetDept = selectedDeptName;
  let isExplicitMatch = false;

  for (const uni of universityDb) {
    if (query.includes(uni.id) || query.includes(uni.name.toLowerCase().split(" ")[0])) {
      targetUni = uni.id;
      isExplicitMatch = true;
      break;
    }
  }

  if (targetUni) {
    const uni = universityDb.find((u: any) => u.id === targetUni);
    if (uni) {
      response += `### Analysis of **${uni.name}** (${uni.location})\n`;
      if (!isExplicitMatch && selectedUniId) {
        response += `*(Offline Fallback: Showing details for your currently selected university: ${uni.name})*\n\n`;
      }
      response += `* **Overall Rating:** ${uni.overallRating}/5.0\n`;
      response += `* **Established:** ${uni.established} | **Student Population:** ${uni.studentPopulation.toLocaleString()}\n`;
      response += `* **Description:** ${uni.description}\n\n`;
      
      const selectedDept = uni.departments.find((d: any) => d.name === targetDept) || uni.departments[0];
      if (selectedDept) {
        response += `#### Focus Department: **${selectedDept.name}** (Rating: ${selectedDept.rating}/5.0)\n`;
        response += `* **Tuition:** $${selectedDept.annualTuition.toLocaleString()}/year\n`;
        response += `* **Admission Acceptance:** ${selectedDept.admissionRatio}\n`;
        response += `* **Accreditation:** ${selectedDept.accreditation}\n\n`;
        
        response += `**Quality Metric Scores:**\n`;
        response += `- 🎓 **Teaching Quality:** ${selectedDept.metrics.teachingQuality}/5.0\n`;
        response += `- 🔬 **Research Output:** ${selectedDept.metrics.researchOutput}/5.0\n`;
        response += `- 💼 **Career Outcomes:** ${selectedDept.metrics.careerOutcomes}/5.0\n`;
        response += `- 🤝 **Student Support:** ${selectedDept.metrics.studentSupport}/5.0\n`;
        response += `- 🏢 **Facilities & Labs:** ${selectedDept.metrics.facilities}/5.0\n`;
        response += `- 🌍 **Diversity & Culture:** ${selectedDept.metrics.diversity}/5.0\n\n`;

        response += `**Key Program Highlights:**\n`;
        selectedDept.highlights.forEach((h: string) => {
          response += `- ${h}\n`;
        });
        
        response += `\n**Student Testimonials:**\n`;
        selectedDept.studentReviews.forEach((r: any) => {
          response += `> "${r.comment}" — **${r.author}** (${r.role}, rating: ${r.rating}/5)\n\n`;
        });
      }
      return response;
    }
  }

  // Default advising response
  response += `How can I help you advise your academic journey? I can help with:\n\n`;
  response += `1. **Comparing departments & universities** (type "compare")\n`;
  response += `2. **Tuition and program costs** (type "tuition" or "cost")\n`;
  response += `3. **Career placement and starting salaries** (type "placement" or "salary")\n`;
  response += `4. **Specific university deep-dives** (select a university from the panel or type its name)\n\n`;
  response += `Here is a summary of the universities currently in our system:\n`;
  universityDb.forEach((uni: any) => {
    response += `- **${uni.name}** in ${uni.location} (Overall Rating: ${uni.overallRating}/5.0) - *${uni.description}*\n`;
  });
  
  return response;
}

// Timeout helper wrapper to abort/reject long-running operations
const withTimeout = <T>(promise: Promise<T>, ms: number): Promise<T> => {
  let timeoutId: NodeJS.Timeout;
  const timeoutPromise = new Promise<never>((_, reject) => {
    timeoutId = setTimeout(() => reject(new Error("Timeout")), ms);
  });
  // Prevent unhandled promise rejection if the promise fails after the timeout has already settled the race
  promise.catch(() => {});
  return Promise.race([promise, timeoutPromise]).finally(() => {
    clearTimeout(timeoutId);
  });
};

interface QueryClassification {
  intent: "conversational" | "academic";
  relevance: "high" | "low";
}

function fallbackClassify(userQuery: string): QueryClassification {
  const query = userQuery.trim().toLowerCase();
  
  // Greetings/conversational list
  const conversationalPhrases = [
    "hi", "hello", "hey", "good morning", "good afternoon", "good evening", 
    "thanks", "thank you", "who are you", "what can you do", "introduce yourself",
    "hey there"
  ];
  
  const isConversational = conversationalPhrases.some(phrase => {
    if (query === phrase) return true;
    if (query.startsWith(phrase + " ")) return true;
    if (query.startsWith(phrase + "!") || query.startsWith(phrase + ",") || query.startsWith(phrase + ".")) return true;
    return false;
  }) || query.includes("who are you") || query.includes("what can you do");

  if (isConversational) {
    return { intent: "conversational", relevance: "low" };
  }

  // Academic relevance filtering:
  // Check if they specifically mention other academic entities NOT in our database.
  // Our database contains: Apex, Horizon, Beacon, ApexTech, HSU
  const queryWords = query.split(/[^a-z0-9]+/);
  
  const knownEntities = ["apex", "horizon", "beacon", "apextech", "hsu"];
  const otherEntities = ["vit", "srm", "xyz", "abc", "stanford", "mit", "harvard", "oxford", "cambridge"];

  const mentionsOther = queryWords.some(word => otherEntities.includes(word));
  const mentionsKnown = queryWords.some(word => knownEntities.includes(word));

  // If the query asks about other universities, and does not mention our known universities, relevance is low.
  if (mentionsOther && !mentionsKnown) {
    return { intent: "academic", relevance: "low" };
  }

  return { intent: "academic", relevance: "high" };
}

async function classifyQuery(userQuery: string): Promise<QueryClassification> {
  const systemInstruction = `Analyze the user message to classify its intent and relevance.

Our database only contains information about these three specific universities:
1. Apex Technology Institute (ApexTech)
2. Horizon State University (HSU)
3. Beacon Liberal Arts College

Determine:
1. "intent":
   - "conversational": for greetings (e.g. "hi", "hello", "hey", "good morning", "good afternoon", "good evening"), introductions ("who are you"), thanks/acknowledgements ("thanks", "thank you"), general small talk, or asking what Uninocap/you can do ("what can you do").
   - "academic": for queries containing academic intent (e.g. asking about universities, placements, careers, tuition, faculty, comparisons, specific courses/departments).

2. "relevance":
   - "high": if intent is "academic" AND the query is general or refers to the universities/programs in our database (Apex, Horizon, Beacon).
   - "low": if intent is "academic" but the query specifically asks about other universities/programs NOT in our database (e.g., VIT, SRM, XYZ, ABC, Stanford, MIT, etc.), or topics we have no information about. If intent is "conversational", relevance is "low".

Respond with a JSON object of this structure:
{
  "intent": "conversational" | "academic",
  "relevance": "high" | "low"
}`;

  try {
    if (!checkApiAvailable()) {
      throw new Error("Quota exceeded (cached)");
    }

    const response = await withTimeout(
      ai.models.generateContent({
        model: "gemini-2.5-flash",
        contents: userQuery,
        config: {
          systemInstruction,
          responseMimeType: "application/json",
          temperature: 0.1,
        },
      }),
      5000
    );

    const text = response.text?.trim() || "";
    const parsed = JSON.parse(text);
    return {
      intent: parsed.intent === "conversational" ? "conversational" : "academic",
      relevance: parsed.relevance === "high" ? "high" : "low",
    };
  } catch (error: any) {
    const errorStr = (error.message || String(error)).toLowerCase();
    if (
      errorStr.includes("quota") || 
      errorStr.includes("rate limit") || 
      errorStr.includes("429") || 
      errorStr.includes("resource_exhausted")
    ) {
      markApiUnavailable(60000); // disable for 1 minute
    }
    console.warn("Classification failed or timed out, falling back to deterministic fallback:", error.message || error);
    return fallbackClassify(userQuery);
  }
}

// 3. AI Chat Query grounded in Academic database using Gemini 2.5 Flash
app.post("/api/chat", async (req, res) => {
  const { messages, selectedUniversityId, selectedDepartmentName } = req.body;

  if (!messages || !Array.isArray(messages)) {
    return res.status(400).json({ error: "Invalid messages parameter" });
  }

  const userQuery = messages[messages.length - 1]?.text || "Hello! Summarize academic ratings across computing majors.";

  try {
    const classification = await classifyQuery(userQuery);
    console.log(`[Query Classification] Query: "${userQuery}" | Intent: ${classification.intent} | Relevance: ${classification.relevance}`);

    // Conversational Queries
    if (classification.intent === "conversational") {
      const systemInstruction = `Your name is Uninocap. You are an elite, human-centered Academic Advisor assistant.
You can help users learn about universities, placements, faculty, campus life, and student experiences.
Respond conversationally, warmly, and politely to greetings, introductions, acknowledgements, or general inquiries about what you can do.
Do not query, reference, or present any specific university data or academic database records in this response, as this is a general greeting/conversational query.`;

      let replyText;
      try {
        if (!checkApiAvailable()) {
          throw new Error("Quota exceeded (cached)");
        }
        const geminiResponse = await withTimeout(
          ai.models.generateContent({
            model: "gemini-2.5-flash",
            contents: userQuery,
            config: {
              systemInstruction,
              temperature: 0.7,
            },
          }),
          15000
        );
        replyText = geminiResponse.text || "Hello! I'm Uninocap. I can help you learn about universities, placements, faculty, campus life, and student experiences. What would you like to know?";
      } catch (error: any) {
        console.warn("Gemini API Error in conversational path, falling back to local greeting:", error.message || error);
        const errorStr = (error.message || String(error)).toLowerCase();
        if (
          errorStr.includes("quota") || 
          errorStr.includes("rate limit") || 
          errorStr.includes("429") || 
          errorStr.includes("resource_exhausted")
        ) {
          markApiUnavailable(60000); // disable for 1 minute
        }
        replyText = "Hello! I'm Uninocap. I can help you learn about universities, placements, faculty, campus life, and student experiences. What would you like to know?";
      }
      
      return res.json({
        success: true,
        text: replyText.trim(),
        searchSources: [],
      });
    }

    // Low Relevance Academic Queries
    if (classification.intent === "academic" && classification.relevance === "low") {
      return res.json({
        success: true,
        text: "I don't have enough relevant information to answer that question.",
        searchSources: [],
      });
    }

    // Generate context summary of DB
    let dataContext = "Here is the academic quality rating database for universities:\n";
    universityDb.forEach((uni: any) => {
      dataContext += `\nUniversity: ${uni.name} (${uni.location})`;
      dataContext += `\nOverall Rating: ${uni.overallRating}/5.0`;
      dataContext += `\nDescription: ${uni.description}`;
      dataContext += `\nDepartments Academic Quality Metrics:`;
      uni.departments.forEach((dept: any) => {
        dataContext += `\n  - Department: ${dept.name}`;
        dataContext += `\n    Overall Dept Rating: ${dept.rating}/5.0 (Admission Ratio: ${dept.admissionRatio}, Tuition: $${dept.annualTuition})`;
        dataContext += `\n    Key Academic Metrics:`;
        dataContext += `\n      * Teaching Quality: ${dept.metrics.teachingQuality}/5.0`;
        dataContext += `\n      * Research Output: ${dept.metrics.researchOutput}/5.0`;
        dataContext += `\n      * Career Outcomes (Placements): ${dept.metrics.careerOutcomes}/5.0`;
        dataContext += `\n      * Student Support: ${dept.metrics.studentSupport}/5.0`;
        dataContext += `\n      * Facilities & Labs: ${dept.metrics.facilities}/5.0`;
        dataContext += `\n      * Diversity & Culture: ${dept.metrics.diversity}/5.0`;
        dataContext += `\n    Highlights: ${dept.highlights.join(", ")}`;
        dataContext += `\n    Reviews from students/graduates:`;
        dept.studentReviews.forEach((rev: any) => {
          dataContext += `\n      * "${rev.comment}" - by ${rev.author} (${rev.role}, rating: ${rev.rating}/5)`;
        });
      });
    });

    // Determine current user query context
    let contextGuidelines = "";
    if (selectedUniversityId) {
      const selectedUni = universityDb.find((u: any) => u.id === selectedUniversityId);
      if (selectedUni) {
        contextGuidelines += `\nThe user is currently looking at: ${selectedUni.name}`;
        if (selectedDepartmentName) {
          contextGuidelines += ` specifically the ${selectedDepartmentName} program. Offer deep analysis about this program first if relevant to their inquiry.`;
        }
      }
    }

    const systemInstruction = `Your name is Uninocap. You are an elite, human-centered Academic Advisor assistant.
Your focus is advising prospective students on universities using data stored in the platform database.

Database context:
"""
${dataContext}
"""

Focus Guidelines & Constraints:
1. You answer questions about universities using data stored in the platform database (provided in the Database context).
2. Responses should prioritize retrieved database information over model knowledge or web search results.
3. You must never hallucinate or fabricate university information. Do not fabricate statistics, placements, faculty information, rankings, or university claims.
4. If a university, department, or program is not present in the provided Database context, you must clearly state: "I don't have enough verified data to answer that question." This applies even if you have external pre-trained knowledge or if web search grounding returns information about it.
5. Rely strictly on the numbers, metric scores (research vs teaching vs careers), and real comments in the database. Never make up details or facts about these universities.
6. Answer the user's specific query. Use markdown for structures: bold keywords, tidy bullet lists, and mini text comparison tables.
7. Be objective, supportive, and balanced. Point out key strengths and notes (like 'high tuition' vs 'excellent placements').
8. Keep the tone friendly, academic, professional, and accessible. Do not use overly robotic jargon.

Current State Context: ${contextGuidelines}`;

    let geminiResponse;
    try {
      if (!checkApiAvailable()) {
        throw new Error("Quota exceeded (cached)");
      }
      // Use Gemini 2.5 Flash with live Google Search Grounding to search the internet (timed out after 15 seconds)
      geminiResponse = await withTimeout(
        ai.models.generateContent({
          model: "gemini-2.5-flash",
          contents: userQuery,
          config: {
            systemInstruction,
            temperature: 0.7,
            tools: [{ googleSearch: {} }],
          },
        }),
        15000
      );
    } catch (groundingError: any) {
      const isTimeout = groundingError.message === "Timeout";
      if (isTimeout) {
        throw groundingError;
      }
      console.warn("Grounding failed or unsupported on this key/tier, falling back to model-only generation:", groundingError.message || groundingError);
      if (!checkApiAvailable()) {
        throw new Error("Quota exceeded (cached)");
      }
      geminiResponse = await withTimeout(
        ai.models.generateContent({
          model: "gemini-2.5-flash",
          contents: userQuery,
          config: {
            systemInstruction,
            temperature: 0.7,
          },
        }),
        15000
      );
    }

    const replyText = geminiResponse.text || "I was unable to synthesize a summary. Please try again.";

    // Extract search grounding chunks
    const chunks = geminiResponse.candidates?.[0]?.groundingMetadata?.groundingChunks || [];
    const searchSources = chunks
      .filter((c: any) => c.web)
      .map((c: any) => ({
        title: c.web.title || "Web Search Source",
        uri: c.web.uri,
      }));

    res.json({
      success: true,
      text: replyText,
      searchSources,
    });
  } catch (error: any) {
    console.error("Gemini API Error:", error);
    
    const errorStr = (error.message || String(error)).toLowerCase();
    if (
      errorStr.includes("quota") || 
      errorStr.includes("rate limit") || 
      errorStr.includes("429") || 
      errorStr.includes("resource_exhausted")
    ) {
      markApiUnavailable(60000); // disable for 1 minute
    }
    
    try {
      const mockReply = generateMockResponse(userQuery, selectedUniversityId, selectedDepartmentName);
      return res.json({
        success: true,
        text: mockReply,
        searchSources: [
          {
            title: "Local Academic Advisor Database (Offline Fallback)",
            uri: "file:///d:/University-Academic-Rating-AI-Advisor/University-Academic-Rating-AI-Advisor/server.ts"
          }
        ]
      });
    } catch (fallbackError: any) {
      console.error("Fallback mock response generation failed:", fallbackError);
    }
    
    // Classify error to provide meaningful error messages
    let errorMessage = "";
    
    if (error.message === "Timeout") {
      errorMessage = "The request to the Gemini API timed out. Please try again.";
    } else if (
      !apiKey || 
      apiKey === "MY_GEMINI_API_KEY" || 
      errorStr.includes("api_key_invalid") || 
      errorStr.includes("api key not valid") || 
      errorStr.includes("invalid api key") ||
      (errorStr.includes("api key") && (errorStr.includes("invalid") || errorStr.includes("key not found")))
    ) {
      errorMessage = "The configuration contains an invalid or missing GEMINI_API_KEY environment variable. Please ensure the key is correctly set in your environment variables.";
    } else if (
      errorStr.includes("resource_exhausted") || 
      errorStr.includes("429") || 
      errorStr.includes("quota exceeded") || 
      errorStr.includes("rate limit")
    ) {
      errorMessage = "The Gemini API rate limit has been exceeded or the quota is exhausted. Please try again in a few moments.";
    } else {
      errorMessage = `A Gemini API failure occurred: ${error.message || error}`;
    }

    res.json({
      success: true,
      text: `⚠️ **AI Advisor Connection Issue**\n\n${errorMessage}\n\n*Please verify your backend server environment configuration.*`,
      searchSources: [
        {
          title: "System Status & Error Diagnostics",
          uri: "file:///d:/University-Academic-Rating-AI-Advisor/University-Academic-Rating-AI-Advisor/server.ts"
        }
      ],
      isError: true
    });
  }
});

// Configure Vite middleware in development or static asset server in production
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running at http://localhost:${PORT}`);
  });
}

startServer();
