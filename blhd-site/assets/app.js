// ==========================================
// 1. SAFE FIREBASE INITIALIZATION
// ==========================================
const firebaseConfig = {
  apiKey: "AIzaSyCtgkIS7kDbDEg5TO7G95R1iAJ2bZqOQ5M",
  authDomain: "mindx-qlda.firebaseapp.com",
  projectId: "mindx-qlda",
  storageBucket: "mindx-qlda.firebasestorage.app",
  messagingSenderId: "891425819255",
  appId: "1:891425819255:web:6348d58ad5763e18f39472"
};

let db = null;

try {
  if (typeof firebase !== 'undefined') {
    if (!firebase.apps.length) {
      firebase.initializeApp(firebaseConfig);
    }
    db = firebase.firestore();
    console.log("✅ Firebase & Firestore connected!");
  } else {
    console.error("❌ Firebase SDK not found on this page!");
  }
} catch (e) {
  console.error("❌ Firebase Init Error:", e);
}

function checkDb() {
  if (!db) {
    alert("⚠️ Chưa kết nối được Firebase! Kiểm tra xem file HTML đã nhúng CDN Firebase chưa.");
    return false;
  }
  return true;
}

// ==========================================
// 2. FIRESTORE DATA HELPERS
// ==========================================

async function addReportToFirebase(reportData) {
  if (!checkDb()) return;
  try {
    const docRef = await db.collection("reports").add({
      ...reportData,
      createdAt: firebase.firestore.FieldValue.serverTimestamp()
    });
    return docRef.id;
  } catch (error) {
    console.error("Lỗi thêm báo cáo:", error);
    throw error;
  }
}

async function getReportsFromFirebase() {
  if (!db) return [];
  try {
    const snapshot = await db.collection("reports").orderBy("date", "desc").get();
    return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
  } catch (error) {
    console.error("Lỗi lấy danh sách báo cáo:", error);
    return [];
  }
}

async function updateReportStatusInFirebase(docId, newStatus, adminNote) {
  if (!checkDb()) return;
  try {
    await db.collection("reports").doc(docId).update({
      status: newStatus,
      adminNote: adminNote || '',
      updatedAt: firebase.firestore.FieldValue.serverTimestamp()
    });
  } catch (error) {
    console.error("Lỗi cập nhật báo cáo:", error);
    throw error;
  }
}

async function registerUserToFirebase(name, email, password, role = 'hoc_sinh', lop = '') {
  if (!checkDb()) throw new Error("Chưa kết nối CSDL Firebase");
  try {
    const userQuery = await db.collection("users").where("email", "==", email.toLowerCase()).get();
    if (!userQuery.empty) {
      throw new Error("EMAIL_EXISTS");
    }
    const newUser = {
      name,
      email: email.toLowerCase(),
      pass: password,
      role,
      lop,
      createdAt: firebase.firestore.FieldValue.serverTimestamp()
    };
    await db.collection("users").add(newUser);
    setCurrentUser({ email: newUser.email, name: newUser.name, role: newUser.role });
    return newUser;
  } catch (error) {
    console.error("Lỗi đăng ký:", error);
    throw error;
  }
}

async function loginUserWithFirebase(email, password) {
  if (!checkDb()) throw new Error("Chưa kết nối CSDL Firebase");
  try {
    const snapshot = await db.collection("users")
      .where("email", "==", email.toLowerCase())
      .where("pass", "==", password)
      .get();

    if (snapshot.empty) {
      return null;
    }
    const userData = snapshot.docs[0].data();
    const userSession = { email: userData.email, name: userData.name, role: userData.role };
    setCurrentUser(userSession);
    return userSession;
  } catch (error) {
    console.error("Lỗi đăng nhập:", error);
    throw error;
  }
}

// ==========================================
// 3. SESSION MANAGEMENT
// ==========================================
const BLHD_CURRENT_USER_KEY = 'blhd_current_user';

function currentUser() {
  try {
    const data = localStorage.getItem(BLHD_CURRENT_USER_KEY);
    return data ? JSON.parse(data) : null;
  } catch (e) {
    return null;
  }
}

function setCurrentUser(user) {
  localStorage.setItem(BLHD_CURRENT_USER_KEY, JSON.stringify(user));
}

function logout() {
  localStorage.removeItem(BLHD_CURRENT_USER_KEY);
  location.href = 'dang-nhap.html';
}

function requireRole(role) {
  const user = currentUser();
  if (!user || user.role !== role) {
    location.href = 'dang-nhap.html';
    return null;
  }
  return user;
}

