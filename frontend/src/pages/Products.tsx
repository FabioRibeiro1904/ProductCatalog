import React, { useState, useEffect } from 'react';
import styled from 'styled-components';
import { useSearchParams } from 'react-router-dom';
import { productService } from '../services/productService';
import { categoryService } from '../services/categoryService';
import { Product, Category, ProductFilterDto } from '../types';
import ProductCard from '../components/ProductCard';
import toast from 'react-hot-toast';

const Container = styled.div`
  max-width: 1200px;
  margin: 0 auto;
  padding: 2rem 1rem;
`;

const Header = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 2rem;
  flex-wrap: wrap;
  gap: 1rem;
`;

const Title = styled.h1`
  font-size: 2rem;
  font-weight: 700;
  color: var(--text-color);
`;

const FiltersContainer = styled.div`
  display: flex;
  gap: 1rem;
  align-items: center;
  flex-wrap: wrap;
`;

const Select = styled.select`
  padding: 0.5rem;
  border: 1px solid var(--border-color);
  border-radius: var(--border-radius);
  background: white;
  min-width: 150px;
`;

const Input = styled.input`
  padding: 0.5rem;
  border: 1px solid var(--border-color);
  border-radius: var(--border-radius);
  min-width: 100px;
`;

const ProductGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
  gap: 1.5rem;
  margin-bottom: 2rem;
`;

const Pagination = styled.div`
  display: flex;
  justify-content: center;
  align-items: center;
  gap: 1rem;
  margin-top: 2rem;
`;

const PageButton = styled.button<{ active?: boolean }>`
  padding: 0.5rem 1rem;
  border: 1px solid var(--border-color);
  background: ${props => props.active ? 'var(--primary-color)' : 'white'};
  color: ${props => props.active ? 'white' : 'var(--text-color)'};
  border-radius: var(--border-radius);
  cursor: pointer;
  transition: var(--transition);
  
  &:hover:not(:disabled) {
    background: ${props => props.active ? 'var(--primary-dark)' : 'var(--hover-color)'};
  }
  
  &:disabled {
    opacity: 0.5;
    cursor: not-allowed;
  }
`;

const LoadingMessage = styled.div`
  text-align: center;
  padding: 4rem 2rem;
  color: var(--text-secondary);
  font-size: 1.1rem;
`;

const NoResults = styled.div`
  text-align: center;
  padding: 4rem 2rem;
  color: var(--text-secondary);
`;

const ResultsInfo = styled.div`
  margin-bottom: 1rem;
  color: var(--text-secondary);
  font-size: 0.9rem;
`;

const Products: React.FC = () => {
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [totalPages, setTotalPages] = useState(0);
  const [totalCount, setTotalCount] = useState(0);
  
  const [searchParams, setSearchParams] = useSearchParams();
  
  const getCategoryIdFromParams = () => {
    const categoryIdParam = searchParams.get('categoryId');
    const categoryParam = searchParams.get('category');
    
    if (categoryIdParam) return parseInt(categoryIdParam);
    if (categoryParam) return parseInt(categoryParam);
    return undefined;
  };

  const [filters, setFilters] = useState<ProductFilterDto>({
    page: parseInt(searchParams.get('page') || '1'),
    pageSize: 12,
    name: searchParams.get('name') || '',
    categoryId: getCategoryIdFromParams(),
    minPrice: searchParams.get('minPrice') ? parseFloat(searchParams.get('minPrice')!) : undefined,
    maxPrice: searchParams.get('maxPrice') ? parseFloat(searchParams.get('maxPrice')!) : undefined,
    inStock: searchParams.get('inStock') === 'true' ? true : undefined
  });

  useEffect(() => {
    loadCategories();
  }, []);

  useEffect(() => {
    loadProducts();
  }, [filters]);

  useEffect(() => {
    const params = new URLSearchParams();
    Object.entries(filters).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== '') {
        params.set(key, value.toString());
      }
    });
    setSearchParams(params);
  }, [filters, setSearchParams]);

  const loadCategories = async () => {
    try {
      const data = await categoryService.getAll();
      setCategories(data);
    } catch (error) {
      toast.error('Erro ao carregar categorias');
    }
  };

  const loadProducts = async () => {
    try {
      setLoading(true);
      const data = await productService.getPaged(filters);
      setProducts(data.items);
      setTotalPages(data.totalPages);
      setTotalCount(data.totalCount);
    } catch (error) {
      toast.error('Erro ao carregar produtos');
    } finally {
      setLoading(false);
    }
  };

  const handleFilterChange = (field: keyof ProductFilterDto, value: any) => {
    setFilters(prev => ({
      ...prev,
      [field]: value === '' ? undefined : value,
      page: field !== 'page' ? 1 : value // Reset para página 1 quando outros filtros mudarem
    }));
  };

  const handlePageChange = (page: number) => {
    handleFilterChange('page', page);
  };

  if (loading && products.length === 0) {
    return (
      <Container>
        <LoadingMessage>Carregando produtos...</LoadingMessage>
      </Container>
    );
  }

  return (
    <Container>
      <Header>
        <Title>Produtos</Title>
        <FiltersContainer>
          <Select
            value={filters.categoryId || ''}
            onChange={(e) => handleFilterChange('categoryId', e.target.value)}
          >
            <option value="">Todas as categorias</option>
            {categories.map(category => (
              <option key={category.id} value={category.id}>
                {category.name}
              </option>
            ))}
          </Select>
          
          <Input
            type="text"
            placeholder="Nome do produto"
            value={filters.name || ''}
            onChange={(e) => handleFilterChange('name', e.target.value)}
          />
          
          <Input
            type="number"
            placeholder="Preço mín."
            value={filters.minPrice || ''}
            onChange={(e) => handleFilterChange('minPrice', parseFloat(e.target.value))}
          />
          
          <Input
            type="number"
            placeholder="Preço máx."
            value={filters.maxPrice || ''}
            onChange={(e) => handleFilterChange('maxPrice', parseFloat(e.target.value))}
          />
          
          <Select
            value={filters.inStock === undefined ? '' : filters.inStock.toString()}
            onChange={(e) => handleFilterChange('inStock', e.target.value === '' ? undefined : e.target.value === 'true')}
          >
            <option value="">Todos</option>
            <option value="true">Em estoque</option>
            <option value="false">Fora de estoque</option>
          </Select>
        </FiltersContainer>
      </Header>

      {totalCount > 0 && (
        <ResultsInfo>
          Mostrando {products.length} de {totalCount} produtos
        </ResultsInfo>
      )}

      {products.length === 0 ? (
        <NoResults>
          <h3>Nenhum produto encontrado</h3>
          <p>Tente ajustar os filtros de busca</p>
        </NoResults>
      ) : (
        <>
          <ProductGrid>
            {products.map(product => (
              <ProductCard key={product.id} product={product} />
            ))}
          </ProductGrid>

          {totalPages > 1 && (
            <Pagination>
              <PageButton
                onClick={() => handlePageChange(filters.page! - 1)}
                disabled={filters.page === 1}
              >
                Anterior
              </PageButton>
              
              {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                const page = Math.max(1, Math.min(totalPages - 4, filters.page! - 2)) + i;
                return (
                  <PageButton
                    key={page}
                    active={page === filters.page}
                    onClick={() => handlePageChange(page)}
                  >
                    {page}
                  </PageButton>
                );
              })}
              
              <PageButton
                onClick={() => handlePageChange(filters.page! + 1)}
                disabled={filters.page === totalPages}
              >
                Próxima
              </PageButton>
            </Pagination>
          )}
        </>
      )}
    </Container>
  );
};

export default Products;
