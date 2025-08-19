import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import styled from 'styled-components';
import { FiArrowLeft, FiPackage, FiTag, FiDollarSign, FiInfo } from 'react-icons/fi';
import { Product } from '../types';
import { productService } from '../services/productService';
import toast from 'react-hot-toast';

const Container = styled.div`
  max-width: 1200px;
  margin: 0 auto;
  padding: 2rem 1rem;
`;

const BackButton = styled.button`
  display: flex;
  align-items: center;
  gap: 0.5rem;
  color: var(--primary-color);
  background: none;
  border: none;
  font-size: 1rem;
  margin-bottom: 2rem;
  cursor: pointer;
  
  &:hover {
    text-decoration: underline;
  }
`;

const ProductContainer = styled.div`
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 3rem;
  margin-bottom: 3rem;
  
  @media (max-width: 768px) {
    grid-template-columns: 1fr;
    gap: 2rem;
  }
`;

const ImageContainer = styled.div`
  background: linear-gradient(45deg, #f0f0f0, #e0e0e0);
  border-radius: var(--border-radius);
  aspect-ratio: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  color: var(--text-secondary);
  font-size: 1.2rem;
`;

const ProductInfo = styled.div`
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
`;

const ProductTitle = styled.h1`
  font-size: 2.5rem;
  font-weight: 700;
  color: var(--text-color);
  line-height: 1.2;
  
  @media (max-width: 768px) {
    font-size: 2rem;
  }
`;

const ProductDescription = styled.p`
  font-size: 1.1rem;
  color: var(--text-secondary);
  line-height: 1.6;
`;

const PriceContainer = styled.div`
  background: var(--hover-color);
  padding: 1.5rem;
  border-radius: var(--border-radius);
`;

const Price = styled.div`
  font-size: 2rem;
  font-weight: 700;
  color: var(--primary-color);
  margin-bottom: 0.5rem;
`;

const PriceLabel = styled.div`
  font-size: 0.9rem;
  color: var(--text-secondary);
`;

const InfoGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 1rem;
`;

const InfoCard = styled.div`
  background: white;
  padding: 1.5rem;
  border-radius: var(--border-radius);
  box-shadow: var(--shadow);
  display: flex;
  align-items: center;
  gap: 1rem;
`;

const InfoIcon = styled.div`
  width: 40px;
  height: 40px;
  background: var(--primary-color);
  color: white;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
`;

const InfoContent = styled.div`
  flex: 1;
`;

const InfoLabel = styled.div`
  font-size: 0.85rem;
  color: var(--text-secondary);
  margin-bottom: 0.25rem;
`;

const InfoValue = styled.div`
  font-size: 1.1rem;
  font-weight: 600;
  color: var(--text-color);
`;

const StatusBadge = styled.span<{ status: string }>`
  display: inline-block;
  padding: 0.5rem 1rem;
  border-radius: 20px;
  font-size: 0.9rem;
  font-weight: 600;
  background-color: ${props => 
    props.status === 'active' ? 'var(--success-color)' : 
    props.status === 'inactive' ? 'var(--error-color)' : 
    'var(--warning-color)'
  };
  color: white;
`;

const StockStatus = styled.span<{ inStock: boolean }>`
  color: ${props => props.inStock ? 'var(--success-color)' : 'var(--error-color)'};
  font-weight: 600;
`;

const LoadingContainer = styled.div`
  display: flex;
  justify-content: center;
  align-items: center;
  height: 400px;
  font-size: 1.2rem;
  color: var(--text-secondary);
`;

const ErrorContainer = styled.div`
  text-align: center;
  padding: 3rem;
  color: var(--error-color);
`;

const ProductDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const loadProduct = async () => {
      if (!id) {
        setError('ID do produto não fornecido');
        setLoading(false);
        return;
      }

      try {
        setLoading(true);
        const productData = await productService.getById(parseInt(id));
        setProduct(productData);
      } catch (error: any) {
        setError(error.message || 'Erro ao carregar produto');
        toast.error('Erro ao carregar detalhes do produto');
      } finally {
        setLoading(false);
      }
    };

    loadProduct();
  }, [id]);

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL'
    }).format(price);
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('pt-BR');
  };

  if (loading) {
    return (
      <Container>
        <LoadingContainer>Carregando detalhes do produto...</LoadingContainer>
      </Container>
    );
  }

  if (error || !product) {
    return (
      <Container>
        <ErrorContainer>
          <h2>Produto não encontrado</h2>
          <p>{error}</p>
          <BackButton onClick={() => navigate('/products')}>
            <FiArrowLeft size={20} />
            Voltar ao catálogo
          </BackButton>
        </ErrorContainer>
      </Container>
    );
  }

  return (
    <Container>
      <BackButton onClick={() => navigate('/products')}>
        <FiArrowLeft size={20} />
        Voltar ao catálogo
      </BackButton>

      <ProductContainer>
        <ImageContainer>
          <div>Imagem do produto</div>
        </ImageContainer>

        <ProductInfo>
          <ProductTitle>{product.name}</ProductTitle>
          
          <ProductDescription>{product.description}</ProductDescription>
          
          <PriceContainer>
            <Price>{formatPrice(product.price)}</Price>
            <PriceLabel>Preço atual</PriceLabel>
          </PriceContainer>

          <InfoGrid>
            <InfoCard>
              <InfoIcon>
                <FiPackage size={20} />
              </InfoIcon>
              <InfoContent>
                <InfoLabel>Estoque</InfoLabel>
                <InfoValue>
                  <StockStatus inStock={product.stock > 0}>
                    {product.stock > 0 ? `${product.stock} unidades` : 'Fora de estoque'}
                  </StockStatus>
                </InfoValue>
              </InfoContent>
            </InfoCard>

            <InfoCard>
              <InfoIcon>
                <FiTag size={20} />
              </InfoIcon>
              <InfoContent>
                <InfoLabel>Categoria</InfoLabel>
                <InfoValue>{product.categoryName}</InfoValue>
              </InfoContent>
            </InfoCard>

            <InfoCard>
              <InfoIcon>
                <FiInfo size={20} />
              </InfoIcon>
              <InfoContent>
                <InfoLabel>SKU</InfoLabel>
                <InfoValue>{product.sku}</InfoValue>
              </InfoContent>
            </InfoCard>

            <InfoCard>
              <InfoIcon>
                <FiDollarSign size={20} />
              </InfoIcon>
              <InfoContent>
                <InfoLabel>Status</InfoLabel>
                <InfoValue>
                  <StatusBadge status={product.isActive ? 'active' : 'inactive'}>
                    {product.isActive ? 'Ativo' : 'Inativo'}
                  </StatusBadge>
                </InfoValue>
              </InfoContent>
            </InfoCard>
          </InfoGrid>

          <InfoGrid style={{ marginTop: '1rem' }}>
            <InfoCard>
              <InfoContent>
                <InfoLabel>Criado em</InfoLabel>
                <InfoValue>{formatDate(product.createdAt)}</InfoValue>
              </InfoContent>
            </InfoCard>

            <InfoCard>
              <InfoContent>
                <InfoLabel>Atualizado em</InfoLabel>
                <InfoValue>{formatDate(product.updatedAt)}</InfoValue>
              </InfoContent>
            </InfoCard>
          </InfoGrid>
        </ProductInfo>
      </ProductContainer>
    </Container>
  );
};

export default ProductDetail;
