import type { NavigationGraph, GraphNode, GraphEdge } from '../types';
import AnalyticsService from './AnalyticsService';
import StateMachineService from './StateMachineService';

class GraphNavigationService {
  private static instance: GraphNavigationService;
  private navigationGraph: NavigationGraph;
  private analytics: AnalyticsService;
  private stateMachine: StateMachineService;

  private constructor() {
    this.analytics = AnalyticsService.getInstance();
    this.stateMachine = StateMachineService.getInstance();
    this.navigationGraph = this.initializeGraph();
    this.loadPersistedData();
  }

  static getInstance(): GraphNavigationService {
    if (!GraphNavigationService.instance) {
      GraphNavigationService.instance = new GraphNavigationService();
    }
    return GraphNavigationService.instance;
  }

  private initializeGraph(): NavigationGraph {
    const nodes = {
      'dashboard': { id: 'dashboard', name: 'Dashboard', weight: 1, connections: [] },
      'inventory': { id: 'inventory', name: 'Inventory', weight: 1, connections: [] },
      'products': { id: 'products', name: 'Products', weight: 1, connections: [] },
      'orders': { id: 'orders', name: 'Orders', weight: 1, connections: [] },
      'analytics': { id: 'analytics', name: 'Analytics', weight: 1, connections: [] },
      'settings': { id: 'settings', name: 'Settings', weight: 1, connections: [] }
    };

    return {
      nodes,
      edges: [],
      shortestPaths: {}
    };
  }

  private loadPersistedData(): void {
    try {
      const savedGraph = localStorage.getItem('navigation_graph');
      if (savedGraph) {
        const parsedData = JSON.parse(savedGraph);
        this.navigationGraph = { ...this.navigationGraph, ...parsedData };
      }
    } catch (error) {
      console.warn('Failed to load persisted graph data:', error);
    }
  }

  private persistData(): void {
    try {
      localStorage.setItem('navigation_graph', JSON.stringify(this.navigationGraph));
    } catch (error) {
      console.warn('Failed to persist graph data:', error);
    }
  }

  buildGraphFromNavigationData(): void {
    const events = this.analytics.getNavigationHistory();
    
    // Reset edges and connections
    this.navigationGraph.edges = [];
    Object.values(this.navigationGraph.nodes).forEach(node => {
      node.connections = [];
      node.weight = 1;
    });

    // Build edges from navigation events
    const edgeMap = new Map<string, GraphEdge>();

    events.forEach((event, index) => {
      if (index > 0) {
        const prevEvent = events[index - 1];
        const edgeKey = `${prevEvent.toPage}->${event.toPage}`;
        
        if (edgeMap.has(edgeKey)) {
          const edge = edgeMap.get(edgeKey)!;
          edge.traversalCount++;
          edge.weight = edge.traversalCount; // Weight based on frequency
        } else {
          const newEdge: GraphEdge = {
            from: prevEvent.toPage,
            to: event.toPage,
            weight: 1,
            traversalCount: 1
          };
          edgeMap.set(edgeKey, newEdge);
        }
      }
    });

    // Convert map to array and update node connections
    this.navigationGraph.edges = Array.from(edgeMap.values());
    
    // Update node weights based on visit frequency
    const visitCounts = this.getNodeVisitCounts();
    Object.keys(this.navigationGraph.nodes).forEach(nodeId => {
      this.navigationGraph.nodes[nodeId].weight = visitCounts[nodeId] || 1;
    });

    // Update connections
    this.navigationGraph.edges.forEach(edge => {
      if (this.navigationGraph.nodes[edge.from] && 
          !this.navigationGraph.nodes[edge.from].connections.includes(edge.to)) {
        this.navigationGraph.nodes[edge.from].connections.push(edge.to);
      }
    });

    // Calculate shortest paths
    this.calculateAllShortestPaths();
    this.persistData();

    console.log('📈 Navigation graph built:', {
      nodes: Object.keys(this.navigationGraph.nodes).length,
      edges: this.navigationGraph.edges.length
    });
  }

  private getNodeVisitCounts(): { [nodeId: string]: number } {
    const states = this.stateMachine.getAllStates();
    const visitCounts: { [nodeId: string]: number } = {};
    
    Object.entries(states).forEach(([stateId, state]) => {
      visitCounts[stateId] = state.visitCount;
    });

    return visitCounts;
  }

