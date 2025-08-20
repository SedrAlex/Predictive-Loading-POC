import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import styled from 'styled-components';
import { Package, Plus, Filter, Search, Grid, List, Edit2, Eye, Trash2, AlertCircle, TrendingUp } from 'lucide-react';
import { usePredictiveLoading } from '../../hooks/usePredictiveLoading';

const PageContainer = styled.div`
  max-width: 1400px;
  margin: 0 auto;
  padding: 2rem;
`;

const PageHeader = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 2rem;
  
  h1 {
    font-size: 2rem;
    font-weight: 800;
    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
    -webkit-background-clip: text;
    -webkit-text-fill-color: transparent;
    background-clip: text;
  }
`;

const ActionButton = styled.button`
  display: flex;
  align-items: center;
  gap: 0.5rem;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  border: none;
  padding: 0.75rem 1.5rem;
  border-radius: 0.75rem;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;
  
  &:hover {
    transform: translateY(-2px);
    box-shadow: 0 8px 15px -3px rgba(102, 126, 234, 0.4);
  }
`;

const FilterBar = styled.div`
  display: flex;
  gap: 1rem;
  margin-bottom: 2rem;
  align-items: center;
  flex-wrap: wrap;
`;

const SearchInput = styled.div`
  position: relative;
  flex: 1;
  min-width: 300px;
  
  input {
    width: 100%;
    padding: 0.75rem 1rem 0.75rem 2.5rem;
    border: 2px solid #e2e8f0;
    border-radius: 0.75rem;
    font-size: 0.875rem;
    transition: all 0.3s ease;
    
    &:focus {
      outline: none;
      border-color: #667eea;
      box-shadow: 0 0 0 3px rgba(102, 126, 234, 0.1);
    }
  }
  
  .search-icon {
    position: absolute;
    left: 0.75rem;
    top: 50%;
    transform: translateY(-50%);
    color: #64748b;
    width: 16px;
    height: 16px;
  }
`;

const FilterSelect = styled.select`
  padding: 0.75rem 1rem;
  border: 2px solid #e2e8f0;
  border-radius: 0.75rem;
  font-size: 0.875rem;
  background: white;
  cursor: pointer;
  transition: all 0.3s ease;
  
  &:focus {
    outline: none;
    border-color: #667eea;
  }
`;

const ViewToggle = styled.div`
  display: flex;
  background: #f1f5f9;
  border-radius: 0.5rem;
  padding: 0.25rem;
  
  button {
    padding: 0.5rem 0.75rem;
    border: none;
    background: none;
    border-radius: 0.25rem;
    cursor: pointer;
    display: flex;
    align-items: center;
    gap: 0.5rem;
    font-size: 0.875rem;
    transition: all 0.2s ease;
    
    &.active {
      background: white;
      color: #667eea;
      box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
    }
  }
`;

const ItemsContainer = styled.div<{ viewMode: 'grid' | 'list' }>`
  ${props => props.viewMode === 'grid' ? `
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(320px, 1fr));
    gap: 1.5rem;
  ` : `
    display: flex;
    flex-direction: column;
    gap: 1rem;
  `}
`;

const ItemCard = styled.div<{ viewMode: 'grid' | 'list' }>`
  background: rgba(255, 255, 255, 0.9);
  backdrop-filter: blur(10px);
  border: 1px solid rgba(226, 232, 240, 0.5);
  border-radius: 1rem;
  padding: 1.5rem;
  box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1);
  transition: all 0.3s ease;
  cursor: pointer;
  
  ${props => props.viewMode === 'list' ? `
    display: flex;
    align-items: center;
    padding: 1rem 1.5rem;
    
    .item-content {
      display: flex;
      flex: 1;
      align-items: center;
      gap: 2rem;
    }
    
    .item-details {
      flex: 1;
      display: grid;
      grid-template-columns: 2fr 1fr 1fr 1fr 1fr;
      align-items: center;
      gap: 1rem;
    }
  ` : ''}
  
  &:hover {
    transform: translateY(-2px);
    box-shadow: 0 8px 15px -3px rgba(0, 0, 0, 0.1);
    border-color: #667eea;
  }