// ==========================================
// 4. UI HELPER FUNCTIONS
// ==========================================
const STATUS_MAP = {
  moi: { label: 'Mới tiếp nhận', class: 'bg-sky-100 text-sky-700 border-sky-200' },
  dang_xu_ly: { label: 'Đang xử lý', class: 'bg-amber-100 text-amber-700 border-amber-200' },
  da_giai_quyet: { label: 'Đã giải quyết', class: 'bg-emerald-100 text-emerald-700 border-emerald-200' }
};

const INCIDENT_TYPE_MAP = {
  prevent: 'Chặn từ xa (Nói xấu, cô lập, đe dọa trực tuyến, mâu thuẫn nhỏ...)',
  support: 'Gỡ từ sớm (Bị bắt nạt hội đồng, tống tiền, bôi nhọ danh dự nặng...)',
  intervention: 'Xử lý dứt điểm (Xảy ra xô xát, hành hung vật lý, đập phá đồ đạc...)'
};

function fmtDate(dateStr) {
  if (!dateStr) return '';
  const d = new Date(dateStr);
  if (isNaN(d.getTime())) return dateStr;
  return d.toLocaleDateString('vi-VN', { day: '2-digit', month: '2-digit', year: 'numeric' });
}

function statusBadge(status) {
  const st = STATUS_MAP[status] || { label: status, class: 'bg-slate-100 text-slate-700 border-slate-200' };
  return `<span class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold border ${st.class}">${st.label}</span>`;
}

function createParticles(containerId, count) {
  const container = document.getElementById(containerId);
  if (!container) return;
  container.innerHTML = '';
  for (let i = 0; i < count; i++) {
    const p = document.createElement('div');
    p.className = 'p';
    const size = Math.random() * 4 + 2;
    p.style.width = size + 'px';
    p.style.height = size + 'px';
    p.style.left = Math.random() * 100 + '%';
    p.style.animationDuration = (Math.random() * 8 + 6) + 's';
    p.style.animationDelay = (Math.random() * 5) + 's';
    p.style.opacity = Math.random() * 0.7 + 0.3;
    container.appendChild(p);
  }
}

// ==========================================
// 5. NAVIGATION & FOOTER RENDERING
// ==========================================
function renderNav(activePage) {
  const container = document.getElementById('site-nav');
  if (!container) {
    console.warn("⚠️ Không tìm thấy thẻ <div id='site-nav'></div> trong HTML!");
    return;
  }

  const user = currentUser();
  const isAdmin = user && user.role === 'admin';

  let navItems = '';
  if (isAdmin) {
    navItems = `
      <a href="admin-dashboard.html" class="nav-link ${activePage === 'admin-dashboard' ? 'active' : ''}">Tổng quan</a>
      <a href="admin-xu-ly-vu-viec.html" class="nav-link ${activePage === 'admin-cases' ? 'active' : ''}">Xử lý vụ việc</a>
      <a href="admin-thong-bao.html" class="nav-link ${activePage === 'admin-notify' ? 'active' : ''}">Thông báo</a>
      <a href="admin-thong-ke.html" class="nav-link ${activePage === 'admin-stats' ? 'active' : ''}">Thống kê</a>
    `;
  } else {
    navItems = `
      <a href="index.html" class="nav-link ${activePage === 'home' ? 'active' : ''}">Trang chủ</a>
      <a href="gui-bao-cao.html" class="nav-link ${activePage === 'report' ? 'active' : ''}">Gửi báo cáo</a>
      <a href="theo-doi-bao-cao.html" class="nav-link ${activePage === 'track' ? 'active' : ''}">Theo dõi báo cáo</a>
      <a href="dat-lich-tu-van.html" class="nav-link ${activePage === 'appointment' ? 'active' : ''}">Đặt lịch tư vấn</a>
    `;
  }

  let userBlock = '';
  if (user) {
    userBlock = `
      <div class="flex items-center gap-3">
        <span class="text-xs font-semibold text-slate-600">👤 ${user.name} (${user.role === 'admin' ? 'Quản trị' : 'Học sinh'})</span>
        <button onclick="logout()" class="text-xs text-rose-600 font-semibold hover:underline cursor-pointer">Đăng xuất</button>
      </div>
    `;
  } else {
    userBlock = `
      <div class="flex items-center gap-2">
        <a href="dang-nhap.html" class="text-xs font-semibold text-slate-700 hover:text-indigo-600 px-3 py-2 rounded-lg">Đăng nhập</a>
        <a href="dang-ky.html" class="text-xs font-semibold bg-indigo-600 text-white px-3 py-2.5 rounded-xl hover:bg-indigo-700 transition">Đăng ký</a>
      </div>
    `;
  }

  container.innerHTML = `
    <header class="bg-white border-b border-slate-200 sticky top-0 z-50">
      <div class="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between">
        <a href="index.html" class="flex items-center gap-2 font-display font-extrabold text-lg text-indigo-900">
          <span class="text-2xl">🛡️</span>
          <span>Cổng BLHĐ</span>
        </a>
        <nav class="hidden md:flex items-center gap-1">
          ${navItems}
        </nav>
        <div>
          ${userBlock}
        </div>
      </div>
    </header>
  `;
}

