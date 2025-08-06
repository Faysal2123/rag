import fs from "fs";
import path from "path";

// Document chunking configuration
const CHUNK_SIZE = 200; // characters per chunk
const CHUNK_OVERLAP = 50; // characters overlap between chunks

// Sample documents for processing
const documents = [
  {
    title: "Nutrition Guide",
    content: `Vitamin C is a powerful antioxidant that helps boost the immune system and fight off infections. It's essential for collagen production and wound healing. Daily recommended intake is 65-90mg for adults. Vitamin C is found in citrus fruits, strawberries, bell peppers, and leafy greens. Deficiency can lead to scurvy, characterized by bleeding gums and poor wound healing. Regular consumption of vitamin C-rich foods supports overall health and helps prevent chronic diseases.`,
    source: "nutrition_guide.pdf",
    category: "nutrition"
  },
  {
    title: "Exercise and Fitness",
    content: `Exercise improves cardiovascular health by strengthening the heart muscle and improving blood circulation. Regular physical activity reduces the risk of heart disease and helps maintain healthy blood pressure. Aerobic exercises like running, swimming, and cycling are excellent for heart health. Strength training builds muscle mass and improves bone density. Flexibility exercises like yoga and stretching enhance joint mobility and reduce injury risk. Aim for at least 150 minutes of moderate exercise per week for optimal health benefits.`,
    source: "fitness_manual.pdf",
    category: "fitness"
  },
  {
    title: "Sleep and Health",
    content: `Sleep is essential for memory retention and cognitive function. During deep sleep, the brain processes and consolidates memories. Getting 7-9 hours of quality sleep per night is recommended for optimal health. Sleep deprivation can impair concentration, decision-making, and emotional regulation. Good sleep hygiene includes maintaining a regular schedule, creating a dark and quiet environment, and avoiding screens before bedtime. REM sleep is crucial for emotional processing and creativity.`,
    source: "health_research.pdf",
    category: "health"
  },
  {
    title: "Mental Health Guide",
    content: `Mental health is as important as physical health. Practices like mindfulness, therapy, and social connections can improve mental well-being and reduce symptoms of anxiety and depression. Stress management techniques include deep breathing, meditation, and regular exercise. Chronic stress can negatively impact both physical and mental health, leading to various health issues. Seeking professional help when needed is a sign of strength, not weakness. Building resilience through healthy coping mechanisms is essential for long-term mental health.`,
    source: "mental_health_guide.pdf",
    category: "mental_health"
  },
  {
    title: "Dental Care",
    content: `Regular dental hygiene including brushing twice daily and flossing helps prevent cavities and gum disease. Good oral health is linked to overall health and can prevent serious conditions. Use fluoride toothpaste and replace your toothbrush every three months. Regular dental check-ups can detect early signs of oral cancer and other diseases. Proper nutrition, including calcium-rich foods, supports strong teeth and gums. Avoid sugary foods and drinks that can cause tooth decay.`,
    source: "dental_care.pdf",
    category: "health"
  }
];

// Function to chunk text into smaller pieces
function chunkText(text, chunkSize = CHUNK_SIZE, overlap = CHUNK_OVERLAP) {
  const chunks = [];
  let start = 0;
  
  while (start < text.length) {
    let end = start + chunkSize;
    
    // If this isn't the last chunk, try to break at a sentence boundary
    if (end < text.length) {
      const nextPeriod = text.indexOf('.', end - 50);
      const nextSpace = text.indexOf(' ', end);
      
      if (nextPeriod !== -1 && nextPeriod < end + 50) {
        end = nextPeriod + 1;
      } else if (nextSpace !== -1) {
        end = nextSpace;
      }
    }
    
    const chunk = text.slice(start, end).trim();
    if (chunk.length > 0) {
      chunks.push(chunk);
    }
    
    start = end - overlap;
    if (start >= text.length) break;
  }
  
  return chunks;
}

// Function to create a simple vector (mock embedding)
function createMockEmbedding(text) {
  // Simple hash-based vector for demonstration
  const hash = text.split('').reduce((a, b) => {
    a = ((a << 5) - a) + b.charCodeAt(0);
    return a & a;
  }, 0);
  
  // Create a simple 384-dimensional vector (like real embeddings)
  const vector = new Array(384).fill(0);
  for (let i = 0; i < 384; i++) {
    vector[i] = Math.sin(hash + i) * 0.1;
  }
  
  return vector;
}

