// Authentication functions
class AuthManager {
    constructor() {
        this.auth = window.auth;
        this.provider = window.provider;
        this.currentUser = null;
        this.init();
    }

    init() {
        // Listen for auth state changes
        this.auth.onAuthStateChanged((user) => {
            console.log('Auth state changed:', user ? 'User signed in' : 'User signed out');
            this.currentUser = user;
            this.updateUI();
        });
        
        // Also check current user immediately
        const currentUser = this.auth.currentUser;
        if (currentUser) {
            console.log('Current user found on init:', currentUser.email);
            this.currentUser = currentUser;
            this.updateUI();
        }
    }

    // Sign up with email and password
    async signUp(email, password) {
        try {
            const userCredential = await this.auth.createUserWithEmailAndPassword(email, password);
            this.showMessage('Đăng ký thành công!', 'success');
            return userCredential.user;
        } catch (error) {
            this.showMessage(this.getErrorMessage(error.code), 'error');
            throw error;
        }
    }

    // Sign in with email and password
    async signIn(email, password) {
        try {
            const userCredential = await this.auth.signInWithEmailAndPassword(email, password);
            this.showMessage('Đăng nhập thành công!', 'success');
            return userCredential.user;
        } catch (error) {
            this.showMessage(this.getErrorMessage(error.code), 'error');
            throw error;
        }
    }

    // Sign in with Google
    async signInWithGoogle() {
        try {
            const result = await this.auth.signInWithPopup(this.provider);
            this.showMessage('Đăng nhập Google thành công!', 'success');
            return result.user;
        } catch (error) {
            this.showMessage(this.getErrorMessage(error.code), 'error');
            throw error;
        }
    }

    // Sign out
    async signOut() {
        try {
            console.log('Bắt đầu đăng xuất...');
            console.log('Auth object:', this.auth);
            console.log('Current user before signout:', this.currentUser);
            
            await this.auth.signOut();
            console.log('Đăng xuất Firebase thành công');
            
            // Reset current user
            this.currentUser = null;
            
            // Update UI immediately
            this.updateUI();
            
            this.showMessage('Đăng xuất thành công!', 'success');
            console.log('Đăng xuất hoàn tất');
        } catch (error) {
            console.error('Lỗi khi đăng xuất:', error);
            this.showMessage('Lỗi khi đăng xuất: ' + error.message, 'error');
            throw error;
        }
    }

    // Update UI based on auth state
    updateUI() {
        console.log('Updating UI... Current user:', this.currentUser);
        
        const profileDropdown = document.getElementById('profile-dropdown');
        const authButtons = document.getElementById('auth-buttons');
        const userInfo = document.getElementById('user-info');

        console.log('Found elements:', {
            profileDropdown: !!profileDropdown,
            authButtons: !!authButtons,
            userInfo: !!userInfo
        });

        if (this.currentUser) {
            // User is signed in
            console.log('User is signed in, showing profile dropdown');
            if (profileDropdown) {
                profileDropdown.classList.add('show');
                // Reset dropdown menu state
                const dropdownMenu = document.getElementById('dropdown-menu');
                const dropdownArrow = document.getElementById('dropdown-arrow');
                if (dropdownMenu) {
                    dropdownMenu.style.display = 'none';
                }
                if (dropdownArrow) {
                    dropdownArrow.style.transform = 'rotate(0deg)';
                }
            }
            if (authButtons) {
                authButtons.classList.add('hidden');
            }
            if (userInfo) {
                userInfo.innerHTML = `
                    <div class="user-profile">
                        <img src="${this.currentUser.photoURL || 'assets/images/avatar-01.jpg'}" alt="Profile" class="user-avatar">
                        <span class="user-name">${this.currentUser.displayName || this.currentUser.email}</span>
                    </div>
                `;
            }
        } else {
            // User is signed out
            console.log('User is signed out, showing auth buttons');
            if (profileDropdown) {
                profileDropdown.classList.remove('show');
            }
            if (authButtons) {
                authButtons.classList.remove('hidden');
            }
            if (userInfo) {
                userInfo.innerHTML = '';
            }
        }
    }

