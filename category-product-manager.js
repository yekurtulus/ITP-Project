// ========================================
// CATEGORY & PRODUCT MANAGEMENT - PHASE 3
// Steps 15-20: Complete CRUD Operations
// ========================================

// ========================================
// STEP 15: DATA STRUCTURE
// ========================================

function getMainCategories() {
    const catsJson = localStorage.getItem('mainCategories');
    return catsJson ? JSON.parse(catsJson) : [];
}

function saveMainCategories(categories) {
    localStorage.setItem('mainCategories', JSON.stringify(categories));
}

function getSubCategories() {
    const subsJson = localStorage.getItem('subCategories');
    return subsJson ? JSON.parse(subsJson) : [];
}

function saveSubCategories(subCategories) {
    localStorage.setItem('subCategories', JSON.stringify(subCategories));
}

function getProducts() {
    const prodsJson = localStorage.getItem('products');
    return prodsJson ? JSON.parse(prodsJson) : [];
}

function saveProducts(products) {
    localStorage.setItem('products', JSON.stringify(products));
}

// ========================================
// STEP 16: MAIN CATEGORY MANAGEMENT
// ========================================

window.loadCategoryManagement = function() {
    const contentArea = document.getElementById('adminContent');
    const mainCategories = getMainCategories();

    let categoryRows = '';
    if (mainCategories.length === 0) {
        categoryRows = '<tr><td colspan="4" class="text-center">Henüz kategori bulunmuyor.</td></tr>';
    } else {
        categoryRows = mainCategories.map((cat, index) => `
            <tr>
                <td>${index + 1}</td>
                <td>${cat.name}</td>
                <td><img src="${cat.imageUrl}" alt="${cat.name}" style="max-width: 100px; max-height: 60px;"></td>
                <td>
                    <button class="btn btn-sm btn-warning" onclick="editMainCategory(${cat.id})">
                        <i class="fas fa-edit"></i> Düzenle
                    </button>
                    <button class="btn btn-sm btn-danger" onclick="deleteMainCategory(${cat.id})">
                        <i class="fas fa-trash"></i> Sil
                    </button>
                </td>
            </tr>
        `).join('');
    }

    contentArea.innerHTML = `
        <h2 class="mb-4"><i class="fas fa-folder mr-2"></i> Ana Kategori Yönetimi</h2>
        
        <button class="btn btn-success mb-3" onclick="showAddMainCategoryModal()">
            <i class="fas fa-plus mr-2"></i> Yeni Ana Kategori Ekle
        </button>

        <div class="table-responsive">
            <table class="table table-bordered table-hover">
                <thead class="thead-dark">
                    <tr>
                        <th>#</th>
                        <th>Kategori Adı</th>
                        <th>Resim</th>
                        <th>İşlemler</th>
                    </tr>
                </thead>
                <tbody>
                    ${categoryRows}
                </tbody>
            </table>
        </div>

        <!-- ADD/EDIT MODAL -->
        <div class="modal fade" id="mainCategoryModal" tabindex="-1">
            <div class="modal-dialog">
                <div class="modal-content">
                    <div class="modal-header bg-primary text-white">
                        <h5 class="modal-title" id="mainCategoryModalTitle">Yeni Ana Kategori</h5>
                        <button type="button" class="close text-white" data-dismiss="modal">&times;</button>
                    </div>
                    <div class="modal-body">
                        <form id="mainCategoryForm">
                            <input type="hidden" id="mainCatId">
                            <div class="form-group">
                                <label>Kategori Adı</label>
                                <input type="text" class="form-control" id="mainCatName" required>
                            </div>
                            <div class="form-group">
                                <label>Resim URL</label>
                                <input type="text" class="form-control" id="mainCatImageUrl" placeholder="https://example.com/image.jpg" required>
                            </div>
                            <button type="submit" class="btn btn-primary">Kaydet</button>
                        </form>
                    </div>
                </div>
            </div>
        </div>
    `;

    // Form submit handler
    setTimeout(() => {
        const form = document.getElementById('mainCategoryForm');
        if (form) {
            form.addEventListener('submit', (e) => {
                e.preventDefault();
                saveMainCategory();
            });
        }
    }, 100);
};

