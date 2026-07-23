// ==========================================
// NOTIFICATIONS MANAGEMENT
// ==========================================

let currentFilters = {};
let currentPage = 1;
let itemsPerPage = 10;
let allNotifications = [];
let deleteTargetId = null;
let notificationsCache = [];

function toDateSafe(value) {
    if (!value) return null;
    if (value.toDate) return value.toDate();
    const date = new Date(value);
    return Number.isNaN(date.getTime()) ? null : date;
}

async function loadNotificationsCache() {
    try {
        if (notificationsCache.length > 0) {
            return notificationsCache;
        }

        const snapshot = await db.collection('notifications').get();
        notificationsCache = snapshot.docs.map(doc => ({
            id: doc.id,
            ...doc.data()
        })).sort((left, right) => {
            const leftTime = toDateSafe(left.createdAt)?.getTime() || 0;
            const rightTime = toDateSafe(right.createdAt)?.getTime() || 0;
            return rightTime - leftTime;
        });

        return notificationsCache;
    } catch (error) {
        console.error('Error loading notifications cache:', error);
        return [];
    }
}

function matchesFilters(notification, filters) {
    const searchText = (filters.search || '').trim().toLowerCase();
    const title = (notification.title || '').toLowerCase();
    const content = (notification.content || '').toLowerCase();
    const category = (notification.category || '').toLowerCase();
    const status = (notification.status || '').toLowerCase();
    const createdAt = toDateSafe(notification.createdAt);

    if (searchText && ![title, content, category, status].some(field => field.includes(searchText))) {
        return false;
    }

    if (filters.status && notification.status !== filters.status) {
        return false;
    }

    if (filters.category && notification.category !== filters.category) {
        return false;
    }

    if (filters.dateFrom) {
        const dateFrom = new Date(filters.dateFrom);
        if (!createdAt || createdAt < dateFrom) {
            return false;
        }
    }

    if (filters.dateTo) {
        const dateTo = new Date(filters.dateTo);
        dateTo.setHours(23, 59, 59, 999);
        if (!createdAt || createdAt > dateTo) {
            return false;
        }
    }

    return true;
}

// Initialize notifications page
async function initNotifications() {
    await loadNotifications();
    setupFilterListeners();
}

// Setup filter listeners
function setupFilterListeners() {
    const searchInput = document.getElementById('searchInput');
    if (searchInput) {
        searchInput.addEventListener('input', debounce(() => {
            currentFilters.search = searchInput.value;
            applyFilters();
        }, 500));
    }

    ['statusFilter', 'categoryFilter', 'dateFrom', 'dateTo'].forEach((elementId) => {
        const element = document.getElementById(elementId);
        if (element) {
            element.addEventListener('change', applyFilters);
        }
    });
}

// Apply filters
async function applyFilters() {
    currentFilters = {
        search: document.getElementById('searchInput')?.value || '',
        status: document.getElementById('statusFilter')?.value || '',
        category: document.getElementById('categoryFilter')?.value || '',
        dateFrom: document.getElementById('dateFrom')?.value || '',
        dateTo: document.getElementById('dateTo')?.value || ''
    };
    
    currentPage = 1;
    await loadNotifications();
}

// Load notifications
async function loadNotifications() {
    try {
        const container = document.getElementById('notificationsGrid');
        container.innerHTML = '<div class="loading"><div class="spinner"></div></div>';

        const notifications = await loadNotificationsCache();
        allNotifications = notifications.filter(notification => matchesFilters(notification, currentFilters));
        
        if (allNotifications.length === 0) {
            container.innerHTML = `
                <div class="empty-state">
                    <div class="empty-icon">📭</div>
                    <p class="empty-text">Không tìm thấy thông báo nào</p>
                    <p class="empty-hint">Thử thay đổi bộ lọc hoặc thêm thông báo mới</p>
                </div>
            `;
            document.getElementById('pagination').style.display = 'none';
            return;
        }
        
        // Pagination
        const totalPages = Math.ceil(allNotifications.length / itemsPerPage);
        const startIndex = (currentPage - 1) * itemsPerPage;
        const endIndex = startIndex + itemsPerPage;
        const pageNotifications = allNotifications.slice(startIndex, endIndex);
        
        // Render notifications
        container.innerHTML = pageNotifications.map(notification => 
            renderNotificationCard(notification)
        ).join('');
        
        // Update pagination
        updatePagination(totalPages);
        
    } catch (error) {
        console.error('Error loading notifications:', error);
        document.getElementById('notificationsGrid').innerHTML = `
            <div class="empty-state">
                <div class="empty-icon">⚠️</div>
                <p class="empty-text">Lỗi khi tải thông báo</p>
            </div>
        `;
    }
}