    // Show message to user
    showMessage(message, type) {
        // Create message element
        const messageDiv = document.createElement('div');
        messageDiv.className = `auth-message ${type}`;
        messageDiv.textContent = message;
        
        // Add to page
        document.body.appendChild(messageDiv);
        
        // Remove after 3 seconds
        setTimeout(() => {
            if (messageDiv.parentNode) {
                messageDiv.parentNode.removeChild(messageDiv);
            }
        }, 3000);
    }

    // Get Vietnamese error messages
    getErrorMessage(errorCode) {
        const errorMessages = {
            'auth/user-not-found': 'Không tìm thấy tài khoản với email này.',
            'auth/wrong-password': 'Mật khẩu không đúng.',
            'auth/email-already-in-use': 'Email đã được sử dụng.',
            'auth/weak-password': 'Mật khẩu phải có ít nhất 6 ký tự.',
            'auth/invalid-email': 'Email không hợp lệ.',
            'auth/too-many-requests': 'Quá nhiều lần thử đăng nhập. Vui lòng thử lại sau.',
            'auth/popup-closed-by-user': 'Cửa sổ đăng nhập đã bị đóng.',
            'auth/cancelled-popup-request': 'Yêu cầu đăng nhập đã bị hủy.',
            'auth/account-exists-with-different-credential': 'Tài khoản đã tồn tại với phương thức đăng nhập khác.',
            'auth/operation-not-allowed': 'Phương thức đăng nhập này không được phép.',
            'auth/user-disabled': 'Tài khoản đã bị vô hiệu hóa.',
            'auth/invalid-credential': 'Thông tin đăng nhập không hợp lệ.',
            'auth/network-request-failed': 'Lỗi kết nối mạng.',
            'auth/requires-recent-login': 'Vui lòng đăng nhập lại để thực hiện hành động này.',
            'auth/user-mismatch': 'Thông tin người dùng không khớp.',
            'auth/credential-already-in-use': 'Thông tin đăng nhập đã được sử dụng.',
            'auth/invalid-verification-code': 'Mã xác minh không hợp lệ.',
            'auth/invalid-verification-id': 'ID xác minh không hợp lệ.',
            'auth/missing-verification-code': 'Thiếu mã xác minh.',
            'auth/missing-verification-id': 'Thiếu ID xác minh.',
            'auth/quota-exceeded': 'Đã vượt quá giới hạn.',
            'auth/retry-limit-exceeded': 'Đã vượt quá số lần thử.',
            'auth/timeout': 'Hết thời gian chờ.',
            'auth/unauthorized-domain': 'Domain không được phép.',
            'auth/web-storage-unsupported': 'Web storage không được hỗ trợ.',
            'auth/expired-action-code': 'Mã hành động đã hết hạn.',
            'auth/invalid-action-code': 'Mã hành động không hợp lệ.',
            'auth/missing-action-code': 'Thiếu mã hành động.',
            'auth/weak-password': 'Mật khẩu quá yếu.',
            'auth/email-already-in-use': 'Email đã được sử dụng.',
            'auth/invalid-email': 'Email không hợp lệ.',
            'auth/user-not-found': 'Không tìm thấy người dùng.',
            'auth/wrong-password': 'Mật khẩu không đúng.',
            'auth/too-many-requests': 'Quá nhiều yêu cầu.',
            'auth/operation-not-allowed': 'Thao tác không được phép.',
            'auth/user-disabled': 'Người dùng đã bị vô hiệu hóa.',
            'auth/invalid-credential': 'Thông tin đăng nhập không hợp lệ.',
            'auth/network-request-failed': 'Lỗi kết nối mạng.',
            'auth/requires-recent-login': 'Yêu cầu đăng nhập gần đây.',
            'auth/user-mismatch': 'Không khớp người dùng.',
            'auth/credential-already-in-use': 'Thông tin đăng nhập đã được sử dụng.',
            'auth/invalid-verification-code': 'Mã xác minh không hợp lệ.',
            'auth/invalid-verification-id': 'ID xác minh không hợp lệ.',
            'auth/missing-verification-code': 'Thiếu mã xác minh.',
            'auth/missing-verification-id': 'Thiếu ID xác minh.',
            'auth/quota-exceeded': 'Vượt quá hạn ngạch.',
            'auth/retry-limit-exceeded': 'Vượt quá giới hạn thử lại.',
            'auth/timeout': 'Hết thời gian.',
            'auth/unauthorized-domain': 'Domain không được ủy quyền.',
            'auth/web-storage-unsupported': 'Web storage không được hỗ trợ.',
            'auth/expired-action-code': 'Mã hành động đã hết hạn.',
            'auth/invalid-action-code': 'Mã hành động không hợp lệ.',
            'auth/missing-action-code': 'Thiếu mã hành động.'
        };
        
        return errorMessages[errorCode] || 'Đã xảy ra lỗi. Vui lòng thử lại.';
    }
}

