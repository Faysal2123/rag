import dotenv from "dotenv";
import axios from "axios";
import fs from "fs";
import path from "path";

dotenv.config();

const WEAVIATE_URL = process.env.WEAVIATE_URL || "http://localhost:8080";
const HUGGINGFACE_API = process.env.HUGGINGFACE_API;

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

// Function to get embeddings from Hugging Face API
async function getEmbedding(text) {
  try {
    const response = await axios.post(
      "https://api-inference.huggingface.co/embeddings/sentence-transformers/all-MiniLM-L6-v2",
      { inputs: text },
      {
        headers: { 
          Authorization: `Bearer ${HUGGINGFACE_API}`,
          "Content-Type": "application/json"
        },
      }
    );
    
    return response.data[0];
  } catch (error) {
    console.error("Error getting embedding:", error.message);
    throw error;
  }
}

// Function to create Weaviate schema
async function createWeaviateSchema() {
  try {
    const schema = {
      class: "Document",
      description: "A class to store document chunks with embeddings",
      properties: [
        {
          name: "title",
          dataType: ["text"],
          description: "Title of the document"
        },
        {
          name: "content",
          dataType: ["text"],
          description: "Content of the document chunk"
        },
        {
          name: "source",
          dataType: ["text"],
          description: "Source file of the document"
        },
        {
          name: "category",
          dataType: ["text"],
          description: "Category of the document"
        },
        {
          name: "chunkIndex",
          dataType: ["int"],
          description: "Index of the chunk in the original document"
        }
      ],
      vectorizer: "none" // We'll provide our own vectors
    };

    await axios.post(`${WEAVIATE_URL}/v1/schema`, schema);
    console.log("✅ Weaviate schema created successfully");
  } catch (error) {
    if (error.response?.status === 422) {
      console.log("ℹ️ Schema already exists");
    } else {
      console.error("Error creating schema:", error.message);
      throw error;
    }
  }
}

// Function to store document chunk in Weaviate
async function storeChunkInWeaviate(chunk, document, chunkIndex) {
  try {
    const embedding = await getEmbedding(chunk.content);
    
    const object = {
      class: "Document",
      properties: {
        title: document.title,
        content: chunk.content,
        source: document.source,
        category: document.category,
        chunkIndex: chunkIndex
      },
      vector: embedding
    };

    await axios.post(`${WEAVIATE_URL}/v1/objects`, object);
    console.log(`✅ Stored chunk ${chunkIndex} from ${document.title}`);
    
    return true;
  } catch (error) {
    console.error(`❌ Error storing chunk ${chunkIndex} from ${document.title}:`, error.message);
    return false;
  }
}

// Main function to process documents
async function processDocuments() {
  console.log("🚀 Starting document processing...");
  
  try {
    // Check if Weaviate is running
    try {
      await axios.get(`${WEAVIATE_URL}/v1/meta`);
      console.log("✅ Weaviate is running");
    } catch (error) {
      console.error("❌ Weaviate is not running. Please start Weaviate first.");
      console.log("💡 Run: docker run -d --name weaviate -p 8080:8080 semitechnologies/weaviate:1.22.4");
      return;
    }

    // Check if Hugging Face API is configured
    if (!HUGGINGFACE_API) {
      console.error("❌ HUGGINGFACE_API not configured in .env file");
      console.log("💡 Get your token from: https://huggingface.co/settings/tokens");
      return;
    }

    // Create schema
    await createWeaviateSchema();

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
        
        const success = await storeChunkInWeaviate(chunk, document, i);
        if (success) successfulChunks++;
        
        // Add a small delay to avoid rate limiting
        await new Promise(resolve => setTimeout(resolve, 100));
      }
    }

    console.log(`\n🎉 Processing complete!`);
    console.log(`📈 Total chunks: ${totalChunks}`);
    console.log(`✅ Successful: ${successfulChunks}`);
    console.log(`❌ Failed: ${totalChunks - successfulChunks}`);

  } catch (error) {
    console.error("❌ Error during document processing:", error.message);
  }
}

// Function to search documents in Weaviate
async function searchDocuments(query, limit = 5) {
  try {
    // Get embedding for the query
    const queryEmbedding = await getEmbedding(query);
    
    // Search in Weaviate
    const response = await axios.post(`${WEAVIATE_URL}/v1/graphql`, {
      query: `
        {
          Get {
            Document(
              nearVector: {
                vector: [${queryEmbedding}],
                certainty: 0.7
              },
              limit: ${limit}
            ) {
              title
              content
              source
              category
              chunkIndex
              _additional {
                certainty
              }
            }
          }
        }
      `
    });

    return response.data.data.Get.Document;
  } catch (error) {
    console.error("Error searching documents:", error.message);
    throw error;
  }
}

// Export functions for use in other files
export { processDocuments, searchDocuments, chunkText };

// Run if this file is executed directly
if (import.meta.url === `file://${process.argv[1]}`) {
  processDocuments();
}