// Render notification card (Facebook style)
function renderNotificationCard(notification) {
    const timeAgo = formatTimeAgo(notification.createdAt?.toDate());
    const statusBadge = getStatusBadge(notification.status);
    const categoryBadge = getCategoryBadge(notification.category);
    
    return `
        <div class="notification-post">
            <div class="post-header">
                <div class="post-meta">
                    <div class="post-avatar">📢</div>
                    <div class="post-info">
                        <h3>Thông báo ${notification.category || 'Hệ thống'}</h3>
                        <div class="post-time">
                            <svg viewBox="0 0 24 24" fill="currentColor" width="16" height="16">
                                <path d="M11.99 2C6.47 2 2 6.48 2 12s4.47 10 9.99 10C17.52 22 22 17.52 22 12S17.52 2 11.99 2zM12 20c-4.42 0-8-3.58-8-8s3.58-8 8-8 8 3.58 8 8-3.58 8-8 8z"/>
                                <path d="M12.5 7H11v6l5.25 3.15.75-1.23-4.5-2.67z"/>
                            </svg>
                            <span>${timeAgo}</span>
                        </div>
                    </div>
                </div>
                <div class="post-badges">
                    ${statusBadge}
                    ${categoryBadge}
                </div>
            </div>
            
            <div class="post-content">
                <h2 class="post-title">${notification.title}</h2>
                <p class="post-text">${truncateText(notification.content, 200)}</p>
                ${notification.imageUrl ? `
                    <img src="${notification.imageUrl}" 
                         alt="${notification.title}" 
                         class="post-image"
                         onclick="window.open('${notification.imageUrl}', '_blank')">
                ` : ''}
            </div>
            
            <div class="post-footer">
                <div class="post-stats">
                    <div class="post-stat">
                        <svg viewBox="0 0 24 24" fill="currentColor" width="20" height="20">
                            <path d="M12 4.5C7 4.5 2.73 7.61 1 12c1.73 4.39 6 7.5 11 7.5s9.27-3.11 11-7.5c-1.73-4.39-6-7.5-11-7.5zM12 17c-2.76 0-5-2.24-5-5s2.24-5 5-5 5 2.24 5 5-2.24 5-5 5zm0-8c-1.66 0-3 1.34-3 3s1.34 3 3 3 3-1.34 3-3-1.34-3-3-3z"/>
                        </svg>
                        <span>${formatNumber(notification.views || 0)} lượt xem</span>
                    </div>
                </div>
                <div class="post-actions">
                    <button class="btn-icon" onclick="window.location.href='chi-tiet-thongbao.html?id=${notification.id}'" title="Xem chi tiết">
                        <svg viewBox="0 0 24 24" fill="currentColor" width="20" height="20">
                            <path d="M12 4.5C7 4.5 2.73 7.61 1 12c1.73 4.39 6 7.5 11 7.5s9.27-3.11 11-7.5c-1.73-4.39-6-7.5-11-7.5zM12 17c-2.76 0-5-2.24-5-5s2.24-5 5-5 5 2.24 5 5-2.24 5-5 5zm0-8c-1.66 0-3 1.34-3 3s1.34 3 3 3 3-1.34 3-3-1.34-3-3-3z"/>
                        </svg>
                    </button>
                    <button class="btn-icon" onclick="window.location.href='them-thongbao.html?id=${notification.id}'" title="Chỉnh sửa">
                        <svg viewBox="0 0 24 24" fill="currentColor" width="20" height="20">
                            <path d="M3 17.25V21h3.75L17.81 9.94l-3.75-3.75L3 17.25zM20.71 7.04c.39-.39.39-1.02 0-1.41l-2.34-2.34c-.39-.39-1.02-.39-1.41 0l-1.83 1.83 3.75 3.75 1.83-1.83z"/>
                        </svg>
                    </button>
                    <button class="btn-icon danger" onclick="openDeleteModal('${notification.id}')" title="Xóa">
                        <svg viewBox="0 0 24 24" fill="currentColor" width="20" height="20">
                            <path d="M6 19c0 1.1.9 2 2 2h8c1.1 0 2-.9 2-2V7H6v12zM19 4h-3.5l-1-1h-5l-1 1H5v2h14V4z"/>
                        </svg>
                    </button>
                </div>
            </div>
        </div>
    `;
}

// Update pagination
function updatePagination(totalPages) {
    const pagination = document.getElementById('pagination');
    const pageInfo = document.getElementById('pageInfo');
    const prevBtn = document.getElementById('prevBtn');
    const nextBtn = document.getElementById('nextBtn');
    
    if (totalPages <= 1) {
        pagination.style.display = 'none';
        return;
    }
    
    pagination.style.display = 'flex';
    pageInfo.textContent = `Trang ${currentPage} / ${totalPages}`;
    
    prevBtn.disabled = currentPage === 1;
    nextBtn.disabled = currentPage === totalPages;
}

// Pagination functions
function goToPreviousPage() {
    if (currentPage > 1) {
        currentPage--;
        loadNotifications();
    }
}

function goToNextPage() {
    const totalPages = Math.ceil(allNotifications.length / itemsPerPage);
    if (currentPage < totalPages) {
        currentPage++;
        loadNotifications();
    }
}

// Delete modal functions
function openDeleteModal(id) {
    deleteTargetId = id;
    document.getElementById('deleteModal').classList.add('active');
}

function closeDeleteModal() {
    deleteTargetId = null;
    document.getElementById('deleteModal').classList.remove('active');
}

async function confirmDelete() {
    if (!deleteTargetId) return;
    
    try {
        await deleteNotification(deleteTargetId);
        notificationsCache = notificationsCache.filter(notification => notification.id !== deleteTargetId);
        showToast('Xóa thông báo thành công!', 'success');
        closeDeleteModal();
        await loadNotifications();
    } catch (error) {
        console.error('Error deleting notification:', error);
        showToast('Lỗi khi xóa thông báo!', 'error');
    }
}

// Initialize when Firebase is ready
if (firebase.apps.length > 0) {
    initNotifications();
} else {
    setTimeout(initNotifications, 1000);
}

console.log('Notifications.js loaded successfully');