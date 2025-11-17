// State Management
let currentPage = 'home';
let cart = [];
let orders = JSON.parse(localStorage.getItem('orders')) || [];
let menu = JSON.parse(localStorage.getItem('menu')) || [
    {
        id: 1,
        name: 'Kebab Smoked Beef',
        price: 15000,
        description: 'Kebab dengan isian smoked beef pilihan, sayuran segar, dan saus spesial',
        image: 'https://placehold.co/600x400/FF6B35/FFFFFF?text=Kebab+Smoked+Beef'
    },
    {
        id: 2,
        name: 'Kebab Sosis',
        price: 15000,
        description: 'Kebab dengan isian sosis jumbo, sayuran segar, dan saus istimewa',
        image: 'https://placehold.co/600x400/FF6B35/FFFFFF?text=Kebab+Sosis'
    },
    {
        id: 3,
        name: 'Kebab Spesial',
        price: 18000,
        description: 'Kebab premium dengan isian double beef, keju mozzarella, dan saus special',
        image: 'https://placehold.co/600x400/FF6B35/FFFFFF?text=Kebab+Spesial'
    }
];
let reviews = JSON.parse(localStorage.getItem('reviews')) || [];
let isAdminLoggedIn = false;
let background = localStorage.getItem('heroBackground') || '';

// Initialize App
document.addEventListener('DOMContentLoaded', () => {
    initializeNavigation();
    initializeOrderPage();
    initializeHistoryPage();
    initializeAdminPage();
    updateHomeMenu();
    updateReviews();
    applyBackground();
});

// Navigation
function initializeNavigation() {
    const navLinks = document.querySelectorAll('.nav-link');
    const navToggle = document.querySelector('.nav-toggle');
    const navMenu = document.querySelector('.nav-menu');

    navLinks.forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            const page = link.dataset.page;
            navigateToPage(page);
            navMenu.classList.remove('active');
        });
    });

    navToggle.addEventListener('click', () => {
        navMenu.classList.toggle('active');
    });
}

function navigateToPage(pageName) {
    const pages = document.querySelectorAll('.page');
    const navLinks = document.querySelectorAll('.nav-link');
    
    const currentPageEl = document.querySelector('.page.active');
    const nextPageEl = document.getElementById(`${pageName}-page`);
    
    if (!nextPageEl || currentPageEl === nextPageEl) return;

    const currentIndex = Array.from(pages).indexOf(currentPageEl);
    const nextIndex = Array.from(pages).indexOf(nextPageEl);

    currentPageEl.classList.remove('active');
    
    if (nextIndex > currentIndex) {
        currentPageEl.style.transform = 'translateX(-100%)';
        nextPageEl.style.transform = 'translateX(100%)';
    } else {
        currentPageEl.style.transform = 'translateX(100%)';
        nextPageEl.style.transform = 'translateX(-100%)';
    }

    setTimeout(() => {
        nextPageEl.classList.add('active');
        nextPageEl.style.transform = 'translateX(0)';
        
        setTimeout(() => {
            currentPageEl.style.transform = '';
            nextPageEl.style.transform = '';
        }, 500);
    }, 50);

    navLinks.forEach(link => link.classList.remove('active'));
    document.querySelector(`[data-page="${pageName}"]`).classList.add('active');

    currentPage = pageName;

    if (pageName === 'order') {
        renderOrderMenu();
        updateCart();
    } else if (pageName === 'history') {
        renderOrdersList();
    } else if (pageName === 'admin' && isAdminLoggedIn) {
        renderAdminOrders();
    }
}

// Home Page
function updateHomeMenu() {
    const menuGrid = document.getElementById('home-menu-preview');
    menuGrid.innerHTML = menu.map(item => `
        <div class="menu-card">
            <img src="${item.image}" alt="${item.name}" class="menu-image">
            <div class="menu-info">
                <h3 class="menu-name">${item.name}</h3>
                <p class="menu-desc">${item.description}</p>
                <p class="menu-price">Rp ${item.price.toLocaleString('id-ID')}</p>
            </div>
        </div>
    `).join('');
}