`;

const ItemActions = styled.div`
  display: flex;
  gap: 0.5rem;
  margin-left: auto;
  
  button {
    padding: 0.5rem;
    border: none;
    background: rgba(102, 126, 234, 0.1);
    color: #667eea;
    border-radius: 0.5rem;
    cursor: pointer;
    transition: all 0.2s ease;
    
    &:hover {
      background: rgba(102, 126, 234, 0.2);
    }
  }
`;

const StockBadge = styled.span<{ isLow: boolean }>`
  padding: 0.25rem 0.75rem;
  border-radius: 1rem;
  font-size: 0.75rem;
  font-weight: 600;
  background: ${props => props.isLow ? 'rgba(239, 68, 68, 0.1)' : 'rgba(16, 185, 129, 0.1)'};
  color: ${props => props.isLow ? '#dc2626' : '#059669'};
  display: flex;
  align-items: center;
  gap: 0.25rem;
`;

const EmptyState = styled.div`
  text-align: center;
  padding: 4rem 2rem;
  color: #64748b;
  
  .icon {
    width: 64px;
    height: 64px;
    color: #cbd5e1;
    margin: 0 auto 1rem;
  }
  
  h3 {
    font-size: 1.5rem;
    font-weight: 600;
    margin-bottom: 0.5rem;
    color: #1e293b;
  }
  
  p {
    font-size: 1rem;
    margin-bottom: 1.5rem;
  }
