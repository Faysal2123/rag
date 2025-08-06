import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import { processDocuments, searchChunks, loadProcessedChunks } from "./simpleDocumentProcessor.js";

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());

// Initialize document processing
let isInitialized = false;

async function initializeDocuments() {
  if (isInitialized) return;
  
  console.log("📚 Initializing document processing...");
  
  // Try to load existing processed chunks
  const existingChunks = loadProcessedChunks();
  
  if (existingChunks.length === 0) {
    // Process documents if no existing chunks found
    console.log("🔄 No existing chunks found, processing documents...");
    processDocuments();
  }
  
  isInitialized = true;
  console.log("✅ Document processing initialized");
}

// Enhanced search function using chunked documents
function searchDocuments(query) {
  const results = searchChunks(query, 5);
  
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

// Generate dynamic response based on search results
function generateDynamicResponse(query, relevantDocs) {
  if (relevantDocs.length === 0) {
    return {
      answer: `I couldn't find specific information about "${query}". However, I can help you with topics like nutrition, exercise, sleep, mental health, and general wellness. Try searching for one of these topics!`,
      sources: [],
      suggestions: ["vitamin c", "exercise", "sleep", "stress", "dental care"]
    };
  }

  // Create a comprehensive answer from multiple chunks
  let answer = "";
  const sources = [];
  
  relevantDocs.forEach(doc => {
    // Combine chunks for this document
    const combinedContent = doc.chunks.join(" ");
    answer += combinedContent + " ";
    sources.push({
      source: doc.source,
      title: doc.title,
      category: doc.category
    });
  });

  // Add contextual suggestions
  const suggestions = [];
  if (query.toLowerCase().includes('vitamin') || query.toLowerCase().includes('nutrition')) {
    suggestions.push("exercise", "sleep", "hydration");
  } else if (query.toLowerCase().includes('exercise') || query.toLowerCase().includes('fitness')) {
    suggestions.push("nutrition", "sleep", "stress management");
  } else if (query.toLowerCase().includes('sleep')) {
    suggestions.push("stress management", "exercise", "nutrition");
  } else {
    suggestions.push("vitamin c", "exercise", "sleep", "mental health");
  }

  return {
    answer: answer.substring(0, 600) + (answer.length > 600 ? "..." : ""),
    sources: sources,
    suggestions: suggestions.slice(0, 3)
  };
}

// 🔍 Query Endpoint
app.post("/query", async (req, res) => {
  const { query } = req.body;

  if (!query) {
    return res.status(400).json({ 
      error: "Query is required",
      message: "Please enter a search term to get health and wellness information."
    });
  }

  try {
    // Initialize documents if not already done
    await initializeDocuments();
    
    const relevantDocs = searchDocuments(query);
    const response = generateDynamicResponse(query, relevantDocs);
    
    res.json(response);
  } catch (err) {
    console.error("Query error:", err);
    res.status(500).json({ 
      error: "Query failed",
      message: "Something went wrong while processing your request. Please try again."
    });
  }
});

// Process documents endpoint
app.post("/process-documents", async (req, res) => {
  try {
    console.log("🔄 Processing documents...");
    const chunks = processDocuments();
    
    res.json({ 
      message: "Documents processed successfully",
      totalChunks: chunks.length,
      status: "success"
    });
  } catch (err) {
    console.error("Processing error:", err);
    res.status(500).json({ 
      error: "Processing failed",
      message: "Something went wrong while processing documents."
    });
  }
});

// Health check endpoint
app.get("/health", (req, res) => {
  res.json({ 
    status: "healthy", 
    message: "AI Document Search API is running",
    availableTopics: ["nutrition", "exercise", "sleep", "mental health", "dental care"],
    documentProcessing: isInitialized ? "initialized" : "not initialized"
  });
});

app.listen(8080, () => {
  console.log("✅ Backend running at http://localhost:8080");
  console.log("📝 Using chunked document processing");
  console.log("🔍 Available topics: nutrition, exercise, sleep, mental health, dental care");
  
  // Initialize documents on startup
  initializeDocuments();
});
