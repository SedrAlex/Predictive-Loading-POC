// Core types for the predictive loading POC

export interface NavigationEvent {
  id: string;
  timestamp: number;
  fromPage: string;
  toPage: string;
  userId: string;
  sessionId: string;
  timeSpent: number;
  clickPosition?: { x: number; y: number };
  loadTime?: number;
}

export interface UserSession {
  sessionId: string;
  userId: string;
  startTime: number;
  endTime?: number;
  totalPageViews: number;
  navigationPath: string[];
  events: NavigationEvent[];
}

export interface PageState {
  id: string;
  name: string;
  path: string;
  visitCount: number;
  averageTimeSpent: number;
  exitRate: number;
  commonNextPages: { [pageId: string]: number };
}

export interface PredictionModel {
  currentPage: string;
  predictedPages: Array<{
    pageId: string;
    probability: number;
    preloadPriority: 'high' | 'medium' | 'low';
  }>;
  confidence: number;
  lastUpdated: number;
}

export interface HeatMapData {
  pageId: string;
  clickPoints: Array<{
    x: number;
    y: number;
    intensity: number;
    timestamp: number;
  }>;
  scrollDepth: number[];
  timeOnPage: number;
}

export interface PerformanceMetrics {
  pageId: string;
  loadTime: number;
  renderTime: number;
  interactiveTime: number;
  predictionAccuracy: number;
  cacheHitRate: number;
  prefetchSuccess: number;
  timestamp: number;
}

export interface GraphNode {
  id: string;
  name: string;
  weight: number;
  connections: string[];
}

export interface GraphEdge {
  from: string;
  to: string;
  weight: number;
  traversalCount: number;
}

export interface NavigationGraph {
  nodes: { [key: string]: GraphNode };
  edges: GraphEdge[];
  shortestPaths: { [key: string]: { [key: string]: string[] } };
}

export interface StateMachine {
  currentState: string;
  states: { [key: string]: PageState };
  transitions: { [key: string]: { [key: string]: number } };
  history: string[];
}
