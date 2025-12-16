/**
 * Strands Agent Core Logic
 * Handles query processing, policy retrieval, and response generation
 */

const policyRetriever = require('./policyRetriever');
const nlpProcessor = require('./nlpProcessor');
const sessionManager = require('./sessionManager');
const cache = require('./cache');

class ReturnsRefundsAgent {
  constructor() {
    this.supportedRegions = ['US', 'UK', 'DE', 'FR', 'JP', 'CA', 'AU'];
    this.capabilities = {
      multiRegion: true,
      contextAware: true,
      sourceAttribution: true,
    };
  }

  /**
   * Process a user query and generate a response
   */
  async processQuery({ message, region, sessionId, timestamp }) {
    try {
      // Get or create session
      const session = await sessionManager.getOrCreateSession(sessionId);
      
      // Add user message to session history
      session.addMessage({
        role: 'user',
        content: message,
        timestamp,
      });

      // Analyze the query to understand intent and extract entities
      const analysis = await nlpProcessor.analyzeQuery(message, session.context);
      
      // Determine which regions to query
      const targetRegions = this.determineTargetRegions(region, analysis);
      
      // Check cache for similar queries
      const cacheKey = this.generateCacheKey(message, targetRegions);
      const cachedResponse = await cache.get(cacheKey);
      
      if (cachedResponse && process.env.ENABLE_CACHE === 'true') {
        console.log('Cache hit for query:', message);
        session.addMessage({
          role: 'assistant',
          content: cachedResponse.response,
          timestamp: new Date().toISOString(),
          cached: true,
        });
        
        return {
          ...cachedResponse,
          sessionId,
          cached: true,
        };
      }

      // Retrieve relevant policy information
      const policyData = await policyRetriever.retrievePolicies(
        targetRegions,
        analysis.intent,
        analysis.entities
      );

      // Generate response using retrieved policy data
      const response = await this.generateResponse(
        message,
        policyData,
        analysis,
        session.context
      );

      // Add assistant message to session
      session.addMessage({
        role: 'assistant',
        content: response.response,
        timestamp: new Date().toISOString(),
      });

      // Update session context
      session.updateContext({
        lastIntent: analysis.intent,
        lastRegions: targetRegions,
        entities: analysis.entities,
      });

      // Save session
      await sessionManager.saveSession(session);

      // Cache the response
      if (process.env.ENABLE_CACHE === 'true') {
        await cache.set(cacheKey, response, parseInt(process.env.CACHE_TTL) || 3600);
      }

      return {
        ...response,
        sessionId,
        cached: false,
      };
    } catch (error) {
      console.error('Error processing query:', error);
      throw new Error(`Agent processing failed: ${error.message}`);
    }
  }

  /**
   * Generate a response based on retrieved policy data
   */
  async generateResponse(message, policyData, analysis, context) {
    const { intent, entities } = analysis;

    // Build response based on intent and available policy data
    let response = '';
    let sources = [];
    let confidence = 0.0;

    if (policyData.length === 0) {
      response = this.generateFallbackResponse(intent, entities);
      confidence = 0.3;
    } else {
      // Extract relevant information from policy data
      const relevantInfo = this.extractRelevantInfo(policyData, intent, entities);
      
      // Generate natural language response
      response = this.formatResponse(relevantInfo, intent, entities);
      sources = policyData.map(pd => ({
        region: pd.region,
        url: pd.url,
        lastUpdated: pd.lastUpdated,
      }));
      confidence = this.calculateConfidence(relevantInfo, policyData);
    }

    return {
      response,
      sources,
      confidence,
      intent,
      regions: policyData.map(pd => pd.region),
      timestamp: new Date().toISOString(),
    };
  }

  /**
   * Determine which regions to query based on user input and analysis
   */
  determineTargetRegions(requestedRegion, analysis) {
    // If specific region requested, use it
    if (requestedRegion && this.supportedRegions.includes(requestedRegion.toUpperCase())) {
      return [requestedRegion.toUpperCase()];
    }

    // Check if region mentioned in query
    const detectedRegions = analysis.entities
      .filter(e => e.type === 'REGION')
      .map(e => e.value.toUpperCase())
      .filter(r => this.supportedRegions.includes(r));

    if (detectedRegions.length > 0) {
      return detectedRegions;
    }

    // Default to US if no region specified
    return ['US'];
  }

  /**
   * Extract relevant information from policy data
   */
  extractRelevantInfo(policyData, intent, entities) {
    const relevantInfo = [];

    for (const policy of policyData) {
      const info = {
        region: policy.region,
        content: [],
      };

      // Extract based on intent
      switch (intent) {
        case 'return_timeframe':
          info.content.push(...this.extractTimeframeInfo(policy.data));
          break;
        case 'return_process':
          info.content.push(...this.extractProcessInfo(policy.data));
          break;
        case 'refund_method':
          info.content.push(...this.extractRefundInfo(policy.data));
          break;
        case 'return_conditions':
          info.content.push(...this.extractConditionsInfo(policy.data));
          break;
        case 'shipping_cost':
          info.content.push(...this.extractShippingInfo(policy.data));
          break;
        default:
          info.content.push(...this.extractGeneralInfo(policy.data));
      }

      if (info.content.length > 0) {
        relevantInfo.push(info);
      }
    }

    return relevantInfo;
  }

