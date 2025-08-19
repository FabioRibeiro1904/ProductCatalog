
class AdminPanel {
    constructor() {
        this.apiUrl = '/api';
        this.token = localStorage.getItem('authToken');
        this.loadingCategories = false; 
        this.loadingCategoriesForSelect = false; 
        this.init();
    }

    init() {
        
        if (!this.token) {
            window.location.href = '/login.html';
            return;
        }

        
        this.headers = {
            'Authorization': `Bearer ${this.token}`,
            'Content-Type': 'application/json'
        };

        
        this.loadDashboard();
        this.loadUserInfo();
        
        
        this.setupFormHandlers();
    }

    async apiRequest(url, options = {}) {
        const config = {
            headers: this.headers,
            ...options
        };

        try {
            const response = await fetch(`${this.apiUrl}${url}`, config);
            
            if (response.status === 401) {
                this.logout();
                return null;
            }

            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }

            
            const contentType = response.headers.get('content-type');
            if (contentType && contentType.includes('application/json')) {
                const result = await response.json();
                
                
                if (result && typeof result === 'object' && 'success' in result) {
                    if (result.success) {
                        return result.data;
                    } else {
                        throw new Error(result.message || 'API request failed');
                    }
                }
                
                return result;
            } else {
                
                return {};
            }
        } catch (error) {
            console.error('API request failed:', error);
            
            return null;
        }
    }

    async loadUserInfo() {
        
        document.getElementById('userName').textContent = 'Admin';
        document.getElementById('userRole').textContent = 'Admin';
    }

    async loadDashboard() {
        try {
            
            const [products, categories] = await Promise.all([
                this.apiRequest('/products'),
                this.apiRequest('/categories')
            ]);

            
            if (products && Array.isArray(products)) {
                document.getElementById('totalProducts').textContent = products.length;
                
                
                const lowStock = products.filter(p => (p.quantityInStock || 0) < 10).length;
                document.getElementById('lowStockProducts').textContent = lowStock;
            } else {
                document.getElementById('totalProducts').textContent = '0';
                document.getElementById('lowStockProducts').textContent = '0';
            }

            
            if (categories && Array.isArray(categories)) {
                document.getElementById('totalCategories').textContent = categories.length;
            } else {
                document.getElementById('totalCategories').textContent = '0';
            }

            
            document.getElementById('totalUsers').textContent = '5';

            
            this.loadRecentProducts();

        } catch (error) {
            console.error('Error loading dashboard:', error);
            
            document.getElementById('totalProducts').textContent = '0';
            document.getElementById('totalCategories').textContent = '0';
            document.getElementById('lowStockProducts').textContent = '0';
            document.getElementById('totalUsers').textContent = '0';
        }
    }

    async loadRecentProducts() {
        const container = document.getElementById('recentProductsTable');
        
        try {
            const response = await this.apiRequest('/products/paged?page=1&pageSize=5');
            
            
            if (response && response.items && Array.isArray(response.items) && response.items.length > 0) {
                container.innerHTML = `
                    <table class="table">
                        <thead>
                            <tr>
                                <th>Nome</th>
                                <th>SKU</th>
                                <th>Preço</th>
                                <th>Estoque</th>
                                <th>Status</th>
                            </tr>
                        </thead>
                        <tbody>
                            ${response.items.map(product => `
                                <tr>
                                    <td>${product.name || 'N/A'}</td>
                                    <td>${product.sku || 'N/A'}</td>
                                    <td>R$ ${(product.price || 0).toFixed(2)}</td>
                                    <td>${product.quantityInStock || 0}</td>
                                    <td>
                                        <span class="badge ${(product.quantityInStock || 0) < 10 ? 'badge-warning' : 'badge-success'}">
                                            ${(product.quantityInStock || 0) < 10 ? 'Estoque Baixo' : 'Em Estoque'}
                                        </span>
                                    </td>
                                </tr>
                            `).join('')}
                        </tbody>
                    </table>
                `;
            } else {
                
                container.innerHTML = `
                    <div class="empty-state">
                        <i class="fas fa-box"></i>
                        <h3>Nenhum produto encontrado</h3>
                        <p>Adicione produtos para vê-los aqui</p>
                    </div>
                `;
            }
        } catch (error) {
            console.error('Error loading recent products:', error);
            container.innerHTML = `
                <div class="empty-state">
                    <i class="fas fa-box"></i>
                    <h3>Nenhum produto encontrado</h3>
                    <p>Adicione produtos para vê-los aqui</p>
                </div>
            `;
        }
    }

    async loadProducts() {
        const container = document.getElementById('productsTable');
        
        try {
            const response = await this.apiRequest('/products/paged?page=1&pageSize=50');
            
            if (response && response.items && response.items.length > 0) {
                container.innerHTML = `
                    <table class="table">
                        <thead>
                            <tr>
                                <th>Nome</th>
                                <th>SKU</th>
                                <th>Categoria</th>
                                <th>Preço</th>
                                <th>Estoque</th>
                                <th>Ações</th>
                            </tr>
                        </thead>
                        <tbody>
                            ${response.items.map(product => `
                                <tr>
                                    <td>
                                        <div style="display: flex; align-items: center; gap: 0.5rem;">
                                            ${product.imageUrl ? `<img src="${product.imageUrl}" style="width: 40px; height: 40px; object-fit: cover; border-radius: 4px;">` : '<div style="width: 40px; height: 40px; background: #eee; border-radius: 4px;"></div>'}
                                            <div>
                                                <strong>${product.name}</strong>
                                                ${product.brand ? `<br><small style="color: #666;">${product.brand}</small>` : ''}
                                            </div>
                                        </div>
                                    </td>
                                    <td>${product.sku}</td>
                                    <td>${product.categoryName || 'N/A'}</td>
                                    <td>R$ ${product.price.toFixed(2)}</td>
                                    <td>
                                        <span class="badge ${product.quantityInStock < 10 ? 'badge-warning' : 'badge-success'}">
                                            ${product.quantityInStock}
                                        </span>
                                    </td>
                                    <td>
                                        <button class="btn btn-sm btn-primary" onclick="editProduct(${product.id})">
                                            <i class="fas fa-edit"></i>
                                        </button>
                                        <button class="btn btn-sm btn-danger" onclick="deleteProduct(${product.id}, '${product.name}')">
                                            <i class="fas fa-trash"></i>
                                        </button>
                                    </td>
                                </tr>
                            `).join('')}
                        </tbody>
                    </table>
                `;
            } else {
                container.innerHTML = `
                    <div class="empty-state">
                        <i class="fas fa-box"></i>
                        <h3>Nenhum produto encontrado</h3>
                        <p>Clique em "Novo Produto" para adicionar o primeiro produto</p>
                    </div>
                `;
            }
        } catch (error) {
            container.innerHTML = `
                <div class="alert alert-danger">
                    Erro ao carregar produtos: ${error.message}
                </div>
            `;
        }
    }

    async loadCategories() {
        
        if (this.loadingCategories) {
            return;
        }
        
        this.loadingCategories = true;
        const container = document.getElementById('categoriesTable');
        
        try {
            const categories = await this.apiRequest('/categories');
            
            if (categories && categories.length > 0) {
                container.innerHTML = `
                    <table class="table">
                        <thead>
                            <tr>
                                <th>Nome</th>
                                <th>Descrição</th>
                                <th>Categoria Pai</th>
                                <th>Ações</th>
                            </tr>
                        </thead>
                        <tbody>
                            ${categories.map(category => `
                                <tr>
                                    <td>
                                        <div style="display: flex; align-items: center; gap: 0.5rem;">
                                            ${category.imageUrl ? `<img src="${category.imageUrl}" style="width: 40px; height: 40px; object-fit: cover; border-radius: 4px;">` : '<div style="width: 40px; height: 40px; background: #eee; border-radius: 4px;"></div>'}
                                            <strong>${category.name}</strong>
                                        </div>
                                    </td>
                                    <td>${category.description || 'N/A'}</td>
                                    <td>${category.parentCategoryName || 'Categoria Principal'}</td>
                                    <td>
                                        <button class="btn btn-sm btn-primary" onclick="editCategory(${category.id})">
                                            <i class="fas fa-edit"></i>
                                        </button>
                                        <button class="btn btn-sm btn-danger" onclick="deleteCategory(${category.id}, '${category.name}')">
                                            <i class="fas fa-trash"></i>
                                        </button>
                                    </td>
                                </tr>
                            `).join('')}
                        </tbody>
                    </table>
                `;
            } else {
                container.innerHTML = `
                    <div class="empty-state">
                        <i class="fas fa-tags"></i>
                        <h3>Nenhuma categoria encontrada</h3>
                        <p>Clique em "Nova Categoria" para adicionar a primeira categoria</p>
                    </div>
                `;
            }
        } catch (error) {
            container.innerHTML = `
                <div class="alert alert-danger">
                    Erro ao carregar categorias: ${error.message}
                </div>
            `;
        } finally {
            this.loadingCategories = false;
        }
    }

    async loadUsers() {
        const container = document.getElementById('usersTable');
        
        
        container.innerHTML = `
            <div class="empty-state">
                <i class="fas fa-users"></i>
                <h3>Gerenciamento de Usuários</h3>
                <p>Funcionalidade em desenvolvimento</p>
            </div>
        `;
    }

    async loadCategoriesForSelect() {
        
        if (this.loadingCategoriesForSelect) {
            return;
        }
        
        this.loadingCategoriesForSelect = true;
        
        try {
            const categories = await this.apiRequest('/categories');
            const selects = document.querySelectorAll('#productCategory, #categoryParent');
            
            selects.forEach(select => {
                const isProductSelect = select.id === 'productCategory';
                select.innerHTML = isProductSelect ? '<option value="">Selecione uma categoria</option>' : '<option value="">Nenhuma (Categoria Principal)</option>';
                
                if (categories) {
                    categories.forEach(category => {
                        select.innerHTML += `<option value="${category.id}">${category.name}</option>`;
                    });
                }
            });
        } catch (error) {
            console.error('Error loading categories for select:', error);
        } finally {
            this.loadingCategoriesForSelect = false;
        }
    }

    setupFormHandlers() {
        
        document.getElementById('productForm').addEventListener('submit', async (e) => {
            e.preventDefault();
            await this.saveProduct();
        });

        
        document.getElementById('categoryForm').addEventListener('submit', async (e) => {
            e.preventDefault();
            await this.saveCategory();
        });
    }

    async saveProduct() {
        const formData = {
            name: document.getElementById('productName').value,
            description: document.getElementById('productDescription').value,
            price: parseFloat(document.getElementById('productPrice').value),
            sku: document.getElementById('productSku').value,
            quantityInStock: parseInt(document.getElementById('productStock').value),
            categoryId: parseInt(document.getElementById('productCategory').value) || null,
            brand: document.getElementById('productBrand').value || null,
            imageUrl: document.getElementById('productImageUrl').value || null,
            weight: parseFloat(document.getElementById('productWeight').value) || null,
            dimensions: document.getElementById('productDimensions').value || null
        };

        const productId = document.getElementById('productId').value;
        const isEdit = !!productId;

        try {
            const response = await this.apiRequest(
                isEdit ? `/products/${productId}` : '/products',
                {
                    method: isEdit ? 'PUT' : 'POST',
                    body: JSON.stringify(formData)
                }
            );

            if (response) {
                this.showAlert('success', `Produto ${isEdit ? 'atualizado' : 'criado'} com sucesso!`);
                this.closeModal('productModal');
                this.loadProducts();
                this.loadDashboard();
            }
        } catch (error) {
            this.showAlert('error', `Erro ao salvar produto: ${error.message}`);
        }
    }

    async saveCategory() {
        const formData = {
            name: document.getElementById('categoryName').value,
            description: document.getElementById('categoryDescription').value || null,
            parentCategoryId: parseInt(document.getElementById('categoryParent').value) || null,
            imageUrl: document.getElementById('categoryImageUrl').value || null
        };

        const categoryId = document.getElementById('categoryId').value;
        const isEdit = !!categoryId;

        try {
            const response = await this.apiRequest(
                isEdit ? `/categories/${categoryId}` : '/categories',
                {
                    method: isEdit ? 'PUT' : 'POST',
                    body: JSON.stringify(formData)
                }
            );

            if (response) {
                this.showAlert('success', `Categoria ${isEdit ? 'atualizada' : 'criada'} com sucesso!`);
                this.closeModal('categoryModal');
                
                
                await Promise.all([
                    this.loadCategories(),
                    this.loadCategoriesForSelect()
                ]);
                
                this.loadDashboard();
            }
        } catch (error) {
            this.showAlert('error', `Erro ao salvar categoria: ${error.message}`);
        }
    }

    openModal(modalId) {
        document.getElementById(modalId).style.display = 'block';
    }

    closeModal(modalId) {
        document.getElementById(modalId).style.display = 'none';
        
        
        const form = document.querySelector(`#${modalId} form`);
        if (form) {
            form.reset();
            
            const idField = form.querySelector('input[type="hidden"]');
            if (idField) idField.value = '';
        }
        
        
        const alertContainer = document.querySelector(`#${modalId} .alert`);
        if (alertContainer) {
            alertContainer.remove();
        }
    }

    showAlert(type, message, containerId = null) {
        const alertClass = type === 'success' ? 'alert-success' : 'alert-danger';
        const alertHtml = `
            <div class="alert ${alertClass}">
                ${message}
            </div>
        `;

        if (containerId) {
            const container = document.getElementById(containerId);
            container.insertAdjacentHTML('afterbegin', alertHtml);
        } else {
            
            const activeModal = document.querySelector('.modal[style*="block"]');
            if (activeModal) {
                const alertContainer = activeModal.querySelector('.modal-body');
                alertContainer.insertAdjacentHTML('afterbegin', alertHtml);
            }
        }

        
        if (type === 'success') {
            setTimeout(() => {
                const alert = document.querySelector(`.${alertClass}`);
                if (alert) alert.remove();
            }, 3000);
        }
    }

    logout() {
        localStorage.removeItem('authToken');
        window.location.href = '/login.html';
    }
}


