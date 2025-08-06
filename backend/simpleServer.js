import express from "express";
import cors from "cors";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = process.env.PORT || 8080;

app.use(cors());
app.use(express.json());

// Mock data for testing
const mockDocuments = [
  {
    title: "Health and Wellness Guide",
    content: "Maintaining good health involves regular exercise, balanced nutrition, and adequate sleep. Exercise helps strengthen muscles and improve cardiovascular health. A balanced diet provides essential nutrients for the body to function properly. Sleep is crucial for recovery and mental health.",
    source: "Health Guide",
    category: "Wellness"
  },
  {
    title: "Technology Trends 2024",
    content: "Artificial Intelligence continues to dominate technology trends in 2024. Machine learning applications are becoming more sophisticated, and AI is being integrated into various industries. Cloud computing remains essential for modern businesses.",
    source: "Tech Report",
    category: "Technology"
  },
  {
    title: "Environmental Conservation",
    content: "Climate change is a pressing global issue that requires immediate action. Renewable energy sources like solar and wind power are becoming more affordable and accessible. Reducing carbon emissions is crucial for environmental sustainability.",
    source: "Environmental Studies",
    category: "Environment"
  }
];

// Simple search function
function searchDocuments(query) {
  const results = [];
  const queryLower = query.toLowerCase();
  
  mockDocuments.forEach((doc, index) => {
    if (doc.content.toLowerCase().includes(queryLower) || 
        doc.title.toLowerCase().includes(queryLower)) {
      results.push({
        ...doc,
        score: 0.8,
        chunkIndex: index
      });
    }
  });
  
  return results.slice(0, 3);
}

// Generate simple response
function generateResponse(query, relevantDocs) {
  if (relevantDocs.length === 0) {
    return {
      answer: `I couldn't find specific information about "${query}". Try searching for topics like health, technology, or environment.`,
      sources: [],
      suggestions: ["health", "technology", "environment", "wellness"]
    };
  }

  const combinedContent = relevantDocs.map(doc => doc.content).join(" ");
  const answer = `Based on the available information about "${query}": ${combinedContent.substring(0, 300)}...`;
  
  const sources = relevantDocs.map(doc => ({
    title: doc.title,
    source: doc.source,
    category: doc.category
  }));

  return {
    answer,
    sources,
    suggestions: ["health", "technology", "environment"]
  };
}

// API Endpoints
app.get('/health', (req, res) => {
  res.json({ status: 'OK', message: 'Server is running' });
});

app.get('/stats', (req, res) => {
  res.json({ 
    documentCount: mockDocuments.length,
    isInitialized: true 
  });
});

app.post('/query', async (req, res) => {
  try {
    const { query } = req.body;
    
    if (!query || query.trim() === '') {
      return res.status(400).json({ 
        error: 'Query is required' 
      });
    }

    console.log(`🔍 Searching for: "${query}"`);
    
    // Search documents
    const relevantDocs = searchDocuments(query);
    console.log(`📄 Found ${relevantDocs.length} relevant documents`);
    
    // Generate response
    const response = generateResponse(query, relevantDocs);
    
    res.json({
      answer: response.answer,
      sources: response.sources,
      suggestions: response.suggestions,
      query: query
    });
    
  } catch (error) {
    console.error('Error processing query:', error);
    res.status(500).json({ 
      error: 'Internal server error' 
    });
  }
});

app.post('/ingest', (req, res) => {
  res.json({ 
    message: 'Document upload received (mock endpoint)',
    note: 'This is a simplified version. File processing not implemented yet.'
  });
});

app.post('/initialize', (req, res) => {
  res.json({ 
    message: 'System initialized with mock data',
    documentCount: mockDocuments.length
  });
});

app.delete('/clear', (req, res) => {
  res.json({ 
    message: 'Mock data cleared (no actual data to clear)'
  });
});

// Start server
app.listen(PORT, () => {
  console.log(`🚀 Simple server running on http://localhost:${PORT}`);
  console.log(`📊 Mock documents loaded: ${mockDocuments.length}`);
  console.log(`🔍 Try searching for: health, technology, environment`);
});
