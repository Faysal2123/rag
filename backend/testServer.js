import express from "express";
import cors from "cors";

const app = express();
const PORT = 8080;

app.use(cors());
app.use(express.json());

// Simple test data
const testData = [
  {
    title: "Test Document 1",
    content: "This is a test document about health and wellness.",
    source: "Test Source",
    category: "Health"
  },
  {
    title: "Test Document 2", 
    content: "This is a test document about technology and AI.",
    source: "Test Source",
    category: "Technology"
  }
];

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({ 
    status: 'OK', 
    message: 'Test server is running',
    timestamp: new Date().toISOString()
  });
});

// Stats endpoint
app.get('/stats', (req, res) => {
  res.json({ 
    documentCount: testData.length,
    isInitialized: true 
  });
});

// Query endpoint
app.post('/query', (req, res) => {
  try {
    const { query } = req.body;
    
    if (!query || query.trim() === '') {
      return res.status(400).json({ error: 'Query is required' });
    }

    console.log(`🔍 Received query: "${query}"`);
    
    // Simple search
    const results = testData.filter(doc => 
      doc.content.toLowerCase().includes(query.toLowerCase()) ||
      doc.title.toLowerCase().includes(query.toLowerCase())
    );

    const response = {
      answer: `Found ${results.length} documents about "${query}". ${results.map(doc => doc.content).join(' ')}`,
      sources: results.map(doc => ({
        title: doc.title,
        source: doc.source,
        category: doc.category
      })),
      suggestions: ["health", "technology", "test"],
      query: query
    };

    res.json(response);
    
  } catch (error) {
    console.error('Error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Start server
app.listen(PORT, () => {
  console.log(`🚀 Test server running on http://localhost:${PORT}`);
  console.log(`📊 Test data loaded: ${testData.length} documents`);
  console.log(`✅ Ready for connections!`);
});
