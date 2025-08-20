import React from 'react';
import styled from 'styled-components';
import { ShoppingCart, Star, Eye } from 'lucide-react';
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

const ProductsGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
  gap: 1.5rem;
`;

const ProductCard = styled.div`
  background: rgba(255, 255, 255, 0.9);
  backdrop-filter: blur(10px);
  border: 1px solid rgba(226, 232, 240, 0.5);
  border-radius: 1rem;
  overflow: hidden;
  box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1);
  transition: all 0.3s ease;
  
  &:hover {
    transform: translateY(-4px);
    box-shadow: 0 12px 25px -5px rgba(0, 0, 0, 0.15);
  }
`;

const ProductImage = styled.div`
  height: 200px;
  background: linear-gradient(135deg, #f1f5f9 0%, #e2e8f0 100%);
  display: flex;
  align-items: center;
  justify-content: center;
  
  .icon {
    width: 64px;
    height: 64px;
    color: #94a3b8;
  }
`;

const ProductContent = styled.div`
  padding: 1.5rem;
`;

const ProductTitle = styled.h3`
  font-size: 1.1rem;
  font-weight: 600;
  color: #1e293b;
  margin-bottom: 0.5rem;
`;

const ProductDescription = styled.p`
  color: #64748b;
  font-size: 0.875rem;
  margin-bottom: 1rem;
  line-height: 1.5;
`;

const ProductFooter = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
`;

const ProductPrice = styled.span`
  font-size: 1.25rem;
  font-weight: 700;
  color: #1e293b;
`;

const ProductRating = styled.div`
  display: flex;
  align-items: center;
  gap: 0.25rem;
  
  .icon {
    width: 16px;
    height: 16px;
    color: #fbbf24;
  }
  
  span {
    font-size: 0.875rem;
    color: #64748b;
    margin-left: 0.25rem;
  }
`;

const StockBadge = styled.span<{ inStock: boolean }>`
  position: absolute;
  top: 1rem;
  right: 1rem;
  padding: 0.25rem 0.75rem;
  border-radius: 1rem;
  font-size: 0.75rem;
  font-weight: 600;
  background: ${props => props.inStock ? 'rgba(16, 185, 129, 0.9)' : 'rgba(239, 68, 68, 0.9)'};
  color: white;
`;

const Products: React.FC = () => {
  const { getCachedPageData } = usePredictiveLoading();
  
  const productsData = getCachedPageData('products') || {
    products: [
      { id: 1, name: 'Premium Wireless Mouse', description: 'Ergonomic design with precision tracking', price: 79.99, inStock: true, rating: 4.5 },
      { id: 2, name: 'Mechanical Keyboard', description: 'RGB backlit with blue switches', price: 149.99, inStock: true, rating: 4.8 },
      { id: 3, name: 'USB-C Hub', description: 'Multi-port connectivity solution', price: 45.99, inStock: false, rating: 4.2 },
      { id: 4, name: 'Desk Organizer', description: 'Bamboo multi-compartment organizer', price: 29.99, inStock: true, rating: 4.6 },
      { id: 5, name: 'Monitor Stand', description: 'Adjustable height with storage', price: 89.99, inStock: true, rating: 4.3 },
      { id: 6, name: 'Cable Management Kit', description: 'Complete solution for cable organization', price: 19.99, inStock: true, rating: 4.1 },
      { id: 7, name: 'Bluetooth Speaker', description: 'Portable with premium sound quality', price: 199.99, inStock: true, rating: 4.7 },
      { id: 8, name: 'Phone Stand', description: 'Adjustable aluminum phone holder', price: 24.99, inStock: true, rating: 4.4 }
    ]
  };

  return (
    <PageContainer>
      <PageHeader>
        <h1>Product Catalog</h1>
      </PageHeader>
      
      <ProductsGrid>
        {productsData.products.map(product => (
          <ProductCard key={product.id} style={{ position: 'relative' }}>
            <StockBadge inStock={product.inStock}>
              {product.inStock ? 'In Stock' : 'Out of Stock'}
            </StockBadge>
            
            <ProductImage>
              <ShoppingCart className="icon" />
            </ProductImage>
            
            <ProductContent>
              <ProductTitle>{product.name}</ProductTitle>
              <ProductDescription>{product.description}</ProductDescription>
              
              <ProductFooter>
                <ProductPrice>${product.price}</ProductPrice>
                <ProductRating>
                  <Star className="icon" />
                  <span>{product.rating}</span>
                </ProductRating>
              </ProductFooter>
            </ProductContent>
          </ProductCard>
        ))}
      </ProductsGrid>
    </PageContainer>
  );
};

export default Products;
