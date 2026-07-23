// ==========================================
// STATISTICS & REPORTS
// ==========================================

let cachedNotifications = [];

function toDateSafe(value) {
    if (!value) return null;
    if (value.toDate) return value.toDate();
    const date = new Date(value);
    return Number.isNaN(date.getTime()) ? null : date;
}

async function loadAllNotificationsForStats() {
    try {
        if (cachedNotifications.length > 0) {
            return cachedNotifications;
        }

        const snapshot = await db.collection('notifications').get();
        cachedNotifications = snapshot.docs.map(doc => ({
            id: doc.id,
            ...doc.data()
        })).sort((left, right) => {
            const leftTime = toDateSafe(left.createdAt)?.getTime() || 0;
            const rightTime = toDateSafe(right.createdAt)?.getTime() || 0;
            return rightTime - leftTime;
        });

        return cachedNotifications;
    } catch (error) {
        console.error('Error loading notifications for stats:', error);
        return [];
    }
}

function calculateStats(notifications) {
    const stats = {
        total: notifications.length,
        published: notifications.filter(n => n.status === 'published').length,
        draft: notifications.filter(n => n.status === 'draft').length,
        hidden: notifications.filter(n => n.status === 'hidden').length,
        totalViews: notifications.reduce((sum, n) => sum + (n.views || 0), 0),
        byCategory: {}
    };

    notifications.forEach(n => {
        if (n.category) {
            stats.byCategory[n.category] = (stats.byCategory[n.category] || 0) + 1;
        }
    });

    return stats;
}

// Initialize statistics page
async function initStatistics() {
    await loadStatisticsOverview();
    await loadMonthlyStats();
    await loadTopViewed();
    await loadCategoryDistribution();
    await loadExportHistory();
    setDefaultDates();
}

// Set default dates for export
function setDefaultDates() {
    const today = new Date();
    const lastMonth = new Date();
    lastMonth.setMonth(lastMonth.getMonth() - 1);
    
    document.getElementById('exportDateFrom').value = lastMonth.toISOString().split('T')[0];
    document.getElementById('exportDateTo').value = today.toISOString().split('T')[0];
}

// Load statistics overview
async function loadStatisticsOverview() {
    try {
        const notifications = await loadAllNotificationsForStats();
        const stats = calculateStats(notifications);
        
        document.getElementById('statTotal').textContent = formatNumber(stats.total);
        document.getElementById('statPublished').textContent = formatNumber(stats.published);
        document.getElementById('statViews').textContent = formatNumber(stats.totalViews);
        
        // Calculate average per month (last 6 months)
        const sixMonthsAgo = new Date();
        sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);

        const recentCount = notifications.filter(notification => {
            const createdAt = toDateSafe(notification.createdAt);
            return createdAt && createdAt >= sixMonthsAgo;
        }).length;

        const average = Math.round(recentCount / 6);
        document.getElementById('statAverage').textContent = formatNumber(average);
        
        const publishedPercent = stats.total > 0 ? ((stats.published / stats.total) * 100).toFixed(1) : 0;
        document.getElementById('statPublishedChange').textContent = `${publishedPercent}%`;
        
    } catch (error) {
        console.error('Error loading statistics overview:', error);
    }
}

// Load monthly statistics
async function loadMonthlyStats() {
    try {
        const container = document.getElementById('monthlyChart');
        container.innerHTML = '<div class="loading"><div class="spinner"></div></div>';
        
        const notifications = await loadAllNotificationsForStats();
        const sixMonthsAgo = new Date();
        sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);
        
        // Group by month
        const monthlyData = {};
        notifications.forEach(notification => {
            const createdAt = toDateSafe(notification.createdAt);
            if (createdAt && createdAt >= sixMonthsAgo) {
                const monthKey = `${createdAt.getFullYear()}-${(createdAt.getMonth() + 1).toString().padStart(2, '0')}`;
                monthlyData[monthKey] = (monthlyData[monthKey] || 0) + 1;
            }
        });
        
        // Generate last 6 months
        const chartData = [];
        for (let i = 5; i >= 0; i--) {
            const date = new Date();
            date.setMonth(date.getMonth() - i);
            const monthKey = `${date.getFullYear()}-${(date.getMonth() + 1).toString().padStart(2, '0')}`;
            chartData.push({
                label: `${date.getMonth() + 1}/${date.getFullYear()}`,
                value: monthlyData[monthKey] || 0
            });
        }
        
        // Render chart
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
        console.error('Error loading monthly stats:', error);
        document.getElementById('monthlyChart').innerHTML = '<div class="empty-state"><p>Lỗi khi tải dữ liệu</p></div>';
    }
}

