import React, { useState, useEffect } from 'react';
import styled from 'styled-components';
import { Link } from 'react-router-dom';
import { FiPackage, FiCalendar, FiArrowRight } from 'react-icons/fi';
import { Category } from '../types';
import { categoryService } from '../services/categoryService';
import toast from 'react-hot-toast';

const Container = styled.div`
  max-width: 1200px;
  margin: 0 auto;
  padding: 2rem 1rem;
`;

const Header = styled.div`
  margin-bottom: 3rem;
`;

const Title = styled.h1`
  font-size: 2.5rem;
  font-weight: 700;
  color: var(--text-color);
  margin-bottom: 0.5rem;
`;

const Subtitle = styled.p`
  font-size: 1.1rem;
  color: var(--text-secondary);
`;

const CategoriesGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
  gap: 2rem;
  margin-bottom: 3rem;
`;

const CategoryCard = styled(Link)`
  display: block;
  background: white;
  border-radius: var(--border-radius);
  box-shadow: var(--shadow);
  overflow: hidden;
  text-decoration: none;
  color: inherit;
  transition: var(--transition);
  border: 2px solid transparent;
  
  &:hover {
    transform: translateY(-4px);
    box-shadow: 0 12px 30px rgba(0, 0, 0, 0.15);
    border-color: var(--primary-color);
  }
`;

const CategoryImage = styled.div`
  height: 200px;
  background: linear-gradient(135deg, var(--primary-color), var(--primary-dark));
  display: flex;
  align-items: center;
  justify-content: center;
  position: relative;
  overflow: hidden;
  
  &::before {
    content: '';
    position: absolute;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    background: url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23ffffff' fill-opacity='0.1'%3E%3Ccircle cx='30' cy='30' r='4'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E") center/cover;
  }
`;

const CategoryIcon = styled.div`
  display: flex;
  align-items: center;
  justify-content: center;
  width: 4rem;
  height: 4rem;
  background: rgba(255, 255, 255, 0.2);
  border-radius: 50%;
  color: white;
  font-size: 1.5rem;
  position: relative;
  z-index: 1;
`;

const CategoryContent = styled.div`
  padding: 1.5rem;
`;

const CategoryName = styled.h3`
  font-size: 1.25rem;
  font-weight: 600;
  color: var(--text-color);
  margin-bottom: 0.5rem;
  display: flex;
  align-items: center;
  justify-content: space-between;
`;

const CategoryDescription = styled.p`
  color: var(--text-secondary);
  line-height: 1.5;
  margin-bottom: 1rem;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
`;

const CategoryMeta = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding-top: 1rem;
  border-top: 1px solid var(--border-color);
`;

const MetaItem = styled.div`
  display: flex;
  align-items: center;
  gap: 0.5rem;
  color: var(--text-secondary);
  font-size: 0.9rem;
`;

const LoadingContainer = styled.div`
  display: flex;
  justify-content: center;
  align-items: center;
  padding: 4rem;
  color: var(--text-secondary);
`;

const EmptyState = styled.div`
  text-align: center;
  padding: 4rem 2rem;
`;

const EmptyIcon = styled.div`
  width: 4rem;
  height: 4rem;
  margin: 0 auto 1rem;
  background: var(--hover-color);
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  color: var(--text-secondary);
`;

const EmptyTitle = styled.h3`
  font-size: 1.5rem;
  font-weight: 600;
  color: var(--text-color);
  margin-bottom: 0.5rem;
`;

const EmptyText = styled.p`
  color: var(--text-secondary);
  line-height: 1.6;
`;

const Categories: React.FC = () => {
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadCategories();
  }, []);

  const loadCategories = async () => {
    try {
      setLoading(true);
      const data = await categoryService.getAll();
      setCategories(data.filter(category => category.isActive));
    } catch (error: any) {
      toast.error('Erro ao carregar categorias');
      console.error('Erro:', error);
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('pt-BR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric'
    });
  };

  if (loading) {
    return (
      <Container>
        <LoadingContainer>Carregando categorias...</LoadingContainer>
      </Container>
    );
  }

  if (categories.length === 0) {
    return (
      <Container>
        <Header>
          <Title>Categorias</Title>
          <Subtitle>Explore todas as categorias disponíveis</Subtitle>
        </Header>
        
        <EmptyState>
          <EmptyIcon>
            <FiPackage size={24} />
          </EmptyIcon>
          <EmptyTitle>Nenhuma categoria encontrada</EmptyTitle>
          <EmptyText>
            Não há categorias disponíveis no momento.
            <br />
            Que tal criar a primeira categoria?
          </EmptyText>
        </EmptyState>
      </Container>
    );
  }

  return (
    <Container>
      <Header>
        <Title>Categorias</Title>
        <Subtitle>Explore {categories.length} categoria{categories.length !== 1 ? 's' : ''} disponível{categories.length !== 1 ? 'eis' : ''}</Subtitle>
      </Header>

      <CategoriesGrid>
        {categories.map((category) => (
          <CategoryCard
            key={category.id}
            to={`/products?category=${category.id}`}
          >
            <CategoryImage>
              <CategoryIcon>
                <FiPackage size={24} />
              </CategoryIcon>
            </CategoryImage>
            
            <CategoryContent>
              <CategoryName>
                {category.name}
                <FiArrowRight size={16} />
              </CategoryName>
              
              <CategoryDescription>
                {category.description || 'Explore todos os produtos desta categoria'}
              </CategoryDescription>
              
              <CategoryMeta>
                <MetaItem>
                  <FiCalendar size={14} />
                  {formatDate(category.createdAt)}
                </MetaItem>
                <MetaItem>
                  <FiPackage size={14} />
                  Ver produtos
                </MetaItem>
              </CategoryMeta>
            </CategoryContent>
          </CategoryCard>
        ))}
      </CategoriesGrid>
    </Container>
  );
};

export default Categories;
