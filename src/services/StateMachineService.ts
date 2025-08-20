import type { StateMachine, PageState } from '../types';
import AnalyticsService from './AnalyticsService';

class StateMachineService {
  private static instance: StateMachineService;
  private stateMachine: StateMachine;
  private analytics: AnalyticsService;

  private constructor() {
    this.analytics = AnalyticsService.getInstance();
    this.stateMachine = this.initializeStateMachine();
    this.loadPersistedData();
  }

  static getInstance(): StateMachineService {
    if (!StateMachineService.instance) {
      StateMachineService.instance = new StateMachineService();
    }
    return StateMachineService.instance;
  }

  private initializeStateMachine(): StateMachine {
    const initialStates = {
      'dashboard': {
        id: 'dashboard',
        name: 'Dashboard',
        path: '/',
        visitCount: 0,
        averageTimeSpent: 0,
        exitRate: 0,
        commonNextPages: {}
      },
      'inventory': {
        id: 'inventory',
        name: 'Inventory',
        path: '/inventory',
        visitCount: 0,
        averageTimeSpent: 0,
        exitRate: 0,
        commonNextPages: {}
      },
      'products': {
        id: 'products',
        name: 'Products',
        path: '/products',
        visitCount: 0,
        averageTimeSpent: 0,
        exitRate: 0,
        commonNextPages: {}
      },
      'orders': {
        id: 'orders',
        name: 'Orders',
        path: '/orders',
        visitCount: 0,
        averageTimeSpent: 0,
        exitRate: 0,
        commonNextPages: {}
      },
      'analytics': {
        id: 'analytics',
        name: 'Analytics',
        path: '/analytics',
        visitCount: 0,
        averageTimeSpent: 0,
        exitRate: 0,
        commonNextPages: {}
      },
      'settings': {
        id: 'settings',
        name: 'Settings',
        path: '/settings',
        visitCount: 0,
        averageTimeSpent: 0,
        exitRate: 0,
        commonNextPages: {}
      }
    };

    return {
      currentState: 'dashboard',
      states: initialStates,
      transitions: {},
      history: []
    };
  }

  private loadPersistedData(): void {
    try {
      const savedStateMachine = localStorage.getItem('state_machine');
      if (savedStateMachine) {
        const parsedData = JSON.parse(savedStateMachine);
        this.stateMachine = { ...this.stateMachine, ...parsedData };
      }
    } catch (error) {
      console.warn('Failed to load persisted state machine data:', error);
    }
  }

  private persistData(): void {
    try {
      localStorage.setItem('state_machine', JSON.stringify(this.stateMachine));
    } catch (error) {
      console.warn('Failed to persist state machine data:', error);
    }
  }

  transitionTo(newState: string, timeSpent: number = 0): void {
    const previousState = this.stateMachine.currentState;
    
    // Update visit count for new state
    if (this.stateMachine.states[newState]) {
      this.stateMachine.states[newState].visitCount++;
      
      // Update average time spent on previous state
      if (previousState && this.stateMachine.states[previousState]) {
        const prevState = this.stateMachine.states[previousState];
        prevState.averageTimeSpent = 
          (prevState.averageTimeSpent * (prevState.visitCount - 1) + timeSpent) / prevState.visitCount;
      }

      // Record transition
      if (!this.stateMachine.transitions[previousState]) {
        this.stateMachine.transitions[previousState] = {};
      }
      this.stateMachine.transitions[previousState][newState] = 
        (this.stateMachine.transitions[previousState][newState] || 0) + 1;

      // Update common next pages
      if (this.stateMachine.states[previousState]) {
        this.stateMachine.states[previousState].commonNextPages[newState] = 
          (this.stateMachine.states[previousState].commonNextPages[newState] || 0) + 1;
      }

      // Update current state and history
      this.stateMachine.currentState = newState;
      this.stateMachine.history.push(newState);

      // Keep history manageable
      if (this.stateMachine.history.length > 50) {
        this.stateMachine.history = this.stateMachine.history.slice(-50);
      }

      this.persistData();
      
      console.log('🔄 State transition:', {
        from: previousState,
        to: newState,
        timeSpent,
        totalVisits: this.stateMachine.states[newState].visitCount
      });
    }
  }

  getCurrentState(): string {
    return this.stateMachine.currentState;
  }

  getStateInfo(stateId: string): PageState | null {
    return this.stateMachine.states[stateId] || null;
  }

  getAllStates(): { [key: string]: PageState } {
    return this.stateMachine.states;
  }

  getTransitionProbabilities(fromState: string): { [toState: string]: number } {
    const transitions = this.stateMachine.transitions[fromState] || {};
    const total = Object.values(transitions).reduce((sum, count) => sum + count, 0);
    
    if (total === 0) return {};

    const probabilities: { [toState: string]: number } = {};
    Object.entries(transitions).forEach(([toState, count]) => {
      probabilities[toState] = count / total;
    });

    return probabilities;
  }

