import React from 'react';
import styled from 'styled-components';
import { Link, useNavigate } from 'react-router-dom';
import { FiSearch, FiUser, FiLogOut } from 'react-icons/fi';
import { useAuth } from '../../contexts/AuthContext';

const HeaderContainer = styled.header`
  background-color: var(--secondary-color);
  color: white;
  padding: 0.5rem 1rem;
  position: sticky;
  top: 0;
  z-index: 100;
  box-shadow: var(--shadow);
`;

const TopBar = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  max-width: 1200px;
  margin: 0 auto;
  gap: 1rem;

  @media (max-width: 768px) {
    flex-wrap: wrap;
  }
`;

const Logo = styled(Link)`
  font-size: 1.5rem;
  font-weight: bold;
  color: white;
  text-decoration: none;
  
  &:hover {
    color: var(--primary-color);
  }
`;

const SearchContainer = styled.div`
  flex: 1;
  max-width: 600px;
  display: flex;
  
  @media (max-width: 768px) {
    order: 3;
    width: 100%;
    margin-top: 0.5rem;
  }
`;

const SearchInput = styled.input`
  flex: 1;
  padding: 0.75rem;
  border: none;
  border-radius: var(--border-radius) 0 0 var(--border-radius);
  font-size: 1rem;
  
  &:focus {
    outline: 2px solid var(--primary-color);
  }
`;

const SearchButton = styled.button`
  background-color: var(--primary-color);
  color: white;
  padding: 0.75rem 1rem;
  border-radius: 0 var(--border-radius) var(--border-radius) 0;
  transition: var(--transition);
  
  &:hover {
    background-color: var(--primary-dark);
  }
`;

const NavActions = styled.div`
  display: flex;
  align-items: center;
  gap: 1rem;
`;

const CartButton = styled(Link)`
  display: flex;
  align-items: center;
  gap: 0.5rem;
  color: white;
  text-decoration: none;
  padding: 0.5rem;
  border-radius: var(--border-radius);
  transition: var(--transition);
  position: relative;
  
  &:hover {
    background-color: rgba(255, 255, 255, 0.1);
  }
`;

const CartBadge = styled.span`
  position: absolute;
  top: -5px;
  right: -5px;
  background-color: var(--primary-color);
  color: white;
  border-radius: 50%;
  width: 20px;
  height: 20px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 0.75rem;
  font-weight: bold;
`;

const UserMenu = styled.div`
  display: flex;
  align-items: center;
  gap: 0.5rem;
`;

const UserButton = styled.button`
  display: flex;
  align-items: center;
  gap: 0.5rem;
  color: white;
  padding: 0.5rem;
  border-radius: var(--border-radius);
  transition: var(--transition);
  
  &:hover {
    background-color: rgba(255, 255, 255, 0.1);
  }
`;

const NavBar = styled.nav`
  background-color: rgba(0, 0, 0, 0.1);
  padding: 0.5rem 0;
  margin-top: 0.5rem;
`;

const NavList = styled.ul`
  display: flex;
  align-items: center;
  gap: 2rem;
  max-width: 1200px;
  margin: 0 auto;
  padding: 0 1rem;
  
  @media (max-width: 768px) {
    gap: 1rem;
    overflow-x: auto;
  }
`;

const NavItem = styled.li`
  white-space: nowrap;
`;

const NavLink = styled(Link)`
  color: white;
  text-decoration: none;
  padding: 0.5rem 0;
  transition: var(--transition);
  
  &:hover {
    color: var(--primary-color);
  }
`;

interface HeaderProps {
  onSearch?: (query: string) => void;
}

const Header: React.FC<HeaderProps> = ({ onSearch }) => {
  const { user, isAuthenticated, logout } = useAuth();
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = React.useState('');

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (onSearch && searchQuery.trim()) {
      onSearch(searchQuery.trim());
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <HeaderContainer>
      <TopBar>
        <Logo to="/">Catálogo de Produtos</Logo>
        
        <SearchContainer>
          <form onSubmit={handleSearch} style={{ display: 'flex', width: '100%' }}>
            <SearchInput
              type="text"
              placeholder="Buscar produtos..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
            <SearchButton type="submit">
              <FiSearch size={20} />
            </SearchButton>
          </form>
        </SearchContainer>
        
        <NavActions>
          {isAuthenticated ? (
            <UserMenu>
              <UserButton onClick={() => navigate('/profile')}>
                <FiUser size={20} />
                <span>{user?.firstName}</span>
              </UserButton>
              <UserButton onClick={handleLogout}>
                <FiLogOut size={20} />
              </UserButton>
            </UserMenu>
          ) : (
            <UserButton onClick={() => navigate('/login')}>
              <FiUser size={20} />
              <span>Entrar</span>
            </UserButton>
          )}
        </NavActions>
      </TopBar>
      
      <NavBar>
        <NavList>
          <NavItem>
            <NavLink to="/">Início</NavLink>
          </NavItem>
          <NavItem>
            <NavLink to="/products">Catálogo</NavLink>
          </NavItem>
          <NavItem>
            <NavLink to="/categories">Categorias</NavLink>
          </NavItem>
          {isAuthenticated && (
            <>
              <NavItem>
                <NavLink to="/dashboard">Relatórios</NavLink>
              </NavItem>
              {(user?.role === 'Admin' || user?.role === 'Manager') && (
                <NavItem>
                  <NavLink to="/admin">Gerenciar</NavLink>
                </NavItem>
              )}
            </>
          )}
        </NavList>
      </NavBar>
    </HeaderContainer>
  );
};

export default Header;