// Function to store processed chunks in memory (simulating database)
const processedChunks = [];

// Function to store document chunk
function storeChunk(chunk, document, chunkIndex) {
  const mockEmbedding = createMockEmbedding(chunk.content);
  
  const chunkData = {
    id: `${document.source}_${chunkIndex}`,
    title: document.title,
    content: chunk.content,
    source: document.source,
    category: document.category,
    chunkIndex: chunkIndex,
    vector: mockEmbedding,
    keywords: extractKeywords(chunk.content)
  };
  
  processedChunks.push(chunkData);
  return true;
}

// Function to extract keywords from text
function extractKeywords(text) {
  const commonWords = ['the', 'a', 'an', 'and', 'or', 'but', 'in', 'on', 'at', 'to', 'for', 'of', 'with', 'by', 'is', 'are', 'was', 'were', 'be', 'been', 'being', 'have', 'has', 'had', 'do', 'does', 'did', 'will', 'would', 'could', 'should', 'may', 'might', 'can', 'this', 'that', 'these', 'those'];
  
  const words = text.toLowerCase()
    .replace(/[^\w\s]/g, '')
    .split(/\s+/)
    .filter(word => word.length > 2 && !commonWords.includes(word));
  
  // Get unique words and count frequency
  const wordCount = {};
  words.forEach(word => {
    wordCount[word] = (wordCount[word] || 0) + 1;
  });
  
  // Return top 5 keywords
  return Object.entries(wordCount)
    .sort(([,a], [,b]) => b - a)
    .slice(0, 5)
    .map(([word]) => word);
}

// Function to search chunks (simple keyword matching)
function searchChunks(query, limit = 5) {
  const queryLower = query.toLowerCase();
  const queryWords = queryLower.split(' ').filter(word => word.length > 2);
  
  const scoredChunks = processedChunks.map(chunk => {
    let score = 0;
    
    // Exact phrase matching
    if (chunk.content.toLowerCase().includes(queryLower)) {
      score += 10;
    }
    
    // Word matching
    queryWords.forEach(word => {
      if (chunk.content.toLowerCase().includes(word)) {
        score += 3;
      }
      if (chunk.keywords.some(keyword => keyword.includes(word))) {
        score += 5;
      }
    });
    
    // Category matching
    if (chunk.category && queryLower.includes(chunk.category.replace('_', ' '))) {
      score += 2;
    }
    
    return { ...chunk, score };
  });
  
  return scoredChunks
    .filter(chunk => chunk.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, limit);
}

// Main function to process documents
function processDocuments() {
  console.log("🚀 Starting document processing...");
  
  let totalChunks = 0;
  let successfulChunks = 0;

  // Process each document
  for (const document of documents) {
    console.log(`\n📄 Processing: ${document.title}`);
    
    // Chunk the document
    const chunks = chunkText(document.content);
    console.log(`📊 Created ${chunks.length} chunks`);
    
    totalChunks += chunks.length;

    // Store each chunk
    for (let i = 0; i < chunks.length; i++) {
      const chunk = {
        content: chunks[i]
      };
      
      const success = storeChunk(chunk, document, i);
      if (success) successfulChunks++;
    }
  }

  console.log(`\n🎉 Processing complete!`);
  console.log(`📈 Total chunks: ${totalChunks}`);
  console.log(`✅ Successful: ${successfulChunks}`);
  console.log(`💾 Stored in memory: ${processedChunks.length} chunks`);
  
  // Save to JSON file for persistence
  const outputPath = path.join(process.cwd(), 'processed_chunks.json');
  fs.writeFileSync(outputPath, JSON.stringify(processedChunks, null, 2));
  console.log(`💾 Saved to: ${outputPath}`);
  
  return processedChunks;
}

// Function to load processed chunks from file
function loadProcessedChunks() {
  const filePath = path.join(process.cwd(), 'processed_chunks.json');
  if (fs.existsSync(filePath)) {
    const data = fs.readFileSync(filePath, 'utf8');
    const chunks = JSON.parse(data);
    processedChunks.push(...chunks);
    console.log(`📂 Loaded ${chunks.length} chunks from file`);
    return chunks;
  }
  return [];
}

// Export functions
export { 
  processDocuments, 
  searchChunks, 
  chunkText, 
  loadProcessedChunks,
  processedChunks 
};

// Run if this file is executed directly
if (import.meta.url === `file://${process.argv[1]}`) {
  processDocuments();
}
