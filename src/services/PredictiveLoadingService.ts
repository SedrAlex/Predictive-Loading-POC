import type { PredictionModel } from '../types';
import AnalyticsService from './AnalyticsService';
import StateMachineService from './StateMachineService';
import GraphNavigationService from './GraphNavigationService';

interface CacheEntry {
  data: any;
  timestamp: number;
  page: string;
  priority: 'high' | 'medium' | 'low';
  hits: number;
  accessed: number;
}

interface PrefetchTask {
  pageId: string;
  priority: 'high' | 'medium' | 'low';
  probability: number;
  estimatedLoadTime: number;
  startTime?: number;
  status: 'pending' | 'loading' | 'completed' | 'failed';
}

class PredictiveLoadingService {
  private static instance: PredictiveLoadingService;
  private cache = new Map<string, CacheEntry>();
  private prefetchQueue: PrefetchTask[] = [];
  private analytics: AnalyticsService;
  private stateMachine: StateMachineService;
  private graphService: GraphNavigationService;
  private isProcessingQueue = false;
  private predictionModel: PredictionModel | null = null;
  private maxCacheSize = 50;
  private cacheExpirationTime = 5 * 60 * 1000; // 5 minutes

  private constructor() {
    this.analytics = AnalyticsService.getInstance();
    this.stateMachine = StateMachineService.getInstance();
    this.graphService = GraphNavigationService.getInstance();
    this.initializeCacheCleanup();
  }

  static getInstance(): PredictiveLoadingService {
    if (!PredictiveLoadingService.instance) {
      PredictiveLoadingService.instance = new PredictiveLoadingService();
    }
    return PredictiveLoadingService.instance;
  }

  private initializeCacheCleanup(): void {
    // Clean cache every 2 minutes
    setInterval(() => {
      this.cleanExpiredCache();
    }, 2 * 60 * 1000);
  }

  async predictAndPreload(currentPage: string): Promise<void> {
    const predictions = this.generatePredictions(currentPage);
    
    if (predictions.length === 0) {
      console.log('🔮 No predictions generated for', currentPage);
      return;
    }

    // Update prediction model
    this.predictionModel = {
      currentPage,
      predictedPages: predictions,
      confidence: this.calculateOverallConfidence(predictions),
      lastUpdated: Date.now()
    };

    // Add to prefetch queue
    predictions.forEach(prediction => {
      this.addToPrefetchQueue(prediction.pageId, prediction.preloadPriority, prediction.probability);
    });

    // Start processing queue
    this.processPrefetchQueue();

    console.log('🔮 Predictions generated:', {
      currentPage,
      predictions: predictions.length,
      confidence: this.predictionModel.confidence
    });
  }

  private generatePredictions(currentPage: string): Array<{
    pageId: string;
    probability: number;
    preloadPriority: 'high' | 'medium' | 'low';
  }> {
    const predictions = [];

    // Method 1: State machine predictions
    const statePredictions = this.stateMachine.getMostLikelyNextStates(currentPage);
    statePredictions.forEach(pred => {
      predictions.push({
        pageId: pred.state,
        probability: pred.probability * 0.4, // Weight: 40%
        preloadPriority: this.determinePriority(pred.probability)
      });
    });

    // Method 2: Graph theory predictions (shortest paths)
    const graphData = this.graphService.getGraphVisualizationData();
    const currentNode = graphData.nodes.find(node => node.id === currentPage);
    if (currentNode) {
      const connectedPages = this.graphService.getOptimalNavigationSuggestions(currentPage, 'analytics'); // Use analytics as a common target
      connectedPages.directPath.slice(1).forEach((pageId, index) => {
        const existingPred = predictions.find(p => p.pageId === pageId);
        const graphProbability = 1 / (index + 2); // Decrease probability with distance
        
        if (existingPred) {
          existingPred.probability += graphProbability * 0.3; // Weight: 30%
        } else {
          predictions.push({
            pageId,
            probability: graphProbability * 0.3,
            preloadPriority: this.determinePriority(graphProbability)
          });
        }
      });
    }

    // Method 3: Historical pattern analysis
    const recentEvents = this.analytics.getNavigationHistory().slice(-10);
    const patternPredictions = this.analyzeRecentPatterns(recentEvents, currentPage);
    patternPredictions.forEach(pred => {
      const existingPred = predictions.find(p => p.pageId === pred.pageId);
      if (existingPred) {
        existingPred.probability += pred.probability * 0.3; // Weight: 30%
      } else {
        predictions.push({
          pageId: pred.pageId,
          probability: pred.probability * 0.3,
          preloadPriority: this.determinePriority(pred.probability)
        });
      }
    });

    // Sort by probability and return top 3
    return predictions
      .filter(p => p.pageId !== currentPage) // Don't predict current page
      .sort((a, b) => b.probability - a.probability)
      .slice(0, 3)
      .map(p => ({
        ...p,
        preloadPriority: this.determinePriority(p.probability)
      }));
  }