window.showAddMainCategoryModal = function() {
    document.getElementById('mainCategoryModalTitle').textContent = 'Yeni Ana Kategori';
    document.getElementById('mainCatId').value = '';
    document.getElementById('mainCatName').value = '';
    document.getElementById('mainCatImageUrl').value = '';
    $('#mainCategoryModal').modal('show');
};

window.editMainCategory = function(catId) {
    const categories = getMainCategories();
    const category = categories.find(c => c.id === catId);
    if (category) {
        document.getElementById('mainCategoryModalTitle').textContent = 'Kategori Düzenle';
        document.getElementById('mainCatId').value = category.id;
        document.getElementById('mainCatName').value = category.name;
        document.getElementById('mainCatImageUrl').value = category.imageUrl;
        $('#mainCategoryModal').modal('show');
    }
};

window.saveMainCategory = function() {
    const id = document.getElementById('mainCatId').value;
    const name = document.getElementById('mainCatName').value.trim();
    const imageUrl = document.getElementById('mainCatImageUrl').value.trim();

    if (!name || !imageUrl) {
        alert('Lütfen tüm alanları doldurun!');
        return;
    }

    let categories = getMainCategories();

    if (id) {
        // Update existing
        const index = categories.findIndex(c => c.id == id);
        if (index !== -1) {
            categories[index].name = name;
            categories[index].imageUrl = imageUrl;
        }
    } else {
        // Add new
        const newId = categories.length > 0 ? Math.max(...categories.map(c => c.id)) + 1 : 1;
        categories.push({ id: newId, name, imageUrl });
    }

    saveMainCategories(categories);
    $('#mainCategoryModal').modal('hide');
    loadCategoryManagement();
    showAdminMessage('✅ Kategori başarıyla kaydedildi!', 'success');
};

window.deleteMainCategory = function(catId) {
    if (confirm('Bu kategoriyi silmek istediğinizden emin misiniz?')) {
        let categories = getMainCategories();
        categories = categories.filter(c => c.id !== catId);
        saveMainCategories(categories);
        
        // Also delete related subcategories
        let subCategories = getSubCategories();
        subCategories = subCategories.filter(s => s.mainCategoryId !== catId);
        saveSubCategories(subCategories);
        
        loadCategoryManagement();
        showAdminMessage('✅ Kategori silindi!', 'success');
    }
};

// ========================================
// STEP 17: SUB-CATEGORY MANAGEMENT
// ========================================