function renderFooter() {
  const container = document.getElementById('site-footer');
  if (!container) return;
  container.innerHTML = `
    <footer class="bg-slate-900 text-slate-400 py-8 mt-auto border-t border-slate-800 text-xs">
      <div class="max-w-6xl mx-auto px-4 flex flex-col md:flex-row items-center justify-between gap-4">
        <div>
          <p class="font-bold text-slate-200 text-sm mb-1">🛡️ Cổng thông tin Bảo vệ & Hỗ trợ Học sinh (BLHĐ)</p>
          <p>Hệ thống tiếp nhận phản ánh, hỗ trợ phòng chống bạo lực học đường an toàn & bảo mật.</p>
        </div>
        <div class="md:text-right">
          <p>Tổng đài Bảo vệ Trẻ em: <strong class="text-rose-400">111</strong> (miễn phí, 24/7)</p>
          <p>© Cổng BLHĐ — Bảo mật & An toàn trường học.</p>
        </div>
      </div>
    </footer>
  `;
}

// ==========================================
// LOCAL STORAGE HELPERS
// ==========================================
const BLHD = {
  KEYS: {
    reports: 'blhd_reports',
    appointments: 'blhd_appointments',
    notifications: 'blhd_notifications',
    users: 'blhd_users',
    currentUser: 'blhd_current_user'
  }
};

function blhdGet(key, defaultVal) {
  try {
    const data = localStorage.getItem(key);
    return data ? JSON.parse(data) : defaultVal;
  } catch (e) {
    return defaultVal;
  }
}

function blhdSet(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (e) {
    console.error('Lỗi lưu localStorage:', e);
  }
}

// AUTO CREATE ADMIN
async function loginUserWithFirebase(email, password) {
  if (!checkDb()) throw new Error("Chưa kết nối CSDL Firebase");
  try {
    const cleanEmail = email.toLowerCase().trim();

    // Auto-create Demo Admin in Firestore if it doesn't exist yet
    if (cleanEmail === 'admin@truong.edu.vn' && password === 'admin123') {
      const adminCheck = await db.collection("users").where("email", "==", cleanEmail).get();
      if (adminCheck.empty) {
        const adminUser = {
          name: 'Ban BGH / Admin',
          email: cleanEmail,
          pass: 'admin123',
          role: 'admin',
          createdAt: firebase.firestore.FieldValue.serverTimestamp()
        };
        await db.collection("users").add(adminUser);
        const userSession = { email: adminUser.email, name: adminUser.name, role: adminUser.role };
        setCurrentUser(userSession);
        return userSession;
      }
    }

    // Normal Firestore login query
    const snapshot = await db.collection("users")
      .where("email", "==", cleanEmail)
      .where("pass", "==", password)
      .get();

    if (snapshot.empty) {
      return null;
    }
    const userData = snapshot.docs[0].data();
    const userSession = { email: userData.email, name: userData.name, role: userData.role };
    setCurrentUser(userSession);
    return userSession;
  } catch (error) {
    console.error("Lỗi đăng nhập:", error);
    throw error;
  }
}

// ==========================================
// NOTIFICATION HELPERS
// ==========================================
async function addNotificationToFirebase(notifyData) {
  if (!checkDb()) return;
  try {
    const docRef = await db.collection("notifications").add({
      ...notifyData,
      createdAt: firebase.firestore.FieldValue.serverTimestamp()
    });
    return docRef.id;
  } catch (error) {
    console.error("Lỗi thêm thông báo:", error);
    throw error;
  }
}

async function getNotificationsFromFirebase() {
  if (!db) return [];
  try {
    const snapshot = await db.collection("notifications").orderBy("date", "desc").get();
    return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
  } catch (error) {
    console.error("Lỗi lấy danh sách thông báo:", error);
    return [];
  }
}

async function deleteNotificationFromFirebase(docId) {
  if (!checkDb()) return;
  try {
    await db.collection("notifications").doc(docId).delete();
  } catch (error) {
    console.error("Lỗi xóa thông báo:", error);
    throw error;
  }
}