`;

const Inventory: React.FC = () => {
  const navigate = useNavigate();
  const [searchTerm, setSearchTerm] = useState('');
  const [filterCategory, setFilterCategory] = useState('all');
  const [sortBy, setSortBy] = useState('name');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const { getCachedPageData, trackNavigation } = usePredictiveLoading();
  
  const inventoryData = getCachedPageData('inventory') || {
    items: [
      { 
        id: 1, 
        name: 'Wireless Bluetooth Headphones', 
        sku: 'SKU-001', 
        quantity: 45, 
        price: 99.99, 
        category: 'Electronics',
        image: '🎧',
        lastUpdated: Date.now() - 86400000,
        supplier: 'TechCorp'
      },
      { 
        id: 2, 
        name: 'Ceramic Coffee Mug', 
        sku: 'SKU-002', 
        quantity: 120, 
        price: 12.99, 
        category: 'Home & Garden',
        image: '☕',
        lastUpdated: Date.now() - 172800000,
        supplier: 'HomeGoods Inc'
      },
      { 
        id: 3, 
        name: 'JavaScript Programming Book', 
        sku: 'SKU-003', 
        quantity: 8, 
        price: 49.99, 
        category: 'Books',
        image: '📚',
        lastUpdated: Date.now() - 259200000,
        supplier: 'Educational Press'
      },
      { 
        id: 4, 
        name: 'Premium Cotton T-Shirt', 
        sku: 'SKU-004', 
        quantity: 67, 
        price: 24.99, 
        category: 'Clothing',
        image: '👕',
        lastUpdated: Date.now() - 432000000,
        supplier: 'Fashion Hub'
      },
      { 
        id: 5, 
        name: 'Adjustable Laptop Stand', 
        sku: 'SKU-005', 
        quantity: 15, 
        price: 79.99, 
        category: 'Electronics',
        image: '💻',
        lastUpdated: Date.now() - 518400000,
        supplier: 'Office Solutions'
      },
      { 
        id: 6, 
        name: 'Leather Bound Notebook', 
        sku: 'SKU-006', 
        quantity: 200, 
        price: 15.99, 
        category: 'Office Supplies',
        image: '📝',
        lastUpdated: Date.now() - 604800000,
        supplier: 'Paper & Co'
      },
      {
        id: 7,
        name: 'Wireless Mouse',
        sku: 'SKU-007',
        quantity: 3,
        price: 29.99,
        category: 'Electronics',
        image: '🖱️',
        lastUpdated: Date.now() - 86400000,
        supplier: 'TechCorp'
      },
      {
        id: 8,
        name: 'Yoga Mat',
        sku: 'SKU-008',
        quantity: 85,
        price: 39.99,
        category: 'Sports & Fitness',
        image: '🧘',
        lastUpdated: Date.now() - 172800000,
        supplier: 'Fitness Pro'
      }
    ]
  };

  // Get unique categories for filter
  const categories = ['all', ...Array.from(new Set(inventoryData.items.map(item => item.category)))];

  // Filter and sort items
  const filteredItems = inventoryData.items
    .filter(item => {
      const matchesSearch = item.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                           item.sku.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesCategory = filterCategory === 'all' || item.category === filterCategory;
      return matchesSearch && matchesCategory;
    })
    .sort((a, b) => {
      switch (sortBy) {
        case 'name':
          return a.name.localeCompare(b.name);
        case 'price':
          return b.price - a.price;
        case 'quantity':
          return b.quantity - a.quantity;
        case 'low-stock':
          return a.quantity - b.quantity;
        default:
          return 0;
      }
    });

  const handleItemClick = (item: any) => {
    trackNavigation(`/inventory/${item.id}`, { 
      source: 'inventory-list', 
      itemId: item.id,
      itemName: item.name
    });
    navigate(`/inventory/${item.id}`);
  };

  const formatLastUpdated = (timestamp: number) => {
    const days = Math.floor((Date.now() - timestamp) / 86400000);
    if (days === 0) return 'Today';
    if (days === 1) return 'Yesterday';
    return `${days} days ago`;
  };

  const renderGridView = () => (
    <ItemsContainer viewMode="grid">
      {filteredItems.map(item => (
        <ItemCard key={item.id} viewMode="grid" onClick={() => handleItemClick(item)}>
          <div style={{ display: 'flex', alignItems: 'center', marginBottom: '1rem' }}>
            <div style={{ 
              width: '48px', 
              height: '48px', 
              borderRadius: '12px', 
              background: 'rgba(102, 126, 234, 0.1)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              marginRight: '1rem',
              fontSize: '24px'
            }}>
              {item.image}
            </div>
            <div style={{ flex: 1 }}>
              <h3 style={{ fontSize: '1.1rem', fontWeight: '600', marginBottom: '0.25rem' }}>{item.name}</h3>
              <p style={{ color: '#64748b', fontSize: '0.875rem' }}>SKU: {item.sku}</p>
            </div>
          </div>
          
          <div style={{ marginBottom: '1rem' }}>
            <p style={{ color: '#64748b', fontSize: '0.875rem', marginBottom: '0.25rem' }}>Category: {item.category}</p>
            <p style={{ color: '#64748b', fontSize: '0.875rem' }}>Supplier: {item.supplier}</p>
          </div>
          
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
            <span style={{ fontSize: '1.5rem', fontWeight: '700', color: '#1e293b' }}>${item.price}</span>
            <StockBadge isLow={item.quantity < 20}>
              {item.quantity < 10 && <AlertCircle style={{ width: '12px', height: '12px' }} />}
              {item.quantity} in stock
            </StockBadge>
          </div>
          
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ color: '#64748b', fontSize: '0.75rem' }}>Updated {formatLastUpdated(item.lastUpdated)}</span>
            <ItemActions onClick={(e) => e.stopPropagation()}>
              <button title="View Details">
                <Eye style={{ width: '16px', height: '16px' }} />
              </button>
              <button title="Edit Item">
                <Edit2 style={{ width: '16px', height: '16px' }} />
              </button>
            </ItemActions>
          </div>
        </ItemCard>
      ))}
    </ItemsContainer>
  );

  const renderListView = () => (
    <ItemsContainer viewMode="list">
      {filteredItems.map(item => (
        <ItemCard key={item.id} viewMode="list" onClick={() => handleItemClick(item)}>
          <div className="item-content">
            <div style={{ 
              width: '40px', 
              height: '40px', 
              borderRadius: '8px', 
              background: 'rgba(102, 126, 234, 0.1)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '20px'
            }}>
              {item.image}
            </div>
            <div className="item-details">
              <div>
                <h3 style={{ fontSize: '1rem', fontWeight: '600', marginBottom: '0.25rem' }}>{item.name}</h3>
                <p style={{ color: '#64748b', fontSize: '0.875rem' }}>{item.sku}</p>
              </div>
              <div style={{ color: '#64748b', fontSize: '0.875rem' }}>{item.category}</div>
              <div style={{ fontSize: '1.1rem', fontWeight: '600', color: '#1e293b' }}>${item.price}</div>
              <div>
                <StockBadge isLow={item.quantity < 20}>
                  {item.quantity < 10 && <AlertCircle style={{ width: '12px', height: '12px' }} />}
                  {item.quantity}
                </StockBadge>
              </div>
              <div style={{ color: '#64748b', fontSize: '0.75rem' }}>{formatLastUpdated(item.lastUpdated)}</div>
            </div>
          </div>
          <ItemActions onClick={(e) => e.stopPropagation()}>
            <button title="View Details">
              <Eye style={{ width: '16px', height: '16px' }} />
            </button>
            <button title="Edit Item">
              <Edit2 style={{ width: '16px', height: '16px' }} />
            </button>
          </ItemActions>
        </ItemCard>
      ))}
    </ItemsContainer>
  );

  return (
    <PageContainer>
      <PageHeader>
        <div>
          <h1>Inventory Management</h1>
          <p style={{ color: '#64748b', marginTop: '0.5rem' }}>
            {filteredItems.length} items • {filteredItems.filter(i => i.quantity < 20).length} low stock
          </p>
        </div>
        <ActionButton onClick={() => navigate('/inventory/new')}>
          <Plus style={{ width: '16px', height: '16px' }} />
          Add New Item
        </ActionButton>
      </PageHeader>
      
      <FilterBar>
        <SearchInput>
          <Search className="search-icon" />
          <input 
            type="text"
            placeholder="Search items by name or SKU..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </SearchInput>
        
        <FilterSelect value={filterCategory} onChange={(e) => setFilterCategory(e.target.value)}>
          {categories.map(category => (
            <option key={category} value={category}>
              {category === 'all' ? 'All Categories' : category}
            </option>
          ))}
        </FilterSelect>
        
        <FilterSelect value={sortBy} onChange={(e) => setSortBy(e.target.value)}>
          <option value="name">Sort by Name</option>
          <option value="price">Sort by Price</option>
          <option value="quantity">Sort by Quantity</option>
          <option value="low-stock">Low Stock First</option>
        </FilterSelect>
        
        <ViewToggle>
          <button 
            className={viewMode === 'grid' ? 'active' : ''}
            onClick={() => setViewMode('grid')}
          >
            <Grid style={{ width: '16px', height: '16px' }} />
            Grid
          </button>
          <button 
            className={viewMode === 'list' ? 'active' : ''}
            onClick={() => setViewMode('list')}
          >
            <List style={{ width: '16px', height: '16px' }} />
            List
          </button>
        </ViewToggle>
      </FilterBar>
      
      {filteredItems.length === 0 ? (
        <EmptyState>
          <Package className="icon" />
          <h3>No items found</h3>
          <p>Try adjusting your search or filter criteria</p>
          <ActionButton onClick={() => {
            setSearchTerm('');
            setFilterCategory('all');
          }}>
            Clear Filters
          </ActionButton>
        </EmptyState>
      ) : (
        viewMode === 'grid' ? renderGridView() : renderListView()
      )}
    </PageContainer>
  );
};

export default Inventory;