window.loadSubCategoryManagement = function() {
    const contentArea = document.getElementById('adminContent');
    const subCategories = getSubCategories();
    const mainCategories = getMainCategories();

    let subCategoryRows = '';
    if (subCategories.length === 0) {
        subCategoryRows = '<tr><td colspan="4" class="text-center">Henüz alt kategori bulunmuyor.</td></tr>';
    } else {
        subCategoryRows = subCategories.map((sub, index) => {
            const mainCat = mainCategories.find(m => m.id === sub.mainCategoryId);
            return `
                <tr>
                    <td>${index + 1}</td>
                    <td>${sub.name}</td>
                    <td>${mainCat ? mainCat.name : 'Bilinmiyor'}</td>
                    <td>
                        <button class="btn btn-sm btn-warning" onclick="editSubCategory(${sub.id})">
                            <i class="fas fa-edit"></i>
                        </button>
                        <button class="btn btn-sm btn-danger" onclick="deleteSubCategory(${sub.id})">
                            <i class="fas fa-trash"></i>
                        </button>
                    </td>
                </tr>
            `;
        }).join('');
    }

    contentArea.innerHTML = `
        <h2 class="mb-4"><i class="fas fa-folder-open mr-2"></i> Alt Kategori Yönetimi</h2>
        
        <button class="btn btn-success mb-3" onclick="showAddSubCategoryModal()">
            <i class="fas fa-plus mr-2"></i> Yeni Alt Kategori Ekle
        </button>

        <div class="table-responsive">
            <table class="table table-bordered table-hover">
                <thead class="thead-dark">
                    <tr>
                        <th>#</th>
                        <th>Alt Kategori Adı</th>
                        <th>Ana Kategori</th>
                        <th>İşlemler</th>
                    </tr>
                </thead>
                <tbody>
                    ${subCategoryRows}
                </tbody>
            </table>
        </div>

        <!-- ADD/EDIT MODAL -->
        <div class="modal fade" id="subCategoryModal" tabindex="-1">
            <div class="modal-dialog">
                <div class="modal-content">
                    <div class="modal-header bg-primary text-white">
                        <h5 class="modal-title" id="subCategoryModalTitle">Yeni Alt Kategori</h5>
                        <button type="button" class="close text-white" data-dismiss="modal">&times;</button>
                    </div>
                    <div class="modal-body">
                        <form id="subCategoryForm">
                            <input type="hidden" id="subCatId">
                            <div class="form-group">
                                <label>Ana Kategori Seçin</label>
                                <select class="form-control" id="subCatMainId" required>
                                    <option value="">Seçiniz...</option>
                                    ${mainCategories.map(m => `<option value="${m.id}">${m.name}</option>`).join('')}
                                </select>
                            </div>
                            <div class="form-group">
                                <label>Alt Kategori Adı</label>
                                <input type="text" class="form-control" id="subCatName" required>
                            </div>
                            <button type="submit" class="btn btn-primary">Kaydet</button>
                        </form>
                    </div>
                </div>
            </div>
        </div>
    `;

    setTimeout(() => {
        const form = document.getElementById('subCategoryForm');
        if (form) {
            form.addEventListener('submit', (e) => {
                e.preventDefault();
                saveSubCategory();
            });
        }
    }, 100);
};

window.showAddSubCategoryModal = function() {
    document.getElementById('subCategoryModalTitle').textContent = 'Yeni Alt Kategori';
    document.getElementById('subCatId').value = '';
    document.getElementById('subCatName').value = '';
    document.getElementById('subCatMainId').value = '';
    $('#subCategoryModal').modal('show');
};

window.editSubCategory = function(subId) {
    const subCategories = getSubCategories();
    const subCat = subCategories.find(s => s.id === subId);
    if (subCat) {
        document.getElementById('subCategoryModalTitle').textContent = 'Alt Kategori Düzenle';
        document.getElementById('subCatId').value = subCat.id;
        document.getElementById('subCatName').value = subCat.name;
        document.getElementById('subCatMainId').value = subCat.mainCategoryId;
        $('#subCategoryModal').modal('show');
    }
};

window.saveSubCategory = function() {
    const id = document.getElementById('subCatId').value;
    const name = document.getElementById('subCatName').value.trim();
    const mainCategoryId = parseInt(document.getElementById('subCatMainId').value);

    if (!name || !mainCategoryId) {
        alert('Lütfen tüm alanları doldurun!');
        return;
    }

    let subCategories = getSubCategories();

    if (id) {
        const index = subCategories.findIndex(s => s.id == id);
        if (index !== -1) {
            subCategories[index].name = name;
            subCategories[index].mainCategoryId = mainCategoryId;
        }
    } else {
        const newId = subCategories.length > 0 ? Math.max(...subCategories.map(s => s.id)) + 1 : 1;
        subCategories.push({ id: newId, name, mainCategoryId });
    }

    saveSubCategories(subCategories);
    $('#subCategoryModal').modal('hide');
    loadSubCategoryManagement();
    showAdminMessage('✅ Alt kategori başarıyla kaydedildi!', 'success');
};