// Load top viewed notifications
async function loadTopViewed() {
    try {
        const container = document.getElementById('topViewed');
        const notifications = await loadAllNotificationsForStats();
        const topViewed = notifications
            .filter(notification => notification.status === 'published')
            .sort((left, right) => (right.views || 0) - (left.views || 0))
            .slice(0, 10);

        if (topViewed.length === 0) {
            container.innerHTML = '<div class="empty-state"><p>Chưa có dữ liệu</p></div>';
            return;
        }
        
        container.innerHTML = topViewed.map((data, index) => {
            const medals = ['🥇', '🥈', '🥉'];
            const medal = index < 3 ? medals[index] : `${index + 1}.`;
            
            return `
                <div style="display: flex; align-items: center; gap: 1rem; padding: 1rem; border-bottom: 1px solid var(--border-light); cursor: pointer; transition: var(--transition);" 
                     onmouseover="this.style.background='var(--bg-hover)'" 
                     onmouseout="this.style.background='transparent'"
                     onclick="window.location.href='chi-tiet-thongbao.html?id=${data.id}'">
                    <div style="font-size: 1.5rem; width: 40px; text-align: center;">${medal}</div>
                    <div style="flex: 1; min-width: 0;">
                        <h4 style="font-size: 0.95rem; font-weight: 600; margin-bottom: 0.25rem; white-space: nowrap; overflow: hidden; text-overflow: ellipsis;">${data.title}</h4>
                        <p style="font-size: 0.85rem; color: var(--text-secondary);">${getCategoryBadge(data.category)}</p>
                    </div>
                    <div style="text-align: right;">
                        <div style="font-size: 1.25rem; font-weight: 700; color: var(--primary);">${formatNumber(data.views || 0)}</div>
                        <div style="font-size: 0.75rem; color: var(--text-tertiary);">lượt xem</div>
                    </div>
                </div>
            `;
        }).join('');
        
    } catch (error) {
        console.error('Error loading top viewed:', error);
        document.getElementById('topViewed').innerHTML = '<div class="empty-state"><p>Lỗi khi tải dữ liệu</p></div>';
    }
}

// Load category distribution
async function loadCategoryDistribution() {
    try {
        const container = document.getElementById('categoryDistribution');
        container.innerHTML = '<div class="loading"><div class="spinner"></div></div>';
        
        const notifications = await loadAllNotificationsForStats();
        const categories = calculateStats(notifications).byCategory;
        
        if (Object.keys(categories).length === 0) {
            container.innerHTML = '<div class="empty-state"><p>Chưa có dữ liệu</p></div>';
            return;
        }
        
        const total = Object.values(categories).reduce((sum, val) => sum + val, 0);
        const colors = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899'];
        
        let html = '<div style="display: flex; align-items: center; justify-content: center; gap: 3rem; flex-wrap: wrap;">';
        
        // Simple pie chart representation
        html += '<svg width="200" height="200" viewBox="0 0 200 200" style="transform: rotate(-90deg);">';
        
        let currentAngle = 0;
        Object.entries(categories).forEach(([category, count], index) => {
            const angle = (count / total) * 360;
            const color = colors[index % colors.length];
            const radius = 80;
            const centerX = 100;
            const centerY = 100;
            
            const startAngle = currentAngle * Math.PI / 180;
            const endAngle = (currentAngle + angle) * Math.PI / 180;
            
            const x1 = centerX + radius * Math.cos(startAngle);
            const y1 = centerY + radius * Math.sin(startAngle);
            const x2 = centerX + radius * Math.cos(endAngle);
            const y2 = centerY + radius * Math.sin(endAngle);
            
            const largeArc = angle > 180 ? 1 : 0;
            
            html += `
                <path d="M ${centerX} ${centerY} L ${x1} ${y1} A ${radius} ${radius} 0 ${largeArc} 1 ${x2} ${y2} Z" 
                      fill="${color}" stroke="white" stroke-width="2">
                    <title>${category}: ${count} (${((count / total) * 100).toFixed(1)}%)</title>
                </path>
            `;
            
            currentAngle += angle;
        });
        
        html += '</svg>';
        
        // Legend
        html += '<div class="pie-legend">';
        Object.entries(categories).forEach(([category, count], index) => {
            const color = colors[index % colors.length];
            const percentage = ((count / total) * 100).toFixed(1);
            html += `
                <div class="legend-item">
                    <div class="legend-color" style="background: ${color};"></div>
                    <span class="legend-label">${category}</span>
                    <span class="legend-value">${count} (${percentage}%)</span>
                </div>
            `;
        });
        html += '</div></div>';
        
        container.innerHTML = html;
        
    } catch (error) {
        console.error('Error loading category distribution:', error);
        document.getElementById('categoryDistribution').innerHTML = '<div class="empty-state"><p>Lỗi khi tải dữ liệu</p></div>';
    }
}

