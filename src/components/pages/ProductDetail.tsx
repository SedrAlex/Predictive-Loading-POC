import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import styled from 'styled-components';
import { 
  ArrowLeft, 
  Edit2, 
  Trash2, 
  Package, 
  DollarSign, 
  Calendar,
  User,
  BarChart3,
  AlertCircle,
  TrendingUp,
  TrendingDown,
  Save,
  X,
  Brain,
  Zap,
  Eye,
  ChevronRight,
  ShoppingCart,
  Users
} from 'lucide-react';
import { usePredictiveLoading } from '../../hooks/usePredictiveLoading';

const PageContainer = styled.div`
  max-width: 1200px;
  margin: 0 auto;
  padding: 2rem;
`;

const PageHeader = styled.div`
  display: flex;
  align-items: center;
  gap: 1rem;
  margin-bottom: 2rem;
  
  .back-button {
    display: flex;
    align-items: center;
    gap: 0.5rem;
    padding: 0.5rem 1rem;
    background: rgba(102, 126, 234, 0.1);
    color: #667eea;
    border: none;
    border-radius: 0.5rem;
    cursor: pointer;
    transition: all 0.2s ease;
    
    &:hover {
      background: rgba(102, 126, 234, 0.2);
    }
  }
  
  h1 {
    font-size: 2rem;
    font-weight: 800;
    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
    -webkit-background-clip: text;
    -webkit-text-fill-color: transparent;
    background-clip: text;
    flex: 1;
  }
`;

const ActionButtons = styled.div`
  display: flex;
  gap: 1rem;
  
  button {
    display: flex;
    align-items: center;
    gap: 0.5rem;
    padding: 0.75rem 1.5rem;
    border: none;
    border-radius: 0.75rem;
    font-weight: 600;
    cursor: pointer;
    transition: all 0.3s ease;
    
    &.primary {
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      color: white;
      
      &:hover {
        transform: translateY(-2px);
        box-shadow: 0 8px 15px -3px rgba(102, 126, 234, 0.4);
      }
    }
    
    &.secondary {
      background: rgba(239, 68, 68, 0.1);
      color: #dc2626;
      
      &:hover {
        background: rgba(239, 68, 68, 0.2);
      }
    }
  }
`;

const ContentGrid = styled.div`
  display: grid;
  grid-template-columns: 1fr 400px;
  gap: 2rem;
  
  @media (max-width: 968px) {
    grid-template-columns: 1fr;
  }
`;

const MainContent = styled.div`
  display: flex;
  flex-direction: column;
  gap: 2rem;
`;

const Sidebar = styled.div`
  display: flex;
  flex-direction: column;
  gap: 2rem;
`;

const Card = styled.div`
  background: rgba(255, 255, 255, 0.9);
  backdrop-filter: blur(10px);
  border: 1px solid rgba(226, 232, 240, 0.5);
  border-radius: 1rem;
  padding: 2rem;
  box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1);
`;

const ProductImage = styled.div`
  width: 120px;
  height: 120px;
  border-radius: 16px;
  background: linear-gradient(135deg, rgba(102, 126, 234, 0.1) 0%, rgba(118, 75, 162, 0.1) 100%);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 4rem;
  margin-bottom: 2rem;
  border: 2px solid rgba(102, 126, 234, 0.1);
`;

const StatsGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
  gap: 1rem;
  margin-bottom: 2rem;
`;

const StatCard = styled.div`
  background: rgba(255, 255, 255, 0.5);
  border: 1px solid rgba(226, 232, 240, 0.5);
  border-radius: 0.75rem;
  padding: 1rem;
  text-align: center;
  
  .value {
    font-size: 1.5rem;
    font-weight: 700;
    color: #1e293b;
    margin-bottom: 0.25rem;
  }
  
  .label {
    font-size: 0.875rem;
    color: #64748b;
  }
