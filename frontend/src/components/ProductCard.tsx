import React from 'react';
import styled from 'styled-components';
import { Link } from 'react-router-dom';
import { FiEye } from 'react-icons/fi';
import { Product } from '../types';

const Card = styled.div`
  background: white;
  border-radius: var(--border-radius);
  overflow: hidden;
  box-shadow: var(--shadow);
  transition: var(--transition);
  position: relative;
  
  &:hover {
    transform: translateY(-4px);
    box-shadow: var(--shadow-hover);
  }
`;

const ProductImage = styled.div`
  height: 200px;
  background: linear-gradient(45deg, #f0f0f0, #e0e0e0);
  display: flex;
  align-items: center;
  justify-content: center;
  color: var(--text-secondary);
  font-size: 0.9rem;
  position: relative;
  overflow: hidden;
`;

const ProductInfo = styled.div`
  padding: 1rem;
`;

const ProductName = styled.h3`
  font-size: 1.1rem;
  font-weight: 600;
  margin-bottom: 0.5rem;
  color: var(--text-color);
  line-height: 1.4;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
`;

const ProductDescription = styled.p`
  color: var(--text-secondary);
  font-size: 0.9rem;
  margin-bottom: 1rem;
  line-height: 1.4;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
`;

const ProductPrice = styled.div`
  font-size: 1.25rem;
  font-weight: 700;
  color: var(--primary-color);
  margin-bottom: 1rem;
`;

const ProductMeta = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 1rem;
  font-size: 0.85rem;
  color: var(--text-secondary);
`;

const StockInfo = styled.span<{ inStock: boolean }>`
  color: ${props => props.inStock ? 'var(--success-color)' : 'var(--error-color)'};
  font-weight: 500;
`;

const CategoryTag = styled.span`
  background-color: var(--hover-color);
  padding: 0.25rem 0.5rem;
  border-radius: 12px;
  font-size: 0.75rem;
  font-weight: 500;
`;

const ActionButtons = styled.div`
  display: flex;
  gap: 0.5rem;
`;

const ViewButton = styled(Link)`
  flex: 1;
  padding: 0.75rem;
  border-radius: var(--border-radius);
  font-weight: 500;
  transition: var(--transition);
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.5rem;
  background-color: var(--primary-color);
  color: white;
  text-decoration: none;
  
  &:hover {
    background-color: var(--primary-dark);
  }
`;

interface ProductCardProps {
  product: Product;
}

const ProductCard: React.FC<ProductCardProps> = ({ product }) => {
  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL'
    }).format(price);
  };

  const isInStock = product.stock > 0;

  return (
    <Card>
      <ProductImage>
        <span>Sem imagem</span>
      </ProductImage>
      
      <ProductInfo>
        <ProductName>{product.name}</ProductName>
        <ProductDescription>{product.description}</ProductDescription>
        
        <ProductMeta>
          <CategoryTag>{product.categoryName}</CategoryTag>
          <StockInfo inStock={isInStock}>
            {isInStock ? `${product.stock} em estoque` : 'Fora de estoque'}
          </StockInfo>
        </ProductMeta>
        
        <ProductPrice>{formatPrice(product.price)}</ProductPrice>
        
        <ActionButtons>
          <ViewButton to={`/products/${product.id}`}>
            <FiEye size={16} />
            Ver Detalhes
          </ViewButton>
        </ActionButtons>
      </ProductInfo>
    </Card>
  );
};

export default ProductCard;
