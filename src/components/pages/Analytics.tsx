import React, { useState, useEffect } from 'react';
import styled from 'styled-components';
import { LineChart, Line, AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar, PieChart, Pie, Cell } from 'recharts';
import { TrendingUp, Eye, Clock, Zap, Activity, Target, RefreshCw, Database, Users, MousePointer, Map, Brain, Layers, BarChart3 } from 'lucide-react';
import { usePredictiveLoading } from '../../hooks/usePredictiveLoading';
import HeatMapVisualization from '../HeatMapVisualization';

const AnalyticsContainer = styled.div`
  max-width: 1200px;
  margin: 0 auto;
`;

const AnalyticsHeader = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 2rem;
  
  div {
    h1 {
      font-size: 2rem;
      font-weight: 800;
      margin-bottom: 0.5rem;
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      -webkit-background-clip: text;
      -webkit-text-fill-color: transparent;
      background-clip: text;
    }
    
    p {
      color: #64748b;
      font-size: 1rem;
    }
  }
`;

const ActionsGroup = styled.div`
  display: flex;
  gap: 1rem;
`;

const ActionButton = styled.button<{ variant: 'primary' | 'secondary' }>`
  display: flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.75rem 1.5rem;
  border: none;
  border-radius: 0.5rem;
  font-size: 0.875rem;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s ease;
  
  ${props => props.variant === 'primary' ? `
    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
    color: white;
    &:hover {
      transform: translateY(-1px);
      box-shadow: 0 4px 8px rgba(102, 126, 234, 0.3);
    }
  ` : `
    background: rgba(255, 255, 255, 0.9);
    color: #475569;
    border: 1px solid rgba(226, 232, 240, 0.5);
    &:hover {
      background: rgba(102, 126, 234, 0.1);
    }
  `}
  
  .icon {
    width: 16px;
    height: 16px;
  }
`;

const MetricsGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 1.5rem;
  margin-bottom: 2rem;
`;

const MetricCard = styled.div<{ highlight?: boolean }>`
  background: ${props => props.highlight 
    ? 'linear-gradient(135deg, rgba(102, 126, 234, 0.1) 0%, rgba(118, 75, 162, 0.1) 100%)'
    : 'rgba(255, 255, 255, 0.9)'
  };
  backdrop-filter: blur(10px);
  border: 1px solid ${props => props.highlight ? 'rgba(102, 126, 234, 0.3)' : 'rgba(226, 232, 240, 0.5)'};
  border-radius: 1rem;
  padding: 1.5rem;
  box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1);
  transition: all 0.3s ease;
  
  &:hover {
    transform: translateY(-2px);
    box-shadow: 0 8px 15px -3px rgba(0, 0, 0, 0.1);
  }
`;

const MetricHeader = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 1rem;
`;

const MetricIcon = styled.div<{ color: string }>`
  width: 40px;
  height: 40px;
  border-radius: 10px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: ${props => `linear-gradient(135deg, ${props.color}20, ${props.color}10)`};
  
  .icon {
    width: 20px;
    height: 20px;
    color: ${props => props.color};
  }
`;

const MetricValue = styled.div`
  h3 {
    font-size: 1.5rem;
    font-weight: 800;
    color: #1e293b;
    margin-bottom: 0.25rem;
  }
  
  p {
    color: #64748b;
    font-size: 0.8rem;
    text-transform: uppercase;
    letter-spacing: 0.05em;
  }
`;

const ChartsContainer = styled.div`
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 2rem;
  margin-bottom: 2rem;
  
  @media (max-width: 768px) {
    grid-template-columns: 1fr;
  }
`;

const HeatMapSection = styled.div`
  margin-bottom: 2rem;
`;

const HeatMapCard = styled.div`
  background: rgba(255, 255, 255, 0.9);
  backdrop-filter: blur(10px);
  border: 1px solid rgba(226, 232, 240, 0.5);
  border-radius: 1rem;
  padding: 2rem;
  box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1);
  
  h3 {
    font-size: 1.25rem;
    font-weight: 700;
    margin-bottom: 1.5rem;
    color: #1e293b;
    display: flex;
    align-items: center;
    gap: 0.5rem;
    
    .icon {
      width: 20px;
      height: 20px;
      color: #667eea;
    }
  }