// Initialize auth manager when DOM is loaded
document.addEventListener('DOMContentLoaded', function() {
    console.log('DOM loaded, initializing AuthManager...');
    console.log('Firebase auth object:', window.auth);
    console.log('Firebase provider object:', window.provider);
    
    if (window.auth) {
        window.authManager = new AuthManager();
        console.log('AuthManager initialized successfully');
        
        // Force update UI after initialization
        setTimeout(() => {
            if (window.authManager && typeof window.authManager.updateUI === 'function') {
                console.log('Forcing UI update after initialization...');
                window.authManager.updateUI();
            }
        }, 100);
    } else {
        console.error('Firebase auth not found! Make sure firebase-config.js is loaded first.');
    }
});

// Also initialize when window loads (fallback)
window.addEventListener('load', function() {
    if (window.auth && !window.authManager) {
        console.log('Window loaded, initializing AuthManager...');
        window.authManager = new AuthManager();
        
        // Force update UI after initialization
        setTimeout(() => {
            if (window.authManager && typeof window.authManager.updateUI === 'function') {
                console.log('Forcing UI update after window load...');
                window.authManager.updateUI();
            }
        }, 100);
    }
    
    // Always try to update UI on window load
    setTimeout(() => {
        if (window.forceAuthUIUpdate) {
            console.log('Forcing UI update on window load...');
            window.forceAuthUIUpdate();
        }
    }, 300);
});

// Update UI when page becomes visible (user returns to tab)
document.addEventListener('visibilitychange', function() {
    if (!document.hidden && window.forceAuthUIUpdate) {
        console.log('Page became visible, updating UI...');
        setTimeout(() => {
            window.forceAuthUIUpdate();
        }, 100);
    }
});

// Update UI when window gains focus
window.addEventListener('focus', function() {
    if (window.forceAuthUIUpdate) {
        console.log('Window gained focus, updating UI...');
        setTimeout(() => {
            window.forceAuthUIUpdate();
        }, 100);
    }
});

// Update UI when user clicks anywhere on the page (fallback)
let clickCount = 0;
document.addEventListener('click', function() {
    clickCount++;
    if (clickCount === 1 && window.forceAuthUIUpdate) {
        console.log('First click detected, updating UI...');
        setTimeout(() => {
            window.forceAuthUIUpdate();
        }, 100);
    }
});

// Update UI when user scrolls (fallback)
let scrollCount = 0;
document.addEventListener('scroll', function() {
    scrollCount++;
    if (scrollCount === 1 && window.forceAuthUIUpdate) {
        console.log('First scroll detected, updating UI...');
        setTimeout(() => {
            window.forceAuthUIUpdate();
        }, 100);
    }
});

// Update UI when user moves mouse (fallback)
let mouseCount = 0;
document.addEventListener('mousemove', function() {
    mouseCount++;
    if (mouseCount === 1 && window.forceAuthUIUpdate) {
        console.log('First mouse movement detected, updating UI...');
        setTimeout(() => {
            window.forceAuthUIUpdate();
        }, 100);
    }
});

// Update UI when user presses any key (fallback)
let keyCount = 0;
document.addEventListener('keydown', function() {
    keyCount++;
    if (keyCount === 1 && window.forceAuthUIUpdate) {
        console.log('First key press detected, updating UI...');
        setTimeout(() => {
            window.forceAuthUIUpdate();
        }, 100);
    }
});