`;

const InfoRow = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 0.75rem 0;
  border-bottom: 1px solid rgba(226, 232, 240, 0.5);
  
  &:last-child {
    border-bottom: none;
  }
  
  .label {
    font-weight: 600;
    color: #475569;
  }
  
  .value {
    color: #1e293b;
    font-weight: 500;
  }
`;

const StockBadge = styled.span<{ isLow: boolean }>`
  padding: 0.5rem 1rem;
  border-radius: 1rem;
  font-size: 0.875rem;
  font-weight: 600;
  background: ${props => props.isLow ? 'rgba(239, 68, 68, 0.1)' : 'rgba(16, 185, 129, 0.1)'};
  color: ${props => props.isLow ? '#dc2626' : '#059669'};
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
`;

const PriceDisplay = styled.div`
  font-size: 2.5rem;
  font-weight: 800;
  color: #1e293b;
  margin-bottom: 1rem;
`;

const ActivityFeed = styled.div`
  .activity-item {
    display: flex;
    align-items: center;
    gap: 1rem;
    padding: 1rem 0;
    border-bottom: 1px solid rgba(226, 232, 240, 0.5);
    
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
      background: rgba(102, 126, 234, 0.1);
      color: #667eea;
      flex-shrink: 0;
      
      svg {
        width: 16px;
        height: 16px;
      }
    }
    
    .content {
      flex: 1;
      
      .action {
        font-weight: 600;
        color: #1e293b;
        margin-bottom: 0.25rem;
      }
      
      .time {
        font-size: 0.75rem;
        color: #64748b;
      }
    }
  }
`;

const PredictiveSection = styled.div`
  margin-top: 2rem;
  padding-top: 2rem;
  border-top: 1px solid rgba(226, 232, 240, 0.5);
`;

const SuggestionCard = styled.div<{ confidence: number }>`
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 1rem 1.5rem;
  margin-bottom: 0.75rem;
  border-radius: 0.75rem;
  background: linear-gradient(135deg, 
    rgba(102, 126, 234, ${props => props.confidence / 100 * 0.1}) 0%, 
    rgba(118, 75, 162, ${props => props.confidence / 100 * 0.05}) 100%
  );
  border: 1px solid rgba(102, 126, 234, ${props => props.confidence / 100 * 0.3});
  cursor: pointer;
  transition: all 0.3s ease;
  
  &:hover {
    transform: translateX(4px);
    box-shadow: 0 4px 8px rgba(0, 0, 0, 0.1);
  }
  
  &:last-child {
    margin-bottom: 0;
  }
`;

const SuggestionContent = styled.div`
  display: flex;
  align-items: center;
  gap: 1rem;
  flex: 1;
  
  .icon {
    width: 32px;
    height: 32px;
    border-radius: 50%;
    display: flex;
    align-items: center;
    justify-content: center;
    background: rgba(102, 126, 234, 0.1);
    color: #667eea;
    flex-shrink: 0;
    
    svg {
      width: 16px;
      height: 16px;
    }
  }
  
  .details {
    flex: 1;
    
    .title {
      font-weight: 600;
      color: #1e293b;
      margin-bottom: 0.25rem;
    }
    
    .description {
      font-size: 0.875rem;
      color: #64748b;
    }
  }
`;

const ConfidenceIndicator = styled.div<{ confidence: number }>`
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: 0.25rem;
  
  .percentage {
    font-size: 0.875rem;
    font-weight: 600;
    color: #667eea;
  }
  
  .bar {
    width: 60px;
    height: 4px;
    background: rgba(226, 232, 240, 0.3);
    border-radius: 2px;
    overflow: hidden;
    
    &::after {
      content: '';
      display: block;
      height: 100%;
      width: ${props => props.confidence}%;
      background: linear-gradient(90deg, #667eea 0%, #764ba2 100%);
      border-radius: 2px;
      transition: width 0.5s ease;
    }
  }
  
  .arrow {
    color: #94a3b8;
  }
`;

const RelatedProductsGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 1rem;
  margin-top: 1rem;
`;

const RelatedProductCard = styled.div`
  background: rgba(255, 255, 255, 0.5);
  border: 1px solid rgba(226, 232, 240, 0.5);
  border-radius: 0.75rem;
  padding: 1rem;
  cursor: pointer;
  transition: all 0.3s ease;
  
  &:hover {
    transform: translateY(-2px);
    box-shadow: 0 4px 8px rgba(0, 0, 0, 0.1);
    border-color: #667eea;
  }
  
  .product-image {
    width: 48px;
    height: 48px;
    border-radius: 8px;
    background: rgba(102, 126, 234, 0.1);
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 24px;
    margin-bottom: 0.75rem;
  }
  
  .product-name {
    font-weight: 600;
    color: #1e293b;
    margin-bottom: 0.25rem;
    font-size: 0.875rem;
  }
  
  .product-price {
    font-weight: 700;
    color: #667eea;
    font-size: 1rem;
  }
`;

const ProductDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [isEditing, setIsEditing] = useState(false);
  const { trackNavigation, getPredictionModel, manualPrefetch } = usePredictiveLoading();
  
  const predictionModel = getPredictionModel();

  // Mock product data - in real app this would come from API
  const product = {
    id: parseInt(id || '1'),
    name: 'Wireless Bluetooth Headphones',
    sku: 'SKU-001',
    quantity: 45,
    price: 99.99,
    category: 'Electronics',
    image: '🎧',
    supplier: 'TechCorp',
    description: 'Premium wireless headphones with active noise cancellation, 30-hour battery life, and crystal-clear sound quality. Perfect for music lovers and professionals.',
    costPrice: 65.00,
    margin: 53.8,
    reorderPoint: 20,
    reorderQuantity: 50,
    lastRestocked: Date.now() - 604800000, // 1 week ago
    dateAdded: Date.now() - 7776000000, // 3 months ago
    weight: 0.35,
    dimensions: '20cm x 18cm x 8cm',
    location: 'Aisle A, Shelf 3, Bin 12',
    barcode: '1234567890123',
    totalSold: 387,
    totalRevenue: 38713.13,
    averageMonthlySales: 45,
    activity: [
      {
        id: 1,
        action: 'Stock updated to 45 units',
        type: 'inventory',
        timestamp: Date.now() - 86400000, // 1 day ago
        user: 'John Doe'
      },
      {
        id: 2,
        action: 'Price updated to $99.99',
        type: 'price',
        timestamp: Date.now() - 259200000, // 3 days ago
        user: 'Jane Smith'
      },
      {
        id: 3,
        action: '25 units sold',
        type: 'sale',
        timestamp: Date.now() - 432000000, // 5 days ago
        user: 'System'
      },
      {
        id: 4,
        action: 'New stock arrival: 100 units',
        type: 'restock',
        timestamp: Date.now() - 604800000, // 1 week ago
        user: 'Mike Johnson'
      }
    ]
  };

  const handleBack = () => {
    trackNavigation('/inventory', { source: 'product-detail-back', productId: product.id });
    navigate('/inventory');
  };

  const handleEdit = () => {
    setIsEditing(!isEditing);
    if (!isEditing) {
      trackNavigation(`/inventory/${id}/edit`, { source: 'product-detail-edit', productId: product.id });
    }
  };

  const formatDate = (timestamp: number) => {
    return new Date(timestamp).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  const formatTimeAgo = (timestamp: number) => {
    const days = Math.floor((Date.now() - timestamp) / 86400000);
    if (days === 0) return 'Today';
    if (days === 1) return 'Yesterday';
    if (days < 7) return `${days} days ago`;
    const weeks = Math.floor(days / 7);
    if (weeks === 1) return '1 week ago';
    if (weeks < 4) return `${weeks} weeks ago`;
    const months = Math.floor(days / 30);
    return `${months} month${months > 1 ? 's' : ''} ago`;
  };

  const getActivityIcon = (type: string) => {
    switch (type) {
      case 'inventory': return Package;
      case 'price': return DollarSign;
      case 'sale': return TrendingDown;
      case 'restock': return TrendingUp;
      default: return Package;
    }
  };
  
  // Smart navigation suggestions based on user patterns and product data
  const getSmartSuggestions = () => {
    const suggestions = [];
    
    // If stock is low, suggest viewing orders/reports
    if (product.quantity < product.reorderPoint) {
      suggestions.push({
        id: 'orders',
        title: 'Check Recent Orders',
        description: 'Stock is low - review order history',
        icon: ShoppingCart,
        confidence: 85,
        action: () => {
          trackNavigation('/orders', { source: 'smart-suggestion', reason: 'low-stock', productId: product.id });
          navigate('/orders');
        }
      });
    }
    
    // If high performing product, suggest analytics
    if (product.averageMonthlySales > 40) {
      suggestions.push({
        id: 'analytics',
        title: 'View Performance Analytics',
        description: 'High-performing product - analyze trends',
        icon: BarChart3,
        confidence: 78,
        action: () => {
          trackNavigation('/analytics', { source: 'smart-suggestion', reason: 'high-performance', productId: product.id });
          navigate('/analytics');
        }
      });
    }
    
    // Always suggest inventory view
    suggestions.push({
      id: 'inventory',
      title: 'Browse All Products',
      description: 'View complete inventory list',
      icon: Package,
      confidence: 65,
      action: () => {
        trackNavigation('/inventory', { source: 'smart-suggestion', reason: 'browse-products', productId: product.id });
        navigate('/inventory');
      }
    });
    
    // Add predictive suggestions if available
    if (predictionModel && predictionModel.predictedPages.length > 0) {
      predictionModel.predictedPages.forEach(prediction => {
        const confidence = Math.round(prediction.probability * 100);
        if (confidence > 30 && !suggestions.find(s => s.id === prediction.pageId)) {
          suggestions.push({
            id: prediction.pageId,
            title: `Visit ${prediction.pageId.charAt(0).toUpperCase() + prediction.pageId.slice(1)}`,
            description: `AI suggests this based on your patterns`,
            icon: Brain,
            confidence,
            action: () => {
              trackNavigation(`/${prediction.pageId}`, { source: 'ai-prediction', confidence, productId: product.id });
              navigate(`/${prediction.pageId}`);
            }
          });
        }
      });
    }
    
    return suggestions.sort((a, b) => b.confidence - a.confidence).slice(0, 4);
  };
  
  // Related products (mock data - in real app would be from recommendations API)
  const relatedProducts = [
    { id: 2, name: 'Wireless Mouse', price: 29.99, image: '🖱️' },
    { id: 3, name: 'USB-C Cable', price: 15.99, image: '🔌' },
    { id: 4, name: 'Phone Stand', price: 24.99, image: '📱' },
    { id: 5, name: 'Laptop Stand', price: 79.99, image: '💻' },
  ];
  
  const handleRelatedProductClick = (relatedProduct: any) => {
    trackNavigation(`/inventory/${relatedProduct.id}`, { 
      source: 'related-product', 
      fromProduct: product.id, 
      toProduct: relatedProduct.id 
    });
    navigate(`/inventory/${relatedProduct.id}`);
  };
  
  // Preload likely next pages
  useEffect(() => {
    const suggestions = getSmartSuggestions();
    suggestions.forEach(suggestion => {
      if (suggestion.confidence > 70) {
        manualPrefetch(suggestion.id, 'medium');
      }
    });
  }, [product.id]);

  return (
    <PageContainer>
      <PageHeader>
        <button className="back-button" onClick={handleBack}>
          <ArrowLeft style={{ width: '16px', height: '16px' }} />
          Back to Inventory
        </button>
        <h1>{product.name}</h1>
        <ActionButtons>
          <button className="primary" onClick={handleEdit}>
            {isEditing ? <Save style={{ width: '16px', height: '16px' }} /> : <Edit2 style={{ width: '16px', height: '16px' }} />}
            {isEditing ? 'Save Changes' : 'Edit Product'}
          </button>
          {isEditing && (
            <button className="secondary" onClick={() => setIsEditing(false)}>
              <X style={{ width: '16px', height: '16px' }} />
              Cancel
            </button>
          )}
        </ActionButtons>
      </PageHeader>

      <ContentGrid>
        <MainContent>
          {/* Product Overview */}
          <Card>
            <div style={{ display: 'flex', gap: '2rem', alignItems: 'flex-start' }}>
              <ProductImage>
                {product.image}
              </ProductImage>
              <div style={{ flex: 1 }}>
                <PriceDisplay>${product.price}</PriceDisplay>
                <StockBadge isLow={product.quantity < 20}>
                  {product.quantity < 10 && <AlertCircle style={{ width: '16px', height: '16px' }} />}
                  {product.quantity} units in stock
                  {product.quantity < product.reorderPoint && ' (Reorder needed)'}
                </StockBadge>
                <p style={{ 
                  marginTop: '1rem', 
                  color: '#64748b', 
                  lineHeight: '1.6' 
                }}>
                  {product.description}
                </p>
              </div>
            </div>
          </Card>

          {/* Performance Stats */}
          <Card>
            <h3 style={{ marginBottom: '1.5rem', fontSize: '1.25rem', fontWeight: '700' }}>
              Performance Overview
            </h3>
            <StatsGrid>
              <StatCard>
                <div className="value">{product.totalSold}</div>
                <div className="label">Total Sold</div>
              </StatCard>
              <StatCard>
                <div className="value">${product.totalRevenue.toLocaleString()}</div>
                <div className="label">Total Revenue</div>
              </StatCard>
              <StatCard>
                <div className="value">{product.averageMonthlySales}</div>
                <div className="label">Avg Monthly Sales</div>
              </StatCard>
              <StatCard>
                <div className="value">{product.margin.toFixed(1)}%</div>
                <div className="label">Profit Margin</div>
              </StatCard>
            </StatsGrid>
          </Card>

          {/* Recent Activity */}
          <Card>
            <h3 style={{ marginBottom: '1.5rem', fontSize: '1.25rem', fontWeight: '700' }}>
              Recent Activity
            </h3>
            <ActivityFeed>
              {product.activity.map((activity) => {
                const IconComponent = getActivityIcon(activity.type);
                return (
                  <div key={activity.id} className="activity-item">
                    <div className="icon">
                      <IconComponent />
                    </div>
                    <div className="content">
                      <div className="action">{activity.action}</div>
                      <div className="time">
                        {formatTimeAgo(activity.timestamp)} by {activity.user}
                      </div>
                    </div>
                  </div>
                );
              })}
            </ActivityFeed>
          </Card>
          
          {/* Smart Navigation Suggestions */}
          <Card>
            <h3 style={{ marginBottom: '1.5rem', fontSize: '1.25rem', fontWeight: '700', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <Brain style={{ width: '20px', height: '20px', color: '#667eea' }} />
              Smart Suggestions
            </h3>
            <div>
              {getSmartSuggestions().map((suggestion) => (
                <SuggestionCard 
                  key={suggestion.id} 
                  confidence={suggestion.confidence}
                  onClick={suggestion.action}
                >
                  <SuggestionContent>
                    <div className="icon">
                      <suggestion.icon />
                    </div>
                    <div className="details">
                      <div className="title">{suggestion.title}</div>
                      <div className="description">{suggestion.description}</div>
                    </div>
                  </SuggestionContent>
                  <ConfidenceIndicator confidence={suggestion.confidence}>
                    <div className="percentage">{suggestion.confidence}%</div>
                    <div className="bar"></div>
                    <ChevronRight className="arrow" style={{ width: '16px', height: '16px' }} />
                  </ConfidenceIndicator>
                </SuggestionCard>
              ))}
            </div>
          </Card>
          
          {/* Related Products */}
          <Card>
            <h3 style={{ marginBottom: '1.5rem', fontSize: '1.25rem', fontWeight: '700', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <Eye style={{ width: '20px', height: '20px', color: '#667eea' }} />
              Related Products
            </h3>
            <RelatedProductsGrid>
              {relatedProducts.map((relatedProduct) => (
                <RelatedProductCard 
                  key={relatedProduct.id}
                  onClick={() => handleRelatedProductClick(relatedProduct)}
                >
                  <div className="product-image">{relatedProduct.image}</div>
                  <div className="product-name">{relatedProduct.name}</div>
                  <div className="product-price">${relatedProduct.price}</div>
                </RelatedProductCard>
              ))}
            </RelatedProductsGrid>
          </Card>
        </MainContent>

        <Sidebar>
          {/* Product Details */}
          <Card>
            <h3 style={{ marginBottom: '1.5rem', fontSize: '1.25rem', fontWeight: '700' }}>
              Product Details
            </h3>
            <div>
              <InfoRow>
                <span className="label">SKU</span>
                <span className="value">{product.sku}</span>
              </InfoRow>
              <InfoRow>
                <span className="label">Category</span>
                <span className="value">{product.category}</span>
              </InfoRow>
              <InfoRow>
                <span className="label">Supplier</span>
                <span className="value">{product.supplier}</span>
              </InfoRow>
              <InfoRow>
                <span className="label">Location</span>
                <span className="value">{product.location}</span>
              </InfoRow>
              <InfoRow>
                <span className="label">Weight</span>
                <span className="value">{product.weight} kg</span>
              </InfoRow>
              <InfoRow>
                <span className="label">Dimensions</span>
                <span className="value">{product.dimensions}</span>
              </InfoRow>
              <InfoRow>
                <span className="label">Barcode</span>
                <span className="value">{product.barcode}</span>
              </InfoRow>
            </div>
          </Card>

          {/* Pricing & Inventory */}
          <Card>
            <h3 style={{ marginBottom: '1.5rem', fontSize: '1.25rem', fontWeight: '700' }}>
              Pricing & Inventory
            </h3>
            <div>
              <InfoRow>
                <span className="label">Selling Price</span>
                <span className="value">${product.price}</span>
              </InfoRow>
              <InfoRow>
                <span className="label">Cost Price</span>
                <span className="value">${product.costPrice}</span>
              </InfoRow>
              <InfoRow>
                <span className="label">Profit Margin</span>
                <span className="value">{product.margin.toFixed(1)}%</span>
              </InfoRow>
              <InfoRow>
                <span className="label">Current Stock</span>
                <span className="value">{product.quantity} units</span>
              </InfoRow>
              <InfoRow>
                <span className="label">Reorder Point</span>
                <span className="value">{product.reorderPoint} units</span>
              </InfoRow>
              <InfoRow>
                <span className="label">Reorder Quantity</span>
                <span className="value">{product.reorderQuantity} units</span>
              </InfoRow>
            </div>
          </Card>

          {/* Important Dates */}
          <Card>
            <h3 style={{ marginBottom: '1.5rem', fontSize: '1.25rem', fontWeight: '700' }}>
              Important Dates
            </h3>
            <div>
              <InfoRow>
                <span className="label">Date Added</span>
                <span className="value">{formatDate(product.dateAdded)}</span>
              </InfoRow>
              <InfoRow>
                <span className="label">Last Restocked</span>
                <span className="value">{formatDate(product.lastRestocked)}</span>
              </InfoRow>
            </div>
          </Card>
        </Sidebar>
      </ContentGrid>
    </PageContainer>
  );
};

export default ProductDetail;