  private analyzeRecentPatterns(events: any[], currentPage: string): Array<{
    pageId: string;
    probability: number;
  }> {
    const patterns = [];
    const currentPageIndex = events.findLastIndex(event => event.toPage === currentPage);
    
    if (currentPageIndex >= 0 && currentPageIndex < events.length - 1) {
      // Find what typically follows this page in recent history
      const subsequentPages: { [key: string]: number } = {};
      
      for (let i = 0; i < events.length - 1; i++) {
        if (events[i].toPage === currentPage) {
          const nextPage = events[i + 1].toPage;
          subsequentPages[nextPage] = (subsequentPages[nextPage] || 0) + 1;
        }
      }

      const totalOccurrences = Object.values(subsequentPages).reduce((sum, count) => sum + count, 0);
      
      Object.entries(subsequentPages).forEach(([pageId, count]) => {
        patterns.push({
          pageId,
          probability: count / totalOccurrences
        });
      });
    }

    return patterns.sort((a, b) => b.probability - a.probability);
  }

  private determinePriority(probability: number): 'high' | 'medium' | 'low' {
    if (probability > 0.7) return 'high';
    if (probability > 0.4) return 'medium';
    return 'low';
  }

  private calculateOverallConfidence(predictions: any[]): number {
    if (predictions.length === 0) return 0;
    const avgProbability = predictions.reduce((sum, p) => sum + p.probability, 0) / predictions.length;
    return Math.min(avgProbability * 100, 100); // Convert to percentage, max 100%
  }

  private addToPrefetchQueue(pageId: string, priority: 'high' | 'medium' | 'low', probability: number): void {
    // Don't add if already in queue or cache
    if (this.prefetchQueue.some(task => task.pageId === pageId) || this.cache.has(pageId)) {
      return;
    }

    const task: PrefetchTask = {
      pageId,
      priority,
      probability,
      estimatedLoadTime: this.estimateLoadTime(pageId),
      status: 'pending'
    };

    this.prefetchQueue.push(task);
    
    // Sort by priority and probability
    this.prefetchQueue.sort((a, b) => {
      const priorityOrder = { high: 3, medium: 2, low: 1 };
      const aPriority = priorityOrder[a.priority];
      const bPriority = priorityOrder[b.priority];
      
      if (aPriority !== bPriority) return bPriority - aPriority;
      return b.probability - a.probability;
    });
  }

  private estimateLoadTime(pageId: string): number {
    // Base load times for different pages (in milliseconds)
    const baseTimes: { [key: string]: number } = {
      'dashboard': 500,
      'inventory': 800,
      'products': 1200,
      'orders': 1000,
      'analytics': 1500,
      'settings': 300
    };
    
    return baseTimes[pageId] || 750;
  }

