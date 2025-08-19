import React, { useState, useEffect } from 'react';
import styled from 'styled-components';
import { useNavigate } from 'react-router-dom';
import { 
  FiPlus, 
  FiEdit3, 
  FiTrash2, 
  FiPackage, 
  FiTag, 
  FiEye
} from 'react-icons/fi';
import { Product, Category } from '../types';
import { productService } from '../services/productService';
import { categoryService } from '../services/categoryService';
import { useAuth } from '../contexts/AuthContext';
import toast from 'react-hot-toast';

const Container = styled.div`
  max-width: 1400px;
  margin: 0 auto;
  padding: 2rem 1rem;
`;

const Header = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 2rem;
  
  @media (max-width: 768px) {
    flex-direction: column;
    gap: 1rem;
    align-items: stretch;
  }
`;

const Title = styled.h1`
  font-size: 2rem;
  font-weight: 700;
  color: var(--text-color);
`;

const TabContainer = styled.div`
  display: flex;
  gap: 1rem;
  margin-bottom: 2rem;
  border-bottom: 2px solid var(--border-color);
`;

const Tab = styled.button<{ active: boolean }>`
  padding: 1rem 1.5rem;
  background: none;
  border: none;
  border-bottom: 2px solid transparent;
  color: ${props => props.active ? 'var(--primary-color)' : 'var(--text-secondary)'};
  font-weight: ${props => props.active ? '600' : '400'};
  cursor: pointer;
  transition: var(--transition);
  display: flex;
  align-items: center;
  gap: 0.5rem;
  
  ${props => props.active && `
    border-bottom-color: var(--primary-color);
  `}
  
  &:hover {
    color: var(--primary-color);
  }
`;

const ActionBar = styled.div`
  display: flex;
  gap: 1rem;
  margin-bottom: 2rem;
  flex-wrap: wrap;
  
  @media (max-width: 768px) {
    flex-direction: column;
  }
`;

const SearchInput = styled.input`
  flex: 1;
  padding: 0.75rem;
  border: 1px solid var(--border-color);
  border-radius: var(--border-radius);
  font-size: 1rem;
  
  &:focus {
    outline: none;
    border-color: var(--primary-color);
  }
`;

const AddButton = styled.button`
  display: flex;
  align-items: center;
  gap: 0.5rem;
  background-color: var(--primary-color);
  color: white;
  padding: 0.75rem 1.5rem;
  border: none;
  border-radius: var(--border-radius);
  font-weight: 600;
  cursor: pointer;
  transition: var(--transition);
  
  &:hover {
    background-color: var(--primary-dark);
  }
`;

const Table = styled.table`
  width: 100%;
  background: white;
  border-radius: var(--border-radius);
  overflow: hidden;
  box-shadow: var(--shadow);
`;

const TableHeader = styled.thead`
  background-color: var(--hover-color);
`;

const TableRow = styled.tr`
  border-bottom: 1px solid var(--border-color);
  
  &:hover {
    background-color: var(--hover-color);
  }
`;

const TableHeaderCell = styled.th`
  padding: 1rem;
  text-align: left;
  font-weight: 600;
  color: var(--text-color);
`;

const TableCell = styled.td`
  padding: 1rem;
  color: var(--text-color);
`;

const ActionButtons = styled.div`
  display: flex;
  gap: 0.5rem;
`;

const IconButton = styled.button`
  width: 36px;
  height: 36px;
  border: none;
  border-radius: var(--border-radius);
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: var(--transition);
  
  &.view {
    background-color: var(--secondary-color);
    color: white;
    
    &:hover {
      background-color: #1a252f;
    }
  }
  
  &.edit {
    background-color: var(--warning-color);
    color: white;
    
    &:hover {
      background-color: #e08900;
    }
  }
  
  &.delete {
    background-color: var(--error-color);
    color: white;
    
    &:hover {
      background-color: #b02a0f;
    }
  }