function updateReviews() {
    const reviewsTrack = document.getElementById('reviews-track');
    
    if (reviews.length === 0) {
        reviewsTrack.innerHTML = '<div class="review-card"><p style="text-align: center; color: var(--text-light);">Belum ada review</p></div>';
        return;
    }

    const duplicatedReviews = [...reviews, ...reviews];
    
    reviewsTrack.innerHTML = duplicatedReviews.map(review => `
        <div class="review-card">
            <div class="review-header">
                <span class="review-name">${review.customerName}</span>
                <span class="review-date">${new Date(review.timestamp).toLocaleDateString('id-ID')}</span>
            </div>
            <div class="review-stars">
                ${Array(5).fill(0).map((_, i) => 
                    `<span class="star ${i < review.rating ? '' : 'empty'}">★</span>`
                ).join('')}
            </div>
            <p class="review-comment">${review.comment}</p>
        </div>
    `).join('');
}

function applyBackground() {
    const heroSection = document.querySelector('.hero-section');
    if (background) {
        heroSection.style.backgroundImage = `url(${background})`;
    }
}

// Order Page
function initializeOrderPage() {
    renderOrderMenu();
    
    document.getElementById('submit-order').addEventListener('click', submitOrder);
}

function renderOrderMenu() {
    const menuList = document.getElementById('order-menu-list');
    menuList.innerHTML = menu.map(item => `
        <div class="menu-item" data-id="${item.id}">
            <img src="${item.image}" alt="${item.name}" class="menu-item-image">
            <div class="menu-item-details">
                <h3 class="menu-item-name">${item.name}</h3>
                <p class="menu-item-desc">${item.description}</p>
                <p class="menu-item-price">Rp ${item.price.toLocaleString('id-ID')}</p>
                <div class="quantity-controls">
                    <button class="quantity-btn" onclick="decreaseQuantity(${item.id})">-</button>
                    <span class="quantity-display" id="qty-${item.id}">0</span>
                    <button class="quantity-btn" onclick="increaseQuantity(${item.id})">+</button>
                </div>
            </div>
        </div>
    `).join('');
}

function increaseQuantity(menuId) {
    const qtyDisplay = document.getElementById(`qty-${menuId}`);
    let currentQty = parseInt(qtyDisplay.textContent);
    currentQty++;
    qtyDisplay.textContent = currentQty;
    
    updateCartItem(menuId, currentQty);
}

function decreaseQuantity(menuId) {
    const qtyDisplay = document.getElementById(`qty-${menuId}`);
    let currentQty = parseInt(qtyDisplay.textContent);
    if (currentQty > 0) {
        currentQty--;
        qtyDisplay.textContent = currentQty;
        updateCartItem(menuId, currentQty);
    }
}

function updateCartItem(menuId, quantity) {
    const menuItem = menu.find(item => item.id === menuId);
    const existingIndex = cart.findIndex(item => item.id === menuId);
    
    if (quantity === 0) {
        if (existingIndex !== -1) {
            cart.splice(existingIndex, 1);
        }
    } else {
        if (existingIndex !== -1) {
            cart[existingIndex].quantity = quantity;
        } else {
            cart.push({
                id: menuItem.id,
                name: menuItem.name,
                price: menuItem.price,
                quantity: quantity
            });
        }
    }
    
    updateCart();
}

function updateCart() {
    const cartItems = document.getElementById('cart-items');
    const totalPrice = document.getElementById('total-price');
    
    if (cart.length === 0) {
        cartItems.innerHTML = '<p class="empty-cart">Keranjang masih kosong</p>';
        totalPrice.textContent = 'Rp 0';
        return;
    }
    
    cartItems.innerHTML = cart.map(item => `
        <div class="cart-item">
            <div class="cart-item-info">
                <div class="cart-item-name">${item.name}</div>
                <div class="cart-item-qty">${item.quantity}x</div>
            </div>
            <div class="cart-item-price">Rp ${(item.price * item.quantity).toLocaleString('id-ID')}</div>
        </div>
    `).join('');
    
    const total = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    totalPrice.textContent = `Rp ${total.toLocaleString('id-ID')}`;
}

