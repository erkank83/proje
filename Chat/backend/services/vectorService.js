const { Pinecone } = require('@pinecone-database/pinecone');
const { pipeline } = require('@xenova/transformers');
const OpenAI = require('openai');

class VectorService {
  constructor() {
    this.pinecone = new Pinecone({
      apiKey: process.env.PINECONE_API_KEY,
    });
    this.index = this.pinecone.index(process.env.PINECONE_INDEX_NAME || 'edubotindex');
    this.embeddingModel = null;
    this.openai = new OpenAI({
      apiKey: process.env.OPENAI_API_KEY,
    });
  }

  async init() {
    if (!this.embeddingModel) {
      this.embeddingModel = await pipeline('feature-extraction', 'Xenova/all-MiniLM-L6-v2');
    }
  }

  async generateEmbedding(text) {
    await this.init();
    const output = await this.embeddingModel(text, { pooling: 'mean', normalize: true });
    return Array.from(output.data);
  }

  async upsertVectors(vectors) {
    await this.index.upsert(vectors);
  }

  async queryVectors(queryEmbedding, topK = 5) {
    const queryResponse = await this.index.query({
      vector: queryEmbedding,
      topK,
      includeMetadata: true,
    });
    return queryResponse.matches;
  }

  async generateLLMResponse(query, context) {
    const prompt = `You are an educational assistant. Use the following context to answer the user's question accurately and helpfully. If the context doesn't contain relevant information, say so politely.

Context:
${context}

Question: ${query}

Answer:`;

    const response = await this.openai.chat.completions.create({
      model: 'gpt-4',
      messages: [{ role: 'user', content: prompt }],
      max_tokens: 500,
    });

    return response.choices[0].message.content.trim();
  }

  async ingestText(text, metadata = {}) {
    const embedding = await this.generateEmbedding(text);
    const vector = {
      id: `doc_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      values: embedding,
      metadata: {
        text,
        ...metadata
      }
    };
    await this.upsertVectors([vector]);
  }

  async processQuery(query) {
    const queryEmbedding = await this.generateEmbedding(query);
    const matches = await this.queryVectors(queryEmbedding);
    if (matches.length === 0) {
      return {
        reply: "Bu konuda doğrudan bir yanıt bulamadım. Lütfen soruyu biraz daha spesifik hale getirir misiniz?",
        source: "vector-search"
      };
    }
    const context = matches.map(match => match.metadata.text).join('\n\n');
    const reply = await this.generateLLMResponse(query, context);
    return {
      reply,
      source: "vector-search-rag",
      matches: matches.map(m => ({ score: m.score, text: m.metadata.text }))
    };
  }
}

module.exports = new VectorService();