// Update UI when user touches screen (mobile fallback)
let touchCount = 0;
document.addEventListener('touchstart', function() {
    touchCount++;
    if (touchCount === 1 && window.forceAuthUIUpdate) {
        console.log('First touch detected, updating UI...');
        setTimeout(() => {
            window.forceAuthUIUpdate();
        }, 100);
    }
});

// Update UI when window is resized (fallback)
let resizeCount = 0;
window.addEventListener('resize', function() {
    resizeCount++;
    if (resizeCount === 1 && window.forceAuthUIUpdate) {
        console.log('First resize detected, updating UI...');
        setTimeout(() => {
            window.forceAuthUIUpdate();
        }, 100);
    }
});

// Update UI when page is loaded from cache (fallback)
window.addEventListener('pageshow', function(event) {
    if (event.persisted && window.forceAuthUIUpdate) {
        console.log('Page loaded from cache, updating UI...');
        setTimeout(() => {
            window.forceAuthUIUpdate();
        }, 100);
    }
});

// Update UI when page is navigated to (fallback)
window.addEventListener('popstate', function() {
    if (window.forceAuthUIUpdate) {
        console.log('Page navigated, updating UI...');
        setTimeout(() => {
            window.forceAuthUIUpdate();
        }, 100);
    }
});

// Update UI when page is pushed to (fallback)
window.addEventListener('pushstate', function() {
    if (window.forceAuthUIUpdate) {
        console.log('Page pushed, updating UI...');
        setTimeout(() => {
            window.forceAuthUIUpdate();
        }, 100);
    }
});

// Update UI when page is replaced (fallback)
window.addEventListener('replacestate', function() {
    if (window.forceAuthUIUpdate) {
        console.log('Page replaced, updating UI...');
        setTimeout(() => {
            window.forceAuthUIUpdate();
        }, 100);
    }
});

// Update UI when page is loaded from cache (fallback)
window.addEventListener('beforeunload', function() {
    if (window.forceAuthUIUpdate) {
        console.log('Page unloading, updating UI...');
        setTimeout(() => {
            window.forceAuthUIUpdate();
        }, 100);
    }
});

// Update UI when page is loaded from cache (fallback)
window.addEventListener('unload', function() {
    if (window.forceAuthUIUpdate) {
        console.log('Page unloaded, updating UI...');
        setTimeout(() => {
            window.forceAuthUIUpdate();
        }, 100);
    }
});

// Update UI when page is loaded from cache (fallback)
window.addEventListener('loadstart', function() {
    if (window.forceAuthUIUpdate) {
        console.log('Page load started, updating UI...');
        setTimeout(() => {
            window.forceAuthUIUpdate();
        }, 100);
    }
});

// Global function to force UI update (can be called from any page)
window.forceAuthUIUpdate = function() {
    if (window.authManager && typeof window.authManager.updateUI === 'function') {
        console.log('Force UI update called...');
        window.authManager.updateUI();
    } else if (window.auth) {
        console.log('AuthManager not ready, checking auth state directly...');
        const user = window.auth.currentUser;
        console.log('Current user from auth:', user);
        
        // Update UI manually if AuthManager is not ready
        const profileDropdown = document.getElementById('profile-dropdown');
        const authButtons = document.getElementById('auth-buttons');
        const userInfo = document.getElementById('user-info');
        
        if (user) {
            console.log('User is signed in, updating UI manually...');
            if (profileDropdown) {
                profileDropdown.classList.add('show');
            }
            if (authButtons) {
                authButtons.classList.add('hidden');
            }
            if (userInfo) {
                userInfo.innerHTML = `
                    <div class="user-profile">
                        <img src="${user.photoURL || 'assets/images/avatar-01.jpg'}" alt="Profile" class="user-avatar">
                        <span class="user-name">${user.displayName || user.email}</span>
                    </div>
                `;
            }
        } else {
            console.log('User is signed out, updating UI manually...');
            if (profileDropdown) {
                profileDropdown.classList.remove('show');
            }
            if (authButtons) {
                authButtons.classList.remove('hidden');
            }
            if (userInfo) {
                userInfo.innerHTML = '';
            }
        }
    }
}; 