  // Dijkstra's algorithm implementation
  private dijkstra(startNode: string): { [nodeId: string]: { distance: number; path: string[] } } {
    const distances: { [nodeId: string]: number } = {};
    const paths: { [nodeId: string]: string[] } = {};
    const visited = new Set<string>();
    const unvisited = new Set(Object.keys(this.navigationGraph.nodes));

    // Initialize distances
    Object.keys(this.navigationGraph.nodes).forEach(nodeId => {
      distances[nodeId] = nodeId === startNode ? 0 : Infinity;
      paths[nodeId] = nodeId === startNode ? [startNode] : [];
    });

    while (unvisited.size > 0) {
      // Find unvisited node with minimum distance
      let currentNode = '';
      let minDistance = Infinity;
      
      unvisited.forEach(nodeId => {
        if (distances[nodeId] < minDistance) {
          minDistance = distances[nodeId];
          currentNode = nodeId;
        }
      });

      if (currentNode === '' || minDistance === Infinity) break;

      unvisited.delete(currentNode);
      visited.add(currentNode);

      // Update distances to neighbors
      const neighbors = this.getNeighbors(currentNode);
      neighbors.forEach(neighbor => {
        if (!visited.has(neighbor.nodeId)) {
          const newDistance = distances[currentNode] + neighbor.weight;
          if (newDistance < distances[neighbor.nodeId]) {
            distances[neighbor.nodeId] = newDistance;
            paths[neighbor.nodeId] = [...paths[currentNode], neighbor.nodeId];
          }
        }
      });
    }

    return Object.keys(this.navigationGraph.nodes).reduce((result, nodeId) => {
      result[nodeId] = {
        distance: distances[nodeId],
        path: paths[nodeId]
      };
      return result;
    }, {} as { [nodeId: string]: { distance: number; path: string[] } });
  }

  private getNeighbors(nodeId: string): Array<{ nodeId: string; weight: number }> {
    return this.navigationGraph.edges
      .filter(edge => edge.from === nodeId)
      .map(edge => ({
        nodeId: edge.to,
        weight: 1 / edge.weight // Invert weight so frequent paths have lower cost
      }));
  }

  private calculateAllShortestPaths(): void {
    this.navigationGraph.shortestPaths = {};
    
    Object.keys(this.navigationGraph.nodes).forEach(startNode => {
      const pathsFromNode = this.dijkstra(startNode);
      this.navigationGraph.shortestPaths[startNode] = {};
      
      Object.entries(pathsFromNode).forEach(([endNode, result]) => {
        this.navigationGraph.shortestPaths[startNode][endNode] = result.path;
      });
    });
  }

  getShortestPath(from: string, to: string): string[] {
    if (this.navigationGraph.shortestPaths[from] && 
        this.navigationGraph.shortestPaths[from][to]) {
      return this.navigationGraph.shortestPaths[from][to];
    }
    return [];
  }

  getOptimalNavigationSuggestions(currentPage: string, targetPage: string): {
    directPath: string[];
    alternativePaths: string[][];
    recommendations: string[];
  } {
    const directPath = this.getShortestPath(currentPage, targetPage);
    const alternativePaths = this.getAlternativePaths(currentPage, targetPage, 3);
    const recommendations = this.generateNavigationRecommendations(currentPage, targetPage);

    return {
      directPath,
      alternativePaths,
      recommendations
    };
  }

  private getAlternativePaths(from: string, to: string, maxPaths: number): string[][] {
    const allPaths: string[][] = [];
    const visited = new Set<string>();
    
    const findPaths = (current: string, target: string, path: string[], maxDepth: number) => {
      if (maxDepth <= 0 || allPaths.length >= maxPaths) return;
      if (current === target) {
        allPaths.push([...path, current]);
        return;
      }
      
      visited.add(current);
      const neighbors = this.navigationGraph.nodes[current]?.connections || [];
      
      neighbors.forEach(neighbor => {
        if (!visited.has(neighbor)) {
          findPaths(neighbor, target, [...path, current], maxDepth - 1);
        }
      });
      
      visited.delete(current);
    };

    findPaths(from, to, [], 4); // Max depth of 4 to avoid infinite loops
    
    // Sort by path length and return unique paths
    return allPaths
      .sort((a, b) => a.length - b.length)
      .filter((path, index, arr) => 
        index === arr.findIndex(p => JSON.stringify(p) === JSON.stringify(path)))
      .slice(0, maxPaths);
  }

  private generateNavigationRecommendations(from: string, to: string): string[] {
    const recommendations = [];
    const directPath = this.getShortestPath(from, to);
    
    if (directPath.length === 0) {
      recommendations.push(`No direct path found from ${from} to ${to}`);
      return recommendations;
    }

    if (directPath.length === 2) {
      recommendations.push(`Direct navigation available: ${from} → ${to}`);
    } else if (directPath.length > 2) {
      const intermediatePath = directPath.slice(1, -1).join(' → ');
      recommendations.push(`Optimal path: ${from} → ${intermediatePath} → ${to} (${directPath.length - 1} steps)`);
    }

    // Analyze edge weights for recommendations
    const relevantEdges = this.navigationGraph.edges.filter(edge => 
      directPath.includes(edge.from) && directPath.includes(edge.to));
    
    const weakEdges = relevantEdges.filter(edge => edge.traversalCount < 3);
    if (weakEdges.length > 0) {
      recommendations.push(`Consider improving navigation between ${weakEdges[0].from} and ${weakEdges[0].to} (low usage)`);
    }

    return recommendations;
  }