function submitOrder() {
    const customerName = document.getElementById('customer-name').value.trim();
    const customerAddress = document.getElementById('customer-address').value.trim();
    const customerNotes = document.getElementById('customer-notes').value.trim();
    
    if (cart.length === 0) {
        showNotification('Keranjang masih kosong!', 'error');
        return;
    }
    
    if (!customerName) {
        showNotification('Mohon isi nama Anda!', 'error');
        return;
    }
    
    const order = {
        id: Date.now(),
        items: [...cart],
        customerName,
        customerAddress,
        notes: customerNotes,
        total: cart.reduce((sum, item) => sum + (item.price * item.quantity), 0),
        timestamp: new Date().toISOString(),
        status: 'dicatat'
    };
    
    orders.unshift(order);
    localStorage.setItem('orders', JSON.stringify(orders));
    
    cart = [];
    updateCart();
    
    document.getElementById('customer-name').value = '';
    document.getElementById('customer-address').value = 'Kelas';
    document.getElementById('customer-notes').value = '';
    
    document.querySelectorAll('.quantity-display').forEach(display => {
        display.textContent = '0';
    });
    
    showNotification('Pesanan berhasil dikirim!', 'success');
}

// History Page
function initializeHistoryPage() {
    renderOrdersList();
}

function renderOrdersList() {
    const ordersList = document.getElementById('orders-list');
    
    if (orders.length === 0) {
        ordersList.innerHTML = '<p style="text-align: center; color: var(--text-light); padding: 3rem;">Belum ada pesanan</p>';
        return;
    }
    
    ordersList.innerHTML = orders.map(order => `
        <div class="order-card">
            <div class="order-header">
                <div>
                    <div class="order-id">Order #${order.id}</div>
                    <div class="order-date">${new Date(order.timestamp).toLocaleString('id-ID')}</div>
                </div>
                <span class="order-status status-${order.status}">${order.status}</span>
            </div>
            
            <div class="order-customer">
                <div class="customer-name">${order.customerName}</div>
                <div class="customer-address">${order.customerAddress}</div>
            </div>
            
            <div class="order-items">
                ${order.items.map(item => `
                    <div class="order-item">
                        <span class="item-name">${item.name} (${item.quantity}x)</span>
                        <span>Rp ${(item.price * item.quantity).toLocaleString('id-ID')}</span>
                    </div>
                `).join('')}
            </div>
            
            ${order.notes ? `
                <div class="order-notes">
                    <div class="notes-label">Catatan:</div>
                    <div class="notes-text">${order.notes}</div>
                </div>
            ` : ''}
            
            <div class="order-total">
                <span class="total-label">Total:</span>
                <span class="total-amount">Rp ${order.total.toLocaleString('id-ID')}</span>
            </div>

            ${order.status === 'dibayar' && !order.hasReview ? `
                <div class="review-form" id="review-form-${order.id}">
                    <h4>Berikan Review Anda</h4>
                    <div class="rating-input">
                        ${Array(5).fill(0).map((_, i) => 
                            `<button class="star-btn" data-rating="${i + 1}" onclick="setRating(${order.id}, ${i + 1})">★</button>`
                        ).join('')}
                    </div>
                    <textarea id="review-comment-${order.id}" placeholder="Tulis komentar Anda..." rows="3"></textarea>
                    <button class="btn-primary" onclick="submitReview(${order.id})">Kirim Review</button>
                </div>
            ` : ''}
        </div>
    `).join('');
}

function setRating(orderId, rating) {
    const form = document.getElementById(`review-form-${orderId}`);
    const stars = form.querySelectorAll('.star-btn');
    
    stars.forEach((star, index) => {
        if (index < rating) {
            star.classList.add('active');
        } else {
            star.classList.remove('active');
        }
    });
    
    form.dataset.rating = rating;
}

