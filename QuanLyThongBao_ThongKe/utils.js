// ==========================================
// UTILITY FUNCTIONS
// ==========================================

// Format timestamp to date
function timestampToDate(timestamp) {
    if (!timestamp) return null;
    return timestamp.toDate ? timestamp.toDate() : new Date(timestamp);
}

// Format date to string
function formatDate(date) {
    if (!date) return 'N/A';
    const d = date instanceof Date ? date : timestampToDate(date);
    if (!d) return 'N/A';
    
    const day = d.getDate().toString().padStart(2, '0');
    const month = (d.getMonth() + 1).toString().padStart(2, '0');
    const year = d.getFullYear();
    return `${day}/${month}/${year}`;
}

// Format time ago
function formatTimeAgo(date) {
    if (!date) return 'Vừa xong';
    
    const d = date instanceof Date ? date : timestampToDate(date);
    if (!d) return 'Vừa xong';
    
    const seconds = Math.floor((new Date() - d) / 1000);
    
    if (seconds < 60) return 'Vừa xong';
    if (seconds < 3600) return `${Math.floor(seconds / 60)} phút trước`;
    if (seconds < 86400) return `${Math.floor(seconds / 3600)} giờ trước`;
    if (seconds < 604800) return `${Math.floor(seconds / 86400)} ngày trước`;
    if (seconds < 2592000) return `${Math.floor(seconds / 604800)} tuần trước`;
    if (seconds < 31536000) return `${Math.floor(seconds / 2592000)} tháng trước`;
    return `${Math.floor(seconds / 31536000)} năm trước`;
}

// Get status badge HTML
function getStatusBadge(status) {
    const badges = {
        'published': '<span class="badge success">Đã xuất bản</span>',
        'draft': '<span class="badge warning">Nháp</span>',
        'hidden': '<span class="badge danger">Ẩn</span>'
    };
    return badges[status] || '<span class="badge">N/A</span>';
}

// Get category badge HTML
function getCategoryBadge(category) {
    const badges = {
        'Học tập': '<span class="badge primary">Học tập</span>',
        'Sự kiện': '<span class="badge success">Sự kiện</span>',
        'Thông báo chung': '<span class="badge">Thông báo chung</span>',
        'Khẩn cấp': '<span class="badge danger">Khẩn cấp</span>'
    };
    return badges[category] || `<span class="badge">${category}</span>`;
}

// Show toast notification
function showToast(message, type = 'info') {
    const container = document.getElementById('toastContainer');
    if (!container) return;
    
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    
    const icons = {
        success: '✓',
        error: '✕',
        warning: '⚠',
        info: 'ℹ'
    };
    
    toast.innerHTML = `
        <div style="font-size: 1.25rem;">${icons[type] || icons.info}</div>
        <div class="toast-message">${message}</div>
        <button class="toast-close" onclick="this.parentElement.remove()">✕</button>
    `;
    
    container.appendChild(toast);
    
    setTimeout(() => {
        toast.style.animation = 'slideInRight 0.3s ease reverse';
        setTimeout(() => toast.remove(), 300);
    }, 3000);
}

// Check if Firebase is ready
function requireFirebase() {
    if (!firebase.apps.length) {
        console.error('Firebase not initialized');
        return false;
    }
    return true;
}

// Format number with commas
function formatNumber(num) {
    return num.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ",");
}

// Truncate text
function truncateText(text, maxLength = 100) {
    if (!text) return '';
    if (text.length <= maxLength) return text;
    return text.substring(0, maxLength) + '...';
}

// Generate random color
function getRandomColor() {
    const colors = [
        '#3b82f6', '#10b981', '#f59e0b', '#ef4444', 
        '#8b5cf6', '#ec4899', '#14b8a6', '#f97316'
    ];
    return colors[Math.floor(Math.random() * colors.length)];
}

// Debounce function
function debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
}

// Export to CSV
function exportToCSV(data, filename) {
    if (!data || data.length === 0) {
        showToast('Không có dữ liệu để xuất', 'warning');
        return;
    }
    
    const headers = Object.keys(data[0]);
    const csvContent = [
        headers.join(','),
        ...data.map(row => headers.map(header => {
            const value = row[header];
            return typeof value === 'string' ? `"${value.replace(/"/g, '""')}"` : value;
        }).join(','))
    ].join('\n');
    
    const blob = new Blob(['\uFEFF' + csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = filename;
    link.click();
}

// Export to JSON
function exportToJSON(data, filename) {
    if (!data || data.length === 0) {
        showToast('Không có dữ liệu để xuất', 'warning');
        return;
    }
    
    const json = JSON.stringify(data, null, 2);
    const blob = new Blob([json], { type: 'application/json' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = filename;
    link.click();
}

console.log('Utils loaded successfully');