  // Get most connected nodes (high centrality)
  getCentralityMetrics() {
    const centrality: { [nodeId: string]: number } = {};
    
    Object.keys(this.navigationGraph.nodes).forEach(nodeId => {
      // Calculate degree centrality (number of connections)
      centrality[nodeId] = this.navigationGraph.nodes[nodeId].connections.length;
    });

    return Object.entries(centrality)
      .sort(([,a], [,b]) => b - a)
      .map(([nodeId, score]) => ({
        nodeId,
        name: this.navigationGraph.nodes[nodeId].name,
        centralityScore: score,
        isHub: score > 3 // Consider nodes with >3 connections as hubs
      }));
  }

  // Detect navigation bottlenecks
  getNavigationBottlenecks() {
    const bottlenecks = [];
    const allPaths = this.navigationGraph.shortestPaths;
    const nodeFrequency: { [nodeId: string]: number } = {};

    // Count how often each node appears in shortest paths
    Object.values(allPaths).forEach(pathsFromNode => {
      Object.values(pathsFromNode).forEach(path => {
        path.forEach(nodeId => {
          nodeFrequency[nodeId] = (nodeFrequency[nodeId] || 0) + 1;
        });
      });
    });

    // Identify nodes that appear frequently in shortest paths (bottlenecks)
    const totalNodes = Object.keys(this.navigationGraph.nodes).length;
    const threshold = totalNodes * 0.7; // Appears in 70% of paths

    Object.entries(nodeFrequency).forEach(([nodeId, frequency]) => {
      if (frequency > threshold) {
        bottlenecks.push({
          nodeId,
          name: this.navigationGraph.nodes[nodeId].name,
          frequency,
          isBottleneck: true,
          recommendation: `Consider adding alternative paths to reduce dependency on ${this.navigationGraph.nodes[nodeId].name}`
        });
      }
    });

    return bottlenecks;
  }

  // Get graph visualization data
  getGraphVisualizationData() {
    return {
      nodes: Object.values(this.navigationGraph.nodes).map(node => ({
        id: node.id,
        name: node.name,
        weight: node.weight,
        connections: node.connections.length,
        x: Math.random() * 800 + 100, // Random positioning for demo
        y: Math.random() * 600 + 100
      })),
      edges: this.navigationGraph.edges.map(edge => ({
        from: edge.from,
        to: edge.to,
        weight: edge.weight,
        traversalCount: edge.traversalCount,
        thickness: Math.min(edge.weight / 5, 10) // Visual thickness based on weight
      }))
    };
  }

  // Performance analysis
  getNavigationEfficiency() {
    const totalNodes = Object.keys(this.navigationGraph.nodes).length;
    const totalEdges = this.navigationGraph.edges.length;
    const avgPathLength = this.calculateAveragePathLength();
    
    return {
      graphDensity: totalEdges / (totalNodes * (totalNodes - 1)), // How connected the graph is
      averagePathLength: avgPathLength,
      efficiency: totalNodes / (avgPathLength + 1), // Higher is better
      mostEfficientPaths: this.getMostEfficientPaths(),
      leastEfficientPaths: this.getLeastEfficientPaths()
    };
  }

  private calculateAveragePathLength(): number {
    const allPaths = Object.values(this.navigationGraph.shortestPaths)
      .flatMap(pathsFromNode => Object.values(pathsFromNode))
      .filter(path => path.length > 1);
    
    if (allPaths.length === 0) return 0;
    
    const totalLength = allPaths.reduce((sum, path) => sum + path.length - 1, 0);
    return totalLength / allPaths.length;
  }

  private getMostEfficientPaths(): Array<{from: string, to: string, length: number}> {
    const pathLengths: Array<{from: string, to: string, length: number}> = [];
    
    Object.entries(this.navigationGraph.shortestPaths).forEach(([from, pathsFromNode]) => {
      Object.entries(pathsFromNode).forEach(([to, path]) => {
        if (path.length > 1) {
          pathLengths.push({ from, to, length: path.length - 1 });
        }
      });
    });

    return pathLengths
      .sort((a, b) => a.length - b.length)
      .slice(0, 5);
  }

  private getLeastEfficientPaths(): Array<{from: string, to: string, length: number}> {
    const pathLengths: Array<{from: string, to: string, length: number}> = [];
    
    Object.entries(this.navigationGraph.shortestPaths).forEach(([from, pathsFromNode]) => {
      Object.entries(pathsFromNode).forEach(([to, path]) => {
        if (path.length > 1) {
          pathLengths.push({ from, to, length: path.length - 1 });
        }
      });
    });

    return pathLengths
      .sort((a, b) => b.length - a.length)
      .slice(0, 5);
  }

  reset(): void {
    this.navigationGraph = this.initializeGraph();
    localStorage.removeItem('navigation_graph');
    console.log('📊 Navigation graph reset');
  }
}

export default GraphNavigationService;
