#!/bin/bash

# Product Catalog API - Seed Data Script
# Popula o banco de dados com dados de exemplo

BASE_URL="http://localhost:5000/api"

echo "🌱 Iniciando processo de seed data..."

# Step 1: Login to get JWT token
echo "🔐 Fazendo login..."
LOGIN_RESPONSE=$(curl -s -X POST "$BASE_URL/auth/login" \
  -H "Content-Type: application/json" \
  -d '{
    "username": "admin",
    "password": "Admin123!"
  }')

TOKEN=$(echo $LOGIN_RESPONSE | grep -o '"token":"[^"]*"' | cut -d'"' -f4)

if [ -z "$TOKEN" ]; then
    echo "❌ Erro: Não foi possível obter o token de autenticação"
    echo "Response: $LOGIN_RESPONSE"
    exit 1
fi

echo "✅ Token obtido com sucesso!"

# Step 2: Create Categories
echo "📁 Criando categorias..."

# Electronics
curl -s -X POST "$BASE_URL/categories" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $TOKEN" \
  -d '{
    "name": "Eletrônicos",
    "description": "Produtos eletrônicos em geral",
    "imageUrl": "https://images.unsplash.com/photo-1468495244123-6c6c332eeece?w=300"
  }' > /dev/null

# Smartphones
curl -s -X POST "$BASE_URL/categories" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $TOKEN" \
  -d '{
    "name": "Smartphones",
    "description": "Telefones celulares e acessórios",
    "parentCategoryId": 1,
    "imageUrl": "https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=300"
  }' > /dev/null

# Laptops
curl -s -X POST "$BASE_URL/categories" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $TOKEN" \
  -d '{
    "name": "Laptops",
    "description": "Notebooks e ultrabooks",
    "parentCategoryId": 1,
    "imageUrl": "https://images.unsplash.com/photo-1496181133206-80ce9b88a853?w=300"
  }' > /dev/null

# Gaming
curl -s -X POST "$BASE_URL/categories" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $TOKEN" \
  -d '{
    "name": "Gaming",
    "description": "Consoles, jogos e acessórios para gamers",
    "parentCategoryId": 1,
    "imageUrl": "https://images.unsplash.com/photo-1493711662062-fa541adb3fc8?w=300"
  }' > /dev/null

# Casa e Jardim
curl -s -X POST "$BASE_URL/categories" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $TOKEN" \
  -d '{
    "name": "Casa e Jardim",
    "description": "Produtos para casa e jardim",
    "imageUrl": "https://images.unsplash.com/photo-1586023492125-27b2c045efd7?w=300"
  }' > /dev/null

echo "✅ Categorias criadas!"

# Step 3: Create Products
echo "📦 Criando produtos..."

# Smartphones
curl -s -X POST "$BASE_URL/products" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $TOKEN" \
  -d '{
    "name": "iPhone 15 Pro",
    "description": "Smartphone Apple iPhone 15 Pro 128GB Space Black com câmera tripla de 48MP, chip A17 Pro e tela Super Retina XDR de 6,1 polegadas.",
    "price": 7999.99,
    "stockQuantity": 25,
    "sku": "IPH15P128",
    "categoryId": 2,
    "brand": "Apple",
    "weight": 0.187,
    "dimensions": "146.6 x 70.6 x 8.25 mm",
    "imageUrl": "https://images.unsplash.com/photo-1592750475338-74b7b21085ab?w=400"
  }' > /dev/null

curl -s -X POST "$BASE_URL/products" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $TOKEN" \
  -d '{
    "name": "Samsung Galaxy S24 Ultra",
    "description": "Smartphone Samsung Galaxy S24 Ultra 256GB Phantom Black com S Pen integrada, câmera de 200MP e tela Dynamic AMOLED 2X de 6,8 polegadas.",
    "price": 6499.99,
    "stockQuantity": 30,
    "sku": "SGS24U256",
    "categoryId": 2,
    "brand": "Samsung",
    "weight": 0.232,
    "dimensions": "162.3 x 79.0 x 8.6 mm",
    "imageUrl": "https://images.unsplash.com/photo-1610945265064-0e34e5519bbf?w=400"
  }' > /dev/null

