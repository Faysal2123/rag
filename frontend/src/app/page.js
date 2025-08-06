"use client";

import { useState, useEffect } from "react";
import DocumentUpload from "../components/DocumentUpload";

export default function Home() {
  const [query, setQuery] = useState("");
  const [result, setResult] = useState(null);
  const [feedback, setFeedback] = useState("");
  const [loading, setLoading] = useState(false);
  const [showUpload, setShowUpload] = useState(false);
  const [stats, setStats] = useState(null);

  // Fetch stats on component mount
  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      const response = await fetch("http://localhost:8080/stats");
      const data = await response.json();
      setStats(data);
    } catch (error) {
      console.error("Error fetching stats:", error);
    }
  };

  const handleSearch = async () => {
    if (!query.trim()) return;
    
    setLoading(true);
    setResult(null);
    setFeedback("");
    
    try {
      const res = await fetch("http://localhost:8080/query", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ query }),
      });
      const data = await res.json();
      setResult(data);
    } catch (error) {
      setResult({ 
        answer: "Sorry, I couldn't connect to the server. Please try again later.",
        sources: [],
        suggestions: ["vitamin c", "exercise", "sleep"]
      });
    } finally {
      setLoading(false);
    }
  };

  const handleSuggestionClick = (suggestion) => {
    setQuery(suggestion);
    // Auto-search when suggestion is clicked
    setTimeout(() => handleSearch(), 100);
  };

  const handleFeedback = (type) => {
    setFeedback(
      type === "yes"
        ? "✅ Thank you for the feedback!"
        : "❌ Sorry to hear that."
    );
  };

  const handleUploadSuccess = () => {
    fetchStats(); // Refresh stats after upload
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 py-8 px-4">
      <div className="max-w-6xl mx-auto">
        <div className="text-center mb-8">
          <h1 className="text-5xl font-bold text-gray-900 mb-4">
            🤖 AI Document Search
          </h1>
          <p className="text-xl text-gray-600 max-w-2xl mx-auto">
            Upload your documents and ask questions. Get intelligent answers powered by AI and vector search.
          </p>
        </div>

        {/* Stats Display */}
        {stats && (
          <div className="bg-white rounded-lg shadow-lg p-4 mb-6">
            <div className="flex justify-center space-x-8 text-center">
              <div>
                <div className="text-2xl font-bold text-blue-600">{stats.documentChunks || 0}</div>
                <div className="text-sm text-gray-600">Document Chunks</div>
              </div>
              <div>
                <div className="text-2xl font-bold text-green-600">
                  {stats.isInitialized ? "✅" : "⏳"}
                </div>
                <div className="text-sm text-gray-600">System Status</div>
              </div>
            </div>
          </div>
        )}
        
        {/* Document Upload Section */}
        <div className="mb-6">
          <button
            onClick={() => setShowUpload(!showUpload)}
            className="w-full px-6 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-green-500 focus:ring-offset-2 transition-colors"
          >
            {showUpload ? "📄 Hide Upload" : "📄 Upload New Document"}
          </button>
          
          {showUpload && (
            <div className="mt-4">
              <DocumentUpload onUploadSuccess={handleUploadSuccess} />
            </div>
          )}
        </div>

        {/* Search Section */}
        <div className="bg-white rounded-lg shadow-lg p-6 mb-6">
          <div className="flex gap-4 mb-6">
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Ask about health, nutrition, exercise, sleep, or any topic from your documents..."
              className="flex-1 px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-lg"
              onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
              disabled={loading}
            />
            <button 
              onClick={handleSearch}
              disabled={loading || !query.trim()}
              className="px-8 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 transition-colors disabled:opacity-50 disabled:cursor-not-allowed text-lg font-semibold"
            >
              {loading ? "🔍 Searching..." : "🔍 Search"}
            </button>
          </div>

          {/* Quick suggestions */}
          <div className="mb-4">
            <p className="text-sm text-gray-600 mb-3">Try searching for:</p>
            <div className="flex flex-wrap gap-2">
              {["vitamin c", "exercise", "sleep", "stress", "dental care", "mental health"].map((suggestion) => (
                <button
                  key={suggestion}
                  onClick={() => handleSuggestionClick(suggestion)}
                  className="px-4 py-2 text-sm bg-gray-100 text-gray-700 rounded-full hover:bg-gray-200 transition-colors font-medium"
                >
                  {suggestion}
                </button>
              ))}
            </div>
          </div>

          {result && (
            <div className="space-y-6">
              <div className="bg-gradient-to-r from-blue-50 to-indigo-50 border-l-4 border-blue-400 p-6 rounded-lg">
                <h3 className="text-xl font-semibold text-blue-900 mb-3 flex items-center">
                  🤖 AI Answer:
                </h3>
                <div className="text-blue-800 leading-relaxed whitespace-pre-wrap">
                  {result.answer}
                </div>
              </div>
              
              {result.sources && result.sources.length > 0 && (
                <div className="bg-gradient-to-r from-green-50 to-emerald-50 border-l-4 border-green-400 p-6 rounded-lg">
                  <h4 className="text-xl font-semibold text-green-900 mb-3 flex items-center">
                    📚 Sources:
                  </h4>
                  <div className="space-y-2">
                    {result.sources.map((s, i) => (
                      <div key={i} className="bg-white p-3 rounded-lg border border-green-200">
                        <div className="font-medium text-green-800">{s.title}</div>
                        <div className="text-sm text-green-600">{s.source}</div>
                        <div className="text-xs text-green-500 mt-1">Category: {s.category}</div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {result.suggestions && result.suggestions.length > 0 && (
                <div className="bg-gradient-to-r from-purple-50 to-pink-50 border-l-4 border-purple-400 p-6 rounded-lg">
                  <h4 className="text-xl font-semibold text-purple-900 mb-3 flex items-center">
                    💡 Related Topics:
                  </h4>
                  <div className="flex flex-wrap gap-3">
                    {result.suggestions.map((suggestion, i) => (
                      <button
                        key={i}
                        onClick={() => handleSuggestionClick(suggestion)}
                        className="px-4 py-2 text-sm bg-purple-100 text-purple-700 rounded-full hover:bg-purple-200 transition-colors font-medium"
                      >
                        {suggestion}
                      </button>
                    ))}
                  </div>
                </div>
              )}
              
              <div className="bg-gray-50 p-6 rounded-lg">
                <p className="text-gray-700 mb-4 text-lg font-medium">Was this answer helpful?</p>
                <div className="flex gap-4">
                  <button 
                    onClick={() => handleFeedback("yes")}
                    className="px-6 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors font-medium"
                  >
                    👍 Yes, it was helpful
                  </button>
                  <button 
                    onClick={() => handleFeedback("no")}
                    className="px-6 py-3 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors font-medium"
                  >
                    👎 No, it wasn't helpful
                  </button>
                </div>
                {feedback && (
                  <p className="mt-4 text-sm text-gray-600 font-medium">{feedback}</p>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="text-center text-gray-500 text-sm">
          <p>Powered by Next.js, Express, Weaviate, and OpenAI</p>
          <p className="mt-1">Upload documents and get intelligent answers with AI-powered search</p>
        </div>
      </div>
    </div>
  );
}