function submitReview(orderId) {
    const form = document.getElementById(`review-form-${orderId}`);
    const rating = parseInt(form.dataset.rating || 0);
    const comment = document.getElementById(`review-comment-${orderId}`).value.trim();
    
    if (rating === 0) {
        showNotification('Mohon pilih rating bintang!', 'error');
        return;
    }
    
    if (!comment) {
        showNotification('Mohon isi komentar!', 'error');
        return;
    }
    
    const order = orders.find(o => o.id === orderId);
    
    const review = {
        id: Date.now(),
        orderId,
        customerName: order.customerName,
        rating,
        comment,
        timestamp: new Date().toISOString()
    };
    
    reviews.push(review);
    localStorage.setItem('reviews', JSON.stringify(reviews));
    
    order.hasReview = true;
    localStorage.setItem('orders', JSON.stringify(orders));
    
    updateReviews();
    renderOrdersList();
    
    showNotification('Review berhasil dikirim!', 'success');
}

// Admin Page
function initializeAdminPage() {
    document.getElementById('login-btn').addEventListener('click', adminLogin);
    document.getElementById('admin-password').addEventListener('keypress', (e) => {
        if (e.key === 'Enter') adminLogin();
    });
    
    document.querySelectorAll('.tab-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            const tab = btn.dataset.tab;
            switchTab(tab);
        });
    });
    
    document.getElementById('clear-history').addEventListener('click', clearHistory);
    document.getElementById('add-menu-btn').addEventListener('click', showAddMenuForm);
    document.getElementById('save-new-menu').addEventListener('click', saveNewMenu);
    document.getElementById('cancel-new-menu').addEventListener('click', hideAddMenuForm);
    document.getElementById('save-background').addEventListener('click', saveBackground);
    document.getElementById('reset-background').addEventListener('click', resetBackground);
    document.getElementById('logout-btn').addEventListener('click', adminLogout);
}

function adminLogin() {
    const password = document.getElementById('admin-password').value;
    const errorMsg = document.getElementById('login-error');
    
    if (password === 'Eonna') {
        isAdminLoggedIn = true;
        document.getElementById('admin-login').style.display = 'none';
        document.getElementById('admin-console').style.display = 'block';
        renderAdminOrders();
        renderMenuManagement();
        renderBackgroundPreview();
        renderStatistics();
        renderReviewsManagement();
    } else {
        errorMsg.textContent = 'Password salah!';
    }
}

function adminLogout() {
    isAdminLoggedIn = false;
    document.getElementById('admin-login').style.display = 'block';
    document.getElementById('admin-console').style.display = 'none';
    document.getElementById('admin-password').value = '';
    document.getElementById('login-error').textContent = '';
}

function switchTab(tabName) {
    document.querySelectorAll('.tab-btn').forEach(btn => btn.classList.remove('active'));
    document.querySelectorAll('.tab-content').forEach(content => content.classList.remove('active'));
    
    document.querySelector(`[data-tab="${tabName}"]`).classList.add('active');
    document.getElementById(`admin-${tabName}`).classList.add('active');
    
    if (tabName === 'orders') {
        renderAdminOrders();
    } else if (tabName === 'menu') {
        renderMenuManagement();
    } else if (tabName === 'background') {
        renderBackgroundPreview();
    } else if (tabName === 'statistics') {
        renderStatistics();
    } else if (tabName === 'reviews') {
        renderReviewsManagement();
    }
}