curl -s -X POST "$BASE_URL/products" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $TOKEN" \
  -d '{
    "name": "Google Pixel 8 Pro",
    "description": "Smartphone Google Pixel 8 Pro 128GB Obsidian com chip Google Tensor G3, câmera tripla de 50MP e inteligência artificial avançada.",
    "price": 4299.99,
    "stockQuantity": 20,
    "sku": "GPX8P128",
    "categoryId": 2,
    "brand": "Google",
    "weight": 0.213,
    "dimensions": "162.6 x 76.5 x 8.8 mm",
    "imageUrl": "https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=400"
  }' > /dev/null

# Laptops
curl -s -X POST "$BASE_URL/products" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $TOKEN" \
  -d '{
    "name": "MacBook Air M3",
    "description": "Laptop Apple MacBook Air 13 polegadas com chip M3, 16GB RAM, 512GB SSD, tela Liquid Retina e até 18 horas de bateria.",
    "price": 9999.99,
    "stockQuantity": 15,
    "sku": "MBAM3512",
    "categoryId": 3,
    "brand": "Apple",
    "weight": 1.24,
    "dimensions": "30.41 x 21.5 x 1.13 cm",
    "imageUrl": "https://images.unsplash.com/photo-1517336714731-489689fd1ca8?w=400"
  }' > /dev/null

curl -s -X POST "$BASE_URL/products" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $TOKEN" \
  -d '{
    "name": "Dell XPS 13",
    "description": "Ultrabook Dell XPS 13 com processador Intel Core i7, 16GB RAM, 1TB SSD, tela InfinityEdge 4K e design premium em alumínio.",
    "price": 7499.99,
    "stockQuantity": 12,
    "sku": "DXPS13I7",
    "categoryId": 3,
    "brand": "Dell",
    "weight": 1.23,
    "dimensions": "29.6 x 19.9 x 1.47 cm",
    "imageUrl": "https://images.unsplash.com/photo-1496181133206-80ce9b88a853?w=400"
  }' > /dev/null

curl -s -X POST "$BASE_URL/products" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $TOKEN" \
  -d '{
    "name": "Lenovo ThinkPad X1 Carbon",
    "description": "Notebook empresarial Lenovo ThinkPad X1 Carbon Gen 11 com Intel Core i7, 32GB RAM, 1TB SSD e certificação militar MIL-STD.",
    "price": 8999.99,
    "stockQuantity": 8,
    "sku": "LTX1C11",
    "categoryId": 3,
    "brand": "Lenovo",
    "weight": 1.12,
    "dimensions": "31.5 x 22.15 x 1.49 cm",
    "imageUrl": "https://images.unsplash.com/photo-1541807084-5c52b6b3adef?w=400"
  }' > /dev/null

# Gaming
curl -s -X POST "$BASE_URL/products" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $TOKEN" \
  -d '{
    "name": "PlayStation 5",
    "description": "Console Sony PlayStation 5 com SSD ultra-rápido, suporte a 4K/120fps, ray tracing e controle DualSense com feedback háptico.",
    "price": 3999.99,
    "stockQuantity": 5,
    "sku": "PS5825GB",
    "categoryId": 4,
    "brand": "Sony",
    "weight": 4.5,
    "dimensions": "39.0 x 10.4 x 26.0 cm",
    "imageUrl": "https://images.unsplash.com/photo-1606813907291-d86efa9b94db?w=400"
  }' > /dev/null

curl -s -X POST "$BASE_URL/products" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $TOKEN" \
  -d '{
    "name": "Xbox Series X",
    "description": "Console Microsoft Xbox Series X com 1TB SSD, processamento 4K nativo, 120fps, ray tracing e retrocompatibilidade com milhares de jogos.",
    "price": 3699.99,
    "stockQuantity": 7,
    "sku": "XSX1TB",
    "categoryId": 4,
    "brand": "Microsoft",
    "weight": 4.45,
    "dimensions": "30.1 x 15.1 x 15.1 cm",
    "imageUrl": "https://images.unsplash.com/photo-1621259182978-fbf93132d53d?w=400"
  }' > /dev/null

