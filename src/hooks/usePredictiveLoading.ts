import { useEffect, useState, useCallback } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import AnalyticsService from '../services/AnalyticsService';
import StateMachineService from '../services/StateMachineService';
import GraphNavigationService from '../services/GraphNavigationService';
import PredictiveLoadingService from '../services/PredictiveLoadingService';

export const usePredictiveLoading = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const [analytics] = useState(() => AnalyticsService.getInstance());
  const [stateMachine] = useState(() => StateMachineService.getInstance());
  const [graphService] = useState(() => GraphNavigationService.getInstance());
  const [predictiveService] = useState(() => PredictiveLoadingService.getInstance());
  
  const [isLoading, setIsLoading] = useState(false);
  const [currentPage, setCurrentPage] = useState('dashboard');
  const [pageStartTime, setPageStartTime] = useState(Date.now());

  // Helper to convert path to page ID
  const getPageId = useCallback((path: string): string => {
    if (path === '/') return 'dashboard';
    return path.replace('/', '') || 'dashboard';
  }, []);

  // Track navigation changes
  useEffect(() => {
    const newPageId = getPageId(location.pathname);
    const now = Date.now();
    const timeSpent = now - pageStartTime;

    if (currentPage !== newPageId) {
      // Track the navigation
      analytics.trackPageNavigation(currentPage, newPageId, 0);
      
      // Update state machine
      stateMachine.transitionTo(newPageId, timeSpent);
      
      // Update graph and generate predictions
      graphService.buildGraphFromNavigationData();
      
      // Generate predictive loading
      predictiveService.predictAndPreload(newPageId);
      
      setCurrentPage(newPageId);
      setPageStartTime(now);
    }
  }, [location.pathname, currentPage, pageStartTime, analytics, stateMachine, graphService, predictiveService, getPageId]);

  // Enhanced navigation function with predictive loading
  const navigateWithPrediction = useCallback(async (to: string) => {
    setIsLoading(true);
    
    const targetPageId = getPageId(to);
    const startTime = Date.now();
    
    // Check if data is already cached
    const cachedData = predictiveService.getCachedData(targetPageId);
    
    if (cachedData) {
      console.log('🚀 Using cached data for fast navigation to:', targetPageId);
      // Simulate faster load with cached data
      setTimeout(() => {
        navigate(to);
        setIsLoading(false);
      }, 100);
    } else {
      console.log('⏳ Loading data for:', targetPageId);
      // Simulate normal loading
      setTimeout(() => {
        navigate(to);
        setIsLoading(false);
      }, Math.random() * 1000 + 500);
    }
    
    const loadTime = Date.now() - startTime;
    analytics.trackPerformanceMetric({
      pageId: targetPageId,
      loadTime,
      renderTime: 0,
      interactiveTime: 0,
      predictionAccuracy: cachedData ? 1 : 0,
      cacheHitRate: cachedData ? 1 : 0,
      prefetchSuccess: cachedData ? 1 : 0,
      timestamp: Date.now()
    });
  }, [navigate, predictiveService, analytics, getPageId]);

  // Get cached data for current page
  const getCachedPageData = useCallback((pageId?: string) => {
    const targetPageId = pageId || currentPage;
    return predictiveService.getCachedData(targetPageId);
  }, [predictiveService, currentPage]);

  // Get analytics summary
  const getAnalyticsSummary = useCallback(() => {
    return analytics.getAnalyticsSummary();
  }, [analytics]);

  // Get state machine insights
  const getStateMachineInsights = useCallback(() => {
    return stateMachine.getInsights();
  }, [stateMachine]);

  // Get graph visualization data
  const getGraphData = useCallback(() => {
    return graphService.getGraphVisualizationData();
  }, [graphService]);

  // Get prediction model
  const getPredictionModel = useCallback(() => {
    return predictiveService.getPredictionModel();
  }, [predictiveService]);

  // Get cache statistics
  const getCacheStats = useCallback(() => {
    return predictiveService.getCacheStats();
  }, [predictiveService]);

  // Get prefetch queue status
  const getPrefetchStatus = useCallback(() => {
    return predictiveService.getPrefetchQueueStatus();
  }, [predictiveService]);

  // Get heat map data
  const getHeatMapData = useCallback((pageId?: string) => {
    const targetPageId = pageId || currentPage;
    return analytics.getHeatMapData(targetPageId);
  }, [analytics, currentPage]);

  // Manual actions for demo purposes
  const clearAllData = useCallback(() => {
    analytics.clearAnalyticsData();
    stateMachine.reset();
    graphService.reset();
    predictiveService.clearCache();
  }, [analytics, stateMachine, graphService, predictiveService]);

  const manualPrefetch = useCallback(async (pageId: string, priority: 'high' | 'medium' | 'low' = 'medium') => {
    await predictiveService.manualPrefetch(pageId, priority);
  }, [predictiveService]);

  // Generate sample navigation data for demo
  const generateSampleData = useCallback(() => {
    const pages = ['dashboard', 'inventory', 'products', 'orders', 'analytics', 'settings'];
    const samplePaths = [
      ['dashboard', 'inventory', 'products'],
      ['dashboard', 'orders', 'analytics'],
      ['inventory', 'products', 'orders'],
      ['dashboard', 'settings'],
      ['products', 'inventory', 'dashboard'],
      ['analytics', 'dashboard', 'inventory']
    ];

    // Simulate navigation patterns
    samplePaths.forEach((path, pathIndex) => {
      path.forEach((page, index) => {
        if (index > 0) {
          const timeSpent = Math.random() * 30000 + 5000; // 5-35 seconds
          setTimeout(() => {
            analytics.trackPageNavigation(path[index - 1], page, Math.random() * 1000 + 200);
            stateMachine.transitionTo(page, timeSpent);
          }, pathIndex * 100 + index * 50); // Stagger the updates
        }
      });
    });

    // Update graph after sample data
    setTimeout(() => {
      graphService.buildGraphFromNavigationData();
      stateMachine.calculateExitRates();
    }, 2000);

    console.log('📊 Sample navigation data generated');
  }, [analytics, stateMachine, graphService]);

  // Track navigation for analytics
  const trackNavigation = useCallback((path: string, metadata?: any) => {
    const targetPageId = getPageId(path);
    analytics.trackPageNavigation(currentPage, targetPageId, 0);
    console.log('🏷️ Navigation tracked:', { from: currentPage, to: targetPageId, metadata });
  }, [analytics, currentPage, getPageId]);

  return {
    // State
    isLoading,
    currentPage,
    
    // Navigation
    navigateWithPrediction,
    trackNavigation,
    
    // Data access
    getCachedPageData,
    getAnalyticsSummary,
    getStateMachineInsights,
    getGraphData,
    getPredictionModel,
    getCacheStats,
    getPrefetchStatus,
    getHeatMapData,
    
    // Actions
    clearAllData,
    manualPrefetch,
    generateSampleData,
    
    // Services (for advanced usage)
    services: {
      analytics,
      stateMachine,
      graphService,
      predictiveService
    }
  };
};