`;

const StatusBadge = styled.span<{ status: string }>`
  display: inline-block;
  padding: 0.25rem 0.75rem;
  border-radius: 12px;
  font-size: 0.85rem;
  font-weight: 500;
  background-color: ${props => 
    props.status === 'active' ? 'var(--success-color)' : 'var(--error-color)'
  };
  color: white;
`;

const StockBadge = styled.span<{ level: 'high' | 'medium' | 'low' | 'out' }>`
  display: inline-block;
  padding: 0.25rem 0.75rem;
  border-radius: 12px;
  font-size: 0.85rem;
  font-weight: 500;
  background-color: ${props => {
    switch (props.level) {
      case 'high': return 'var(--success-color)';
      case 'medium': return 'var(--warning-color)';
      case 'low': return 'var(--error-color)';
      case 'out': return '#666';
      default: return 'var(--success-color)';
    }
  }};
  color: white;
`;

const LoadingContainer = styled.div`
  display: flex;
  justify-content: center;
  align-items: center;
  padding: 3rem;
  color: var(--text-secondary);
`;

const Admin: React.FC = () => {
  const { isManager, isAdmin } = useAuth();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<'products' | 'categories'>('products');
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [loading, setLoading] = useState(true);

  const handleAddItem = () => {
    if (activeTab === 'products') {
      navigate('/admin/products/new');
    } else {
      navigate('/admin/categories/new');
    }
  };

  useEffect(() => {
    loadData();
  }, [activeTab]);

  const loadData = async () => {
    try {
      setLoading(true);
      if (activeTab === 'products') {
        const productsData = await productService.getAll();
        setProducts(productsData);
      } else {
        const categoriesData = await categoryService.getAll();
        setCategories(categoriesData);
      }
    } catch (error: any) {
      toast.error(`Erro ao carregar ${activeTab === 'products' ? 'produtos' : 'categorias'}`);
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteProduct = async (id: number, name: string) => {
    if (!isAdmin) {
      toast.error('Apenas administradores podem deletar produtos');
      return;
    }

    if (window.confirm(`Tem certeza que deseja deletar o produto "${name}"?`)) {
      try {
        await productService.delete(id);
        toast.success('Produto deletado com sucesso');
        loadData();
      } catch (error: any) {
        toast.error('Erro ao deletar produto');
      }
    }
  };

  const handleDeleteCategory = async (id: number, name: string) => {
    if (!isAdmin) {
      toast.error('Apenas administradores podem deletar categorias');
      return;
    }

    if (window.confirm(`Tem certeza que deseja deletar a categoria "${name}"?`)) {
      try {
        await categoryService.delete(id);
        toast.success('Categoria deletada com sucesso');
        loadData();
      } catch (error: any) {
        toast.error('Erro ao deletar categoria');
      }
    }
  };

  const getStockLevel = (stock: number): 'high' | 'medium' | 'low' | 'out' => {
    if (stock === 0) return 'out';
    if (stock <= 5) return 'low';
    if (stock <= 20) return 'medium';
    return 'high';
  };

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL'
    }).format(price);
  };

  const filteredProducts = products.filter(product =>
    product.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    product.categoryName.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const filteredCategories = categories.filter(category =>
    category.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (!isManager && !isAdmin) {
    return (
      <Container>
        <Title>Acesso Negado</Title>
        <p>Você não tem permissão para acessar esta área.</p>
      </Container>
    );
  }

  return (
    <Container>
      <Header>
        <Title>Painel Administrativo</Title>
      </Header>

      <TabContainer>
        <Tab 
          active={activeTab === 'products'} 
          onClick={() => setActiveTab('products')}
        >
          <FiPackage size={20} />
          Produtos
        </Tab>
        <Tab 
          active={activeTab === 'categories'} 
          onClick={() => setActiveTab('categories')}
        >
          <FiTag size={20} />
          Categorias
        </Tab>
      </TabContainer>

      <ActionBar>
        <SearchInput
          type="text"
          placeholder={`Buscar ${activeTab === 'products' ? 'produtos' : 'categorias'}...`}
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
        
        {isManager && (
          <AddButton onClick={handleAddItem}>
            <FiPlus size={20} />
            Adicionar {activeTab === 'products' ? 'Produto' : 'Categoria'}
          </AddButton>
        )}
      </ActionBar>

      {loading ? (
        <LoadingContainer>Carregando...</LoadingContainer>
      ) : (
        <Table>
          <TableHeader>
            <TableRow>
              {activeTab === 'products' ? (
                <>
                  <TableHeaderCell>Nome</TableHeaderCell>
                  <TableHeaderCell>Categoria</TableHeaderCell>
                  <TableHeaderCell>Preço</TableHeaderCell>
                  <TableHeaderCell>Estoque</TableHeaderCell>
                  <TableHeaderCell>Status</TableHeaderCell>
                  <TableHeaderCell>Ações</TableHeaderCell>
                </>
              ) : (
                <>
                  <TableHeaderCell>Nome</TableHeaderCell>
                  <TableHeaderCell>Descrição</TableHeaderCell>
                  <TableHeaderCell>Status</TableHeaderCell>
                  <TableHeaderCell>Ações</TableHeaderCell>
                </>
              )}
            </TableRow>
          </TableHeader>
          <tbody>
            {activeTab === 'products' ? (
              filteredProducts.map(product => (
                <TableRow key={product.id}>
                  <TableCell>{product.name}</TableCell>
                  <TableCell>{product.categoryName}</TableCell>
                  <TableCell>{formatPrice(product.price)}</TableCell>
                  <TableCell>
                    <StockBadge level={getStockLevel(product.stock)}>
                      {product.stock === 0 ? 'Sem estoque' : `${product.stock} un.`}
                    </StockBadge>
                  </TableCell>
                  <TableCell>
                    <StatusBadge status={product.isActive ? 'active' : 'inactive'}>
                      {product.isActive ? 'Ativo' : 'Inativo'}
                    </StatusBadge>
                  </TableCell>
                  <TableCell>
                    <ActionButtons>
                      <IconButton 
                        className="view"
                        onClick={() => window.open(`/products/${product.id}`, '_blank')}
                        title="Visualizar"
                      >
                        <FiEye size={16} />
                      </IconButton>
                      {isManager && (
                        <IconButton 
                          className="edit"
                          onClick={() => toast('Funcionalidade em desenvolvimento')}
                          title="Editar"
                        >
                          <FiEdit3 size={16} />
                        </IconButton>
                      )}
                      {isAdmin && (
                        <IconButton 
                          className="delete"
                          onClick={() => handleDeleteProduct(product.id, product.name)}
                          title="Deletar"
                        >
                          <FiTrash2 size={16} />
                        </IconButton>
                      )}
                    </ActionButtons>
                  </TableCell>
                </TableRow>
              ))
            ) : (
              filteredCategories.map(category => (
                <TableRow key={category.id}>
                  <TableCell>{category.name}</TableCell>
                  <TableCell>{category.description}</TableCell>
                  <TableCell>
                    <StatusBadge status={category.isActive ? 'active' : 'inactive'}>
                      {category.isActive ? 'Ativa' : 'Inativa'}
                    </StatusBadge>
                  </TableCell>
                  <TableCell>
                    <ActionButtons>
                      <IconButton 
                        className="view"
                        onClick={() => window.open(`/products?categoryId=${category.id}`, '_blank')}
                        title="Ver produtos desta categoria"
                      >
                        <FiEye size={16} />
                      </IconButton>
                      {isManager && (
                        <IconButton 
                          className="edit"
                          onClick={() => toast('Funcionalidade em desenvolvimento')}
                          title="Editar"
                        >
                          <FiEdit3 size={16} />
                        </IconButton>
                      )}
                      {isAdmin && (
                        <IconButton 
                          className="delete"
                          onClick={() => handleDeleteCategory(category.id, category.name)}
                          title="Deletar"
                        >
                          <FiTrash2 size={16} />
                        </IconButton>
                      )}
                    </ActionButtons>
                  </TableCell>
                </TableRow>
              ))
            )}
          </tbody>
        </Table>
      )}
    </Container>
  );
};

export default Admin;
