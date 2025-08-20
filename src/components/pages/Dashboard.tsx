import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import styled from 'styled-components';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { TrendingUp, Package, ShoppingCart, AlertTriangle, Users, DollarSign, Plus, Eye, Settings } from 'lucide-react';
import { usePredictiveLoading } from '../../hooks/usePredictiveLoading';

const DashboardContainer = styled.div`
  max-width: 1200px;
  margin: 0 auto;
`;

const DashboardHeader = styled.div`
  margin-bottom: 2rem;
  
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
`;

const StatsGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
  gap: 1.5rem;
  margin-bottom: 2rem;
`;

const StatCard = styled.div`
  background: rgba(255, 255, 255, 0.9);
  backdrop-filter: blur(10px);
  border: 1px solid rgba(226, 232, 240, 0.5);
  border-radius: 1rem;
  padding: 1.5rem;
  box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1);
  transition: all 0.3s ease;
  
  &:hover {
    transform: translateY(-2px);
    box-shadow: 0 8px 15px -3px rgba(0, 0, 0, 0.1);
  }
`;

const StatCardHeader = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 1rem;
`;

const StatIcon = styled.div<{ color: string }>`
  width: 48px;
  height: 48px;
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: ${props => `linear-gradient(135deg, ${props.color}20, ${props.color}10)`};
  
  .icon {
    width: 24px;
    height: 24px;
    color: ${props => props.color};
  }
`;

const StatValue = styled.div`
  h3 {
    font-size: 1.875rem;
    font-weight: 800;
    color: #1e293b;
    margin-bottom: 0.25rem;
  }
  
  p {
    color: #64748b;
    font-size: 0.875rem;
  }
`;

const ChartsGrid = styled.div`
  display: grid;
  grid-template-columns: 2fr 1fr;
  gap: 2rem;
  margin-bottom: 2rem;
  
  @media (max-width: 768px) {
    grid-template-columns: 1fr;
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

const ActivityFeed = styled.div`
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

const ActivityItem = styled.div`
  display: flex;
  align-items: center;
  gap: 1rem;
  padding: 0.75rem 0;
  border-bottom: 1px solid rgba(226, 232, 240, 0.5);
  
  &:last-child {
    border-bottom: none;
  }
`;

const ActivityIcon = styled.div<{ type: 'success' | 'warning' | 'info' }>`
  width: 32px;
  height: 32px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  
  ${props => {
    switch (props.type) {
      case 'success':
        return `background: rgba(16, 185, 129, 0.1); color: #059669;`;
      case 'warning':
        return `background: rgba(245, 158, 11, 0.1); color: #d97706;`;
      case 'info':
        return `background: rgba(59, 130, 246, 0.1); color: #2563eb;`;
      default:
        return `background: rgba(148, 163, 184, 0.1); color: #64748b;`;
    }
  }}
  
  .icon {
    width: 16px;
    height: 16px;
  }
`;

const ActivityContent = styled.div`
  flex: 1;
  
  p {
    font-size: 0.875rem;
    color: #475569;
    margin-bottom: 0.25rem;
  }
  
  span {
    font-size: 0.75rem;
    color: #94a3b8;
  }
`;

const PredictionStatus = styled.div<{ visible: boolean }>`
  position: fixed;
  bottom: 2rem;
  right: 2rem;
  background: rgba(16, 185, 129, 0.95);
  color: white;
  padding: 1rem 1.5rem;
  border-radius: 0.75rem;
  font-size: 0.875rem;
  font-weight: 600;
  box-shadow: 0 8px 15px -3px rgba(0, 0, 0, 0.2);
  transform: ${props => props.visible ? 'translateY(0)' : 'translateY(100px)'};
  opacity: ${props => props.visible ? '1' : '0'};
  transition: all 0.3s ease;
  z-index: 1000;