`;

const TabsContainer = styled.div`
  display: flex;
  gap: 1rem;
  margin-bottom: 1.5rem;
  border-bottom: 1px solid rgba(226, 232, 240, 0.5);
`;

const Tab = styled.button<{ active: boolean }>`
  padding: 0.75rem 1.5rem;
  border: none;
  background: none;
  color: ${props => props.active ? '#667eea' : '#64748b'};
  font-weight: 600;
  font-size: 0.875rem;
  cursor: pointer;
  border-bottom: 2px solid ${props => props.active ? '#667eea' : 'transparent'};
  transition: all 0.2s ease;
  
  &:hover {
    color: #667eea;
  }
`;

const PredictionVisualization = styled.div`
  display: grid;
  grid-template-columns: 2fr 1fr;
  gap: 2rem;
  margin-bottom: 2rem;
  
  @media (max-width: 768px) {
    grid-template-columns: 1fr;
  }
`;

const PredictionCard = styled.div`
  background: rgba(255, 255, 255, 0.9);
  backdrop-filter: blur(10px);
  border: 1px solid rgba(226, 232, 240, 0.5);
  border-radius: 1rem;
  padding: 2rem;
  box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1);
`;

const PredictionList = styled.div`
  display: flex;
  flex-direction: column;
  gap: 1rem;
`;

const PredictionItem = styled.div<{ confidence: number }>`
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 1rem;
  border-radius: 0.75rem;
  background: linear-gradient(135deg, 
    rgba(102, 126, 234, ${props => props.confidence / 100 * 0.1}) 0%, 
    rgba(118, 75, 162, ${props => props.confidence / 100 * 0.05}) 100%
  );
  border: 1px solid rgba(102, 126, 234, ${props => props.confidence / 100 * 0.3});
  transition: all 0.3s ease;
  
  &:hover {
    transform: translateX(4px);
  }
`;

const ConfidenceBar = styled.div<{ confidence: number }>`
  width: 80px;
  height: 6px;
  background: rgba(226, 232, 240, 0.3);
  border-radius: 3px;
  overflow: hidden;
  
  &::after {
    content: '';
    display: block;
    height: 100%;
    width: ${props => props.confidence}%;
    background: linear-gradient(90deg, #667eea 0%, #764ba2 100%);
    border-radius: 3px;
    transition: width 0.5s ease;
  }
`;

const ChartCard = styled.div`
  background: rgba(255, 255, 255, 0.9);
  backdrop-filter: blur(10px);
  border: 1px solid rgba(226, 232, 240, 0.5);
  border-radius: 1rem;
  padding: 2rem;
  box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1);
  
  h3 {
    font-size: 1.25rem;
    font-weight: 700;
    margin-bottom: 1.5rem;
    color: #1e293b;
  }
`;

const InsightsSection = styled.div`
  margin-bottom: 2rem;
`;

const InsightsList = styled.div`
  background: rgba(255, 255, 255, 0.9);
  backdrop-filter: blur(10px);
  border: 1px solid rgba(226, 232, 240, 0.5);
  border-radius: 1rem;
  padding: 2rem;
  box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1);
  
  h3 {
    font-size: 1.25rem;
    font-weight: 700;
    margin-bottom: 1.5rem;
    color: #1e293b;
    display: flex;
    align-items: center;
    gap: 0.5rem;
    
    .icon {
      width: 20px;
      height: 20px;
      color: #667eea;
    }
  }