let adminPanel;

function showPage(pageId) {
    
    document.querySelectorAll('.nav-item').forEach(item => {
        item.classList.remove('active');
    });
    event.target.closest('.nav-item').classList.add('active');

    
    document.querySelectorAll('.page').forEach(page => {
        page.classList.remove('active');
    });
    document.getElementById(pageId).classList.add('active');

    
    switch (pageId) {
        case 'dashboard':
            adminPanel.loadDashboard();
            break;
        case 'products':
            adminPanel.loadProducts();
            break;
        case 'categories':
            adminPanel.loadCategories();
            break;
        case 'users':
            adminPanel.loadUsers();
            break;
        case 'reports':
            
            break;
    }
}

function openProductModal(productId = null) {
    if (productId) {
        
        document.getElementById('productModalTitle').textContent = 'Editar Produto';
        document.getElementById('productId').value = productId;
        
    } else {
        
        document.getElementById('productModalTitle').textContent = 'Novo Produto';
        document.getElementById('productId').value = '';
    }
    
    adminPanel.loadCategoriesForSelect();
    adminPanel.openModal('productModal');
}

function openCategoryModal(categoryId = null) {
    if (categoryId) {
        
        document.getElementById('categoryModalTitle').textContent = 'Editar Categoria';
        document.getElementById('categoryId').value = categoryId;
        
    } else {
        
        document.getElementById('categoryModalTitle').textContent = 'Nova Categoria';
        document.getElementById('categoryId').value = '';
    }
    
    
    const parentSelect = document.getElementById('categoryParent');
    if (!parentSelect || parentSelect.options.length <= 1) {
        adminPanel.loadCategoriesForSelect();
    }
    
    adminPanel.openModal('categoryModal');
}