curl -s -X POST "$BASE_URL/products" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $TOKEN" \
  -d '{
    "name": "Nintendo Switch OLED",
    "description": "Console Nintendo Switch OLED com tela OLED de 7 polegadas, 64GB de armazenamento interno, dock com porta LAN e kickstand ajustável.",
    "price": 2199.99,
    "stockQuantity": 18,
    "sku": "NSWOLED64",
    "categoryId": 4,
    "brand": "Nintendo",
    "weight": 0.42,
    "dimensions": "24.2 x 10.7 x 1.39 cm",
    "imageUrl": "https://images.unsplash.com/photo-1578662996442-48f60103fc96?w=400"
  }' > /dev/null

# Casa e Jardim
curl -s -X POST "$BASE_URL/products" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $TOKEN" \
  -d '{
    "name": "Echo Dot (5ª geração)",
    "description": "Smart speaker Amazon Echo Dot com Alexa, som mais rico e nítido, controle de casa inteligente e design compacto.",
    "price": 299.99,
    "stockQuantity": 50,
    "sku": "ECHODOT5",
    "categoryId": 5,
    "brand": "Amazon",
    "weight": 0.304,
    "dimensions": "10.0 x 10.0 x 8.9 cm",
    "imageUrl": "https://images.unsplash.com/photo-1543512214-318c7553f230?w=400"
  }' > /dev/null

curl -s -X POST "$BASE_URL/products" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $TOKEN" \
  -d '{
    "name": "Philips Hue Starter Kit",
    "description": "Kit inicial Philips Hue com 3 lâmpadas LED inteligentes E27, bridge e controle via app. Milhões de cores e tons de branco.",
    "price": 899.99,
    "stockQuantity": 25,
    "sku": "PHUE3KIT",
    "categoryId": 5,
    "brand": "Philips",
    "weight": 1.2,
    "dimensions": "25.0 x 20.0 x 15.0 cm",
    "imageUrl": "https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=400"
  }' > /dev/null

# Produtos com estoque baixo para testar filtros
curl -s -X POST "$BASE_URL/products" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $TOKEN" \
  -d '{
    "name": "iPad Pro 12.9",
    "description": "Tablet Apple iPad Pro 12.9 polegadas com chip M2, 128GB, tela Liquid Retina XDR e compatibilidade com Apple Pencil.",
    "price": 6799.99,
    "stockQuantity": 3,
    "sku": "IPADP129",
    "categoryId": 1,
    "brand": "Apple",
    "weight": 0.682,
    "dimensions": "28.1 x 21.5 x 0.64 cm",
    "imageUrl": "https://images.unsplash.com/photo-1544244015-0df4b3ffc6b0?w=400"
  }' > /dev/null

# Produto sem estoque
curl -s -X POST "$BASE_URL/products" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $TOKEN" \
  -d '{
    "name": "Surface Pro 9",
    "description": "Tablet Microsoft Surface Pro 9 com Intel Core i7, 16GB RAM, 512GB SSD, tela PixelSense de 13 polegadas e Type Cover inclusa.",
    "price": 8499.99,
    "stockQuantity": 0,
    "sku": "SURFP9I7",
    "categoryId": 1,
    "brand": "Microsoft",
    "weight": 0.879,
    "dimensions": "28.7 x 20.9 x 0.93 cm",
    "imageUrl": "https://images.unsplash.com/photo-1593642702821-c8da6771f0c6?w=400"
  }' > /dev/null

echo "✅ Produtos criados!"

echo ""
echo "🎉 Seed data concluído com sucesso!"
echo "📊 Dados criados:"
echo "   • 5 Categorias"
echo "   • 13 Produtos"
echo ""
echo "🌐 Acesse o frontend em: http://localhost:5000"
echo "📋 Swagger UI em: http://localhost:5000/swagger"
echo ""
