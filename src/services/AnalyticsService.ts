import type { NavigationEvent, UserSession, HeatMapData, PerformanceMetrics } from '../types';

class AnalyticsService {
  private static instance: AnalyticsService;
  private currentSession: UserSession | null = null;
  private startTime: number = Date.now();
  private pageStartTime: number = Date.now();
  private currentPage: string = '';
  private userId: string;
  private sessionId: string;

  private constructor() {
    this.userId = this.getOrCreateUserId();
    this.sessionId = this.generateSessionId();
    this.initializeSession();
    this.setupEventListeners();
  }

  static getInstance(): AnalyticsService {
    if (!AnalyticsService.instance) {
      AnalyticsService.instance = new AnalyticsService();
    }
    return AnalyticsService.instance;
  }

  private getOrCreateUserId(): string {
    let userId = localStorage.getItem('predictive_user_id');
    if (!userId) {
      userId = 'user_' + Math.random().toString(36).substr(2, 9);
      localStorage.setItem('predictive_user_id', userId);
    }
    return userId;
  }

  private generateSessionId(): string {
    return 'session_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
  }

  private initializeSession(): void {
    this.currentSession = {
      sessionId: this.sessionId,
      userId: this.userId,
      startTime: this.startTime,
      totalPageViews: 0,
      navigationPath: [],
      events: []
    };
  }