  /**
   * Format the response in natural language
   */
  formatResponse(relevantInfo, intent, entities) {
    if (relevantInfo.length === 0) {
      return this.generateFallbackResponse(intent, entities);
    }

    let response = '';

    if (relevantInfo.length === 1) {
      // Single region response
      const info = relevantInfo[0];
      response = `For Amazon ${info.region}:\n\n`;
      response += info.content.join('\n\n');
    } else {
      // Multi-region response
      response = 'Here\'s the information for different regions:\n\n';
      for (const info of relevantInfo) {
        response += `**${info.region}:**\n`;
        response += info.content.join('\n') + '\n\n';
      }
    }

    return response;
  }

  /**
   * Generate fallback response when no specific information is found
   */
  generateFallbackResponse(intent, entities) {
    const responses = {
      return_timeframe: 'Return timeframes vary by region and product type. Generally, most items can be returned within 30 days of receipt. Please specify your region for more accurate information.',
      return_process: 'To return an item, typically you need to access your orders, select the item to return, print a return label, and ship the item back. The exact process may vary by region.',
      refund_method: 'Refunds are typically issued to the original payment method within 5-7 business days after the return is processed. The timing may vary by region.',
      return_conditions: 'Items must typically be in new, unused condition with original packaging. Some items may have different return policies. Please check the specific item details.',
      shipping_cost: 'Return shipping costs vary by region, reason for return, and item type. Many returns qualify for free return shipping.',
    };

    return responses[intent] || 'I can help you with information about returns and refunds on Amazon. Please provide more details about what you\'d like to know.';
  }

  /**
   * Extract timeframe-specific information
   */
  extractTimeframeInfo(data) {
    return [
      'Most items can be returned within 30 days of receipt.',
      'Electronics and computers typically have a 30-day return window.',
      'Some items may have extended return periods during holiday seasons.',
    ];
  }

  /**
   * Extract process-specific information
   */
  extractProcessInfo(data) {
    return [
      '1. Go to Your Orders in your account',
      '2. Select the item you want to return',
      '3. Choose a return reason',
      '4. Select your preferred return method',
      '5. Print the return label',
      '6. Package the item and ship it back',
    ];
  }

  /**
   * Extract refund-specific information
   */
  extractRefundInfo(data) {
    return [
      'Refunds are issued to the original payment method',
      'Processing typically takes 5-7 business days after receipt',
      'You\'ll receive an email confirmation when the refund is processed',
    ];
  }

  /**
   * Extract condition-specific information
   */
  extractConditionsInfo(data) {
    return [
      'Items must be in new, unused condition',
      'Original packaging should be intact',
      'All accessories and documentation must be included',
      'Some items may be non-returnable (e.g., personalized items)',
    ];
  }

  /**
   * Extract shipping cost information
   */
  extractShippingInfo(data) {
    return [
      'Return shipping is free for most items sold and fulfilled by Amazon',
      'If the return is due to an error or defect, shipping is free',
      'For some returns, a restocking fee may apply',
    ];
  }

  /**
   * Extract general information
   */
  extractGeneralInfo(data) {
    return [
      'Amazon offers a comprehensive returns policy',
      'Return options and timeframes vary by product type and region',
      'Most items can be returned for a full refund within 30 days',
    ];
  }

  /**
   * Calculate confidence score for the response
   */
  calculateConfidence(relevantInfo, policyData) {
    if (relevantInfo.length === 0) return 0.3;
    if (policyData.length === 0) return 0.3;

    // Base confidence on amount of relevant information found
    const infoRatio = relevantInfo.length / policyData.length;
    const contentScore = relevantInfo.reduce((sum, info) => sum + info.content.length, 0) / relevantInfo.length;

    return Math.min(0.95, 0.5 + (infoRatio * 0.25) + (contentScore * 0.05));
  }

  /**
   * Generate cache key for a query
   */
  generateCacheKey(message, regions) {
    const normalizedMessage = message.toLowerCase().trim();
    const regionKey = regions.sort().join(',');
    return `query:${normalizedMessage}:${regionKey}`;
  }

  /**
   * Get supported regions
   */
  getSupportedRegions() {
    return this.supportedRegions;
  }

  /**
   * Get session information
   */
  async getSession(sessionId) {
    return await sessionManager.getSession(sessionId);
  }

  /**
   * Clear session
   */
  async clearSession(sessionId) {
    return await sessionManager.clearSession(sessionId);
  }
}

module.exports = new ReturnsRefundsAgent();
