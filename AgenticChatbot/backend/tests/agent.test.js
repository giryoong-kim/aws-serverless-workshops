/**
 * Agent Tests
 * Unit tests for the Strands agent core logic
 */

const agent = require('../src/agent');

describe('ReturnsRefundsAgent', () => {
  describe('getSupportedRegions', () => {
    it('should return list of supported regions', () => {
      const regions = agent.getSupportedRegions();
      expect(regions).toContain('US');
      expect(regions).toContain('UK');
      expect(regions).toContain('DE');
      expect(regions.length).toBeGreaterThan(0);
    });
  });

  describe('processQuery', () => {
    it('should process a simple query', async () => {
      const result = await agent.processQuery({
        message: 'How long do I have to return an item?',
        region: 'US',
        sessionId: 'test-session-1',
        timestamp: new Date().toISOString(),
      });

      expect(result).toHaveProperty('response');
      expect(result).toHaveProperty('confidence');
      expect(result).toHaveProperty('sessionId');
      expect(result.response).toBeTruthy();
    }, 10000);

    it('should handle region-specific queries', async () => {
      const result = await agent.processQuery({
        message: 'What is the return policy in Germany?',
        region: 'DE',
        sessionId: 'test-session-2',
        timestamp: new Date().toISOString(),
      });

      expect(result).toHaveProperty('response');
      expect(result.regions).toContain('DE');
    }, 10000);
  });

  describe('determineTargetRegions', () => {
    it('should use requested region when provided', () => {
      const regions = agent.determineTargetRegions('UK', {
        entities: [],
      });

      expect(regions).toContain('UK');
    });

    it('should default to US when no region specified', () => {
      const regions = agent.determineTargetRegions(null, {
        entities: [],
      });

      expect(regions).toContain('US');
    });
  });

  describe('generateCacheKey', () => {
    it('should generate consistent cache keys', () => {
      const key1 = agent.generateCacheKey('test message', ['US']);
      const key2 = agent.generateCacheKey('test message', ['US']);

      expect(key1).toBe(key2);
    });

    it('should generate different keys for different regions', () => {
      const key1 = agent.generateCacheKey('test message', ['US']);
      const key2 = agent.generateCacheKey('test message', ['UK']);

      expect(key1).not.toBe(key2);
    });
  });
});