function openUserModal(userId = null) {
    
    alert('Funcionalidade de usuários em desenvolvimento');
}

function closeModal(modalId) {
    adminPanel.closeModal(modalId);
}

async function editProduct(productId) {
    try {
        const product = await adminPanel.apiRequest(`/products/${productId}`);
        if (product) {
            
            document.getElementById('productId').value = product.id;
            document.getElementById('productName').value = product.name;
            document.getElementById('productDescription').value = product.description || '';
            document.getElementById('productPrice').value = product.price;
            document.getElementById('productSku').value = product.sku;
            document.getElementById('productStock').value = product.quantityInStock;
            document.getElementById('productBrand').value = product.brand || '';
            document.getElementById('productImageUrl').value = product.imageUrl || '';
            document.getElementById('productWeight').value = product.weight || '';
            document.getElementById('productDimensions').value = product.dimensions || '';
            
            await adminPanel.loadCategoriesForSelect();
            document.getElementById('productCategory').value = product.categoryId || '';
            
            document.getElementById('productModalTitle').textContent = 'Editar Produto';
            adminPanel.openModal('productModal');
        }
    } catch (error) {
        adminPanel.showAlert('error', `Erro ao carregar produto: ${error.message}`);
    }
}

async function editCategory(categoryId) {
    try {
        const categories = await adminPanel.apiRequest('/categories');
        const category = categories.find(c => c.id == categoryId);
        
        if (category) {
            
            document.getElementById('categoryId').value = category.id;
            document.getElementById('categoryName').value = category.name;
            document.getElementById('categoryDescription').value = category.description || '';
            document.getElementById('categoryImageUrl').value = category.imageUrl || '';
            
            await adminPanel.loadCategoriesForSelect();
            document.getElementById('categoryParent').value = category.parentCategoryId || '';
            
            document.getElementById('categoryModalTitle').textContent = 'Editar Categoria';
            adminPanel.openModal('categoryModal');
        }
    } catch (error) {
        adminPanel.showAlert('error', `Erro ao carregar categoria: ${error.message}`);
    }
}

