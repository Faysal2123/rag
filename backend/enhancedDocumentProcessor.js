import weaviate from 'weaviate-ts-client';
import OpenAI from 'openai';
import fs from 'fs';
import path from 'path';
import dotenv from 'dotenv';

dotenv.config();

// Initialize OpenAI client
const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

// Initialize Weaviate client
const client = weaviate.client({
  scheme: 'http',
  host: process.env.WEAVIATE_HOST || 'localhost:8080',
});

// Document chunking configuration
const CHUNK_SIZE = 500; // characters per chunk
const CHUNK_OVERLAP = 100; // characters overlap between chunks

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

// Function to create embeddings using OpenAI
async function createEmbedding(text) {
  try {
    const response = await openai.embeddings.create({
      model: "text-embedding-3-small",
      input: text,
    });
    return response.data[0].embedding;
  } catch (error) {
    console.error('Error creating embedding:', error);
    throw error;
  }
}

// Function to initialize Weaviate schema
async function initializeWeaviateSchema() {
  try {
    // Check if class already exists
    const schema = await client.schema.getter().do();
    const classExists = schema.classes.some(cls => cls.class === 'DocumentChunk');
    
    if (!classExists) {
      // Create schema for document chunks
      const classObj = {
        class: 'DocumentChunk',
        vectorizer: 'none', // We'll provide our own vectors
        properties: [
          {
            name: 'content',
            dataType: ['text'],
            description: 'The text content of the chunk'
          },
          {
            name: 'title',
            dataType: ['text'],
            description: 'The title of the source document'
          },
          {
            name: 'source',
            dataType: ['text'],
            description: 'The source file name'
          },
          {
            name: 'category',
            dataType: ['text'],
            description: 'The category of the document'
          },
          {
            name: 'chunkIndex',
            dataType: ['int'],
            description: 'The index of this chunk in the document'
          }
        ]
      };
      
      await client.schema.classCreator().withClass(classObj).do();
      console.log('✅ Weaviate schema created successfully');
    } else {
      console.log('✅ Weaviate schema already exists');
    }
  } catch (error) {
    console.error('Error initializing Weaviate schema:', error);
    throw error;
  }
}

// Function to store document chunk in Weaviate
async function storeChunkInWeaviate(chunk, document, chunkIndex) {
  try {
    const embedding = await createEmbedding(chunk);
    
    const dataObject = {
      content: chunk,
      title: document.title,
      source: document.source,
      category: document.category,
      chunkIndex: chunkIndex
    };
    
    await client.data.creator()
      .withClassName('DocumentChunk')
      .withProperties(dataObject)
      .withVector(embedding)
      .do();
      
    console.log(`✅ Stored chunk ${chunkIndex} from ${document.title}`);
  } catch (error) {
    console.error(`Error storing chunk ${chunkIndex} from ${document.title}:`, error);
    throw error;
  }
}

// Function to search chunks using vector similarity
async function searchChunksVector(query, limit = 5) {
  try {
    const queryEmbedding = await createEmbedding(query);
    
    const result = await client.graphql
      .get()
      .withClassName('DocumentChunk')
      .withFields('content title source category chunkIndex _additional { distance }')
      .withNearVector({
        vector: queryEmbedding
      })
      .withLimit(limit)
      .do();
    
    return result.data.Get.DocumentChunk.map(item => ({
      content: item.content,
      title: item.title,
      source: item.source,
      category: item.category,
      chunkIndex: item.chunkIndex,
      score: 1 - item._additional.distance // Convert distance to similarity score
    }));
  } catch (error) {
    console.error('Error searching chunks:', error);
    throw error;
  }
}

// Function to process and store documents
async function processDocuments() {
  try {
    console.log('🔄 Initializing Weaviate schema...');
    await initializeWeaviateSchema();
    
    console.log('📚 Processing documents...');
    
    for (const document of documents) {
      console.log(`Processing: ${document.title}`);
      
      const chunks = chunkText(document.content);
      
      for (let i = 0; i < chunks.length; i++) {
        await storeChunkInWeaviate(chunks[i], document, i);
      }
    }
    
    console.log('✅ All documents processed and stored successfully');
  } catch (error) {
    console.error('Error processing documents:', error);
    throw error;
  }
}

// Function to clear all data from Weaviate
async function clearAllData() {
  try {
    await client.schema.classDeleter().withClassName('DocumentChunk').do();
    console.log('✅ All data cleared from Weaviate');
  } catch (error) {
    console.error('Error clearing data:', error);
    throw error;
  }
}

// Function to get document statistics
async function getDocumentStats() {
  try {
    const result = await client.graphql
      .aggregate()
      .withClassName('DocumentChunk')
      .withFields('meta { count }')
      .do();
    
    return result.data.Aggregate.DocumentChunk[0].meta.count;
  } catch (error) {
    console.error('Error getting document stats:', error);
    return 0;
  }
}

export {
  processDocuments,
  searchChunksVector,
  clearAllData,
  getDocumentStats,
  initializeWeaviateSchema
};
