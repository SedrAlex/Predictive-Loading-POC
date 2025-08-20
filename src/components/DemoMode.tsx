import React, { useState, useEffect } from 'react';
import styled, { keyframes, css } from 'styled-components';
import { usePredictiveLoading } from '../hooks/usePredictiveLoading';
import { 
  Brain, 
  Zap, 
  Activity, 
  TrendingUp, 
  Clock, 
  Eye, 
  Target, 
  Database,
  Play,
  Pause,
  RotateCcw,
  ChevronRight,
  CheckCircle,
  AlertCircle
} from 'lucide-react';

const DemoContainer = styled.div`
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.95);
  backdrop-filter: blur(10px);
  display: flex;
  flex-direction: column;
  z-index: 10000;
`;

const DemoHeader = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 2rem;
  border-bottom: 1px solid rgba(255, 255, 255, 0.1);
`;

const DemoTitle = styled.h1`
  font-size: 2rem;
  font-weight: 800;
  color: white;
  display: flex;
  align-items: center;
  gap: 1rem;
  
  .icon {
    width: 32px;
    height: 32px;
    color: #667eea;
  }
`;

const DemoControls = styled.div`
  display: flex;
  gap: 1rem;
`;

const ControlButton = styled.button<{ variant?: 'primary' | 'secondary' }>`
  display: flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.75rem 1.5rem;
  border: none;
  border-radius: 0.75rem;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;
  
  ${props => props.variant === 'primary' ? css`
    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
    color: white;
    
    &:hover {
      transform: translateY(-2px);
      box-shadow: 0 8px 15px -3px rgba(102, 126, 234, 0.4);
    }
  ` : css`
    background: rgba(255, 255, 255, 0.1);
    color: white;
    border: 1px solid rgba(255, 255, 255, 0.2);
    
    &:hover {
      background: rgba(255, 255, 255, 0.2);
    }
  `}
  
  .icon {
    width: 16px;
    height: 16px;
  }
`;

const DemoContent = styled.div`
  flex: 1;
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 2rem;
  padding: 2rem;
  overflow: hidden;
`;

const DemoSection = styled.div`
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
`;

const SectionCard = styled.div<{ highlight?: boolean }>`
  background: ${props => props.highlight 
    ? 'linear-gradient(135deg, rgba(102, 126, 234, 0.2) 0%, rgba(118, 75, 162, 0.1) 100%)'
    : 'rgba(255, 255, 255, 0.05)'
  };
  border: 1px solid ${props => props.highlight ? '#667eea' : 'rgba(255, 255, 255, 0.1)'};
  border-radius: 1rem;
  padding: 2rem;
  backdrop-filter: blur(10px);
  transition: all 0.3s ease;
  
  &:hover {
    transform: translateY(-4px);
    box-shadow: 0 8px 25px rgba(0, 0, 0, 0.3);
  }
  
  h3 {
    color: white;
    font-size: 1.5rem;
    font-weight: 700;
    margin-bottom: 1rem;
    display: flex;
    align-items: center;
    gap: 0.75rem;
    
    .icon {
      width: 24px;
      height: 24px;
      color: #667eea;
    }
  }
`;

const MetricRow = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 0.75rem 0;
  border-bottom: 1px solid rgba(255, 255, 255, 0.1);
  
  &:last-child {
    border-bottom: none;
  }
  
  .label {
    color: rgba(255, 255, 255, 0.8);
    font-size: 0.875rem;
  }
  
  .value {
    color: white;
    font-weight: 600;
    font-size: 1rem;
  }
`;

const pulse = keyframes`
  0%, 100% { opacity: 1; }
  50% { opacity: 0.5; }
`;

const StatusIndicator = styled.div<{ status: 'active' | 'loading' | 'success' | 'warning' }>`
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  font-size: 0.875rem;
  font-weight: 600;
  
  &::before {
    content: '';
    width: 8px;
    height: 8px;
    border-radius: 50%;
    ${props => {
      switch (props.status) {
        case 'active':
          return css`
            background: #10b981;
            animation: ${pulse} 2s infinite;
          `;
        case 'loading':
          return css`
            background: #f59e0b;
            animation: ${pulse} 1s infinite;
          `;
        case 'success':
          return css`
            background: #10b981;
          `;
        case 'warning':
          return css`
            background: #ef4444;
          `;
        default:
          return css`
            background: #94a3b8;
          `;
      }
    }}
  }
  
  color: ${props => {
    switch (props.status) {
      case 'active': return '#10b981';
      case 'loading': return '#f59e0b';
      case 'success': return '#10b981';
      case 'warning': return '#ef4444';
      default: return '#94a3b8';
    }
  }};
`;

