/**
 * NLP Processor Module
 * Handles natural language understanding for user queries
 */

class NLPProcessor {
  constructor() {
    this.intents = {
      return_timeframe: ['how long', 'return window', 'timeframe', 'time limit', 'deadline', 'days to return'],
      return_process: ['how to return', 'return process', 'return steps', 'how do i return', 'return procedure'],
      refund_method: ['refund', 'get money back', 'payment back', 'reimbursement', 'refund process'],
      return_conditions: ['condition', 'requirements', 'what condition', 'packaging', 'unused'],
      shipping_cost: ['shipping cost', 'return shipping', 'shipping fee', 'free shipping', 'who pays'],
      general_inquiry: ['return', 'refund', 'send back'],
    };

    this.regionKeywords = {
      US: ['us', 'united states', 'america', 'american', 'usa'],
      UK: ['uk', 'united kingdom', 'britain', 'british', 'england'],
      DE: ['germany', 'german', 'deutschland', 'de'],
      FR: ['france', 'french', 'fr'],
      JP: ['japan', 'japanese', 'jp'],
      CA: ['canada', 'canadian', 'ca'],
      AU: ['australia', 'australian', 'au', 'aussie'],
    };

    this.productKeywords = [
      'phone', 'laptop', 'computer', 'tablet', 'electronics',
      'clothing', 'shoes', 'apparel', 'clothes',
      'book', 'books',
      'toy', 'toys',
      'furniture',
      'appliance', 'appliances',
    ];
  }

  /**
   * Analyze a user query to extract intent and entities
   */
  async analyzeQuery(message, context = {}) {
    const normalizedMessage = message.toLowerCase();

    // Detect intent
    const intent = this.detectIntent(normalizedMessage);

    // Extract entities
    const entities = this.extractEntities(normalizedMessage);

    // Consider context from previous messages
    const contextualInfo = this.analyzeContext(context);

    return {
      intent,
      entities,
      context: contextualInfo,
      confidence: this.calculateIntentConfidence(intent, normalizedMessage),
    };
  }

  /**
   * Detect the primary intent of the query
   */
  detectIntent(message) {
    let bestIntent = 'general_inquiry';
    let highestScore = 0;

    for (const [intent, keywords] of Object.entries(this.intents)) {
      let score = 0;
      
      for (const keyword of keywords) {
        if (message.includes(keyword)) {
          score += keyword.split(' ').length; // Multi-word matches score higher
        }
      }

      if (score > highestScore) {
        highestScore = score;
        bestIntent = intent;
      }
    }

    return bestIntent;
  }

  /**
   * Extract entities from the message
   */
  extractEntities(message) {
    const entities = [];

    // Extract region entities
    for (const [region, keywords] of Object.entries(this.regionKeywords)) {
      for (const keyword of keywords) {
        if (message.includes(keyword)) {
          entities.push({
            type: 'REGION',
            value: region,
            text: keyword,
          });
          break;
        }
      }
    }

    // Extract product entities
    for (const product of this.productKeywords) {
      if (message.includes(product)) {
        entities.push({
          type: 'PRODUCT',
          value: product,
          text: product,
        });
      }
    }

    // Extract time-related entities
    const timePatterns = [
      { pattern: /(\d+)\s*days?/i, type: 'DURATION' },
      { pattern: /(\d+)\s*weeks?/i, type: 'DURATION' },
      { pattern: /(\d+)\s*months?/i, type: 'DURATION' },
    ];

    for (const { pattern, type } of timePatterns) {
      const match = message.match(pattern);
      if (match) {
        entities.push({
          type,
          value: match[1],
          text: match[0],
          unit: match[0].includes('day') ? 'days' : match[0].includes('week') ? 'weeks' : 'months',
        });
      }
    }

    return entities;
  }

  /**
   * Analyze context from previous conversation
   */
  analyzeContext(context) {
    const contextual = {
      hasHistory: Object.keys(context).length > 0,
      previousIntent: context.lastIntent || null,
      previousRegions: context.lastRegions || [],
      mentionedProducts: context.entities?.filter(e => e.type === 'PRODUCT').map(e => e.value) || [],
    };

    return contextual;
  }

  /**
   * Calculate confidence score for intent detection
   */
  calculateIntentConfidence(intent, message) {
    const keywords = this.intents[intent] || [];
    let matchCount = 0;

    for (const keyword of keywords) {
      if (message.includes(keyword)) {
        matchCount++;
      }
    }

    if (matchCount === 0) {
      return 0.3; // Low confidence for general inquiry
    }

    // Higher match count means higher confidence
    return Math.min(0.95, 0.5 + (matchCount * 0.15));
  }

  /**
   * Extract keywords from message
   */
  extractKeywords(message) {
    // Remove common stop words
    const stopWords = ['a', 'an', 'the', 'is', 'are', 'was', 'were', 'can', 'could', 'should', 
                       'would', 'will', 'do', 'does', 'did', 'have', 'has', 'had', 'to', 'of',
                       'in', 'on', 'at', 'for', 'with', 'from', 'by', 'about', 'i', 'you', 'my'];

    const words = message.toLowerCase()
      .replace(/[^\w\s]/g, '')
      .split(/\s+/)
      .filter(word => word.length > 2 && !stopWords.includes(word));

    return [...new Set(words)]; // Remove duplicates
  }

  /**
   * Determine if query is asking a question
   */
  isQuestion(message) {
    const questionWords = ['what', 'when', 'where', 'who', 'why', 'how', 'can', 'could', 'should', 'is', 'are', 'do', 'does'];
    const normalized = message.toLowerCase();
    
    return questionWords.some(word => normalized.startsWith(word)) || normalized.includes('?');
  }

  /**
   * Detect sentiment of the message
   */
  detectSentiment(message) {
    const positiveWords = ['good', 'great', 'excellent', 'happy', 'satisfied', 'thanks', 'thank you'];
    const negativeWords = ['bad', 'poor', 'terrible', 'unhappy', 'disappointed', 'complaint', 'issue', 'problem'];

    const normalized = message.toLowerCase();
    let score = 0;

    positiveWords.forEach(word => {
      if (normalized.includes(word)) score += 1;
    });

    negativeWords.forEach(word => {
      if (normalized.includes(word)) score -= 1;
    });

    if (score > 0) return 'positive';
    if (score < 0) return 'negative';
    return 'neutral';
  }
}

module.exports = new NLPProcessor();