// Load export history
async function loadExportHistory() {
    try {
        const snapshot = await db.collection('export_history')
            .orderBy('exportedAt', 'desc')
            .limit(10)
            .get();
        
        const tbody = document.getElementById('exportHistory');
        
        if (snapshot.empty) {
            tbody.innerHTML = '<tr><td colspan="4" style="text-align: center; color: var(--text-tertiary);">Chưa có lịch sử xuất báo cáo</td></tr>';
            return;
        }
        
        tbody.innerHTML = snapshot.docs.map(doc => {
            const data = doc.data();
            return `
                <tr>
                    <td>${formatDate(data.exportedAt?.toDate())}</td>
                    <td><span class="badge">${data.format}</span></td>
                    <td>${formatDate(data.dateFrom)} - ${formatDate(data.dateTo)}</td>
                    <td>${formatNumber(data.recordCount || 0)}</td>
                </tr>
            `;
        }).join('');
        
    } catch (error) {
        console.error('Error loading export history:', error);
    }
}

// Export report
async function exportReport() {
    const format = document.getElementById('exportFormat').value;
    const dateFrom = document.getElementById('exportDateFrom').value;
    const dateTo = document.getElementById('exportDateTo').value;
    
    if (!dateFrom || !dateTo) {
        showToast('Vui lòng chọn phạm vi thời gian', 'warning');
        return;
    }
    
    try {
        showToast('Đang xuất báo cáo...', 'info');
        
        const notifications = await getAllNotifications({ dateFrom, dateTo });
        
        if (notifications.length === 0) {
            showToast('Không có dữ liệu trong khoảng thời gian này', 'warning');
            return;
        }
        
        // Prepare data for export
        const exportData = notifications.map(n => ({
            'Tiêu đề': n.title,
            'Danh mục': n.category,
            'Trạng thái': n.status,
            'Lượt xem': n.views || 0,
            'Ngày tạo': formatDate(n.createdAt?.toDate()),
            'Nội dung': n.content
        }));
        
        // Export based on format
        const filename = `bao-cao-thong-bao_${dateFrom}_${dateTo}`;
        
        if (format === 'csv') {
            exportToCSV(exportData, `${filename}.csv`);
        } else if (format === 'excel') {
            // For Excel, we'll use CSV format (can be enhanced with a library like xlsx)
            exportToCSV(exportData, `${filename}.csv`);
            showToast('Đã xuất file CSV. Có thể mở bằng Excel', 'success');
        } else if (format === 'pdf') {
            showToast('Tính năng xuất PDF đang phát triển. Vui lòng dùng CSV/Excel', 'info');
            return;
        }
        
        // Save export history
        await db.collection('export_history').add({
            format: format.toUpperCase(),
            dateFrom: new Date(dateFrom),
            dateTo: new Date(dateTo),
            recordCount: notifications.length,
            exportedAt: serverTimestamp()
        });
        
        showToast(`Đã xuất ${notifications.length} bản ghi thành công!`, 'success');
        await loadExportHistory();
        
    } catch (error) {
        console.error('Error exporting report:', error);
        showToast('Lỗi khi xuất báo cáo!', 'error');
    }
}

// Initialize when Firebase is ready
if (firebase.apps.length > 0) {
    initStatistics();
} else {
    setTimeout(initStatistics, 1000);
}

console.log('Statistics.js loaded successfully');