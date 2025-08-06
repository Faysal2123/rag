import { processDocuments, loadProcessedChunks } from "./simpleDocumentProcessor.js";

console.log("🚀 Document Processing Script");
console.log("==============================");

// Check if documents are already processed
const existingChunks = loadProcessedChunks();

if (existingChunks.length > 0) {
  console.log(`📂 Found ${existingChunks.length} existing processed chunks`);
  console.log("💡 To reprocess documents, delete 'processed_chunks.json' file");
} else {
  console.log("🔄 No existing chunks found, processing documents...");
  processDocuments();
}

console.log("\n✅ Script completed!");
console.log("💡 You can now start your backend server with: npm start");