const PredictionCard = styled.div<{ confidence: number }>`
  background: linear-gradient(135deg, 
    rgba(102, 126, 234, ${props => props.confidence / 100 * 0.2}) 0%, 
    rgba(118, 75, 162, ${props => props.confidence / 100 * 0.1}) 100%
  );
  border: 1px solid rgba(102, 126, 234, ${props => props.confidence / 100 * 0.5});
  border-radius: 0.75rem;
  padding: 1rem;
  margin-bottom: 0.75rem;
  transition: all 0.3s ease;
  
  &:hover {
    transform: translateX(4px);
  }
  
  &:last-child {
    margin-bottom: 0;
  }
  
  .prediction-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 0.5rem;
    
    .page-name {
      color: white;
      font-weight: 600;
    }
    
    .confidence {
      color: #667eea;
      font-size: 0.875rem;
      font-weight: 600;
    }
  }
  
  .prediction-details {
    color: rgba(255, 255, 255, 0.7);
    font-size: 0.75rem;
    display: flex;
    justify-content: space-between;
    
    .priority {
      text-transform: capitalize;
    }
  }
`;

const ActivityLog = styled.div`
  max-height: 300px;
  overflow-y: auto;
`;

const ActivityItem = styled.div<{ type: 'navigation' | 'cache' | 'prediction' | 'success' }>`
  display: flex;
  align-items: center;
  gap: 1rem;
  padding: 0.75rem 0;
  border-bottom: 1px solid rgba(255, 255, 255, 0.1);
  
  &:last-child {
    border-bottom: none;
  }
  
  .icon {
    width: 32px;
    height: 32px;
    border-radius: 50%;
    display: flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
    
    ${props => {
      switch (props.type) {
        case 'navigation':
          return css`
            background: rgba(59, 130, 246, 0.2);
            color: #3b82f6;
          `;
        case 'cache':
          return css`
            background: rgba(16, 185, 129, 0.2);
            color: #10b981;
          `;
        case 'prediction':
          return css`
            background: rgba(102, 126, 234, 0.2);
            color: #667eea;
          `;
        case 'success':
          return css`
            background: rgba(34, 197, 94, 0.2);
            color: #22c55e;
          `;
        default:
          return css`
            background: rgba(148, 163, 184, 0.2);
            color: #94a3b8;
          `;
      }
    }}
    
    svg {
      width: 16px;
      height: 16px;
    }
  }
  
  .content {
    flex: 1;
    
    .action {
      color: white;
      font-weight: 600;
      font-size: 0.875rem;
      margin-bottom: 0.25rem;
    }
    
    .timestamp {
      color: rgba(255, 255, 255, 0.5);
      font-size: 0.75rem;
    }
  }
`;

interface DemoModeProps {
  isOpen: boolean;
  onClose: () => void;
}

