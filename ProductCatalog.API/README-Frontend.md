# 🛒 Product Catalog - Frontend Amazon Style

Um frontend moderno inspirado no design da Amazon para a API de catálogo de produtos, construído com React e estilização customizada.

## ✨ Características

### 🎨 Design Amazon-Style
- **Header** com logo, barra de pesquisa e menu do usuário
- **Navegação de categorias** horizontal responsiva
- **Cards de produtos** com hover effects e informações detalhadas
- **Filtros avançados** para busca personalizada
- **Paginação** intuitiva
- **Indicadores de estoque** com cores semafóricas
- **Layout responsivo** para mobile e desktop

### 🔍 Funcionalidades de Busca
- Pesquisa por nome do produto
- Filtro por categoria
- Filtro por faixa de preço (mín/máx)
- Filtro por marca
- Ordenação por:
  - Nome (A-Z / Z-A)
  - Preço (menor/maior)
  - Data de criação
  - Quantidade em estoque

### 📱 Interface Responsiva
- Design adaptativo para diferentes tamanhos de tela
- Menu de categorias com scroll horizontal em mobile
- Grid de produtos responsivo
- Filtros que se reorganizam em layout vertical em telas pequenas

## 🚀 Como Usar

### 1. Iniciar a API
```bash
cd ProductCatalog.API
dotnet run --urls="http://localhost:5000"
```

### 2. Acessar o Frontend
Abra seu navegador e acesse: **http://localhost:5000**

### 3. Navegar pelo Catálogo
- Use a barra de pesquisa para buscar produtos específicos
- Clique nas categorias para filtrar por tipo
- Ajuste os filtros de preço, marca e ordenação
- Navigate pelas páginas usando a paginação

## 🎯 Recursos Visuais

### Indicadores de Estoque
- 🟢 **Em Estoque**: Produtos com mais de 5 unidades
- 🟡 **Estoque Baixo**: Produtos com 1-5 unidades
- 🔴 **Fora de Estoque**: Produtos sem estoque

### Cores do Tema Amazon
- **Laranja Principal**: #FF9900 (botões e destaques)
- **Azul Escuro**: #232F3E (header principal)
- **Azul Médio**: #37475A (navegação secundária)
- **Cinza Claro**: #F3F3F3 (fundo da página)

### Ícones e Elementos
- Ícones da FontAwesome para uma experiência familiar
- Estrelas de avaliação (mockadas para demonstração)
- Efeitos de hover suaves nos cards
- Transições suaves entre estados

## 📊 Integração com API

O frontend consome os seguintes endpoints da API:

### Produtos
- `GET /api/products/paged` - Lista paginada de produtos com filtros
- `GET /api/products/{id}` - Detalhes de um produto específico

### Categorias
- `GET /api/categories` - Lista todas as categorias ativas

### Filtros Suportados
```javascript
{
  name: string,           // Nome do produto
  categoryId: number,     // ID da categoria
  minPrice: number,       // Preço mínimo
  maxPrice: number,       // Preço máximo
  brand: string,          // Marca
  sortBy: string,         // Campo de ordenação
  sortDirection: string,  // ASC ou DESC
  page: number,           // Página atual
  pageSize: number        // Itens por página
}
```

## 🔧 Tecnologias Utilizadas

- **React 18** - Framework JavaScript
- **CSS Customizado** - Estilização inspirada na Amazon
- **Axios** - Cliente HTTP para API calls
- **FontAwesome** - Biblioteca de ícones
- **Layout Responsivo** - CSS Grid e Flexbox

## 📋 Estrutura de Componentes

```
App
├── Header
│   ├── Logo
│   ├── SearchBar
│   └── UserMenu
├── CategoryNav
├── Filters
│   ├── PriceRange
│   ├── BrandFilter
│   └── SortOptions
├── ProductGrid
│   └── ProductCard[]
│       ├── ProductImage
│       ├── ProductInfo
│       ├── PriceDisplay
│       ├── StockBadge
│       └── AddToCartButton
└── Pagination
```

## 🎮 Interações

### Pesquisa
- Digite na barra de pesquisa e pressione Enter
- Ou clique no botão de pesquisa (🔍)

### Filtros
- Selecione categorias na navegação horizontal
- Ajuste filtros de preço e marca
- Clique em "Aplicar Filtros" para executar

### Navegação
- Use a paginação para navegar entre páginas
- A navegação preserva os filtros aplicados

## 🔮 Futuras Melhorias

- [ ] **Autenticação** - Login/logout de usuários
- [ ] **Carrinho de Compras** - Funcionalidade completa
- [ ] **Wishlist** - Lista de desejos
- [ ] **Avaliações** - Sistema de reviews reais
- [ ] **Zoom de Imagens** - Visualização ampliada
- [ ] **Comparação** - Comparar produtos
- [ ] **Histórico** - Produtos visualizados recentemente
- [ ] **PWA** - Progressive Web App features

## 🐛 Tratamento de Erros

O frontend inclui tratamento robusto de erros:
- Mensagens de erro amigáveis
- Fallback para imagens quebradas
- Loading states durante requisições
- Validação de conectividade com API

## 🎨 Customização

Para personalizar o tema, edite as variáveis CSS no início do arquivo `index.html`:

```css
:root {
  --amazon-orange: #FF9900;
  --amazon-orange-dark: #E47911;
  --amazon-dark-blue: #232F3E;
  --amazon-light-blue: #37475A;
  --amazon-light-gray: #F3F3F3;
  --amazon-dark-gray: #565959;
}
```

---

**Desenvolvido com ❤️ para demonstrar integração frontend-backend moderna**
