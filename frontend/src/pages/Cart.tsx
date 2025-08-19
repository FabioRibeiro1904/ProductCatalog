import React from 'react';
import styled from 'styled-components';
import { useCart } from '../contexts/CartContext';
import { FiTrash2, FiPlus, FiMinus } from 'react-icons/fi';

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

const CartContainer = styled.div`
  display: grid;
  grid-template-columns: 1fr 300px;
  gap: 2rem;
  
  @media (max-width: 768px) {
    grid-template-columns: 1fr;
  }
`;

const CartItems = styled.div`
  background: white;
  border-radius: var(--border-radius);
  padding: 1.5rem;
  box-shadow: var(--shadow);
`;

const CartItem = styled.div`
  display: flex;
  align-items: center;
  gap: 1rem;
  padding: 1rem 0;
  border-bottom: 1px solid var(--border-color);
  
  &:last-child {
    border-bottom: none;
  }
`;

const ItemImage = styled.div`
  width: 80px;
  height: 80px;
  background: var(--hover-color);
  border-radius: var(--border-radius);
  display: flex;
  align-items: center;
  justify-content: center;
  color: var(--text-secondary);
  font-size: 0.8rem;
`;

const ItemInfo = styled.div`
  flex: 1;
`;

const ItemName = styled.h3`
  font-size: 1.1rem;
  font-weight: 600;
  margin-bottom: 0.5rem;
  color: var(--text-color);
`;

const ItemPrice = styled.div`
  font-size: 1rem;
  font-weight: 600;
  color: var(--primary-color);
  margin-bottom: 0.5rem;
`;

const QuantityControls = styled.div`
  display: flex;
  align-items: center;
  gap: 0.5rem;
`;

const QuantityButton = styled.button`
  width: 32px;
  height: 32px;
  border: 1px solid var(--border-color);
  background: white;
  border-radius: var(--border-radius);
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: var(--transition);
  
  &:hover {
    background: var(--hover-color);
  }
`;

const QuantityInput = styled.input`
  width: 60px;
  text-align: center;
  padding: 0.5rem;
  border: 1px solid var(--border-color);
  border-radius: var(--border-radius);
`;

const RemoveButton = styled.button`
  color: var(--error-color);
  padding: 0.5rem;
  border-radius: var(--border-radius);
  transition: var(--transition);
  
  &:hover {
    background: #fef2f2;
  }
`;

const Summary = styled.div`
  background: white;
  border-radius: var(--border-radius);
  padding: 1.5rem;
  box-shadow: var(--shadow);
  height: fit-content;
`;

const SummaryTitle = styled.h3`
  font-size: 1.25rem;
  font-weight: 600;
  margin-bottom: 1rem;
  color: var(--text-color);
`;

const SummaryRow = styled.div`
  display: flex;
  justify-content: space-between;
  margin-bottom: 0.5rem;
  color: var(--text-secondary);
`;

const TotalRow = styled(SummaryRow)`
  font-size: 1.1rem;
  font-weight: 600;
  color: var(--text-color);
  padding-top: 1rem;
  border-top: 1px solid var(--border-color);
  margin-top: 1rem;
`;

const CheckoutButton = styled.button`
  width: 100%;
  background-color: var(--primary-color);
  color: white;
  padding: 1rem;
  border-radius: var(--border-radius);
  font-size: 1.1rem;
  font-weight: 600;
  margin-top: 1rem;
  transition: var(--transition);
  
  &:hover {
    background-color: var(--primary-dark);
  }
`;

const EmptyCart = styled.div`
  text-align: center;
  padding: 4rem 2rem;
  color: var(--text-secondary);
`;

const Cart: React.FC = () => {
  const { cart, removeFromCart, updateQuantity, clearCart } = useCart();
  
  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL'
    }).format(price);
  };

  const handleQuantityChange = (productId: number, newQuantity: number) => {
    if (newQuantity < 1) return;
    updateQuantity(productId, newQuantity);
  };

  if (cart.items.length === 0) {
    return (
      <Container>
        <Title>Carrinho de Compras</Title>
        <EmptyCart>
          <h3>Seu carrinho está vazio</h3>
          <p>Adicione alguns produtos para começar</p>
        </EmptyCart>
      </Container>
    );
  }

  return (
    <Container>
      <Title>Carrinho de Compras</Title>
      
      <CartContainer>
        <CartItems>
          {cart.items.map(item => (
            <CartItem key={item.product.id}>
              <ItemImage>
                Sem imagem
              </ItemImage>
              
              <ItemInfo>
                <ItemName>{item.product.name}</ItemName>
                <ItemPrice>{formatPrice(item.product.price)}</ItemPrice>
                
                <QuantityControls>
                  <QuantityButton
                    onClick={() => handleQuantityChange(item.product.id, item.quantity - 1)}
                  >
                    <FiMinus size={16} />
                  </QuantityButton>
                  
                  <QuantityInput
                    type="number"
                    value={item.quantity}
                    onChange={(e) => handleQuantityChange(item.product.id, parseInt(e.target.value) || 1)}
                    min="1"
                    max={item.product.stock}
                  />
                  
                  <QuantityButton
                    onClick={() => handleQuantityChange(item.product.id, item.quantity + 1)}
                    disabled={item.quantity >= item.product.stock}
                  >
                    <FiPlus size={16} />
                  </QuantityButton>
                </QuantityControls>
              </ItemInfo>
              
              <RemoveButton onClick={() => removeFromCart(item.product.id)}>
                <FiTrash2 size={20} />
              </RemoveButton>
            </CartItem>
          ))}
        </CartItems>
        
        <Summary>
          <SummaryTitle>Resumo do Pedido</SummaryTitle>
          
          <SummaryRow>
            <span>Subtotal ({cart.itemCount} itens)</span>
            <span>{formatPrice(cart.total)}</span>
          </SummaryRow>
          
          <SummaryRow>
            <span>Frete</span>
            <span>Grátis</span>
          </SummaryRow>
          
          <TotalRow>
            <span>Total</span>
            <span>{formatPrice(cart.total)}</span>
          </TotalRow>
          
          <CheckoutButton>
            Finalizar Compra
          </CheckoutButton>
          
          <CheckoutButton 
            style={{ backgroundColor: 'var(--error-color)', marginTop: '0.5rem' }}
            onClick={clearCart}
          >
            Limpar Carrinho
          </CheckoutButton>
        </Summary>
      </CartContainer>
    </Container>
  );
};

export default Cart;