function renderAdminOrders() {
    const ordersList = document.getElementById('admin-orders-list');
    
    if (orders.length === 0) {
        ordersList.innerHTML = '<p style="text-align: center; color: var(--text-light); padding: 3rem;">Belum ada pesanan</p>';
        return;
    }
    
    ordersList.innerHTML = orders.map(order => `
        <div class="order-card">
            <div class="order-header">
                <div>
                    <div class="order-id">Order #${order.id}</div>
                    <div class="order-date">${new Date(order.timestamp).toLocaleString('id-ID')}</div>
                </div>
                <span class="order-status status-${order.status}">${order.status}</span>
            </div>
            
            <div class="order-customer">
                <div class="customer-name">${order.customerName}</div>
                <div class="customer-address">${order.customerAddress}</div>
            </div>
            
            <div class="order-items">
                ${order.items.map(item => `
                    <div class="order-item">
                        <span class="item-name">${item.name} (${item.quantity}x)</span>
                        <span>Rp ${(item.price * item.quantity).toLocaleString('id-ID')}</span>
                    </div>
                `).join('')}
            </div>
            
            ${order.notes ? `
                <div class="order-notes">
                    <div class="notes-label">Catatan:</div>
                    <div class="notes-text">${order.notes}</div>
                </div>
            ` : ''}
            
            <div class="order-total">
                <span class="total-label">Total:</span>
                <span class="total-amount">Rp ${order.total.toLocaleString('id-ID')}</span>
            </div>
            
            <div class="status-controls">
                <button class="status-btn ${order.status === 'dicatat' ? 'active' : ''}" 
                        onclick="changeOrderStatus(${order.id}, 'dicatat')">Dicatat</button>
                <button class="status-btn ${order.status === 'dibuat' ? 'active' : ''}" 
                        onclick="changeOrderStatus(${order.id}, 'dibuat')">Dibuat</button>
                <button class="status-btn ${order.status === 'dibayar' ? 'active' : ''}" 
                        onclick="changeOrderStatus(${order.id}, 'dibayar')">Sudah Dibayar</button>
            </div>
        </div>
    `).join('');
}

function changeOrderStatus(orderId, newStatus) {
    const order = orders.find(o => o.id === orderId);
    order.status = newStatus;
    localStorage.setItem('orders', JSON.stringify(orders));
    renderAdminOrders();
    renderOrdersList();
    showNotification('Status pesanan berhasil diubah!', 'success');
}

function clearHistory() {
    if (confirm('Apakah Anda yakin ingin menghapus semua history pesanan?')) {
        orders = [];
        localStorage.setItem('orders', JSON.stringify(orders));
        renderAdminOrders();
        renderOrdersList();
        renderStatistics();
        showNotification('Semua history berhasil dihapus!', 'success');
    }
}

function showAddMenuForm() {
    document.getElementById('add-menu-form').style.display = 'block';
}

function hideAddMenuForm() {
    document.getElementById('add-menu-form').style.display = 'none';
    document.getElementById('new-menu-name').value = '';
    document.getElementById('new-menu-price').value = '';
    document.getElementById('new-menu-desc').value = '';
    document.getElementById('new-menu-image').value = '';
}

function saveNewMenu() {
    const name = document.getElementById('new-menu-name').value.trim();
    const price = parseInt(document.getElementById('new-menu-price').value);
    const description = document.getElementById('new-menu-desc').value.trim();
    const imageInput = document.getElementById('new-menu-image');
    
    if (!name || !price || !description) {
        showNotification('Mohon lengkapi semua field!', 'error');
        return;
    }
    
    if (imageInput.files.length > 0) {
        const reader = new FileReader();
        reader.onload = function(e) {
            const newMenu = {
                id: Date.now(),
                name,
                price,
                description,
                image: e.target.result
            };
            
            menu.push(newMenu);
            localStorage.setItem('menu', JSON.stringify(menu));
            updateHomeMenu();
            renderOrderMenu();
            renderMenuManagement();
            hideAddMenuForm();
            showNotification('Menu baru berhasil ditambahkan!', 'success');
        };
        reader.readAsDataURL(imageInput.files[0]);
    } else {
        const newMenu = {
            id: Date.now(),
            name,
            price,
            description,
            image: 'https://placehold.co/600x400/FF6B35/FFFFFF?text=' + encodeURIComponent(name)
        };
        
        menu.push(newMenu);
        localStorage.setItem('menu', JSON.stringify(menu));
        updateHomeMenu();
        renderOrderMenu();
        renderMenuManagement();
        hideAddMenuForm();
        showNotification('Menu baru berhasil ditambahkan!', 'success');
    }
}

