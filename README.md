# 🤖 AI Document Search Application

A powerful document search system that uses AI embeddings, vector search, and natural language processing to provide intelligent answers from your documents.

## 🚀 Features

- **Document Upload & Processing**: Upload PDF, DOC, DOCX, TXT, and MD files
- **AI-Powered Search**: Uses OpenAI embeddings for semantic search
- **Vector Database**: Weaviate for efficient vector storage and retrieval
- **Intelligent Answers**: OpenAI GPT-3.5-turbo for generating comprehensive responses
- **Modern UI**: Beautiful, responsive interface built with Next.js and Tailwind CSS
- **Real-time Feedback**: User feedback system for continuous improvement
- **Document Statistics**: Track the number of processed documents and chunks

## 🏗️ Architecture

```
┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐
│   Frontend      │    │   Backend       │    │   Weaviate      │
│   (Next.js)     │◄──►│   (Express)     │◄──►│   (Vector DB)   │
│                 │    │                 │    │                 │
│ - Search UI     │    │ - Document      │    │ - Embeddings    │
│ - Upload UI     │    │   Processing    │    │ - Vector Search │
│ - Results       │    │ - API Endpoints │    │ - Schema        │
│ - Feedback      │    │ - OpenAI        │    │                 │
└─────────────────┘    └─────────────────┘    └─────────────────┘
                              │
                              ▼
                       ┌─────────────────┐
                       │   OpenAI API    │
                       │                 │
                       │ - Embeddings    │
                       │ - Text          │
                       │   Generation    │
                       └─────────────────┘
```

## 📋 Prerequisites

- Node.js (v18 or higher)
- npm or yarn
- Weaviate instance (local or cloud)
- OpenAI API key

## 🛠️ Installation

### 1. Clone the Repository

```bash
git clone <repository-url>
cd ai-document-search-application
```

### 2. Install Dependencies

```bash
# Install backend dependencies
cd backend
npm install

# Install frontend dependencies
cd ../frontend
npm install
```

### 3. Environment Setup

Create `.env` files in both backend and frontend directories:

**Backend (.env):**
```env
PORT=8080
OPENAI_API_KEY=your_openai_api_key_here
WEAVIATE_HOST=localhost:8080
```

**Frontend (.env.local):**
```env
NEXT_PUBLIC_API_URL=http://localhost:8080
```

### 4. Start Weaviate

#### Option A: Using Docker (Recommended)
```bash
docker run -d \
  --name weaviate \
  -p 8080:8080 \
  -e QUERY_DEFAULTS_LIMIT=25 \
  -e AUTHENTICATION_ANONYMOUS_ACCESS_ENABLED=true \
  -e PERSISTENCE_DATA_PATH='/var/lib/weaviate' \
  -e DEFAULT_VECTORIZER_MODULE='none' \
  -e ENABLE_MODULES='' \
  -e CLUSTER_HOSTNAME='node1' \
  semitechnologies/weaviate:1.22.4
```