window.deleteSubCategory = function(subId) {
    if (confirm('Bu alt kategoriyi silmek istediğinizden emin misiniz?')) {
        let subCategories = getSubCategories();
        subCategories = subCategories.filter(s => s.id !== subId);
        saveSubCategories(subCategories);
        loadSubCategoryManagement();
        showAdminMessage('✅ Alt kategori silindi!', 'success');
    }
};

// ========================================
// STEPS 18-20: PRODUCT MANAGEMENT (CRUD+D)
// ========================================

window.loadProductManagement = function() {
    const contentArea = document.getElementById('adminContent');
    const products = getProducts();
    const mainCategories = getMainCategories();
    const subCategories = getSubCategories();

    let productRows = '';
    if (products.length === 0) {
        productRows = '<tr><td colspan="7" class="text-center">Henüz ürün bulunmuyor.</td></tr>';
    } else {
        productRows = products.map((prod, index) => {
            const subCat = subCategories.find(s => s.id === prod.subCategoryId);
            const mainCat = mainCategories.find(m => m.id === (subCat ? subCat.mainCategoryId : 0));
            
            return `
                <tr>
                    <td>${index + 1}</td>
                    <td><img src="${prod.imageUrl}" alt="${prod.name}" style="max-width: 80px; max-height: 50px;"></td>
                    <td>${prod.name}</td>
                    <td>${prod.price} ₺</td>
                    <td>${prod.stock}</td>
                    <td>${mainCat ? mainCat.name : '-'} / ${subCat ? subCat.name : '-'}</td>
                    <td>
                        <button class="btn btn-sm btn-info" onclick="viewProduct(${prod.id})">
                            <i class="fas fa-eye"></i>
                        </button>
                        <button class="btn btn-sm btn-warning" onclick="editProduct(${prod.id})">
                            <i class="fas fa-edit"></i>
                        </button>
                        <button class="btn btn-sm btn-danger" onclick="deleteProduct(${prod.id})">
                            <i class="fas fa-trash"></i>
                        </button>
                    </td>
                </tr>
            `;
        }).join('');
    }

    contentArea.innerHTML = `
        <h2 class="mb-4"><i class="fas fa-box mr-2"></i> Ürün Yönetimi</h2>
        
        <button class="btn btn-success mb-3" onclick="showAddProductModal()">
            <i class="fas fa-plus mr-2"></i> Yeni Ürün Ekle
        </button>

        <div class="table-responsive">
            <table class="table table-bordered table-hover">
                <thead class="thead-dark">
                    <tr>
                        <th>#</th>
                        <th>Resim</th>
                        <th>Ürün Adı</th>
                        <th>Fiyat</th>
                        <th>Stok</th>
                        <th>Kategori</th>
                        <th>İşlemler</th>
                    </tr>
                </thead>
                <tbody>
                    ${productRows}
                </tbody>
            </table>
        </div>

        <!-- PRODUCT MODAL -->
        <div class="modal fade" id="productModal" tabindex="-1">
            <div class="modal-dialog modal-lg">
                <div class="modal-content">
                    <div class="modal-header bg-primary text-white">
                        <h5 class="modal-title" id="productModalTitle">Yeni Ürün</h5>
                        <button type="button" class="close text-white" data-dismiss="modal">&times;</button>
                    </div>
                    <div class="modal-body">
                        <form id="productForm">
                            <input type="hidden" id="prodId">
                            <div class="row">
                                <div class="col-md-6">
                                    <div class="form-group">
                                        <label>Ürün Adı</label>
                                        <input type="text" class="form-control" id="prodName" required>
                                    </div>
                                </div>
                                <div class="col-md-6">
                                    <div class="form-group">
                                        <label>Fiyat (₺)</label>
                                        <input type="number" class="form-control" id="prodPrice" step="0.01" required>
                                    </div>
                                </div>
                            </div>
                            <div class="form-group">
                                <label>Açıklama</label>
                                <textarea class="form-control" id="prodDescription" rows="3" required></textarea>
                            </div>
                            <div class="row">
                                <div class="col-md-6">
                                    <div class="form-group">
                                        <label>Ana Kategori</label>
                                        <select class="form-control" id="prodMainCat" required>
                                            <option value="">Seçiniz...</option>
                                            ${mainCategories.map(m => `<option value="${m.id}">${m.name}</option>`).join('')}
                                        </select>
                                    </div>
                                </div>
                                <div class="col-md-6">
                                    <div class="form-group">
                                        <label>Alt Kategori</label>
                                        <select class="form-control" id="prodSubCat" required>
                                            <option value="">Önce ana kategori seçin...</option>
                                        </select>
                                    </div>
                                </div>
                            </div>
                            <div class="row">
                                <div class="col-md-6">
                                    <div class="form-group">
                                        <label>Stok Adedi</label>
                                        <input type="number" class="form-control" id="prodStock" required>
                                    </div>
                                </div>
                                <div class="col-md-6">
                                    <div class="form-group">
                                        <label>Resim URL</label>
                                        <input type="text" class="form-control" id="prodImageUrl" placeholder="https://..." required>
                                    </div>
                                </div>
                            </div>
                            <button type="submit" class="btn btn-primary">Ürünü Kaydet</button>
                        </form>
                    </div>
                </div>
            </div>
        </div>

        <!-- PRODUCT VIEW MODAL -->
        <div class="modal fade" id="productViewModal" tabindex="-1">
            <div class="modal-dialog modal-lg">
                <div class="modal-content">
                    <div class="modal-header bg-info text-white">
                        <h5 class="modal-title">Ürün Detayları</h5>
                        <button type="button" class="close text-white" data-dismiss="modal">&times;</button>
                    </div>
                    <div class="modal-body" id="productViewContent">
                    </div>
                </div>
            </div>
        </div>
    `;

    setTimeout(() => {
        // Main category change handler
        const mainCatSelect = document.getElementById('prodMainCat');
        if (mainCatSelect) {
            mainCatSelect.addEventListener('change', (e) => {
                const mainCatId = parseInt(e.target.value);
                const subCatSelect = document.getElementById('prodSubCat');
                const filteredSubs = subCategories.filter(s => s.mainCategoryId === mainCatId);
                
                subCatSelect.innerHTML = filteredSubs.length > 0
                    ? filteredSubs.map(s => `<option value="${s.id}">${s.name}</option>`).join('')
                    : '<option value="">Bu kategoride alt kategori yok</option>';
            });
        }

        // Form submit
        const form = document.getElementById('productForm');
        if (form) {
            form.addEventListener('submit', (e) => {
                e.preventDefault();
                saveProduct();
            });
        }
    }, 100);
};

