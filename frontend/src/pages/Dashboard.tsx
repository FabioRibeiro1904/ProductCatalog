import React from 'react';
import styled from 'styled-components';
import { Link } from 'react-router-dom';
import { 
  FiTag, 
  FiUsers, 
  FiPlus,
  FiSettings,
  FiEye
} from 'react-icons/fi';
import { useAuth } from '../contexts/AuthContext';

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

const StatsGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
  gap: 1.5rem;
  margin-bottom: 3rem;
`;

const StatCard = styled.div`
  background: white;
  padding: 1.5rem;
  border-radius: var(--border-radius);
  box-shadow: var(--shadow);
  border-left: 4px solid var(--primary-color);
`;

const StatIcon = styled.div`
  display: flex;
  align-items: center;
  justify-content: center;
  width: 3rem;
  height: 3rem;
  background: var(--primary-color);
  color: white;
  border-radius: 50%;
  margin-bottom: 1rem;
`;

const StatValue = styled.div`
  font-size: 2rem;
  font-weight: bold;
  color: var(--text-color);
  margin-bottom: 0.5rem;
`;

const StatLabel = styled.div`
  font-size: 0.9rem;
  color: var(--text-secondary);
`;

const ActionsSection = styled.div`
  margin-bottom: 3rem;
`;

const SectionTitle = styled.h2`
  font-size: 1.5rem;
  font-weight: 600;
  color: var(--text-color);
  margin-bottom: 1.5rem;
`;

const ActionsGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 1rem;
`;

const ActionCard = styled(Link)`
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 2rem 1rem;
  background: white;
  border-radius: var(--border-radius);
  box-shadow: var(--shadow);
  text-decoration: none;
  color: var(--text-color);
  transition: var(--transition);
  border: 2px solid transparent;
  
  &:hover {
    transform: translateY(-2px);
    box-shadow: 0 8px 25px rgba(0, 0, 0, 0.1);
    border-color: var(--primary-color);
    color: var(--primary-color);
  }
`;

const ActionIcon = styled.div`
  display: flex;
  align-items: center;
  justify-content: center;
  width: 4rem;
  height: 4rem;
  background: var(--hover-color);
  color: var(--primary-color);
  border-radius: 50%;
  margin-bottom: 1rem;
  transition: var(--transition);
  
  ${ActionCard}:hover & {
    background: var(--primary-color);
    color: white;
  }
`;

const ActionTitle = styled.h3`
  font-size: 1rem;
  font-weight: 600;
  margin-bottom: 0.5rem;
  text-align: center;
`;

const ActionDescription = styled.p`
  font-size: 0.9rem;
  color: var(--text-secondary);
  text-align: center;
  line-height: 1.4;
`;

const WelcomeCard = styled.div`
  background: linear-gradient(135deg, var(--primary-color), var(--primary-dark));
  color: white;
  padding: 2rem;
  border-radius: var(--border-radius);
  margin-bottom: 3rem;
`;

const WelcomeTitle = styled.h2`
  font-size: 1.5rem;
  font-weight: 600;
  margin-bottom: 0.5rem;
`;

const WelcomeText = styled.p`
  opacity: 0.9;
  line-height: 1.6;
`;

const Dashboard: React.FC = () => {
  const { user, isAdmin, isManager } = useAuth();

  return (
    <Container>
      <Header>
        <Title>Dashboard</Title>
        <Subtitle>Bem-vindo ao seu painel de controle</Subtitle>
      </Header>

      <WelcomeCard>
        <WelcomeTitle>Olá, {user?.username}! 👋</WelcomeTitle>
        <WelcomeText>
          Você está logado como <strong>{user?.role}</strong>. 
          {isManager || isAdmin 
            ? ' Você tem acesso ao painel administrativo para gerenciar produtos e categorias.'
            : ' Explore nosso catálogo de produtos e navegue pelas categorias.'
          }
        </WelcomeText>
      </WelcomeCard>

      <ActionsSection>
        <SectionTitle>Ações Rápidas</SectionTitle>
        <ActionsGrid>
          <ActionCard to="/products">
            <ActionIcon>
              <FiEye size={24} />
            </ActionIcon>
            <ActionTitle>Ver Produtos</ActionTitle>
            <ActionDescription>Navegue pelo catálogo completo de produtos</ActionDescription>
          </ActionCard>

          <ActionCard to="/categories">
            <ActionIcon>
              <FiTag size={24} />
            </ActionIcon>
            <ActionTitle>Ver Categorias</ActionTitle>
            <ActionDescription>Explore as categorias disponíveis</ActionDescription>
          </ActionCard>

          {(isManager || isAdmin) && (
            <>
              <ActionCard to="/admin">
                <ActionIcon>
                  <FiSettings size={24} />
                </ActionIcon>
                <ActionTitle>Painel Admin</ActionTitle>
                <ActionDescription>Gerencie produtos e categorias</ActionDescription>
              </ActionCard>

              <ActionCard to="/admin/products/new">
                <ActionIcon>
                  <FiPlus size={24} />
                </ActionIcon>
                <ActionTitle>Novo Produto</ActionTitle>
                <ActionDescription>Adicione um novo produto ao catálogo</ActionDescription>
              </ActionCard>

              <ActionCard to="/admin/categories/new">
                <ActionIcon>
                  <FiPlus size={24} />
                </ActionIcon>
                <ActionTitle>Nova Categoria</ActionTitle>
                <ActionDescription>Crie uma nova categoria</ActionDescription>
              </ActionCard>
            </>
          )}

          <ActionCard to="/profile">
            <ActionIcon>
              <FiUsers size={24} />
            </ActionIcon>
            <ActionTitle>Meu Perfil</ActionTitle>
            <ActionDescription>Visualize e edite suas informações</ActionDescription>
          </ActionCard>
        </ActionsGrid>
      </ActionsSection>
    </Container>
  );
};

export default Dashboard;