#### Option B: Using Weaviate Cloud Services
- Sign up at [Weaviate Cloud Services](https://console.weaviate.cloud/)
- Get your API key and endpoint
- Update the `WEAVIATE_HOST` in your backend `.env` file

### 5. Start the Application

```bash
# Terminal 1: Start the backend
cd backend
npm start

# Terminal 2: Start the frontend
cd frontend
npm run dev
```

The application will be available at:
- Frontend: http://localhost:3000
- Backend API: http://localhost:8080

## 🔧 API Endpoints

### Search
- **POST** `/query` - Search documents and get AI-generated answers
- **Body**: `{ "query": "your search question" }`

### Document Management
- **POST** `/ingest` - Upload and process documents
- **POST** `/initialize` - Initialize document processing
- **DELETE** `/clear` - Clear all data from Weaviate

### System
- **GET** `/health` - Health check
- **GET** `/stats` - Get system statistics

## 📁 Project Structure

```
ai-document-search-application/
├── backend/
│   ├── enhancedDocumentProcessor.js  # Weaviate + OpenAI integration
│   ├── enhancedServer.js            # Enhanced Express server
│   ├── simpleDocumentProcessor.js   # Legacy processor (in-memory)
│   ├── index.js                     # Legacy server
│   ├── package.json
│   └── .env
├── frontend/
│   ├── src/
│   │   ├── app/
│   │   │   ├── page.js              # Main application page
│   │   │   ├── layout.js
│   │   │   └── globals.css
│   │   └── components/
│   │       └── DocumentUpload.js    # Document upload component
│   ├── package.json
│   └── .env.local
└── README.md
```

## 🚀 Deployment

### Deploy to Vercel (Frontend)

1. **Install Vercel CLI:**
```bash
npm i -g vercel
```

2. **Deploy Frontend:**
```bash
cd frontend
vercel
```

3. **Configure Environment Variables:**
   - Go to Vercel dashboard
   - Add `NEXT_PUBLIC_API_URL` pointing to your backend

### Deploy to Render (Backend)

1. **Create a new Web Service on Render**
2. **Connect your GitHub repository**
3. **Configure the service:**
   - **Build Command:** `cd backend && npm install`
   - **Start Command:** `cd backend && npm start`
   - **Environment Variables:**
     - `OPENAI_API_KEY`
     - `WEAVIATE_HOST` (your Weaviate instance URL)

### Deploy Weaviate

#### Option A: Weaviate Cloud Services
- Use the managed service for production

#### Option B: Self-hosted with Docker
```bash
docker run -d \
  --name weaviate \
  -p 8080:8080 \
  -e QUERY_DEFAULTS_LIMIT=25 \
  -e AUTHENTICATION_ANONYMOUS_ACCESS_ENABLED=true \
  -e PERSISTENCE_DATA_PATH='/var/lib/weaviate' \
  -e DEFAULT_VECTORIZER_MODULE='none' \
  -e ENABLE_MODULES='' \
  -e CLUSTER_HOSTNAME='node1' \
  semitechnologies/weaviate:1.22.4
```

## 🔍 Usage

1. **Upload Documents**: Click "Upload New Document" and select your files
2. **Search**: Type your question in the search box
3. **Get Answers**: Receive AI-generated answers with source citations
4. **Provide Feedback**: Rate the helpfulness of answers

## 🛠️ Development

### Adding New Document Types

1. Update the `allowedTypes` array in `DocumentUpload.js`
2. Add parsing logic in `enhancedDocumentProcessor.js`
3. Test with sample documents

### Customizing AI Responses

Modify the prompt in `generateAIResponse()` function in `enhancedServer.js`:

```javascript
const prompt = `Your custom prompt here...`;
```

### Extending Search Functionality

Add new search methods in `enhancedDocumentProcessor.js`:

```javascript
async function advancedSearch(query, filters) {
  // Custom search logic
}
```

## 🔧 Configuration

### Weaviate Configuration

The application uses Weaviate with the following schema:
- **Class**: `DocumentChunk`
- **Properties**: `content`, `title`, `source`, `category`, `chunkIndex`
- **Vectorizer**: `none` (custom embeddings)

### OpenAI Configuration

- **Embedding Model**: `text-embedding-3-small`
- **Text Generation Model**: `gpt-3.5-turbo`
- **Max Tokens**: 500
- **Temperature**: 0.7

## 📊 Performance

- **Chunk Size**: 500 characters with 100 character overlap
- **Search Results**: Top 5 most relevant chunks
- **Response Time**: Typically 2-5 seconds for complex queries

## 🔒 Security

- CORS enabled for frontend-backend communication
- Environment variables for sensitive data
- Input validation on all endpoints
- File type validation for uploads

## 🐛 Troubleshooting

### Common Issues

1. **Weaviate Connection Error**
   - Check if Weaviate is running: `docker ps`
   - Verify host and port in `.env`

2. **OpenAI API Error**
   - Verify API key is correct
   - Check API quota and billing

3. **Document Upload Fails**
   - Check file format is supported
   - Verify file size limits

### Debug Mode

Enable debug logging by setting:
```env
DEBUG=true
```

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## 📄 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 🙏 Acknowledgments

- [Weaviate](https://weaviate.io/) for vector database
- [OpenAI](https://openai.com/) for AI capabilities
- [Next.js](https://nextjs.org/) for frontend framework
- [Tailwind CSS](https://tailwindcss.com/) for styling

## 📞 Support

For support and questions:
- Create an issue in the repository
- Check the troubleshooting section
- Review the documentation

---

**Happy Searching! 🔍✨**