`;

const Dashboard: React.FC = () => {
  const navigate = useNavigate();
  const [showPrediction, setShowPrediction] = useState(false);
  const { getCachedPageData, getPredictionModel, trackNavigation } = usePredictiveLoading();

  useEffect(() => {
    const model = getPredictionModel();
    if (model && model.predictedPages.length > 0) {
      setShowPrediction(true);
      const timer = setTimeout(() => setShowPrediction(false), 3000);
      return () => clearTimeout(timer);
    }
  }, [getPredictionModel]);

  // Get cached data or use fallback
  const dashboardData = getCachedPageData('dashboard') || {
    summary: {
      totalProducts: 834,
      totalOrders: 156,
      revenue: 28450,
      lowStockItems: 12
    },
    recentActivity: [
      { id: 1, action: 'New order received', timestamp: Date.now() - 300000 },
      { id: 2, action: 'Product stock updated', timestamp: Date.now() - 600000 },
      { id: 3, action: 'Low stock alert', timestamp: Date.now() - 900000 },
      { id: 4, action: 'Order shipped', timestamp: Date.now() - 1200000 },
      { id: 5, action: 'New product added', timestamp: Date.now() - 1800000 }
    ]
  };

  const salesData = [
    { name: 'Jan', sales: 4000, orders: 240 },
    { name: 'Feb', sales: 3000, orders: 198 },
    { name: 'Mar', sales: 2000, orders: 123 },
    { name: 'Apr', sales: 2780, orders: 189 },
    { name: 'May', sales: 1890, orders: 156 },
    { name: 'Jun', sales: 2390, orders: 203 },
    { name: 'Jul', sales: 3490, orders: 267 }
  ];

  const categoryData = [
    { name: 'Electronics', value: 35, color: '#667eea' },
    { name: 'Clothing', value: 28, color: '#764ba2' },
    { name: 'Books', value: 20, color: '#f093fb' },
    { name: 'Home', value: 17, color: '#4facfe' }
  ];

  const formatTime = (timestamp: number) => {
    const minutes = Math.floor((Date.now() - timestamp) / 60000);
    if (minutes < 1) return 'Just now';
    if (minutes < 60) return `${minutes}m ago`;
    const hours = Math.floor(minutes / 60);
    return `${hours}h ago`;
  };

  const getActivityIcon = (action: string) => {
    if (action.includes('order') || action.includes('Order')) return Package;
    if (action.includes('stock') || action.includes('Stock')) return AlertTriangle;
    if (action.includes('product') || action.includes('Product')) return ShoppingCart;
    return TrendingUp;
  };

  const getActivityType = (action: string): 'success' | 'warning' | 'info' => {
    if (action.includes('alert') || action.includes('Alert')) return 'warning';
    if (action.includes('new') || action.includes('New')) return 'success';
    return 'info';
  };

  const predictionModel = getPredictionModel();

  const handleNavigation = (path: string, source: string) => {
    trackNavigation(path, { source, from: 'dashboard' });
    navigate(path);
  };

  return (
    <DashboardContainer>
      <DashboardHeader>
        <h1>Good morning, Admin! 👋</h1>
        <p>Here's what's happening with your inventory today.</p>
      </DashboardHeader>

      <StatsGrid>
        <StatCard>
          <StatCardHeader>
            <StatIcon color="#667eea">
              <Package className="icon" />
            </StatIcon>
          </StatCardHeader>
          <StatValue>
            <h3>{dashboardData.summary.totalProducts.toLocaleString()}</h3>
            <p>Total Products</p>
          </StatValue>
        </StatCard>

        <StatCard>
          <StatCardHeader>
            <StatIcon color="#10b981">
              <ShoppingCart className="icon" />
            </StatIcon>
          </StatCardHeader>
          <StatValue>
            <h3>{dashboardData.summary.totalOrders}</h3>
            <p>Active Orders</p>
          </StatValue>
        </StatCard>

        <StatCard>
          <StatCardHeader>
            <StatIcon color="#f59e0b">
              <DollarSign className="icon" />
            </StatIcon>
          </StatCardHeader>
          <StatValue>
            <h3>${dashboardData.summary.revenue.toLocaleString()}</h3>
            <p>Monthly Revenue</p>
          </StatValue>
        </StatCard>

        <StatCard>
          <StatCardHeader>
            <StatIcon color="#ef4444">
              <AlertTriangle className="icon" />
            </StatIcon>
          </StatCardHeader>
          <StatValue>
            <h3>{dashboardData.summary.lowStockItems}</h3>
            <p>Low Stock Alerts</p>
          </StatValue>
        </StatCard>
      </StatsGrid>

      <ChartsGrid>
        <ChartCard>
          <h3>Sales Overview</h3>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={salesData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
              <XAxis dataKey="name" stroke="#64748b" />
              <YAxis stroke="#64748b" />
              <Tooltip 
                contentStyle={{
                  backgroundColor: 'rgba(255, 255, 255, 0.95)',
                  border: '1px solid #e2e8f0',
                  borderRadius: '8px',
                  boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)'
                }}
              />
              <Bar dataKey="sales" fill="url(#colorGradient)" radius={[4, 4, 0, 0]} />
              <defs>
                <linearGradient id="colorGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#667eea" stopOpacity={0.9}/>
                  <stop offset="95%" stopColor="#764ba2" stopOpacity={0.9}/>
                </linearGradient>
              </defs>
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard>
          <h3>Product Categories</h3>
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={categoryData}
                cx="50%"
                cy="50%"
                innerRadius={60}
                outerRadius={100}
                dataKey="value"
              >
                {categoryData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip 
                formatter={(value) => [`${value}%`, 'Percentage']}
                contentStyle={{
                  backgroundColor: 'rgba(255, 255, 255, 0.95)',
                  border: '1px solid #e2e8f0',
                  borderRadius: '8px',
                  boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)'
                }}
              />
            </PieChart>
          </ResponsiveContainer>
        </ChartCard>
      </ChartsGrid>

      <ActivityFeed>
        <h3>Recent Activity</h3>
        {dashboardData.recentActivity.map((activity) => {
          const Icon = getActivityIcon(activity.action);
          const type = getActivityType(activity.action);
          
          return (
            <ActivityItem key={activity.id}>
              <ActivityIcon type={type}>
                <Icon className="icon" />
              </ActivityIcon>
              <ActivityContent>
                <p>{activity.action}</p>
                <span>{formatTime(activity.timestamp)}</span>
              </ActivityContent>
            </ActivityItem>
          );
        })}
      </ActivityFeed>

      <PredictionStatus visible={showPrediction}>
        🔮 Predicting next page with {predictionModel ? Math.round(predictionModel.confidence) : 0}% confidence
      </PredictionStatus>
    </DashboardContainer>
  );
};

export default Dashboard;
