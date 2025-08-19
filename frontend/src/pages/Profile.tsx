import React from 'react';
import styled from 'styled-components';

const Container = styled.div`
  max-width: 1200px;
  margin: 0 auto;
  padding: 2rem 1rem;
`;

const Title = styled.h1`
  font-size: 2rem;
  font-weight: 700;
  color: var(--text-color);
  margin-bottom: 2rem;
`;

const Profile: React.FC = () => {
  return (
    <Container>
      <Title>Perfil do Usuário</Title>
      <p>Página de perfil em desenvolvimento...</p>
    </Container>
  );
};

export default Profile;
