const express = require('express');
const cors = require('cors');

const app = express();
const PORT = 8080;

app.use(cors());
app.use(express.json());

// Health endpoint
app.get('/health', (req, res) => {
  res.json({ status: 'OK', message: 'Server is running' });
});

// Stats endpoint
app.get('/stats', (req, res) => {
  res.json({ documentCount: 2, isInitialized: true });
});

// Query endpoint
app.post('/query', (req, res) => {
  const { query } = req.body;
  
  res.json({
    answer: `This is a test response for: "${query}"`,
    sources: [{ title: "Test Source", source: "Test", category: "Test" }],
    suggestions: ["test", "health", "technology"],
    query: query
  });
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
