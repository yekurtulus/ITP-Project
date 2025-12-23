// ========================================
// ADMIN DASHBOARD - PHASE 2
// Role-Based Authorization System
// ========================================

document.addEventListener('DOMContentLoaded', () => {
    const contentArea = document.getElementById('adminContent');
    const loggedInUserJson = sessionStorage.getItem('loggedInUser');

    // ========================================
    // STEP 13: AUTHORIZATION CHECK
    // ========================================
    
    if (!loggedInUserJson) {
        window.location.href = 'login.html';
        return;
    }

    const user = JSON.parse(loggedInUserJson);

    // Check if user is admin
    if (user.role !== 'admin') {
        contentArea.innerHTML = `
            <div class="alert alert-danger text-center">
                <i class="fas fa-exclamation-triangle fa-3x mb-3"></i>
                <h4>Yetkisiz Erişim</h4>
                <p>Bu sayfaya erişim yetkiniz bulunmamaktadır.</p>
                <a href="index.html" class="btn btn-primary">Ana Sayfaya Dön</a>
            </div>
        `;
        return;
    }

    // Display admin name
    document.getElementById('adminName').textContent = user.name || user.email;

    // ========================================
    // UTILITY FUNCTIONS
    // ========================================

    function getUsers() {
        const usersJson = localStorage.getItem('users');
        return usersJson ? JSON.parse(usersJson) : [];
    }

    function saveUsers(users) {
        localStorage.setItem('users', JSON.stringify(users));
    }

    function getAllAppointments() {
        const appsJson = localStorage.getItem('userAppointments');
        return appsJson ? JSON.parse(appsJson) : [];
    }

    function showMessage(message, type) {
        const alertDiv = document.createElement('div');
        alertDiv.className = `alert alert-${type} alert-dismissible fade show`;
        alertDiv.innerHTML = `
            ${message}
            <button type="button" class="close" data-dismiss="alert">&times;</button>
        `;
        contentArea.insertBefore(alertDiv, contentArea.firstChild);
        setTimeout(() => alertDiv.remove(), 5000);
    }

    // ========================================
    // DASHBOARD VIEW
    // ========================================

    function loadDashboard() {
        const users = getUsers();
        const appointments = getAllAppointments();
        const adminCount = users.filter(u => u.role === 'admin').length;
        const userCount = users.filter(u => u.role !== 'admin').length;

        contentArea.innerHTML = `
            <h2 class="mb-4"><i class="fas fa-tachometer-alt mr-2"></i> Admin Dashboard</h2>
            
            <div class="row">
                <div class="col-md-3">
                    <div class="stat-card">
                        <h5><i class="fas fa-users mr-2"></i> Toplam Kullanıcı</h5>
                        <h2>${users.length}</h2>
                    </div>
                </div>
                <div class="col-md-3">
                    <div class="stat-card" style="background: linear-gradient(135deg, #11998e 0%, #38ef7d 100%);">
                        <h5><i class="fas fa-calendar-check mr-2"></i> Randevular</h5>
                        <h2>${appointments.length}</h2>
                    </div>
                </div>
                <div class="col-md-3">
                    <div class="stat-card" style="background: linear-gradient(135deg, #ee0979 0%, #ff6a00 100%);">
                        <h5><i class="fas fa-user-shield mr-2"></i> Admin Sayısı</h5>
                        <h2>${adminCount}</h2>
                    </div>
                </div>
                <div class="col-md-3">
                    <div class="stat-card" style="background: linear-gradient(135deg, #fc4a1a 0%, #f7b733 100%);">
                        <h5><i class="fas fa-user mr-2"></i> Normal Kullanıcı</h5>
                        <h2>${userCount}</h2>
                    </div>
                </div>
            </div>

            <div class="row mt-4">
                <div class="col-md-6">
                    <div class="card">
                        <div class="card-header bg-primary text-white">
                            <h5><i class="fas fa-clock mr-2"></i> Son Randevular</h5>
                        </div>
                        <div class="card-body">
                            ${appointments.length === 0 ? '<p class="text-muted">Henüz randevu bulunmuyor.</p>' : `
                                <ul class="list-unstyled">
                                    ${appointments.slice(-5).reverse().map(app => `
                                        <li class="mb-2">
                                            <strong>${app.userId}</strong> - ${app.date} ${app.time}
                                        </li>
                                    `).join('')}
                                </ul>
                            `}
                        </div>
                    </div>
                </div>
                <div class="col-md-6">
                    <div class="card">
                        <div class="card-header bg-success text-white">
                            <h5><i class="fas fa-user-plus mr-2"></i> Son Kayıtlar</h5>
                        </div>
                        <div class="card-body">
                            ${users.length === 0 ? '<p class="text-muted">Henüz kullanıcı bulunmuyor.</p>' : `
                                <ul class="list-unstyled">
                                    ${users.slice(-5).reverse().map(u => `
                                        <li class="mb-2">
                                            <strong>${u.name || 'İsimsiz'}</strong> - ${u.email}
                                            <span class="badge badge-${u.role === 'admin' ? 'danger' : 'primary'}">${u.role || 'user'}</span>
                                        </li>
                                    `).join('')}
                                </ul>
                            `}
                        </div>
                    </div>
                </div>
            </div>
        `;
    }

    // ========================================
    // USER MANAGEMENT VIEW
    // ========================================

    function loadUsers() {
        const users = getUsers();

        let userRows = '';
        if (users.length === 0) {
            userRows = '<tr><td colspan="6" class="text-center">Henüz kullanıcı bulunmuyor.</td></tr>';
        } else {
            userRows = users.map((u, index) => `
                <tr>
                    <td>${index + 1}</td>
                    <td>${u.name || 'Belirtilmemiş'}</td>
                    <td>${u.email}</td>
                    <td>${u.phone || 'Yok'}</td>
                    <td>
                        <select class="form-control form-control-sm role-selector" data-email="${u.email}">
                            <option value="user" ${u.role !== 'admin' ? 'selected' : ''}>User</option>
                            <option value="admin" ${u.role === 'admin' ? 'selected' : ''}>Admin</option>
                        </select>
                    </td>
                    <td>
                        <button class="btn btn-sm btn-info" onclick="viewUserDetails('${u.email}')">
                            <i class="fas fa-eye"></i>
                        </button>
                        <button class="btn btn-sm btn-danger" onclick="deleteUser('${u.email}')">
                            <i class="fas fa-trash"></i>
                        </button>
                    </td>
                </tr>
            `).join('');
        }

        contentArea.innerHTML = `
            <h2 class="mb-4"><i class="fas fa-users mr-2"></i> Kullanıcı Yönetimi</h2>
            
            <div class="mb-3">
                <button class="btn btn-success" onclick="createNewUser()">
                    <i class="fas fa-user-plus mr-2"></i> Yeni Kullanıcı Ekle
                </button>
            </div>

            <div class="table-responsive">
                <table class="table table-bordered table-hover">
                    <thead class="thead-dark">
                        <tr>
                            <th>#</th>
                            <th>Ad Soyad</th>
                            <th>E-posta</th>
                            <th>Telefon</th>
                            <th>Rol</th>
                            <th>İşlemler</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${userRows}
                    </tbody>
                </table>
            </div>
        `;

        // Add event listeners for role changes
        document.querySelectorAll('.role-selector').forEach(select => {
            select.addEventListener('change', (e) => {
                const email = e.target.getAttribute('data-email');
                const newRole = e.target.value;
                updateUserRole(email, newRole);
            });
        });
    }

    // ========================================
    // APPOINTMENTS MANAGEMENT
    // ========================================

    function loadAppointments() {
        const appointments = getAllAppointments();

        let appointmentRows = '';
        if (appointments.length === 0) {
            appointmentRows = '<tr><td colspan="6" class="text-center">Henüz randevu bulunmuyor.</td></tr>';
        } else {
            appointmentRows = appointments.map((app, index) => `
                <tr>
                    <td>${index + 1}</td>
                    <td>${app.userId}</td>
                    <td>${app.date}</td>
                    <td>${app.time}</td>
                    <td>${app.lawyer}</td>
                    <td>
                        <button class="btn btn-sm btn-danger" onclick="deleteAppointment(${index})">
                            <i class="fas fa-trash"></i> Sil
                        </button>
                    </td>
                </tr>
            `).join('');
        }

        contentArea.innerHTML = `
            <h2 class="mb-4"><i class="fas fa-calendar-check mr-2"></i> Randevu Yönetimi</h2>
            
            <div class="table-responsive">
                <table class="table table-bordered table-hover">
                    <thead class="thead-dark">
                        <tr>
                            <th>#</th>
                            <th>Müvekkil</th>
                            <th>Tarih</th>
                            <th>Saat</th>
                            <th>Avukat</th>
                            <th>İşlemler</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${appointmentRows}
                    </tbody>
                </table>
            </div>
        `;
    }

    // ========================================
    // SETTINGS VIEW
    // ========================================

    function loadSettings() {
        contentArea.innerHTML = `
            <h2 class="mb-4"><i class="fas fa-cog mr-2"></i> Sistem Ayarları</h2>
            
            <div class="card mb-3">
                <div class="card-header bg-warning text-white">
                    <h5><i class="fas fa-exclamation-triangle mr-2"></i> Tehlikeli Alan</h5>
                </div>
                <div class="card-body">
                    <h5>Tüm Verileri Sıfırla</h5>
                    <p>Bu işlem tüm kullanıcıları, randevuları ve ayarları silecektir.</p>
                    <button class="btn btn-danger" onclick="resetAllData()">
                        <i class="fas fa-trash-alt mr-2"></i> Tüm Verileri Sıfırla
                    </button>
                </div>
            </div>

            <div class="card">
                <div class="card-header bg-info text-white">
                    <h5><i class="fas fa-database mr-2"></i> Veri İstatistikleri</h5>
                </div>
                <div class="card-body">
                    <p><strong>Toplam LocalStorage Boyutu:</strong> ${calculateStorageSize()}</p>
                    <button class="btn btn-success" onclick="downloadBackup()">
                        <i class="fas fa-download mr-2"></i> Tüm Verileri Yedekle (JSON)
                    </button>
                </div>
            </div>
        `;
    }

    // ========================================
    // HELPER FUNCTIONS
    // ========================================

    function calculateStorageSize() {
        let total = 0;
        for (let key in localStorage) {
            if (localStorage.hasOwnProperty(key)) {
                total += localStorage[key].length + key.length;
            }
        }
        return (total / 1024).toFixed(2) + ' KB';
    }

    window.updateUserRole = function(email, newRole) {
        let users = getUsers();
        const userIndex = users.findIndex(u => u.email === email);
        if (userIndex !== -1) {
            users[userIndex].role = newRole;
            saveUsers(users);
            showMessage(`<i class="fas fa-check-circle mr-2"></i> ${email} kullanıcısının rolü ${newRole} olarak güncellendi!`, 'success');
        }
    };

    window.deleteUser = function(email) {
        if (confirm(`${email} kullanıcısını silmek istediğinizden emin misiniz?`)) {
            let users = getUsers();
            users = users.filter(u => u.email !== email);
            saveUsers(users);
            showMessage(`<i class="fas fa-check-circle mr-2"></i> Kullanıcı başarıyla silindi!`, 'success');
            loadUsers();
        }
    };

    window.viewUserDetails = function(email) {
        const users = getUsers();
        const user = users.find(u => u.email === email);
        if (user) {
            alert(`Kullanıcı Detayları:\n\nAd: ${user.name}\nE-posta: ${user.email}\nTelefon: ${user.phone || 'Yok'}\nRol: ${user.role || 'user'}\n2FA: ${user.twoFactorEnabled ? 'Aktif' : 'Pasif'}`);
        }
    };

    window.createNewUser = function() {
        const name = prompt('Kullanıcı Adı:');
        const email = prompt('E-posta:');
        const password = prompt('Şifre:');
        
        if (name && email && password) {
            let users = getUsers();
            if (users.some(u => u.email === email)) {
                alert('Bu e-posta zaten kayıtlı!');
                return;
            }
            users.push({ name, email, password, role: 'user', phone: '', address: '' });
            saveUsers(users);
            showMessage(`<i class="fas fa-check-circle mr-2"></i> Yeni kullanıcı eklendi!`, 'success');
            loadUsers();
        }
    };

    window.deleteAppointment = function(index) {
        if (confirm('Bu randevuyu silmek istediğinizden emin misiniz?')) {
            let appointments = getAllAppointments();
            appointments.splice(index, 1);
            localStorage.setItem('userAppointments', JSON.stringify(appointments));
            showMessage(`<i class="fas fa-check-circle mr-2"></i> Randevu silindi!`, 'success');
            loadAppointments();
        }
    };

    window.resetAllData = function() {
        if (confirm('TÜM VERİLER SİLİNECEK! Emin misiniz?')) {
            if (confirm('Bu işlem geri alınamaz! Son kez onaylıyor musunuz?')) {
                localStorage.clear();
                sessionStorage.clear();
                alert('Tüm veriler silindi! Giriş sayfasına yönlendiriliyorsunuz...');
                window.location.href = 'login.html';
            }
        }
    };

    window.downloadBackup = function() {
        const backup = {
            users: getUsers(),
            appointments: getAllAppointments(),
            loginHistory: JSON.parse(localStorage.getItem('loginHistory') || '[]'),
            exportDate: new Date().toISOString()
        };

        const dataStr = JSON.stringify(backup, null, 2);
        const dataBlob = new Blob([dataStr], { type: 'application/json' });
        const url = URL.createObjectURL(dataBlob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `sistem_yedek_${Date.now()}.json`;
        link.click();
        URL.revokeObjectURL(url);

        showMessage(`<i class="fas fa-check-circle mr-2"></i> Sistem yedeği indirildi!`, 'success');
    };

    // ========================================
    // NAVIGATION
    // ========================================

    document.querySelectorAll('.nav-link').forEach(link => {
        link.addEventListener('click', (e) => {
            if (link.getAttribute('href') === '#') {
                e.preventDefault();
            }
            
            const section = link.getAttribute('data-section');
            if (!section) return;

            document.querySelectorAll('.nav-link').forEach(l => l.classList.remove('active'));
            link.classList.add('active');

            switch(section) {
                case 'dashboard':
                    loadDashboard();
                    break;
                case 'users':
                    loadUsers();
                    break;
                case 'appointments':
                    loadAppointments();
                    break;
                case 'categories':
                    loadCategoryManagement();
                    break;
                case 'subcategories':
                    loadSubCategoryManagement();
                    break;
                case 'products':
                    loadProductManagement();
                    break;
                case 'settings':
                    loadSettings();
                    break;
            }
        });
    });

    // Initialize
    loadDashboard();
});

window.logout = function() {
    sessionStorage.clear();
    window.location.href = 'login.html';
};