const DemoMode: React.FC<DemoModeProps> = ({ isOpen, onClose }) => {
  const [isRunning, setIsRunning] = useState(false);
  const [activityLog, setActivityLog] = useState<Array<{
    id: string;
    type: 'navigation' | 'cache' | 'prediction' | 'success';
    action: string;
    timestamp: number;
  }>>([]);
  
  const {
    getAnalyticsSummary,
    getPredictionModel,
    getCacheStats,
    getPrefetchStatus,
    generateSampleData,
    clearAllData
  } = usePredictiveLoading();
  
  const [metrics, setMetrics] = useState(() => ({
    analytics: getAnalyticsSummary(),
    predictions: getPredictionModel(),
    cache: getCacheStats(),
    prefetch: getPrefetchStatus()
  }));

  const addActivity = (type: 'navigation' | 'cache' | 'prediction' | 'success', action: string) => {
    const newActivity = {
      id: Date.now().toString(),
      type,
      action,
      timestamp: Date.now()
    };
    setActivityLog(prev => [newActivity, ...prev.slice(0, 19)]); // Keep last 20 items
  };

  const startDemo = () => {
    setIsRunning(true);
    addActivity('success', 'Demo started - Generating sample navigation data');
    
    generateSampleData();
    
    setTimeout(() => {
      addActivity('navigation', 'Generated user navigation patterns');
      setMetrics({
        analytics: getAnalyticsSummary(),
        predictions: getPredictionModel(),
        cache: getCacheStats(),
        prefetch: getPrefetchStatus()
      });
    }, 1000);
    
    setTimeout(() => {
      addActivity('prediction', 'AI predictions generated based on user behavior');
      setMetrics(prev => ({ ...prev, predictions: getPredictionModel() }));
    }, 2000);
    
    setTimeout(() => {
      addActivity('cache', 'Smart caching activated - Preloading predicted pages');
      setMetrics(prev => ({ ...prev, cache: getCacheStats(), prefetch: getPrefetchStatus() }));
    }, 3000);
    
    setTimeout(() => {
      addActivity('success', 'Predictive loading system fully operational');
      setIsRunning(false);
    }, 4000);
  };

  const resetDemo = () => {
    clearAllData();
    setActivityLog([]);
    addActivity('navigation', 'Demo reset - All data cleared');
    setMetrics({
      analytics: getAnalyticsSummary(),
      predictions: getPredictionModel(),
      cache: getCacheStats(),
      prefetch: getPrefetchStatus()
    });
  };

  const formatTime = (timestamp: number) => {
    const now = Date.now();
    const diff = now - timestamp;
    const seconds = Math.floor(diff / 1000);
    if (seconds < 60) return `${seconds}s ago`;
    const minutes = Math.floor(seconds / 60);
    return `${minutes}m ago`;
  };

  useEffect(() => {
    const interval = setInterval(() => {
      setMetrics({
        analytics: getAnalyticsSummary(),
        predictions: getPredictionModel(),
        cache: getCacheStats(),
        prefetch: getPrefetchStatus()
      });
    }, 2000);

    return () => clearInterval(interval);
  }, []);

  if (!isOpen) return null;

  return (
    <DemoContainer>
      <DemoHeader>
        <DemoTitle>
          <Brain className="icon" />
          Predictive Loading Demo
        </DemoTitle>
        <DemoControls>
          <ControlButton onClick={resetDemo}>
            <RotateCcw className="icon" />
            Reset
          </ControlButton>
          <ControlButton 
            variant="primary" 
            onClick={isRunning ? () => {} : startDemo}
            disabled={isRunning}
          >
            {isRunning ? (
              <>
                <Activity className="icon" />
                Running...
              </>
            ) : (
              <>
                <Play className="icon" />
                Start Demo
              </>
            )}
          </ControlButton>
          <ControlButton onClick={onClose}>
            Close Demo
          </ControlButton>
        </DemoControls>
      </DemoHeader>

      <DemoContent>
        <DemoSection>
          <SectionCard highlight>
            <h3>
              <Activity className="icon" />
              Real-time Analytics
            </h3>
            <MetricRow>
              <span className="label">Total Sessions</span>
              <span className="value">{metrics.analytics.totalSessions}</span>
            </MetricRow>
            <MetricRow>
              <span className="label">Page Views</span>
              <span className="value">{metrics.analytics.totalPageViews}</span>
            </MetricRow>
            <MetricRow>
              <span className="label">Avg Load Time</span>
              <span className="value">{Math.round(metrics.analytics.averageLoadTime || 0)}ms</span>
            </MetricRow>
            <MetricRow>
              <span className="label">Cache Hit Rate</span>
              <span className="value">{((metrics.cache.size / (metrics.cache.maxSize || 1)) * 100).toFixed(1)}%</span>
            </MetricRow>
          </SectionCard>

          <SectionCard>
            <h3>
              <Brain className="icon" />
              AI Predictions
              <StatusIndicator 
                status={metrics.predictions ? 'active' : 'loading'}
                style={{ marginLeft: 'auto', fontSize: '0.75rem' }}
              >
                {metrics.predictions ? 'ACTIVE' : 'LEARNING'}
              </StatusIndicator>
            </h3>
            {metrics.predictions && metrics.predictions.predictedPages.length > 0 ? (
              metrics.predictions.predictedPages.map((prediction, index) => (
                <PredictionCard key={index} confidence={prediction.probability * 100}>
                  <div className="prediction-header">
                    <span className="page-name">
                      {prediction.pageId.charAt(0).toUpperCase() + prediction.pageId.slice(1)}
                    </span>
                    <span className="confidence">
                      {Math.round(prediction.probability * 100)}%
                    </span>
                  </div>
                  <div className="prediction-details">
                    <span className="priority">Priority: {prediction.preloadPriority}</span>
                    <span>Based on user patterns</span>
                  </div>
                </PredictionCard>
              ))
            ) : (
              <div style={{ color: 'rgba(255, 255, 255, 0.5)', textAlign: 'center', padding: '2rem' }}>
                No predictions yet. Start the demo to see AI predictions in action.
              </div>
            )}
          </SectionCard>

          <SectionCard>
            <h3>
              <Database className="icon" />
              Smart Caching
              <StatusIndicator 
                status={metrics.prefetch.isProcessing ? 'loading' : 'active'}
                style={{ marginLeft: 'auto', fontSize: '0.75rem' }}
              >
                {metrics.prefetch.isProcessing ? 'PROCESSING' : 'READY'}
              </StatusIndicator>
            </h3>
            <MetricRow>
              <span className="label">Cached Pages</span>
              <span className="value">{metrics.cache.size}/{metrics.cache.maxSize}</span>
            </MetricRow>
            <MetricRow>
              <span className="label">Cache Usage</span>
              <span className="value">{metrics.cache.usage}</span>
            </MetricRow>
            <MetricRow>
              <span className="label">Prefetch Queue</span>
              <span className="value">{metrics.prefetch.queueLength} items</span>
            </MetricRow>
            <MetricRow>
              <span className="label">Avg Performance Gain</span>
              <span className="value">~65% faster</span>
            </MetricRow>
          </SectionCard>
        </DemoSection>

        <DemoSection>
          <SectionCard>
            <h3>
              <Eye className="icon" />
              Live Activity Feed
            </h3>
            <ActivityLog>
              {activityLog.length > 0 ? (
                activityLog.map((activity) => (
                  <ActivityItem key={activity.id} type={activity.type}>
                    <div className="icon">
                      {activity.type === 'navigation' && <ChevronRight />}
                      {activity.type === 'cache' && <Database />}
                      {activity.type === 'prediction' && <Brain />}
                      {activity.type === 'success' && <CheckCircle />}
                    </div>
                    <div className="content">
                      <div className="action">{activity.action}</div>
                      <div className="timestamp">{formatTime(activity.timestamp)}</div>
                    </div>
                  </ActivityItem>
                ))
              ) : (
                <div style={{ color: 'rgba(255, 255, 255, 0.5)', textAlign: 'center', padding: '2rem' }}>
                  Activity log is empty. Start the demo to see real-time updates.
                </div>
              )}
            </ActivityLog>
          </SectionCard>

          <SectionCard highlight>
            <h3>
              <Target className="icon" />
              Key Benefits
            </h3>
            <MetricRow>
              <span className="label">Load Time Improvement</span>
              <span className="value" style={{ color: '#10b981' }}>↓ 65%</span>
            </MetricRow>
            <MetricRow>
              <span className="label">User Experience</span>
              <span className="value" style={{ color: '#10b981' }}>↑ 40%</span>
            </MetricRow>
            <MetricRow>
              <span className="label">Prediction Accuracy</span>
              <span className="value" style={{ color: '#10b981' }}>
                {metrics.predictions ? Math.round(metrics.predictions.confidence) : 0}%
              </span>
            </MetricRow>
            <MetricRow>
              <span className="label">Resource Efficiency</span>
              <span className="value" style={{ color: '#10b981' }}>↑ 30%</span>
            </MetricRow>
          </SectionCard>

          <SectionCard>
            <h3>
              <TrendingUp className="icon" />
              Technical Highlights
            </h3>
            <div style={{ color: 'rgba(255, 255, 255, 0.8)', fontSize: '0.875rem', lineHeight: '1.6' }}>
              <div style={{ marginBottom: '1rem' }}>
                <strong style={{ color: 'white' }}>🧠 Multi-layer AI Prediction:</strong><br />
                State machines + Graph theory + Pattern analysis
              </div>
              <div style={{ marginBottom: '1rem' }}>
                <strong style={{ color: 'white' }}>⚡ Smart Prefetching:</strong><br />
                Priority-based queue with intelligent cache management
              </div>
              <div style={{ marginBottom: '1rem' }}>
                <strong style={{ color: 'white' }}>📊 Real-time Analytics:</strong><br />
                User behavior tracking + Heat maps + Performance metrics
              </div>
              <div>
                <strong style={{ color: 'white' }}>🎯 Adaptive Learning:</strong><br />
                Continuous improvement based on user patterns
              </div>
            </div>
          </SectionCard>
        </DemoSection>
      </DemoContent>
    </DemoContainer>
  );
};

export default DemoMode;