`;

const InsightItem = styled.div<{ type: 'success' | 'warning' | 'info' }>`
  display: flex;
  align-items: flex-start;
  gap: 1rem;
  padding: 1rem;
  border-radius: 0.75rem;
  margin-bottom: 1rem;
  
  ${props => {
    switch (props.type) {
      case 'success':
        return `background: rgba(16, 185, 129, 0.05); border: 1px solid rgba(16, 185, 129, 0.2);`;
      case 'warning':
        return `background: rgba(245, 158, 11, 0.05); border: 1px solid rgba(245, 158, 11, 0.2);`;
      case 'info':
        return `background: rgba(59, 130, 246, 0.05); border: 1px solid rgba(59, 130, 246, 0.2);`;
      default:
        return `background: rgba(148, 163, 184, 0.05); border: 1px solid rgba(148, 163, 184, 0.2);`;
    }
  }}
  
  &:last-child {
    margin-bottom: 0;
  }
`;

const InsightIcon = styled.div<{ type: 'success' | 'warning' | 'info' }>`
  width: 24px;
  height: 24px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  margin-top: 0.125rem;
  
  ${props => {
    switch (props.type) {
      case 'success':
        return `background: #10b981; color: white;`;
      case 'warning':
        return `background: #f59e0b; color: white;`;
      case 'info':
        return `background: #3b82f6; color: white;`;
      default:
        return `background: #64748b; color: white;`;
    }
  }}
  
  .icon {
    width: 12px;
    height: 12px;
  }
`;

const InsightContent = styled.div`
  flex: 1;
  
  p {
    font-size: 0.875rem;
    color: #475569;
    line-height: 1.5;
  }
`;

const StatusIndicator = styled.div<{ status: 'active' | 'inactive' | 'loading' }>`
  display: inline-flex;
  align-items: center;
  gap: 0.375rem;
  font-size: 0.75rem;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.05em;
  
  ${props => {
    switch (props.status) {
      case 'active':
        return `color: #059669;`;
      case 'loading':
        return `color: #d97706;`;
      default:
        return `color: #64748b;`;
    }
  }}
  
  &:before {
    content: '';
    width: 6px;
    height: 6px;
    border-radius: 50%;
    ${props => {
      switch (props.status) {
        case 'active':
          return `background: #10b981; animation: pulse 2s infinite;`;
        case 'loading':
          return `background: #f59e0b; animation: pulse 2s infinite;`;
        default:
          return `background: #94a3b8;`;
      }
    }}
  }
  
  @keyframes pulse {
    0%, 100% { opacity: 1; }
    50% { opacity: 0.5; }
  }
