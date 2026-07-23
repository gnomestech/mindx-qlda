// ==========================================
// DASHBOARD LOGIC
// ==========================================

let currentChartFilter = 30;
let dashboardNotificationsCache = [];

function toDateSafe(value) {
    if (!value) return null;
    if (value.toDate) return value.toDate();
    const date = new Date(value);
    return Number.isNaN(date.getTime()) ? null : date;
}

async function loadDashboardNotifications() {
    try {
        if (dashboardNotificationsCache.length > 0) {
            return dashboardNotificationsCache;
        }

        const snapshot = await db.collection('notifications').get();
        dashboardNotificationsCache = snapshot.docs.map(doc => ({
            id: doc.id,
            ...doc.data()
        })).sort((left, right) => {
            const leftTime = toDateSafe(left.createdAt)?.getTime() || 0;
            const rightTime = toDateSafe(right.createdAt)?.getTime() || 0;
            return rightTime - leftTime;
        });

        return dashboardNotificationsCache;
    } catch (error) {
        console.error('Error loading dashboard notifications:', error);
        return [];
    }
}

function buildPieChartSvg(categories) {
    const total = Object.values(categories).reduce((sum, value) => sum + value, 0);
    const colors = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899'];
    let currentAngle = -90;
    let svg = '<svg class="pie-chart" viewBox="0 0 200 200" aria-label="Biểu đồ tròn theo danh mục">';

    Object.entries(categories).forEach(([category, count], index) => {
        const angle = (count / total) * 360;
        const color = colors[index % colors.length];
        const radius = 80;
        const center = 100;
        const startAngle = currentAngle * Math.PI / 180;
        const endAngle = (currentAngle + angle) * Math.PI / 180;
        const x1 = center + radius * Math.cos(startAngle);
        const y1 = center + radius * Math.sin(startAngle);
        const x2 = center + radius * Math.cos(endAngle);
        const y2 = center + radius * Math.sin(endAngle);
        const largeArc = angle > 180 ? 1 : 0;

        svg += `<path d="M ${center} ${center} L ${x1} ${y1} A ${radius} ${radius} 0 ${largeArc} 1 ${x2} ${y2} Z" fill="${color}" stroke="#fff" stroke-width="2"><title>${category}: ${count}</title></path>`;
        currentAngle += angle;
    });

    svg += '</svg>';
    return svg;
}

// Initialize dashboard
async function initDashboard() {
    await loadDashboardStats();
    await loadBarChart();
    await loadRecentActivity();
    await loadCategoryStats();
}

// Load dashboard statistics
async function loadDashboardStats() {
    try {
        const stats = await getStatistics();
        
        document.getElementById('totalNotifications').textContent = formatNumber(stats.total);
        document.getElementById('publishedNotifications').textContent = formatNumber(stats.published);
        document.getElementById('draftNotifications').textContent = formatNumber(stats.draft);
        document.getElementById('totalViews').textContent = formatNumber(stats.totalViews);
        
        // Calculate percentage
        const publishedPercent = stats.total > 0 ? Math.round((stats.published / stats.total) * 100) : 0;
        document.getElementById('publishedPercent').textContent = `${publishedPercent}%`;
        
    } catch (error) {
        console.error('Error loading dashboard stats:', error);
    }
}

// Load bar chart
async function loadBarChart() {
    try {
        const container = document.getElementById('barChart');
        container.innerHTML = '<div class="loading"><div class="spinner"></div></div>';
        
        const days = currentChartFilter;
        const notifications = await loadDashboardNotifications();
        const endDate = new Date();
        const startDate = new Date();
        startDate.setDate(startDate.getDate() - days);

        const dataByDate = {};
        notifications.forEach(notification => {
            const createdAt = toDateSafe(notification.createdAt);
            if (createdAt && createdAt >= startDate && createdAt <= endDate) {
                const dateKey = createdAt.toISOString().split('T')[0];
                dataByDate[dateKey] = (dataByDate[dateKey] || 0) + 1;
            }
        });
        
        // Get last 7 days for display
        const chartData = [];
        const daysToShow = days === 7 ? 7 : 10;
        for (let i = daysToShow - 1; i >= 0; i--) {
            const date = new Date();
            date.setDate(date.getDate() - i);
            const dateKey = date.toISOString().split('T')[0];
            chartData.push({
                label: date.getDate() + '/' + (date.getMonth() + 1),
                value: dataByDate[dateKey] || 0
            });
        }
        
        // Render bar chart
        const maxValue = Math.max(...chartData.map(d => d.value), 1);
        
        container.innerHTML = `
            <div class="chart-frame">
                <div class="chart-y-axis">
                    <span>0</span>
                    <span>${Math.ceil(maxValue / 2)}</span>
                    <span>${maxValue}</span>
                </div>
                <div class="chart-bars">
                    ${chartData.map(d => {
                        const height = d.value === 0 ? 18 : Math.max(18, (d.value / maxValue) * 240);
                        return `
                            <div class="bar-wrapper">
                                <div class="bar ${d.value === 0 ? 'bar-empty' : ''}" style="height: ${height}px;">
                                    <span class="bar-value">${d.value}</span>
                                </div>
                                <span class="bar-label">${d.label}</span>
                            </div>
                        `;
                    }).join('')}
                </div>
            </div>
        `;
        
    } catch (error) {
        console.error('Error loading bar chart:', error);
        document.getElementById('barChart').innerHTML = '<div class="empty-state"><p>Lỗi khi tải biểu đồ</p></div>';
    }
}

