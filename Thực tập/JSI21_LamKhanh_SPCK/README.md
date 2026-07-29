# Cyborg Gaming - Firebase Authentication

Dự án website gaming với chức năng đăng ký, đăng nhập và đăng xuất sử dụng Firebase Authentication.

## Tính năng

- ✅ Đăng ký tài khoản với email/password
- ✅ Đăng nhập với email/password
- ✅ Đăng nhập với Google
- ✅ Đăng xuất
- ✅ Menu dropdown cho profile
- ✅ Responsive design
- ✅ Thông báo lỗi bằng tiếng Việt
- ✅ Validation form

## Cấu hình Firebase

### 1. Tạo dự án Firebase

1. Truy cập [Firebase Console](https://console.firebase.google.com/)
2. Tạo dự án mới hoặc chọn dự án có sẵn
3. Vào **Authentication** > **Sign-in method**
4. Bật **Email/Password** và **Google** provider

### 2. Cấu hình Google Sign-in

1. Trong **Authentication** > **Sign-in method** > **Google**
2. Bật **Enable**
3. Thêm **Authorized domains** (localhost cho development)

### 3. Cập nhật cấu hình

Mở file `assets/js/firebase-config.js` và thay thế thông tin cấu hình:

```javascript
const firebaseConfig = {
  apiKey: "your-api-key",
  authDomain: "your-project.firebaseapp.com",
  projectId: "your-project-id",
  storageBucket: "your-project.appspot.com",
  messagingSenderId: "your-sender-id",
  appId: "your-app-id"
};
```

Lấy thông tin cấu hình từ:
- Firebase Console > Project Settings > General > Your apps > Web app

## Cấu trúc file

```
assets/
├── js/
│   ├── firebase-config.js    # Cấu hình Firebase
│   └── auth.js              # Logic authentication
├── css/
│   └── auth.css             # Styles cho auth components
└── images/
    └── avatar-01.jpg        # Avatar mặc định

index.html                   # Trang chính với auth UI
```

## Sử dụng

### Đăng ký
1. Click nút **"Đăng ký"** trên navbar
2. Điền email và mật khẩu (ít nhất 6 ký tự)
3. Click **"Đăng ký"** hoặc **"Đăng ký với Google"**

### Đăng nhập
1. Click nút **"Đăng nhập"** trên navbar
2. Điền email và mật khẩu
3. Click **"Đăng nhập"** hoặc **"Đăng nhập với Google"**

### Đăng xuất
1. Click vào profile dropdown (khi đã đăng nhập)
2. Click **"Đăng xuất"**

## Tính năng bảo mật

- Mật khẩu được hash tự động bởi Firebase
- Session được quản lý bởi Firebase Auth
- Validation form phía client
- Thông báo lỗi chi tiết bằng tiếng Việt

## Responsive

- Desktop: Menu dropdown với hover effect
- Mobile: Modal fullscreen cho forms
- Tablet: Responsive buttons và layout

## Lưu ý

- Cần có kết nối internet để sử dụng Firebase
- Google Sign-in yêu cầu domain được authorize
- Mật khẩu tối thiểu 6 ký tự
- Email phải đúng định dạng

## Troubleshooting

### Lỗi "Firebase not initialized"
- Kiểm tra cấu hình trong `firebase-config.js`
- Đảm bảo Firebase SDK đã load

### Lỗi Google Sign-in
- Kiểm tra domain trong Firebase Console
- Đảm bảo Google provider đã được enable

### Lỗi "Email already in use"
- Email đã được đăng ký, sử dụng chức năng đăng nhập thay vì đăng ký

## Tác giả

Dự án được phát triển cho JSI21 - MindX Web Intensive Course. 