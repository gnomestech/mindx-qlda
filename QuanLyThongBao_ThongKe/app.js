// ==========================================
// MAIN APPLICATION LOGIC
// ==========================================

// Check authentication state
firebase.auth().onAuthStateChanged((user) => {
    const publicPages = ['index.html', 'admin-login.html', ''];
    const currentPage = window.location.pathname.split('/').pop();
    
    if (!user && !publicPages.includes(currentPage)) {
        window.location.href = 'admin-login.html';
    } else if (user && publicPages.includes(currentPage)) {
        window.location.href = 'dashboard.html';
    }
    
    // Update user info in header
    if (user) {
        const userName = document.getElementById('adminName');
        if (userName) {
            userName.textContent = user.email.split('@')[0];
        }
        
        const avatars = document.querySelectorAll('.avatar');
        avatars.forEach(avatar => {
            if (avatar.textContent.length === 1) {
                avatar.textContent = user.email.charAt(0).toUpperCase();
            }
        });
    }
});

// Logout function
async function logoutAdmin() {
    try {
        await firebase.auth().signOut();
        showToast('Đã đăng xuất thành công', 'success');
        setTimeout(() => {
            window.location.href = 'index.html';
        }, 1000);
    } catch (error) {
        console.error('Logout error:', error);
        showToast('Lỗi khi đăng xuất', 'error');
    }
}

// Mobile sidebar toggle
function toggleSidebar() {
    const sidebar = document.getElementById('sidebar');
    if (sidebar) {
        sidebar.classList.toggle('active');
    }
}

// Add hamburger menu for mobile
document.addEventListener('DOMContentLoaded', () => {
    const pageHeader = document.querySelector('.page-header .header-left');
    if (pageHeader && window.innerWidth <= 768) {
        const hamburger = document.createElement('button');
        hamburger.className = 'btn-icon';
        hamburger.style.marginRight = '1rem';
        hamburger.innerHTML = `
            <svg viewBox="0 0 24 24" fill="currentColor" width="24" height="24">
                <path d="M3 18h18v-2H3v2zm0-5h18v-2H3v2zm0-7v2h18V6H3z"/>
            </svg>
        `;
        hamburger.onclick = toggleSidebar;
        pageHeader.insertBefore(hamburger, pageHeader.firstChild);
    }
});

// Close sidebar on overlay click (mobile)
document.addEventListener('click', (e) => {
    const sidebar = document.getElementById('sidebar');
    if (sidebar && sidebar.classList.contains('active')) {
        if (!sidebar.contains(e.target) && !e.target.closest('.btn-icon')) {
            sidebar.classList.remove('active');
        }
    }
});

// Upload image to Firebase Storage
async function uploadImage(file, folder = 'notifications') {
    if (!file) return null;
    
    try {
        const fileName = `${folder}/${Date.now()}_${file.name}`;
        const storageRef = storage.ref(fileName);
        await storageRef.put(file);
        const url = await storageRef.getDownloadURL();
        return url;
    } catch (error) {
        console.error('Error uploading image:', error);
        throw error;
    }
}

// Delete image from Firebase Storage
async function deleteImage(url) {
    if (!url) return;
    
    try {
        const storageRef = storage.refFromURL(url);
        await storageRef.delete();
    } catch (error) {
        console.error('Error deleting image:', error);
    }
}

// Get all notifications with filters
async function getAllNotifications(filters = {}) {
    try {
        let query = db.collection('notifications');
        
        // Apply filters
        if (filters.status) {
            query = query.where('status', '==', filters.status);
        }
        
        if (filters.category) {
            query = query.where('category', '==', filters.category);
        }
        
        if (filters.dateFrom) {
            query = query.where('createdAt', '>=', firebase.firestore.Timestamp.fromDate(new Date(filters.dateFrom)));
        }
        
        if (filters.dateTo) {
            const endDate = new Date(filters.dateTo);
            endDate.setHours(23, 59, 59, 999);
            query = query.where('createdAt', '<=', firebase.firestore.Timestamp.fromDate(endDate));
        }
        
        // Sort by creation date
        query = query.orderBy('createdAt', 'desc');
        
        const snapshot = await query.get();
        let notifications = snapshot.docs.map(doc => ({
            id: doc.id,
            ...doc.data()
        }));
        
        // Client-side search filter
        if (filters.search) {
            const searchLower = filters.search.toLowerCase();
            notifications = notifications.filter(n => 
                n.title?.toLowerCase().includes(searchLower) ||
                n.content?.toLowerCase().includes(searchLower)
            );
        }
        
        return notifications;
    } catch (error) {
        console.error('Error getting notifications:', error);
        return [];
    }
}

// Get notification by ID
async function getNotificationById(id) {
    try {
        const doc = await db.collection('notifications').doc(id).get();
        if (doc.exists) {
            return { id: doc.id, ...doc.data() };
        }
        return null;
    } catch (error) {
        console.error('Error getting notification:', error);
        return null;
    }
}

// Create notification
async function createNotification(data) {
    try {
        data.createdAt = serverTimestamp();
        data.updatedAt = serverTimestamp();
        data.views = 0;
        
        const docRef = await db.collection('notifications').add(data);
        return docRef.id;
    } catch (error) {
        console.error('Error creating notification:', error);
        throw error;
    }
}

// Update notification
async function updateNotification(id, data) {
    try {
        data.updatedAt = serverTimestamp();
        await db.collection('notifications').doc(id).update(data);
    } catch (error) {
        console.error('Error updating notification:', error);
        throw error;
    }
}

// Delete notification
async function deleteNotification(id) {
    try {
        const notification = await getNotificationById(id);
        
        // Delete image if exists
        if (notification?.imageUrl) {
            await deleteImage(notification.imageUrl);
        }
        
        await db.collection('notifications').doc(id).delete();
    } catch (error) {
        console.error('Error deleting notification:', error);
        throw error;
    }
}

// Increment view count
async function incrementViews(id) {
    try {
        await db.collection('notifications').doc(id).update({
            views: firebase.firestore.FieldValue.increment(1)
        });
    } catch (error) {
        console.error('Error incrementing views:', error);
    }
}

// Get statistics
async function getStatistics(dateFrom = null, dateTo = null) {
    try {
        let query = db.collection('notifications');
        
        if (dateFrom) {
            query = query.where('createdAt', '>=', firebase.firestore.Timestamp.fromDate(new Date(dateFrom)));
        }
        
        if (dateTo) {
            const endDate = new Date(dateTo);
            endDate.setHours(23, 59, 59, 999);
            query = query.where('createdAt', '<=', firebase.firestore.Timestamp.fromDate(endDate));
        }
        
        const snapshot = await query.get();
        const notifications = snapshot.docs.map(doc => doc.data());
        
        const stats = {
            total: notifications.length,
            published: notifications.filter(n => n.status === 'published').length,
            draft: notifications.filter(n => n.status === 'draft').length,
            hidden: notifications.filter(n => n.status === 'hidden').length,
            totalViews: notifications.reduce((sum, n) => sum + (n.views || 0), 0),
            byCategory: {}
        };
        
        // Count by category
        notifications.forEach(n => {
            if (n.category) {
                stats.byCategory[n.category] = (stats.byCategory[n.category] || 0) + 1;
            }
        });
        
        return stats;
    } catch (error) {
        console.error('Error getting statistics:', error);
        return {
            total: 0,
            published: 0,
            draft: 0,
            hidden: 0,
            totalViews: 0,
            byCategory: {}
        };
    }
}

console.log('App.js loaded successfully');