function renderMenuManagement() {
    const menuManagement = document.getElementById('menu-management');
    
    menuManagement.innerHTML = menu.map(item => `
        <div class="menu-edit-card">
            <img src="${item.image}" alt="${item.name}" class="menu-edit-image">
            <div class="menu-edit-details">
                <input type="text" value="${item.name}" id="edit-name-${item.id}" class="form-group input">
                <input type="number" value="${item.price}" id="edit-price-${item.id}" class="form-group input">
                <textarea id="edit-desc-${item.id}" class="form-group input" rows="2">${item.description}</textarea>
                <input type="file" id="edit-image-${item.id}" accept="image/*" class="form-group input">
            </div>
            <div class="menu-edit-actions">
                <button class="btn-primary btn-small" onclick="updateMenu(${item.id})">Update</button>
                <button class="btn-danger btn-small" onclick="deleteMenu(${item.id})">Hapus</button>
            </div>
        </div>
    `).join('');
}

function updateMenu(menuId) {
    const name = document.getElementById(`edit-name-${menuId}`).value.trim();
    const price = parseInt(document.getElementById(`edit-price-${menuId}`).value);
    const description = document.getElementById(`edit-desc-${menuId}`).value.trim();
    const imageInput = document.getElementById(`edit-image-${menuId}`);
    
    const menuItem = menu.find(item => item.id === menuId);
    
    if (imageInput.files.length > 0) {
        const reader = new FileReader();
        reader.onload = function(e) {
            menuItem.name = name;
            menuItem.price = price;
            menuItem.description = description;
            menuItem.image = e.target.result;
            
            localStorage.setItem('menu', JSON.stringify(menu));
            updateHomeMenu();
            renderOrderMenu();
            renderMenuManagement();
            showNotification('Menu berhasil diupdate!', 'success');
        };
        reader.readAsDataURL(imageInput.files[0]);
    } else {
        menuItem.name = name;
        menuItem.price = price;
        menuItem.description = description;
        
        localStorage.setItem('menu', JSON.stringify(menu));
        updateHomeMenu();
        renderOrderMenu();
        renderMenuManagement();
        showNotification('Menu berhasil diupdate!', 'success');
    }
}

function deleteMenu(menuId) {
    if (confirm('Apakah Anda yakin ingin menghapus menu ini?')) {
        menu = menu.filter(item => item.id !== menuId);
        localStorage.setItem('menu', JSON.stringify(menu));
        updateHomeMenu();
        renderOrderMenu();
        renderMenuManagement();
        renderStatistics();
        showNotification('Menu berhasil dihapus!', 'success');
    }
}

function renderBackgroundPreview() {
    const preview = document.getElementById('background-preview');
    if (background) {
        preview.style.backgroundImage = `url(${background})`;
    } else {
        preview.style.backgroundImage = 'none';
        preview.style.background = 'linear-gradient(135deg, var(--primary) 0%, var(--primary-dark) 100%)';
    }
}

function saveBackground() {
    const imageInput = document.getElementById('background-image');
    
    if (imageInput.files.length > 0) {
        const reader = new FileReader();
        reader.onload = function(e) {
            background = e.target.result;
            localStorage.setItem('heroBackground', background);
            applyBackground();
            renderBackgroundPreview();
            showNotification('Background berhasil diupdate!', 'success');
        };
        reader.readAsDataURL(imageInput.files[0]);
    } else {
        showNotification('Mohon pilih gambar!', 'error');
    }
}

function resetBackground() {
    if (confirm('Apakah Anda yakin ingin reset background ke default?')) {
        background = '';
        localStorage.removeItem('heroBackground');
        const heroSection = document.querySelector('.hero-section');
        heroSection.style.backgroundImage = 'none';
        renderBackgroundPreview();
        showNotification('Background berhasil direset!', 'success');
    }
}

function renderStatistics() {
    const statisticsList = document.getElementById('statistics-list');
    
    const menuStats = {};
    menu.forEach(item => {
        menuStats[item.name] = 0;
    });
    
    orders.forEach(order => {
        order.items.forEach(item => {
            if (menuStats[item.name] !== undefined) {
                menuStats[item.name] += item.quantity;
            }
        });
    });
    
    const sortedStats = Object.entries(menuStats).sort((a, b) => b[1] - a[1]);
    
    statisticsList.innerHTML = sortedStats.map(([name, count]) => `
        <div class="stat-item">
            <span class="stat-name">${name}</span>
            <span class="stat-count">${count}</span>
        </div>
    `).join('');
    
    renderPieChart(sortedStats);
}

