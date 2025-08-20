import React, { useState } from 'react';
import styled from 'styled-components';
import { 
  Home, 
  Package, 
  ShoppingCart, 
  FileText, 
  BarChart3, 
  Settings, 
  Menu,
  X,
  Activity,
  Zap,
  Brain,
  Monitor,
  HelpCircle
} from 'lucide-react';
import { usePredictiveLoading } from '../hooks/usePredictiveLoading';
import DemoMode from './DemoMode';

const LayoutContainer = styled.div`
  display: flex;
  width: 100%;
  min-height: 100vh;
`;

const Sidebar = styled.aside<{ isOpen: boolean }>`
  width: ${props => props.isOpen ? '280px' : '0'};
  background: rgba(255, 255, 255, 0.95);
  backdrop-filter: blur(10px);
  border-right: 1px solid rgba(226, 232, 240, 0.5);
  transition: all 0.3s ease;
  overflow: hidden;
  position: relative;
  box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1);

  @media (min-width: 768px) {
    width: 280px;
    position: static;
  }
`;

const SidebarContent = styled.div`
  padding: 2rem 1.5rem;
  height: 100vh;
  overflow-y: auto;
`;

const Logo = styled.div`
  display: flex;
  align-items: center;
  gap: 0.75rem;
  margin-bottom: 2rem;
  padding: 0.5rem;
  
  h1 {
    font-size: 1.5rem;
    font-weight: 800;
    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
    -webkit-background-clip: text;
    -webkit-text-fill-color: transparent;
    background-clip: text;
  }

  .icon {
    width: 32px;
    height: 32px;
    color: #667eea;
  }
`;

const NavSection = styled.div`
  margin-bottom: 2rem;

  h3 {
    font-size: 0.75rem;
    font-weight: 600;
    text-transform: uppercase;
    letter-spacing: 0.1em;
    color: #94a3b8;
    margin-bottom: 1rem;
  }
`;

const NavItem = styled.button<{ isActive: boolean; isPredicted?: boolean }>`
  width: 100%;
  display: flex;
  align-items: center;
  gap: 0.75rem;
  padding: 0.75rem 1rem;
  border: none;
  border-radius: 0.5rem;
  font-size: 0.875rem;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s ease;
  margin-bottom: 0.25rem;
  position: relative;

  background: ${props => {
    if (props.isActive) return 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)';
    if (props.isPredicted) return 'linear-gradient(135deg, rgba(102, 126, 234, 0.1) 0%, rgba(118, 75, 162, 0.1) 100%)';
    return 'transparent';
  }};
  
  color: ${props => props.isActive ? 'white' : '#475569'};
  
  ${props => props.isPredicted && `
    border: 1px solid rgba(102, 126, 234, 0.3);
    
    &:after {
      content: '';
      position: absolute;
      right: 8px;
      top: 50%;
      transform: translateY(-50%);
      width: 6px;
      height: 6px;
      border-radius: 50%;
      background: #10b981;
      animation: pulse 2s infinite;
    }
    
    @keyframes pulse {
      0%, 100% { opacity: 1; }
      50% { opacity: 0.5; }
    }
  `}

  &:hover {
    background: ${props => 
      props.isActive 
        ? 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)'
        : 'rgba(102, 126, 234, 0.1)'
    };
    transform: translateX(2px);
  }

  .icon {
    width: 20px;
    height: 20px;
  }
`;

const MainContent = styled.main`
  flex: 1;
  overflow: hidden;
`;

const Header = styled.header`
  background: rgba(255, 255, 255, 0.9);
  backdrop-filter: blur(10px);
  border-bottom: 1px solid rgba(226, 232, 240, 0.5);
  padding: 1rem 2rem;
  display: flex;
  align-items: center;
  justify-content: space-between;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
`;

const HeaderLeft = styled.div`
  display: flex;
  align-items: center;
  gap: 1rem;
`;

const MenuButton = styled.button`
  display: none;
  background: none;
  border: none;
  padding: 0.5rem;
  border-radius: 0.375rem;
  cursor: pointer;
  color: #475569;
  
  &:hover {
    background: rgba(102, 126, 234, 0.1);
  }

  @media (max-width: 767px) {
    display: flex;
  }
`;

const HeaderTitle = styled.h2`
  font-size: 1.5rem;
  font-weight: 700;
  color: #1e293b;
  text-transform: capitalize;
`;

const StatusIndicators = styled.div`
  display: flex;
  align-items: center;
  gap: 1rem;
`;

