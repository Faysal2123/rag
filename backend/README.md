# Document Processing System

এই স্ক্রিপ্টগুলো ডকুমেন্টগুলোকে ছোট টুকরোয় ভাগ করে এবং ভেক্টর ডেটাবেইসে সংরক্ষণ করে।

## 📁 ফাইল স্ট্রাকচার

```
backend/
├── index.js                    # মূল API সার্ভার
├── simpleDocumentProcessor.js  # সহজ ডকুমেন্ট প্রসেসর (Weaviate ছাড়া)
├── documentProcessor.js        # উন্নত ডকুমেন্ট প্রসেসর (Weaviate সহ)
├── runProcessor.js            # রান স্ক্রিপ্ট
├── processed_chunks.json      # প্রসেস করা চাঙ্কগুলো (অটো জেনারেট)
└── package.json
```

## 🚀 ব্যবহার পদ্ধতি

### 1. সহজ প্রসেসর (Weaviate ছাড়া)

```bash
# ডকুমেন্ট প্রসেস করুন
npm run process

# অথবা সরাসরি
node runProcessor.js
```

### 2. উন্নত প্রসেসর (Weaviate সহ)

প্রথমে Weaviate সেটআপ করুন:

```bash
# Weaviate চালু করুন
docker run -d --name weaviate -p 8080:8080 semitechnologies/weaviate:1.22.4

# .env ফাইল তৈরি করুন
echo "WEAVIATE_URL=http://localhost:8080" > .env
echo "HUGGINGFACE_API=your_token_here" >> .env

# উন্নত প্রসেসর চালু করুন
node documentProcessor.js
```

### 3. API সার্ভার চালু করুন

```bash
npm start
```

## 📊 ফিচারগুলো

### ✅ ডকুমেন্ট চাঙ্কিং
- **চাঙ্ক সাইজ**: 200 ক্যারেক্টার
- **ওভারল্যাপ**: 50 ক্যারেক্টার
- **স্মার্ট ব্রেকিং**: বাক্যের শেষে ভাগ করে

### ✅ ভেক্টর এমবেডিং
- **মক এমবেডিং**: সহজ প্রসেসরে
- **Hugging Face API**: উন্নত প্রসেসরে
- **384-ডাইমেনশনাল ভেক্টর**

### ✅ কীওয়ার্ড এক্সট্রাকশন
- **টপ 5 কীওয়ার্ড** প্রতিটি চাঙ্ক থেকে
- **ফ্রিকোয়েন্সি বেসড** র্যাঙ্কিং
- **স্টপ ওয়ার্ড ফিল্টারিং**

### ✅ স্মার্ট সার্চ
- **এক্সাক্ট ফ্রেজ ম্যাচিং**
- **কীওয়ার্ড ম্যাচিং**
- **ক্যাটাগরি ম্যাচিং**
- **স্কোরিং সিস্টেম**

## 📝 ডকুমেন্ট স্ট্রাকচার

```javascript
{
  id: "nutrition_guide.pdf_0",
  title: "Nutrition Guide",
  content: "Vitamin C is a powerful antioxidant...",
  source: "nutrition_guide.pdf",
  category: "nutrition",
  chunkIndex: 0,
  vector: [0.1, 0.2, ...], // 384 dimensions
  keywords: ["vitamin", "antioxidant", "immune", "collagen", "health"]
}
```

## 🔍 API এন্ডপয়েন্ট

### সার্চ
```bash
POST /query
{
  "query": "vitamin c benefits"
}
```

### ডকুমেন্ট প্রসেস
```bash
POST /process-documents
```

### হেলথ চেক
```bash
GET /health
```

## 📈 আউটপুট

### প্রসেসিং স্ট্যাটাস
```
🚀 Starting document processing...
📄 Processing: Nutrition Guide
📊 Created 4 chunks
✅ Stored chunk 0 from Nutrition Guide
✅ Stored chunk 1 from Nutrition Guide
...
🎉 Processing complete!
📈 Total chunks: 20
✅ Successful: 20
💾 Saved to: processed_chunks.json
```

### সার্চ রেজাল্ট
```json
{
  "answer": "Vitamin C is a powerful antioxidant that helps boost the immune system...",
  "sources": [
    {
      "source": "nutrition_guide.pdf",
      "title": "Nutrition Guide",
      "category": "nutrition"
    }
  ],
  "suggestions": ["exercise", "sleep", "hydration"]
}
```

## ⚙️ কনফিগারেশন

### চাঙ্ক সাইজ পরিবর্তন
```javascript
// simpleDocumentProcessor.js
const CHUNK_SIZE = 200; // ক্যারেক্টার সংখ্যা
const CHUNK_OVERLAP = 50; // ওভারল্যাপ
```

### নতুন ডকুমেন্ট যোগ করা
```javascript
// documents array এ যোগ করুন
{
  title: "Your Document",
  content: "Your document content...",
  source: "your_document.pdf",
  category: "your_category"
}
```

## 🔧 ট্রাবলশুটিং

### Weaviate কানেকশন এরর
```bash
# Weaviate চেক করুন
curl http://localhost:8080/v1/meta
```

### API টোকেন এরর
```bash
# .env ফাইল চেক করুন
cat .env
```

### প্রসেস করা ফাইল মুছুন
```bash
# নতুন করে প্রসেস করতে
rm processed_chunks.json
npm run process
```

## 📚 উপলব্ধ টপিক

- **Nutrition**: ভিটামিন, খাদ্য, পুষ্টি
- **Exercise**: ব্যায়াম, ফিটনেস, কার্ডিও
- **Sleep**: ঘুম, মেমরি, কগনিটিভ
- **Mental Health**: মানসিক স্বাস্থ্য, স্ট্রেস
- **Dental Care**: দাঁতের যত্ন, মৌখিক স্বাস্থ্য

## 🎯 পরবর্তী ধাপ

1. **Weaviate সেটআপ** করুন
2. **Hugging Face API টোকেন** পান
3. **নতুন ডকুমেন্ট** যোগ করুন
4. **ভেক্টর সার্চ** টেস্ট করুন

---

**💡 টিপ**: প্রথমে সহজ প্রসেসর দিয়ে টেস্ট করুন, তারপর Weaviate সেটআপ করুন।
