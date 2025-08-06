import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import multer from "multer";
import OpenAI from "openai";
import { 
  processDocuments, 
  searchChunksVector, 
  clearAllData, 
  getDocumentStats,
  initializeWeaviateSchema 
} from "./enhancedDocumentProcessor.js";

dotenv.config();

const app = express();
const upload = multer({ dest: 'uploads/' });

// Initialize OpenAI client
const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

app.use(cors());
app.use(express.json());

// Initialize document processing
let isInitialized = false;

async function initializeDocuments() {
  if (isInitialized) return;
  
  console.log("📚 Initializing document processing...");
  
  try {
    // Check if Weaviate is available and has data
    const stats = await getDocumentStats();
    
    if (stats === 0) {
      // Process documents if no existing data found
      console.log("🔄 No existing data found, processing documents...");
      await processDocuments();
    } else {
      console.log(`✅ Found ${stats} existing document chunks`);
    }
    
    isInitialized = true;
    console.log("✅ Document processing initialized");
  } catch (error) {
    console.error("Error initializing documents:", error);
    throw error;
  }
}

// Enhanced search function using vector similarity
async function searchDocuments(query) {
  const results = await searchChunksVector(query, 5);
  
  // Group results by source and create a comprehensive answer
  const groupedResults = {};
  
  results.forEach(result => {
    if (!groupedResults[result.source]) {
      groupedResults[result.source] = {
        title: result.title,
        source: result.source,
        category: result.category,
        chunks: [],
        score: 0
      };
    }
    
    groupedResults[result.source].chunks.push(result.content);
    groupedResults[result.source].score += result.score;
  });
  
  // Convert to array and sort by score
  return Object.values(groupedResults)
    .sort((a, b) => b.score - a.score)
    .slice(0, 3);
}

// Generate AI-powered response using OpenAI
async function generateAIResponse(query, relevantDocs) {
  if (relevantDocs.length === 0) {
    return {
      answer: `I couldn't find specific information about "${query}". However, I can help you with topics like nutrition, exercise, sleep, mental health, and general wellness. Try searching for one of these topics!`,
      sources: [],
      suggestions: ["vitamin c", "exercise", "sleep", "stress", "dental care"]
    };
  }

  try {
    // Prepare context from relevant documents
    const context = relevantDocs.map(doc => {
      const combinedContent = doc.chunks.join(" ");
      return `Source: ${doc.title}\nContent: ${combinedContent}\n`;
    }).join("\n");

    // Create prompt for OpenAI
    const prompt = `Based on the following information, provide a comprehensive and accurate answer to the user's question. 
    
User Question: ${query}

Relevant Information:
${context}

Please provide:
1. A clear, well-structured answer that directly addresses the user's question
2. Use information from the provided sources
3. If the information is not sufficient, acknowledge this and suggest related topics
4. Keep the answer concise but informative (around 200-300 words)

Answer:`;

    const completion = await openai.chat.completions.create({
      model: "gpt-3.5-turbo",
      messages: [
        {
          role: "system",
          content: "You are a helpful AI assistant that provides accurate information based on the given sources. Always cite your sources and be honest about limitations."
        },
        {
          role: "user",
          content: prompt
        }
      ],
      max_tokens: 500,
      temperature: 0.7
    });

    const aiAnswer = completion.choices[0].message.content;

    // Prepare sources
    const sources = relevantDocs.map(doc => ({
      source: doc.source,
      title: doc.title,
      category: doc.category
    }));

    // Generate contextual suggestions
    const suggestions = [];
    const queryLower = query.toLowerCase();
    
    if (queryLower.includes('vitamin') || queryLower.includes('nutrition')) {
      suggestions.push("exercise", "sleep", "hydration", "supplements");
    } else if (queryLower.includes('exercise') || queryLower.includes('fitness')) {
      suggestions.push("nutrition", "sleep", "stress management", "recovery");
    } else if (queryLower.includes('sleep')) {
      suggestions.push("stress management", "exercise", "nutrition", "sleep hygiene");
    } else if (queryLower.includes('mental') || queryLower.includes('stress')) {
      suggestions.push("exercise", "sleep", "mindfulness", "therapy");
    } else {
      suggestions.push("vitamin c", "exercise", "sleep", "mental health", "dental care");
    }

    return {
      answer: aiAnswer,
      sources: sources,
      suggestions: suggestions
    };
  } catch (error) {
    console.error("Error generating AI response:", error);
    
    // Fallback to simple response if AI fails
    const fallbackAnswer = relevantDocs.map(doc => 
      doc.chunks.join(" ")
    ).join(" ");
    
    return {
      answer: fallbackAnswer.substring(0, 600) + (fallbackAnswer.length > 600 ? "..." : ""),
      sources: relevantDocs.map(doc => ({
        source: doc.source,
        title: doc.title,
        category: doc.category
      })),
      suggestions: ["vitamin c", "exercise", "sleep", "mental health"]
    };
  }
}