const StatusBadge = styled.div<{ status: 'active' | 'loading' | 'cached' }>`
  display: flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.5rem 1rem;
  border-radius: 1rem;
  font-size: 0.75rem;
  font-weight: 600;
  
  ${props => {
    switch (props.status) {
      case 'active':
        return `
          background: rgba(16, 185, 129, 0.1);
          color: #059669;
          border: 1px solid rgba(16, 185, 129, 0.2);
        `;
      case 'loading':
        return `
          background: rgba(245, 158, 11, 0.1);
          color: #d97706;
          border: 1px solid rgba(245, 158, 11, 0.2);
        `;
      case 'cached':
        return `
          background: rgba(102, 126, 234, 0.1);
          color: #667eea;
          border: 1px solid rgba(102, 126, 234, 0.2);
        `;
      default:
        return `
          background: rgba(148, 163, 184, 0.1);
          color: #64748b;
          border: 1px solid rgba(148, 163, 184, 0.2);
        `;
    }
  }}

  .icon {
    width: 16px;
    height: 16px;
  }
`;

const ContentArea = styled.div`
  height: calc(100vh - 80px);
  overflow-y: auto;
  padding: 2rem;
`;

const MobileOverlay = styled.div<{ isOpen: boolean }>`
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.5);
  z-index: 40;
  display: ${props => props.isOpen ? 'block' : 'none'};
  
  @media (min-width: 768px) {
    display: none;
  }
`;

interface LayoutProps {
  children: React.ReactNode;
}

const Layout: React.FC<LayoutProps> = ({ children }) => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [demoModeOpen, setDemoModeOpen] = useState(false);
  const { 
    currentPage, 
    isLoading, 
    navigateWithPrediction, 
    getPredictionModel,
    getCacheStats,
    getPrefetchStatus 
  } = usePredictiveLoading();

  const navigationItems = [
    { id: 'dashboard', label: 'Dashboard', icon: Home, path: '/' },
    { id: 'inventory', label: 'Inventory', icon: Package, path: '/inventory' },
    { id: 'products', label: 'Products', icon: ShoppingCart, path: '/products' },
    { id: 'orders', label: 'Orders', icon: FileText, path: '/orders' },
    { id: 'analytics', label: 'Analytics', icon: BarChart3, path: '/analytics' },
    { id: 'settings', label: 'Settings', icon: Settings, path: '/settings' },
  ];

  const handleNavigation = (path: string) => {
    navigateWithPrediction(path);
    setSidebarOpen(false);
  };

  const predictionModel = getPredictionModel();
  const cacheStats = getCacheStats();
  const prefetchStatus = getPrefetchStatus();
  const predictedPages = predictionModel?.predictedPages?.map(p => p.pageId) || [];

  return (
    <LayoutContainer>
      <MobileOverlay isOpen={sidebarOpen} onClick={() => setSidebarOpen(false)} />
      
      <Sidebar isOpen={sidebarOpen}>
        <SidebarContent>
          <Logo>
            <Activity className="icon" />
            <h1>PredictiveUI</h1>
          </Logo>
          
          <NavSection>
            <h3>Navigation</h3>
            {navigationItems.map(item => {
              const Icon = item.icon;
              const isActive = currentPage === item.id;
              const isPredicted = predictedPages.includes(item.id);
              
              return (
                <NavItem
                  key={item.id}
                  isActive={isActive}
                  isPredicted={isPredicted && !isActive}
                  onClick={() => handleNavigation(item.path)}
                >
                  <Icon className="icon" />
                  {item.label}
                </NavItem>
              );
            })}
          </NavSection>
          
          <NavSection>
            <h3>Demo & Help</h3>
            <NavItem
              isActive={false}
              onClick={() => setDemoModeOpen(true)}
            >
              <Monitor className="icon" />
              Demo Mode
            </NavItem>
          </NavSection>
        </SidebarContent>
      </Sidebar>

      <MainContent>
        <Header>
          <HeaderLeft>
            <MenuButton onClick={() => setSidebarOpen(!sidebarOpen)}>
              {sidebarOpen ? <X size={20} /> : <Menu size={20} />}
            </MenuButton>
            <HeaderTitle>{currentPage}</HeaderTitle>
          </HeaderLeft>
          
          <StatusIndicators>
            {isLoading && (
              <StatusBadge status="loading">
                <Activity className="icon" />
                Loading
              </StatusBadge>
            )}
            
            {prefetchStatus.isProcessing && (
              <StatusBadge status="loading">
                <Zap className="icon" />
                Prefetching
              </StatusBadge>
            )}
            
            {cacheStats.size > 0 && (
              <StatusBadge status="cached">
                <Package className="icon" />
                {cacheStats.size} Cached
              </StatusBadge>
            )}
            
            {predictionModel && (
              <StatusBadge status="active">
                <Brain className="icon" />
                {Math.round(predictionModel.confidence)}% AI
              </StatusBadge>
            )}
            
            {predictedPages.length > 0 && (
              <StatusBadge status="active" title={`Predicted next pages: ${predictedPages.join(', ')}`}>
                <BarChart3 className="icon" />
                {predictedPages.length} Predicted
              </StatusBadge>
            )}
          </StatusIndicators>
        </Header>

        <ContentArea>
          {children}
        </ContentArea>
      </MainContent>
      
      <DemoMode 
        isOpen={demoModeOpen}
        onClose={() => setDemoModeOpen(false)}
      />
    </LayoutContainer>
  );
};

export default Layout;
