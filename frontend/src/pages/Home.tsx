import React, { useEffect, useState } from 'react';
import styled from 'styled-components';
import { Link } from 'react-router-dom';
import { productService } from '../services/productService';
import { categoryService } from '../services/categoryService';
import { Product, Category } from '../types';
import ProductCard from '../components/ProductCard';
import toast from 'react-hot-toast';

const Container = styled.div`
  max-width: 1200px;
  margin: 0 auto;
  padding: 2rem 1rem;
`;

const Hero = styled.section`
  background: linear-gradient(135deg, var(--secondary-color), var(--primary-color));
  color: white;
  padding: 4rem 2rem;
  text-align: center;
  border-radius: var(--border-radius);
  margin-bottom: 3rem;
`;

const HeroTitle = styled.h1`
  font-size: 3rem;
  font-weight: 700;
  margin-bottom: 1rem;
  
  @media (max-width: 768px) {
    font-size: 2rem;
  }
`;

const HeroSubtitle = styled.p`
  font-size: 1.25rem;
  margin-bottom: 2rem;
  opacity: 0.9;
`;

const HeroButton = styled(Link)`
  display: inline-block;
  background-color: white;
  color: var(--secondary-color);
  padding: 1rem 2rem;
  border-radius: var(--border-radius);
  font-weight: 600;
  text-decoration: none;
  transition: var(--transition);
  
  &:hover {
    transform: translateY(-2px);
    box-shadow: var(--shadow-hover);
  }
`;

const Section = styled.section`
  margin-bottom: 3rem;
`;

const SectionTitle = styled.h2`
  font-size: 2rem;
  font-weight: 600;
  margin-bottom: 1.5rem;
  color: var(--text-color);
`;

const SectionHeader = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 1.5rem;
`;

const ViewAllLink = styled(Link)`
  color: var(--primary-color);
  text-decoration: none;
  font-weight: 500;
  
  &:hover {
    text-decoration: underline;
  }
`;

const ProductGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
  gap: 1.5rem;
  margin-bottom: 2rem;
`;

const CategoryGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
  gap: 1rem;
`;

const CategoryCard = styled(Link)`
  background: white;
  border-radius: var(--border-radius);
  padding: 1.5rem;
  text-align: center;
  text-decoration: none;
  color: var(--text-color);
  box-shadow: var(--shadow);
  transition: var(--transition);
  
  &:hover {
    transform: translateY(-2px);
    box-shadow: var(--shadow-hover);
  }
`;

const CategoryName = styled.h3`
  font-size: 1.25rem;
  font-weight: 600;
  margin-bottom: 0.5rem;
`;

const CategoryDescription = styled.p`
  color: var(--text-secondary);
  font-size: 0.9rem;
`;

const LoadingMessage = styled.div`
  text-align: center;
  padding: 2rem;
  color: var(--text-secondary);
`;

const Home: React.FC = () => {
  const [featuredProducts, setFeaturedProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadData = async () => {
      try {
        setLoading(true);
        
        const productsData = await productService.getPaged({ page: 1, pageSize: 8 });
        setFeaturedProducts(productsData.items);
        
        const categoriesData = await categoryService.getAll();
        setCategories(categoriesData.slice(0, 6));
        
      } catch (error: any) {
        toast.error('Erro ao carregar dados da página inicial');
        console.error('Error loading home data:', error);
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, []);

  if (loading) {
    return (
      <Container>
        <LoadingMessage>Carregando...</LoadingMessage>
      </Container>
    );
  }

  return (
    <Container>
      <Hero>
        <HeroTitle>Catálogo de Produtos</HeroTitle>
        <HeroSubtitle>
          Explore nossa coleção completa de produtos organizados por categorias
        </HeroSubtitle>
        <HeroButton to="/products">
          Explorar Catálogo
        </HeroButton>
      </Hero>

      <Section>
        <SectionHeader>
          <SectionTitle>Produtos em Destaque</SectionTitle>
          <ViewAllLink to="/products">Ver todos</ViewAllLink>
        </SectionHeader>
        
        <ProductGrid>
          {featuredProducts.map(product => (
            <ProductCard key={product.id} product={product} />
          ))}
        </ProductGrid>
      </Section>

      <Section>
        <SectionHeader>
          <SectionTitle>Categorias</SectionTitle>
          <ViewAllLink to="/categories">Ver todas</ViewAllLink>
        </SectionHeader>
        
        <CategoryGrid>
          {categories.map(category => (
            <CategoryCard key={category.id} to={`/products?categoryId=${category.id}`}>
              <CategoryName>{category.name}</CategoryName>
              <CategoryDescription>{category.description}</CategoryDescription>
            </CategoryCard>
          ))}
        </CategoryGrid>
      </Section>
    </Container>
  );
};

export default Home;