// Load recent activity
async function loadRecentActivity() {
    try {
        const container = document.getElementById('recentActivity');
        
        const snapshot = await db.collection('notifications')
            .orderBy('createdAt', 'desc')
            .limit(5)
            .get();
        
        if (snapshot.empty) {
            container.innerHTML = '<div class="empty-state"><div class="empty-icon">📭</div><p class="empty-text">Chưa có thông báo</p></div>';
            return;
        }
        
        container.innerHTML = snapshot.docs.map(doc => {
            const data = doc.data();
            const timeAgo = formatTimeAgo(data.createdAt?.toDate());
            const statusBadge = getStatusBadge(data.status);
            
            return `
                <div style="padding: 1rem; border-bottom: 1px solid var(--border-light); cursor: pointer; transition: var(--transition);" 
                     onmouseover="this.style.background='var(--bg-hover)'" 
                     onmouseout="this.style.background='transparent'"
                     onclick="window.location.href='chi-tiet-thongbao.html?id=${doc.id}'">
                    <div style="display: flex; align-items: start; gap: 1rem;">
                        <div style="width: 40px; height: 40px; background: linear-gradient(135deg, var(--primary), var(--accent)); border-radius: 50%; display: flex; align-items: center; justify-content: center; color: white; font-size: 1.25rem; flex-shrink: 0;">
                            📢
                        </div>
                        <div style="flex: 1; min-width: 0;">
                            <h4 style="font-size: 0.9rem; margin-bottom: 0.25rem; font-weight: 600; white-space: nowrap; overflow: hidden; text-overflow: ellipsis;">${data.title}</h4>
                            <p style="font-size: 0.8rem; color: var(--text-secondary); margin-bottom: 0.5rem;">${truncateText(data.content, 60)}</p>
                            <div style="display: flex; gap: 0.5rem; align-items: center; flex-wrap: wrap;">
                                ${statusBadge}
                                <span style="font-size: 0.75rem; color: var(--text-tertiary);">${timeAgo}</span>
                            </div>
                        </div>
                    </div>
                </div>
            `;
        }).join('');
        
    } catch (error) {
        console.error('Error loading recent activity:', error);
        document.getElementById('recentActivity').innerHTML = '<div class="empty-state"><p>Lỗi khi tải dữ liệu</p></div>';
    }
}

// Load category statistics
async function loadCategoryStats() {
    try {
        const container = document.getElementById('categoryChart');
        container.innerHTML = '<div class="loading"><div class="spinner"></div></div>';
        
        const notifications = await loadDashboardNotifications();
        const categories = {};

        notifications.forEach(notification => {
            if (notification.category) {
                categories[notification.category] = (categories[notification.category] || 0) + 1;
            }
        });
        
        if (Object.keys(categories).length === 0) {
            container.innerHTML = '<div class="empty-state"><div class="empty-icon">📊</div><p class="empty-text">Chưa có dữ liệu</p></div>';
            return;
        }
        
        const total = Object.values(categories).reduce((sum, val) => sum + val, 0);
        const colors = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899'];

        container.innerHTML = `
            <div style="display: flex; align-items: center; justify-content: center; gap: 3rem; flex-wrap: wrap;">
                <div>
                    ${buildPieChartSvg(categories)}
                </div>
                <div class="pie-legend">
                    ${Object.entries(categories).map(([category, count], index) => {
                        const color = colors[index % colors.length];
                        const percentage = ((count / total) * 100).toFixed(1);
                        return `
                            <div class="legend-item">
                                <div class="legend-color" style="background: ${color};"></div>
                                <span class="legend-label">${category}</span>
                                <span class="legend-value">${count} (${percentage}%)</span>
                            </div>
                        `;
                    }).join('')}
                </div>
            </div>
        `;
        
    } catch (error) {
        console.error('Error loading category stats:', error);
        document.getElementById('categoryChart').innerHTML = '<div class="empty-state"><p>Lỗi khi tải biểu đồ</p></div>';
    }
}

// Refresh charts
async function refreshCharts() {
    await loadBarChart();
    await loadCategoryStats();
    showToast('Đã làm mới dữ liệu', 'success');
}

// Chart filter change
document.addEventListener('DOMContentLoaded', () => {
    const chartFilter = document.getElementById('chartFilter');
    if (chartFilter) {
        chartFilter.addEventListener('change', (e) => {
            currentChartFilter = parseInt(e.target.value);
            loadBarChart();
        });
    }
});

// Initialize when Firebase is ready
if (firebase.apps.length > 0) {
    initDashboard();
} else {
    setTimeout(initDashboard, 1000);
}

console.log('Dashboard.js loaded successfully');