async function deleteProduct(productId, productName) {
    if (confirm(`Tem certeza que deseja excluir o produto "${productName}"?`)) {
        try {
            await adminPanel.apiRequest(`/products/${productId}`, {
                method: 'DELETE'
            });
            
            adminPanel.showAlert('success', 'Produto excluído com sucesso!');
            adminPanel.loadProducts();
            adminPanel.loadDashboard();
        } catch (error) {
            adminPanel.showAlert('error', `Erro ao excluir produto: ${error.message}`);
        }
    }
}

async function deleteCategory(categoryId, categoryName) {
    if (confirm(`Tem certeza que deseja excluir a categoria "${categoryName}"?`)) {
        try {
            await adminPanel.apiRequest(`/categories/${categoryId}`, {
                method: 'DELETE'
            });
            
            adminPanel.showAlert('success', 'Categoria excluída com sucesso!');
            adminPanel.loadCategories();
            adminPanel.loadCategoriesForSelect();
            adminPanel.loadDashboard();
        } catch (error) {
            adminPanel.showAlert('error', `Erro ao excluir categoria: ${error.message}`);
        }
    }
}

async function generateReport() {
    try {
        const response = await adminPanel.apiRequest('/reports/products');
        
        if (response) {
            const container = document.getElementById('reportsContent');
            container.innerHTML = `
                <div class="stats-grid">
                    <div class="stat-card">
                        <div class="stat-value">${response.totalProducts || 0}</div>
                        <div class="stat-label">Total de Produtos</div>
                    </div>
                    <div class="stat-card">
                        <div class="stat-value">R$ ${(response.totalValue || 0).toFixed(2)}</div>
                        <div class="stat-label">Valor Total do Estoque</div>
                    </div>
                    <div class="stat-card">
                        <div class="stat-value">${response.lowStockCount || 0}</div>
                        <div class="stat-label">Produtos com Estoque Baixo</div>
                    </div>
                    <div class="stat-card">
                        <div class="stat-value">${response.categoriesCount || 0}</div>
                        <div class="stat-label">Categorias Ativas</div>
                    </div>
                </div>
                
                <div class="content-card" style="margin-top: 2rem;">
                    <div class="card-header">
                        <h3 class="card-title">Produtos por Categoria</h3>
                    </div>
                    <div class="card-content">
                        ${response.productsByCategory ? response.productsByCategory.map(item => `
                            <div style="display: flex; justify-content: space-between; align-items: center; padding: 0.5rem 0; border-bottom: 1px solid #eee;">
                                <span>${item.categoryName}</span>
                                <span class="badge badge-primary">${item.productCount}</span>
                            </div>
                        `).join('') : '<p>Nenhum dado disponível</p>'}
                    </div>
                </div>
            `;
        }
    } catch (error) {
        adminPanel.showAlert('error', `Erro ao gerar relatório: ${error.message}`);
    }
}

function logout() {
    adminPanel.logout();
}


document.addEventListener('DOMContentLoaded', () => {
    adminPanel = new AdminPanel();
});


window.addEventListener('click', (event) => {
    if (event.target.classList.contains('modal')) {
        event.target.style.display = 'none';
    }
});