  getMostLikelyNextStates(fromState: string, limit: number = 3): Array<{state: string, probability: number}> {
    const probabilities = this.getTransitionProbabilities(fromState);
    
    return Object.entries(probabilities)
      .sort(([, a], [, b]) => b - a)
      .slice(0, limit)
      .map(([state, probability]) => ({ state, probability }));
  }

  getNavigationPath(): string[] {
    return [...this.stateMachine.history];
  }

  // Calculate exit rate for states
  calculateExitRates(): void {
    Object.keys(this.stateMachine.states).forEach(stateId => {
      const state = this.stateMachine.states[stateId];
      const transitions = this.stateMachine.transitions[stateId] || {};
      const totalTransitions = Object.values(transitions).reduce((sum, count) => sum + count, 0);
      
      // Exit rate is the percentage of times users leave the app from this state
      // For this POC, we'll calculate it as a simple ratio
      state.exitRate = totalTransitions > 0 ? (state.visitCount - totalTransitions) / state.visitCount : 0;
    });
    
    this.persistData();
  }

  // Get state machine visualization data
  getVisualizationData() {
    return {
      nodes: Object.values(this.stateMachine.states).map(state => ({
        id: state.id,
        name: state.name,
        visitCount: state.visitCount,
        avgTimeSpent: Math.round(state.averageTimeSpent / 1000), // Convert to seconds
        exitRate: Math.round(state.exitRate * 100) // As percentage
      })),
      edges: Object.entries(this.stateMachine.transitions).flatMap(([from, transitions]) =>
        Object.entries(transitions).map(([to, count]) => ({
          from,
          to,
          weight: count,
          probability: this.getTransitionProbabilities(from)[to] || 0
        }))
      )
    };
  }

  // Reset state machine data
  reset(): void {
    this.stateMachine = this.initializeStateMachine();
    localStorage.removeItem('state_machine');
    console.log('🔄 State machine reset');
  }

  // Import navigation history to build state machine
  buildFromNavigationHistory(): void {
    const events = this.analytics.getNavigationHistory();
    
    events.forEach((event, index) => {
      if (index > 0) {
        const prevEvent = events[index - 1];
        this.transitionTo(event.toPage, event.timeSpent);
      }
    });

    this.calculateExitRates();
    console.log('🏗️ State machine built from navigation history');
  }

  // Get insights and recommendations
  getInsights() {
    const states = Object.values(this.stateMachine.states);
    const totalVisits = states.reduce((sum, state) => sum + state.visitCount, 0);

    return {
      mostVisitedState: states.reduce((max, state) => 
        state.visitCount > max.visitCount ? state : max, states[0]),
      
      longestTimeSpent: states.reduce((max, state) => 
        state.averageTimeSpent > max.averageTimeSpent ? state : max, states[0]),
      
      highestExitRate: states.reduce((max, state) => 
        state.exitRate > max.exitRate ? state : max, states[0]),
      
      totalStates: states.length,
      totalTransitions: Object.values(this.stateMachine.transitions).reduce((sum, transitions) => 
        sum + Object.values(transitions).reduce((transSum, count) => transSum + count, 0), 0),
      
      averagePathLength: this.stateMachine.history.length,
      
      recommendations: this.generateRecommendations(states)
    };
  }

  private generateRecommendations(states: PageState[]): string[] {
    const recommendations = [];
    
    // High exit rate recommendation
    const highExitStates = states.filter(state => state.exitRate > 0.3 && state.visitCount > 2);
    if (highExitStates.length > 0) {
      recommendations.push(`Consider improving user experience on ${highExitStates[0].name} page (${Math.round(highExitStates[0].exitRate * 100)}% exit rate)`);
    }

    // Low engagement recommendation
    const lowEngagementStates = states.filter(state => state.averageTimeSpent < 5000 && state.visitCount > 1);
    if (lowEngagementStates.length > 0) {
      recommendations.push(`Users spend little time on ${lowEngagementStates[0].name} - consider adding more engaging content`);
    }

    // Popular transition recommendation
    const currentState = this.stateMachine.states[this.stateMachine.currentState];
    if (currentState && Object.keys(currentState.commonNextPages).length > 0) {
      const mostCommonNext = Object.entries(currentState.commonNextPages)
        .reduce((max, [page, count]) => count > max[1] ? [page, count] : max, ['', 0]);
      if (mostCommonNext[1] > 2) {
        recommendations.push(`Consider pre-loading ${mostCommonNext[0]} page from ${currentState.name} (${mostCommonNext[1]} transitions)`);
      }
    }

    return recommendations;
  }
}

export default StateMachineService;