window.showAddProductModal = function() {
    document.getElementById('productModalTitle').textContent = 'Yeni Ürün Ekle';
    document.getElementById('prodId').value = '';
    document.getElementById('prodName').value = '';
    document.getElementById('prodPrice').value = '';
    document.getElementById('prodDescription').value = '';
    document.getElementById('prodMainCat').value = '';
    document.getElementById('prodSubCat').innerHTML = '<option value="">Önce ana kategori seçin...</option>';
    document.getElementById('prodStock').value = '';
    document.getElementById('prodImageUrl').value = '';
    $('#productModal').modal('show');
};

window.editProduct = function(prodId) {
    const products = getProducts();
    const product = products.find(p => p.id === prodId);
    if (!product) return;

    const subCategories = getSubCategories();
    const subCat = subCategories.find(s => s.id === product.subCategoryId);

    document.getElementById('productModalTitle').textContent = 'Ürün Düzenle';
    document.getElementById('prodId').value = product.id;
    document.getElementById('prodName').value = product.name;
    document.getElementById('prodPrice').value = product.price;
    document.getElementById('prodDescription').value = product.description;
    document.getElementById('prodMainCat').value = subCat ? subCat.mainCategoryId : '';
    
    // Trigger change to load subcategories
    document.getElementById('prodMainCat').dispatchEvent(new Event('change'));
    
    setTimeout(() => {
        document.getElementById('prodSubCat').value = product.subCategoryId;
    }, 50);
    
    document.getElementById('prodStock').value = product.stock;
    document.getElementById('prodImageUrl').value = product.imageUrl;
    $('#productModal').modal('show');
};