  private setupEventListeners(): void {
    // Track clicks for heat map data
    document.addEventListener('click', (event) => {
      this.trackClick(event);
    });

    // Track page visibility changes
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) {
        this.trackPageExit();
      } else {
        this.trackPageEnter();
      }
    });

    // Track beforeunload for session end
    window.addEventListener('beforeunload', () => {
      this.endSession();
    });
  }

  trackPageNavigation(fromPage: string, toPage: string, loadTime?: number): void {
    const now = Date.now();
    const timeSpent = now - this.pageStartTime;

    const event: NavigationEvent = {
      id: 'nav_' + Date.now() + '_' + Math.random().toString(36).substr(2, 5),
      timestamp: now,
      fromPage,
      toPage,
      userId: this.userId,
      sessionId: this.sessionId,
      timeSpent,
      loadTime
    };

    if (this.currentSession) {
      this.currentSession.events.push(event);
      this.currentSession.navigationPath.push(toPage);
      this.currentSession.totalPageViews++;
    }

    // Store in localStorage for persistence
    this.storeEvent(event);
    
    this.currentPage = toPage;
    this.pageStartTime = now;

    console.log('📊 Navigation tracked:', event);
  }

  private trackClick(event: MouseEvent): void {
    const clickData = {
      x: event.clientX,
      y: event.clientY,
      timestamp: Date.now(),
      pageId: this.currentPage,
      element: (event.target as Element)?.tagName || 'unknown'
    };

    // Store click data for heat map
    const heatMapKey = `heatmap_${this.currentPage}`;
    const existingData = JSON.parse(localStorage.getItem(heatMapKey) || '[]');
    existingData.push(clickData);
    localStorage.setItem(heatMapKey, JSON.stringify(existingData.slice(-100))); // Keep last 100 clicks

    console.log('🖱️ Click tracked:', clickData);
  }

  private trackPageEnter(): void {
    this.pageStartTime = Date.now();
  }

  private trackPageExit(): void {
    if (this.currentPage) {
      const timeSpent = Date.now() - this.pageStartTime;
      this.trackPerformanceMetric({
        pageId: this.currentPage,
        loadTime: 0,
        renderTime: 0,
        interactiveTime: 0,
        predictionAccuracy: 0,
        cacheHitRate: 0,
        prefetchSuccess: 0,
        timestamp: Date.now()
      });
    }
  }

  trackPerformanceMetric(metric: PerformanceMetrics): void {
    const metricsKey = 'performance_metrics';
    const existingMetrics = JSON.parse(localStorage.getItem(metricsKey) || '[]');
    existingMetrics.push(metric);
    localStorage.setItem(metricsKey, JSON.stringify(existingMetrics.slice(-50))); // Keep last 50 metrics
  }

  getNavigationHistory(): NavigationEvent[] {
    const allEvents = [];
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (key?.startsWith('nav_event_')) {
        const event = JSON.parse(localStorage.getItem(key) || '{}');
        allEvents.push(event);
      }
    }
    return allEvents.sort((a, b) => a.timestamp - b.timestamp);
  }

  getHeatMapData(pageId: string): HeatMapData | null {
    const heatMapKey = `heatmap_${pageId}`;
    const data = localStorage.getItem(heatMapKey);
    if (!data) return null;

    const clickPoints = JSON.parse(data);
    return {
      pageId,
      clickPoints: clickPoints.map((click: any) => ({
        x: click.x,
        y: click.y,
        intensity: 1,
        timestamp: click.timestamp
      })),
      scrollDepth: [],
      timeOnPage: 0
    };
  }

  getPerformanceMetrics(): PerformanceMetrics[] {
    const metricsKey = 'performance_metrics';
    return JSON.parse(localStorage.getItem(metricsKey) || '[]');
  }

  private storeEvent(event: NavigationEvent): void {
    const eventKey = `nav_event_${event.id}`;
    localStorage.setItem(eventKey, JSON.stringify(event));
  }

  private endSession(): void {
    if (this.currentSession) {
      this.currentSession.endTime = Date.now();
      const sessionKey = `session_${this.sessionId}`;
      localStorage.setItem(sessionKey, JSON.stringify(this.currentSession));
    }
  }

  // Get aggregated statistics for dashboard
  getAnalyticsSummary() {
    const events = this.getNavigationHistory();
    const sessions = this.getAllSessions();
    const metrics = this.getPerformanceMetrics();

    return {
      totalSessions: sessions.length,
      totalPageViews: events.length,
      averageSessionDuration: sessions.reduce((acc, s) => acc + (s.endTime || Date.now()) - s.startTime, 0) / sessions.length,
      averageLoadTime: metrics.reduce((acc, m) => acc + m.loadTime, 0) / metrics.length || 0,
      mostVisitedPages: this.getMostVisitedPages(events),
      commonNavigationPaths: this.getCommonNavigationPaths(sessions)
    };
  }

  private getAllSessions(): UserSession[] {
    const sessions = [];
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (key?.startsWith('session_')) {
        const session = JSON.parse(localStorage.getItem(key) || '{}');
        sessions.push(session);
      }
    }
    return sessions;
  }

  private getMostVisitedPages(events: NavigationEvent[]) {
    const pageVisits: { [key: string]: number } = {};
    events.forEach(event => {
      pageVisits[event.toPage] = (pageVisits[event.toPage] || 0) + 1;
    });
    
    return Object.entries(pageVisits)
      .sort(([,a], [,b]) => b - a)
      .slice(0, 5)
      .map(([page, count]) => ({ page, count }));
  }

  private getCommonNavigationPaths(sessions: UserSession[]) {
    const paths: { [key: string]: number } = {};
    sessions.forEach(session => {
      if (session.navigationPath.length >= 2) {
        for (let i = 0; i < session.navigationPath.length - 1; i++) {
          const path = `${session.navigationPath[i]} → ${session.navigationPath[i + 1]}`;
          paths[path] = (paths[path] || 0) + 1;
        }
      }
    });

    return Object.entries(paths)
      .sort(([,a], [,b]) => b - a)
      .slice(0, 5)
      .map(([path, count]) => ({ path, count }));
  }

  clearAnalyticsData(): void {
    const keysToRemove = [];
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (key?.startsWith('nav_event_') || key?.startsWith('session_') || 
          key?.startsWith('heatmap_') || key === 'performance_metrics') {
        keysToRemove.push(key);
      }
    }
    keysToRemove.forEach(key => localStorage.removeItem(key));
    console.log('🗑️ Analytics data cleared');
  }
}

export default AnalyticsService;