`;

const Analytics: React.FC = () => {
  const [refreshing, setRefreshing] = useState(false);
  const [activeTab, setActiveTab] = useState<'overview' | 'heatmaps' | 'predictions'>('overview');
  const [selectedPage, setSelectedPage] = useState('dashboard');
  const { 
    getAnalyticsSummary,
    getStateMachineInsights,
    getCacheStats,
    getPredictionModel,
    getPrefetchStatus,
    generateSampleData,
    clearAllData,
    currentPage
  } = usePredictiveLoading();

  const [analyticsData, setAnalyticsData] = useState(() => getAnalyticsSummary());
  const [insights, setInsights] = useState(() => getStateMachineInsights());
  const [cacheStats, setCacheStats] = useState(() => getCacheStats());
  const [predictionModel, setPredictionModel] = useState(() => getPredictionModel());

  const refreshData = () => {
    setRefreshing(true);
    setTimeout(() => {
      setAnalyticsData(getAnalyticsSummary());
      setInsights(getStateMachineInsights());
      setCacheStats(getCacheStats());
      setPredictionModel(getPredictionModel());
      setRefreshing(false);
    }, 500);
  };

  const handleGenerateSampleData = () => {
    generateSampleData();
    setTimeout(refreshData, 2500);
  };

  // Mock performance data
  const performanceData = [
    { time: '00:00', withPrediction: 120, withoutPrediction: 350 },
    { time: '04:00', withPrediction: 110, withoutPrediction: 380 },
    { time: '08:00', withPrediction: 95, withoutPrediction: 420 },
    { time: '12:00', withPrediction: 105, withoutPrediction: 390 },
    { time: '16:00', withPrediction: 85, withoutPrediction: 450 },
    { time: '20:00', withPrediction: 100, withoutPrediction: 380 }
  ];

  const accuracyData = [
    { page: 'Dashboard', accuracy: 85 },
    { page: 'Inventory', accuracy: 78 },
    { page: 'Products', accuracy: 92 },
    { page: 'Orders', accuracy: 71 },
    { page: 'Settings', accuracy: 65 }
  ];

  const prefetchStatus = getPrefetchStatus();

  // Navigation flow data
  const navigationFlowData = [
    { from: 'Dashboard', to: 'Inventory', count: 45 },
    { from: 'Dashboard', to: 'Orders', count: 32 },
    { from: 'Inventory', to: 'Products', count: 28 },
    { from: 'Products', to: 'Inventory', count: 24 },
    { from: 'Orders', to: 'Analytics', count: 18 },
  ];

  const renderTabContent = () => {
    switch (activeTab) {
      case 'heatmaps':
        return (
          <HeatMapSection>
            <HeatMapCard>
              <h3>
                <Map className="icon" />
                User Interaction Heat Maps
              </h3>
              <div style={{ marginBottom: '1rem' }}>
                <label style={{ fontSize: '0.875rem', fontWeight: '600', color: '#64748b', marginRight: '1rem' }}>
                  Page:
                </label>
                <select 
                  value={selectedPage}
                  onChange={(e) => setSelectedPage(e.target.value)}
                  style={{
                    padding: '0.5rem 1rem',
                    border: '1px solid #e2e8f0',
                    borderRadius: '0.5rem',
                    fontSize: '0.875rem',
                    background: 'white'
                  }}
                >
                  <option value="dashboard">Dashboard</option>
                  <option value="inventory">Inventory</option>
                  <option value="products">Products</option>
                  <option value="orders">Orders</option>
                  <option value="analytics">Analytics</option>
                </select>
              </div>
              <HeatMapVisualization pageId={selectedPage} width={800} height={400} />
            </HeatMapCard>
          </HeatMapSection>
        );
      
      case 'predictions':
        return (
          <PredictionVisualization>
            <PredictionCard>
              <h3 style={{ marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <Brain style={{ width: '20px', height: '20px', color: '#667eea' }} />
                Current Predictions
              </h3>
              {predictionModel ? (
                <PredictionList>
                  {predictionModel.predictedPages.map((prediction, index) => (
                    <PredictionItem key={index} confidence={prediction.probability * 100}>
                      <div>
                        <div style={{ fontWeight: '600', marginBottom: '0.25rem' }}>
                          {prediction.pageId.charAt(0).toUpperCase() + prediction.pageId.slice(1)}
                        </div>
                        <div style={{ fontSize: '0.75rem', color: '#64748b' }}>
                          Priority: {prediction.preloadPriority}
                        </div>
                      </div>
                      <div style={{ textAlign: 'right' }}>
                        <div style={{ fontSize: '0.875rem', fontWeight: '600', marginBottom: '0.25rem' }}>
                          {Math.round(prediction.probability * 100)}%
                        </div>
                        <ConfidenceBar confidence={prediction.probability * 100} />
                      </div>
                    </PredictionItem>
                  ))}
                </PredictionList>
              ) : (
                <div style={{ textAlign: 'center', padding: '2rem', color: '#64748b' }}>
                  No active predictions. Navigate between pages to generate predictions.
                </div>
              )}
            </PredictionCard>
            
            <PredictionCard>
              <h3 style={{ marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <Layers style={{ width: '20px', height: '20px', color: '#667eea' }} />
                Navigation Flow
              </h3>
              <div style={{ height: '300px' }}>
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={navigationFlowData}
                      cx="50%"
                      cy="50%"
                      innerRadius={40}
                      outerRadius={80}
                      dataKey="count"
                      label={({ from, to, count }) => `${from}→${to} (${count})`}
                    >
                      {navigationFlowData.map((entry, index) => (
                        <Cell 
                          key={`cell-${index}`} 
                          fill={`hsl(${240 + index * 30}, 70%, ${60 + index * 8}%)`} 
                        />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            </PredictionCard>
          </PredictionVisualization>
        );
      
      default:
        return (
          <>
            <ChartsContainer>
              <ChartCard>
                <h3>Load Time Comparison</h3>
                <ResponsiveContainer width="100%" height={250}>
                  <LineChart data={performanceData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                    <XAxis dataKey="time" stroke="#64748b" />
                    <YAxis stroke="#64748b" />
                    <Tooltip 
                      contentStyle={{
                        backgroundColor: 'rgba(255, 255, 255, 0.95)',
                        border: '1px solid #e2e8f0',
                        borderRadius: '8px',
                        boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)'
                      }}
                    />
                    <Line 
                      type="monotone" 
                      dataKey="withPrediction" 
                      stroke="#10b981" 
                      strokeWidth={3}
                      name="With Prediction"
                    />
                    <Line 
                      type="monotone" 
                      dataKey="withoutPrediction" 
                      stroke="#ef4444" 
                      strokeWidth={3}
                      name="Without Prediction"
                    />
                  </LineChart>
                </ResponsiveContainer>
              </ChartCard>

              <ChartCard>
                <h3>Prediction Accuracy by Page</h3>
                <ResponsiveContainer width="100%" height={250}>
                  <BarChart data={accuracyData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                    <XAxis dataKey="page" stroke="#64748b" />
                    <YAxis stroke="#64748b" />
                    <Tooltip 
                      contentStyle={{
                        backgroundColor: 'rgba(255, 255, 255, 0.95)',
                        border: '1px solid #e2e8f0',
                        borderRadius: '8px',
                        boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)'
                      }}
                    />
                    <Bar 
                      dataKey="accuracy" 
                      fill="url(#accuracyGradient)"
                      radius={[4, 4, 0, 0]}
                    />
                    <defs>
                      <linearGradient id="accuracyGradient" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#667eea" stopOpacity={0.9}/>
                        <stop offset="95%" stopColor="#764ba2" stopOpacity={0.9}/>
                      </linearGradient>
                    </defs>
                  </BarChart>
                </ResponsiveContainer>
              </ChartCard>
            </ChartsContainer>
          </>
        );
    }
  };

  return (
    <AnalyticsContainer>
      <AnalyticsHeader>
        <div>
          <h1>Predictive Analytics</h1>
          <p>Real-time insights into user navigation patterns and predictive loading performance.</p>
        </div>
        <ActionsGroup>
          <ActionButton variant="secondary" onClick={handleGenerateSampleData}>
            <Database className="icon" />
            Generate Sample Data
          </ActionButton>
          <ActionButton variant="secondary" onClick={() => clearAllData()}>
            <RefreshCw className="icon" />
            Clear Data
          </ActionButton>
          <ActionButton variant="primary" onClick={refreshData}>
            <Activity className="icon" />
            {refreshing ? 'Refreshing...' : 'Refresh'}
          </ActionButton>
        </ActionsGroup>
      </AnalyticsHeader>

      <MetricsGrid>
        <MetricCard highlight>
          <MetricHeader>
            <MetricIcon color="#667eea">
              <Eye className="icon" />
            </MetricIcon>
            <StatusIndicator status={predictionModel ? 'active' : 'inactive'}>
              {predictionModel ? 'Active' : 'Inactive'}
            </StatusIndicator>
          </MetricHeader>
          <MetricValue>
            <h3>{predictionModel ? Math.round(predictionModel.confidence) : 0}%</h3>
            <p>Prediction Confidence</p>
          </MetricValue>
        </MetricCard>

        <MetricCard>
          <MetricHeader>
            <MetricIcon color="#10b981">
              <Zap className="icon" />
            </MetricIcon>
          </MetricHeader>
          <MetricValue>
            <h3>{cacheStats.size}</h3>
            <p>Cached Pages</p>
          </MetricValue>
        </MetricCard>

        <MetricCard>
          <MetricHeader>
            <MetricIcon color="#f59e0b">
              <Clock className="icon" />
            </MetricIcon>
          </MetricHeader>
          <MetricValue>
            <h3>{Math.round(analyticsData.averageLoadTime || 0)}ms</h3>
            <p>Avg Load Time</p>
          </MetricValue>
        </MetricCard>

        <MetricCard>
          <MetricHeader>
            <MetricIcon color="#8b5cf6">
              <Users className="icon" />
            </MetricIcon>
          </MetricHeader>
          <MetricValue>
            <h3>{analyticsData.totalSessions}</h3>
            <p>Total Sessions</p>
          </MetricValue>
        </MetricCard>

        <MetricCard>
          <MetricHeader>
            <MetricIcon color="#ef4444">
              <MousePointer className="icon" />
            </MetricIcon>
          </MetricHeader>
          <MetricValue>
            <h3>{analyticsData.totalPageViews}</h3>
            <p>Page Views</p>
          </MetricValue>
        </MetricCard>

        <MetricCard>
          <MetricHeader>
            <MetricIcon color="#06b6d4">
              <Target className="icon" />
            </MetricIcon>
            <StatusIndicator status={prefetchStatus.isProcessing ? 'loading' : 'active'}>
              {prefetchStatus.isProcessing ? 'Processing' : 'Ready'}
            </StatusIndicator>
          </MetricHeader>
          <MetricValue>
            <h3>{prefetchStatus.queueLength}</h3>
            <p>Prefetch Queue</p>
          </MetricValue>
        </MetricCard>
      </MetricsGrid>

      <TabsContainer>
        <Tab 
          active={activeTab === 'overview'} 
          onClick={() => setActiveTab('overview')}
        >
          <BarChart3 style={{ width: '16px', height: '16px', marginRight: '0.5rem' }} />
          Overview
        </Tab>
        <Tab 
          active={activeTab === 'heatmaps'} 
          onClick={() => setActiveTab('heatmaps')}
        >
          <Map style={{ width: '16px', height: '16px', marginRight: '0.5rem' }} />
          Heat Maps
        </Tab>
        <Tab 
          active={activeTab === 'predictions'} 
          onClick={() => setActiveTab('predictions')}
        >
          <Brain style={{ width: '16px', height: '16px', marginRight: '0.5rem' }} />
          Predictions
        </Tab>
      </TabsContainer>

      {renderTabContent()}

      <InsightsSection>
        <InsightsList>
          <h3>
            <TrendingUp className="icon" />
            AI Insights & Recommendations
          </h3>
          
          {insights.recommendations.map((recommendation, index) => (
            <InsightItem key={index} type="info">
              <InsightIcon type="info">
                <Target className="icon" />
              </InsightIcon>
              <InsightContent>
                <p>{recommendation}</p>
              </InsightContent>
            </InsightItem>
          ))}

          {analyticsData.mostVisitedPages.length > 0 && (
            <InsightItem type="success">
              <InsightIcon type="success">
                <TrendingUp className="icon" />
              </InsightIcon>
              <InsightContent>
                <p>
                  Most popular page is <strong>{analyticsData.mostVisitedPages[0].page}</strong> with{' '}
                  {analyticsData.mostVisitedPages[0].count} visits. Consider optimizing this page for better performance.
                </p>
              </InsightContent>
            </InsightItem>
          )}

          {cacheStats.size > 5 && (
            <InsightItem type="warning">
              <InsightIcon type="warning">
                <Database className="icon" />
              </InsightIcon>
              <InsightContent>
                <p>
                  Cache is at {cacheStats.usage} capacity. Consider increasing cache size or 
                  implementing more aggressive eviction policies.
                </p>
              </InsightContent>
            </InsightItem>
          )}

          {predictionModel && predictionModel.confidence > 80 && (
            <InsightItem type="success">
              <InsightIcon type="success">
                <Zap className="icon" />
              </InsightIcon>
              <InsightContent>
                <p>
                  High prediction confidence ({Math.round(predictionModel.confidence)}%) detected. 
                  Predictive loading is working effectively for current user patterns.
                </p>
              </InsightContent>
            </InsightItem>
          )}
        </InsightsList>
      </InsightsSection>
    </AnalyticsContainer>
  );
};

export default Analytics;