  private async processPrefetchQueue(): Promise<void> {
    if (this.isProcessingQueue || this.prefetchQueue.length === 0) {
      return;
    }

    this.isProcessingQueue = true;

    while (this.prefetchQueue.length > 0) {
      const task = this.prefetchQueue.shift()!;
      
      // Skip low priority tasks if cache is getting full
      if (task.priority === 'low' && this.cache.size > this.maxCacheSize * 0.8) {
        console.log('⏭️ Skipping low priority prefetch:', task.pageId);
        continue;
      }

      await this.executePrefetchTask(task);
      
      // Small delay between tasks to avoid overwhelming the system
      await this.sleep(100);
    }

    this.isProcessingQueue = false;
  }

  private async executePrefetchTask(task: PrefetchTask): Promise<void> {
    task.status = 'loading';
    task.startTime = Date.now();

    try {
      const data = await this.simulateDataFetch(task.pageId);
      
      const cacheEntry: CacheEntry = {
        data,
        timestamp: Date.now(),
        page: task.pageId,
        priority: task.priority,
        hits: 0,
        accessed: Date.now()
      };

      this.cache.set(task.pageId, cacheEntry);
      task.status = 'completed';

      // Enforce cache size limit
      this.evictCacheIfNeeded();

      console.log('✅ Prefetched data for:', task.pageId, {
        priority: task.priority,
        loadTime: Date.now() - (task.startTime || 0),
        cacheSize: this.cache.size
      });

      // Track performance
      this.analytics.trackPerformanceMetric({
        pageId: task.pageId,
        loadTime: Date.now() - (task.startTime || 0),
        renderTime: 0,
        interactiveTime: 0,
        predictionAccuracy: task.probability,
        cacheHitRate: 0,
        prefetchSuccess: 1,
        timestamp: Date.now()
      });

    } catch (error) {
      task.status = 'failed';
      console.warn('❌ Failed to prefetch:', task.pageId, error);
    }
  }

  private async simulateDataFetch(pageId: string): Promise<any> {
    const loadTime = this.estimateLoadTime(pageId);
    await this.sleep(Math.random() * loadTime); // Simulate variable load time

    // Generate mock data based on page type
    const mockData = this.generateMockData(pageId);
    return mockData;
  }

  private generateMockData(pageId: string): any {
    const mockDataGenerators: { [key: string]: () => any } = {
      'dashboard': () => ({
        summary: {
          totalProducts: Math.floor(Math.random() * 1000) + 100,
          totalOrders: Math.floor(Math.random() * 500) + 50,
          revenue: Math.floor(Math.random() * 50000) + 10000,
          lowStockItems: Math.floor(Math.random() * 20) + 1
        },
        recentActivity: Array(5).fill(null).map((_, i) => ({
          id: i,
          action: ['Order placed', 'Product updated', 'Stock alert'][Math.floor(Math.random() * 3)],
          timestamp: Date.now() - Math.random() * 86400000
        }))
      }),
      
      'inventory': () => ({
        items: Array(10).fill(null).map((_, i) => ({
          id: i,
          name: `Product ${i + 1}`,
          sku: `SKU-${1000 + i}`,
          quantity: Math.floor(Math.random() * 100),
          price: Math.floor(Math.random() * 500) + 10,
          category: ['Electronics', 'Clothing', 'Books'][Math.floor(Math.random() * 3)]
        }))
      }),

      'products': () => ({
        products: Array(8).fill(null).map((_, i) => ({
          id: i,
          name: `Product ${i + 1}`,
          description: `Description for product ${i + 1}`,
          price: Math.floor(Math.random() * 1000) + 50,
          inStock: Math.random() > 0.2,
          rating: (Math.random() * 2 + 3).toFixed(1)
        }))
      }),

      'orders': () => ({
        orders: Array(6).fill(null).map((_, i) => ({
          id: `ORD-${1000 + i}`,
          customer: `Customer ${i + 1}`,
          total: Math.floor(Math.random() * 500) + 50,
          status: ['Pending', 'Processing', 'Shipped', 'Delivered'][Math.floor(Math.random() * 4)],
          date: Date.now() - Math.random() * 604800000
        }))
      }),

      'analytics': () => ({
        metrics: {
          pageViews: Math.floor(Math.random() * 10000) + 1000,
          users: Math.floor(Math.random() * 1000) + 100,
          bounceRate: (Math.random() * 0.5 + 0.2).toFixed(2),
          avgSession: Math.floor(Math.random() * 300) + 120
        },
        chartData: Array(7).fill(null).map((_, i) => ({
          day: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'][i],
          visits: Math.floor(Math.random() * 1000) + 100
        }))
      }),

      'settings': () => ({
        user: {
          name: 'Demo User',
          email: 'demo@example.com',
          role: 'Administrator'
        },
        preferences: {
          theme: 'light',
          notifications: true,
          autoSave: true
        }
      })
    };

    return mockDataGenerators[pageId] ? mockDataGenerators[pageId]() : { message: 'No data available' };
  }