// API Routes

// Health check endpoint
app.get("/health", (req, res) => {
  res.json({ status: "healthy", message: "AI Document Search API is running" });
});

// Search endpoint
app.post("/query", async (req, res) => {
  try {
    const { query } = req.body;
    
    if (!query || !query.trim()) {
      return res.status(400).json({ error: "Query is required" });
    }

    // Initialize documents if not already done
    if (!isInitialized) {
      await initializeDocuments();
    }

    console.log(`🔍 Searching for: ${query}`);
    
    // Search for relevant documents
    const relevantDocs = await searchDocuments(query);
    
    // Generate AI-powered response
    const response = await generateAIResponse(query, relevantDocs);
    
    console.log(`✅ Found ${relevantDocs.length} relevant documents`);
    
    res.json(response);
  } catch (error) {
    console.error("Error processing query:", error);
    res.status(500).json({ 
      error: "Internal server error",
      answer: "Sorry, I encountered an error while processing your request. Please try again later.",
      sources: [],
      suggestions: ["vitamin c", "exercise", "sleep"]
    });
  }
});

// Document ingestion endpoint
app.post("/ingest", upload.single('document'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: "No document uploaded" });
    }

    // Initialize documents if not already done
    if (!isInitialized) {
      await initializeDocuments();
    }

    // For now, we'll use the sample documents
    // In a real implementation, you'd process the uploaded file
    res.json({ 
      message: "Document ingestion endpoint ready. Currently using sample documents.",
      note: "To implement file processing, add document parsing logic here."
    });
  } catch (error) {
    console.error("Error ingesting document:", error);
    res.status(500).json({ error: "Error processing document" });
  }
});

// Initialize documents endpoint
app.post("/initialize", async (req, res) => {
  try {
    await initializeDocuments();
    const stats = await getDocumentStats();
    res.json({ 
      message: "Documents initialized successfully",
      documentCount: stats
    });
  } catch (error) {
    console.error("Error initializing documents:", error);
    res.status(500).json({ error: "Error initializing documents" });
  }
});

// Clear data endpoint
app.delete("/clear", async (req, res) => {
  try {
    await clearAllData();
    isInitialized = false;
    res.json({ message: "All data cleared successfully" });
  } catch (error) {
    console.error("Error clearing data:", error);
    res.status(500).json({ error: "Error clearing data" });
  }
});

// Get statistics endpoint
app.get("/stats", async (req, res) => {
  try {
    const stats = await getDocumentStats();
    res.json({ 
      documentChunks: stats,
      isInitialized: isInitialized
    });
  } catch (error) {
    console.error("Error getting stats:", error);
    res.status(500).json({ error: "Error getting statistics" });
  }
});

const PORT = process.env.PORT || 8080;

app.listen(PORT, () => {
  console.log(`🚀 Enhanced AI Document Search Server running on port ${PORT}`);
  console.log(`📊 Health check: http://localhost:${PORT}/health`);
  console.log(`🔍 Search endpoint: http://localhost:${PORT}/query`);
  console.log(`📈 Stats endpoint: http://localhost:${PORT}/stats`);
});