window.saveProduct = function() {
    const id = document.getElementById('prodId').value;
    const name = document.getElementById('prodName').value.trim();
    const price = parseFloat(document.getElementById('prodPrice').value);
    const description = document.getElementById('prodDescription').value.trim();
    const subCategoryId = parseInt(document.getElementById('prodSubCat').value);
    const stock = parseInt(document.getElementById('prodStock').value);
    const imageUrl = document.getElementById('prodImageUrl').value.trim();

    if (!name || !price || !description || !subCategoryId || !stock || !imageUrl) {
        alert('Lütfen tüm alanları doldurun!');
        return;
    }

    let products = getProducts();

    if (id) {
        const index = products.findIndex(p => p.id == id);
        if (index !== -1) {
            products[index] = { id: parseInt(id), name, price, description, subCategoryId, stock, imageUrl };
        }
    } else {
        const newId = products.length > 0 ? Math.max(...products.map(p => p.id)) + 1 : 1;
        products.push({ id: newId, name, price, description, subCategoryId, stock, imageUrl });
    }

    saveProducts(products);
    $('#productModal').modal('hide');
    loadProductManagement();
    showAdminMessage('✅ Ürün başarıyla kaydedildi!', 'success');
};

window.viewProduct = function(prodId) {
    const products = getProducts();
    const subCategories = getSubCategories();
    const mainCategories = getMainCategories();
    const product = products.find(p => p.id === prodId);
    
    if (!product) return;

    const subCat = subCategories.find(s => s.id === product.subCategoryId);
    const mainCat = mainCategories.find(m => m.id === (subCat ? subCat.mainCategoryId : 0));

    document.getElementById('productViewContent').innerHTML = `
        <div class="row">
            <div class="col-md-6">
                <img src="${product.imageUrl}" alt="${product.name}" class="img-fluid rounded">
            </div>
            <div class="col-md-6">
                <h3>${product.name}</h3>
                <p class="text-muted">${product.description}</p>
                <hr>
                <p><strong>Fiyat:</strong> ${product.price} ₺</p>
                <p><strong>Stok:</strong> ${product.stock} adet</p>
                <p><strong>Kategori:</strong> ${mainCat ? mainCat.name : '-'} / ${subCat ? subCat.name : '-'}</p>
            </div>
        </div>
    `;
    
    $('#productViewModal').modal('show');
};

window.deleteProduct = function(prodId) {
    if (confirm('Bu ürünü silmek istediğinizden emin misiniz?')) {
        let products = getProducts();
        products = products.filter(p => p.id !== prodId);
        saveProducts(products);
        loadProductManagement();
        showAdminMessage('✅ Ürün silindi!', 'success');
    }
};

// ========================================
// UTILITY
// ========================================

function showAdminMessage(message, type) {
    const alertDiv = document.createElement('div');
    alertDiv.className = `alert alert-${type} alert-dismissible fade show`;
    alertDiv.innerHTML = `${message}<button type="button" class="close" data-dismiss="alert">&times;</button>`;
    const contentArea = document.getElementById('adminContent');
    contentArea.insertBefore(alertDiv, contentArea.firstChild);
    setTimeout(() => alertDiv.remove(), 5000);
}