  private sleep(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
  }

  getCachedData(pageId: string): any {
    const entry = this.cache.get(pageId);
    if (!entry) return null;

    // Check if cache is expired
    if (Date.now() - entry.timestamp > this.cacheExpirationTime) {
      this.cache.delete(pageId);
      return null;
    }

    // Update access statistics
    entry.hits++;
    entry.accessed = Date.now();

    console.log('🎯 Cache hit for:', pageId, { hits: entry.hits });
    return entry.data;
  }

  private cleanExpiredCache(): void {
    const now = Date.now();
    const expired = [];

    for (const [key, entry] of this.cache.entries()) {
      if (now - entry.timestamp > this.cacheExpirationTime) {
        expired.push(key);
      }
    }

    expired.forEach(key => this.cache.delete(key));
    
    if (expired.length > 0) {
      console.log('🧹 Cleaned expired cache entries:', expired.length);
    }
  }

  private evictCacheIfNeeded(): void {
    if (this.cache.size <= this.maxCacheSize) return;

    // Evict least recently used and low priority items
    const entries = Array.from(this.cache.entries())
      .sort((a, b) => {
        // Sort by priority (low first) then by last accessed
        const priorityOrder = { low: 1, medium: 2, high: 3 };
        const aPriority = priorityOrder[a[1].priority];
        const bPriority = priorityOrder[b[1].priority];
        
        if (aPriority !== bPriority) return aPriority - bPriority;
        return a[1].accessed - b[1].accessed;
      });

    const toRemove = entries.slice(0, this.cache.size - this.maxCacheSize + 1);
    toRemove.forEach(([key]) => this.cache.delete(key));

    console.log('🗑️ Evicted cache entries:', toRemove.length);
  }

  getPredictionModel(): PredictionModel | null {
    return this.predictionModel;
  }

  getCacheStats() {
    const stats = {
      size: this.cache.size,
      maxSize: this.maxCacheSize,
      usage: (this.cache.size / this.maxCacheSize * 100).toFixed(1) + '%',
      entries: Array.from(this.cache.entries()).map(([key, entry]) => ({
        page: key,
        priority: entry.priority,
        hits: entry.hits,
        age: Date.now() - entry.timestamp,
        size: JSON.stringify(entry.data).length
      }))
    };

    return stats;
  }

  getPrefetchQueueStatus() {
    return {
      queueLength: this.prefetchQueue.length,
      isProcessing: this.isProcessingQueue,
      tasks: this.prefetchQueue.map(task => ({
        pageId: task.pageId,
        priority: task.priority,
        probability: (task.probability * 100).toFixed(1) + '%',
        status: task.status
      }))
    };
  }

  clearCache(): void {
    this.cache.clear();
    this.prefetchQueue = [];
    this.predictionModel = null;
    console.log('🧹 Cache and prefetch queue cleared');
  }

  // Manual prefetch for testing
  async manualPrefetch(pageId: string, priority: 'high' | 'medium' | 'low' = 'medium'): Promise<void> {
    this.addToPrefetchQueue(pageId, priority, 1.0);
    await this.processPrefetchQueue();
  }
}

export default PredictiveLoadingService;