function renderPieChart(data) {
    const svg = document.getElementById('pie-chart');
    svg.innerHTML = '';
    
    const total = data.reduce((sum, [_, count]) => sum + count, 0);
    
    if (total === 0) {
        svg.innerHTML = '<text x="100" y="100" text-anchor="middle" fill="#666" font-size="14">Belum ada data</text>';
        return;
    }
    
    const colors = ['#FF6B35', '#FFB84D', '#4CAF50', '#2196F3', '#9C27B0'];
    let currentAngle = 0;
    
    data.forEach(([name, count], index) => {
        const percentage = count / total;
        const angle = percentage * 360;
        
        const startAngle = currentAngle * Math.PI / 180;
        const endAngle = (currentAngle + angle) * Math.PI / 180;
        
        const x1 = 100 + 80 * Math.cos(startAngle);
        const y1 = 100 + 80 * Math.sin(startAngle);
        const x2 = 100 + 80 * Math.cos(endAngle);
        const y2 = 100 + 80 * Math.sin(endAngle);
        
        const largeArc = angle > 180 ? 1 : 0;
        
        const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
        path.setAttribute('d', `M 100 100 L ${x1} ${y1} A 80 80 0 ${largeArc} 1 ${x2} ${y2} Z`);
        path.setAttribute('fill', colors[index % colors.length]);
        
        svg.appendChild(path);
        
        currentAngle += angle;
    });
}

function renderReviewsManagement() {
    const reviewsManagement = document.getElementById('reviews-management');
    
    if (reviews.length === 0) {
        reviewsManagement.innerHTML = '<p style="text-align: center; color: var(--text-light); padding: 3rem;">Belum ada review</p>';
        return;
    }
    
    reviewsManagement.innerHTML = reviews.map(review => `
        <div class="review-manage-card">
            <div class="review-manage-header">
                <div>
                    <div style="font-weight: 600; margin-bottom: 0.5rem;">${review.customerName}</div>
                    <div style="font-size: 0.85rem; color: var(--text-light);">${new Date(review.timestamp).toLocaleString('id-ID')}</div>
                </div>
                <button class="btn-danger btn-small" onclick="deleteReview(${review.id})">Hapus</button>
            </div>
            <div class="review-stars" style="margin: 1rem 0;">
                ${Array(5).fill(0).map((_, i) => 
                    `<span class="star ${i < review.rating ? '' : 'empty'}">★</span>`
                ).join('')}
            </div>
            <p style="color: var(--text-light);">${review.comment}</p>
        </div>
    `).join('');
}

function deleteReview(reviewId) {
    if (confirm('Apakah Anda yakin ingin menghapus review ini?')) {
        reviews = reviews.filter(r => r.id !== reviewId);
        localStorage.setItem('reviews', JSON.stringify(reviews));
        updateReviews();
        renderReviewsManagement();
        showNotification('Review berhasil dihapus!', 'success');
    }
}

// Notifications
function showNotification(message, type = 'success') {
    const notification = document.getElementById('notification');
    notification.textContent = message;
    notification.className = `notification ${type}`;
    notification.classList.add('show');
    
    setTimeout(() => {
        notification.classList.remove('show');
    }, 3000);
  async function saveOrderToFirestore() {
    const db = window._db;
    if (!db) {
        console.error("Firebase DB belum tersedia!");
        return;
    }

    const name = document.getElementById("customer-name").value;
    const menu = document.getElementById("menu").value;
    const request = document.getElementById("request").value;

    try {
        await addDoc(collection(db, "orders"), {
            name,
            menu,
            request,
            timestamp: new Date()
        });

        showNotification("Order berhasil dikirim!");
        console.log("Order stored in Firestore");

    } catch (error) {
        console.error("Error saving order:", error);
        showNotification("Gagal menyimpan order.");
    }
}

// Event listener (juga di luar fungsi lain)
document.getElementById("order-btn")
    .addEventListener("click", saveOrderToFirestore);document.getElementById("order-btn")
    .addEventListener("click", saveOrderToFirestore);

}