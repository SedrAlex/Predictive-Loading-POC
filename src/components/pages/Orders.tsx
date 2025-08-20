import React from 'react';
import styled from 'styled-components';
import { FileText, Calendar, User, DollarSign } from 'lucide-react';
import { usePredictiveLoading } from '../../hooks/usePredictiveLoading';

const PageContainer = styled.div`
  max-width: 1200px;
  margin: 0 auto;
`;

const PageHeader = styled.div`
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

const OrdersList = styled.div`
  display: flex;
  flex-direction: column;
  gap: 1rem;
`;

const OrderCard = styled.div`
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

const OrderHeader = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 1rem;
`;

const OrderId = styled.h3`
  font-size: 1.1rem;
  font-weight: 600;
  color: #1e293b;
`;

const StatusBadge = styled.span<{ status: string }>`
  padding: 0.25rem 0.75rem;
  border-radius: 1rem;
  font-size: 0.75rem;
  font-weight: 600;
  ${props => {
    switch (props.status.toLowerCase()) {
      case 'delivered':
        return 'background: rgba(16, 185, 129, 0.1); color: #059669;';
      case 'shipped':
        return 'background: rgba(59, 130, 246, 0.1); color: #2563eb;';
      case 'processing':
        return 'background: rgba(245, 158, 11, 0.1); color: #d97706;';
      default:
        return 'background: rgba(148, 163, 184, 0.1); color: #64748b;';
    }
  }}
`;

const OrderDetails = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 1rem;
`;

const OrderDetail = styled.div`
  display: flex;
  align-items: center;
  gap: 0.5rem;
  
  .icon {
    width: 16px;
    height: 16px;
    color: #667eea;
  }
  
  span {
    font-size: 0.875rem;
    color: #64748b;
  }
`;

const Orders: React.FC = () => {
  const { getCachedPageData } = usePredictiveLoading();
  
  const ordersData = getCachedPageData('orders') || {
    orders: [
      { id: 'ORD-1001', customer: 'Alice Johnson', total: 299.99, status: 'Delivered', date: Date.now() - 86400000 },
      { id: 'ORD-1002', customer: 'Bob Smith', total: 149.50, status: 'Shipped', date: Date.now() - 172800000 },
      { id: 'ORD-1003', customer: 'Carol Davis', total: 89.99, status: 'Processing', date: Date.now() - 259200000 },
      { id: 'ORD-1004', customer: 'David Wilson', total: 199.99, status: 'Pending', date: Date.now() - 345600000 },
      { id: 'ORD-1005', customer: 'Eve Brown', total: 79.99, status: 'Delivered', date: Date.now() - 432000000 },
      { id: 'ORD-1006', customer: 'Frank Miller', total: 329.99, status: 'Shipped', date: Date.now() - 518400000 }
    ]
  };

  const formatDate = (timestamp: number) => {
    return new Date(timestamp).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  return (
    <PageContainer>
      <PageHeader>
        <h1>Order Management</h1>
      </PageHeader>
      
      <OrdersList>
        {ordersData.orders.map(order => (
          <OrderCard key={order.id}>
            <OrderHeader>
              <OrderId>{order.id}</OrderId>
              <StatusBadge status={order.status}>{order.status}</StatusBadge>
            </OrderHeader>
            
            <OrderDetails>
              <OrderDetail>
                <User className="icon" />
                <span>{order.customer}</span>
              </OrderDetail>
              
              <OrderDetail>
                <DollarSign className="icon" />
                <span>${order.total}</span>
              </OrderDetail>
              
              <OrderDetail>
                <Calendar className="icon" />
                <span>{formatDate(order.date)}</span>
              </OrderDetail>
            </OrderDetails>
          </OrderCard>
        ))}
      </OrdersList>
    </PageContainer>
  );
};

export default Orders;
