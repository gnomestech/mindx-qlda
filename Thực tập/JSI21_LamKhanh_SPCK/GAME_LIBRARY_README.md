# Game Library Management System

## Tổng quan
Hệ thống quản lý thư viện game cho phép người dùng:
- Thêm/xóa game vào thư viện cá nhân
- Đánh giá game (1-5 sao)
- Ghi chú cá nhân cho từng game
- Theo dõi thời gian chơi
- Quản lý trạng thái game (Chưa chơi, Đang chơi, Hoàn thành, Bỏ dở)
- Đánh dấu game yêu thích
- Tìm kiếm và lọc game
- Xem thống kê tổng quan

## Tính năng chính

### 1. Quản lý Game
- **Thêm game**: Click "Thêm Game" → Điền thông tin → Submit
- **Xóa game**: Hover vào game card → Click nút trash
- **Chỉnh sửa**: Hover vào game card → Click nút edit

### 2. Đánh giá và Ghi chú
- **Đánh giá**: Click vào sao để đánh giá từ 1-5 sao
- **Ghi chú**: Thêm ghi chú cá nhân khi thêm game hoặc chỉnh sửa

### 3. Theo dõi Thời gian
- **Thêm thời gian**: Click "Thêm thời gian" → Nhập số phút
- **Tự động tính**: Hiển thị tổng thời gian chơi mỗi game

### 4. Trạng thái Game
- **Chưa chơi**: Game mới thêm vào
- **Đang chơi**: Game đang được chơi
- **Hoàn thành**: Game đã hoàn thành
- **Bỏ dở**: Game không muốn chơi nữa

### 5. Tìm kiếm và Lọc
- **Tìm kiếm**: Nhập tên game vào ô tìm kiếm
- **Lọc theo trạng thái**: Chọn trạng thái từ dropdown
- **Sắp xếp**: Theo tên, đánh giá, thời gian chơi, ngày thêm

### 6. Thống kê
- Tổng số game trong thư viện
- Tổng thời gian chơi
- Đánh giá trung bình
- Số game yêu thích
- Số game đã hoàn thành

## Cách sử dụng

### Đăng nhập
1. Click "Đăng nhập" hoặc "Đăng ký" trên navbar
2. Sử dụng email/password hoặc Google account
3. Sau khi đăng nhập, click "Game Library" trên navbar

### Thêm Game
1. Click nút "Thêm Game"
2. Điền thông tin:
   - Tên game (bắt buộc)
   - Thể loại
   - Link ảnh (tùy chọn)
   - Ghi chú (tùy chọn)
3. Click "Thêm Game"

### Quản lý Game
1. **Đánh giá**: Click vào sao trên game card
2. **Thêm thời gian**: Click "Thêm thời gian" → Nhập số phút
3. **Thay đổi trạng thái**: Click "Đang chơi"/"Hoàn thành"
4. **Yêu thích**: Click nút heart trên game card
5. **Xóa**: Hover → Click nút trash

### Tìm kiếm và Lọc
1. **Tìm kiếm**: Nhập tên game vào ô tìm kiếm
2. **Lọc trạng thái**: Chọn từ dropdown "Trạng thái"
3. **Sắp xếp**: Click các nút sắp xếp (Mới nhất, Tên A-Z, Đánh giá, Thời gian chơi)

## Cấu trúc Database

### Collection: `users/{userId}/games/{gameId}`
```javascript
{
  id: "gameId",
  title: "Game Title",
  genre: "Action",
  image: "image_url",
  addedDate: timestamp,
  rating: 4, // 1-5
  notes: "Personal notes",
  playTime: 120, // minutes
  status: "playing", // not-started, playing, completed, abandoned
  lastPlayed: timestamp,
  isFavorite: false,
  lastUpdated: timestamp
}
```

## Files chính

### JavaScript
- `assets/js/game-library.js` - Logic quản lý game library
- `assets/js/firebase-config.js` - Cấu hình Firebase (đã thêm Firestore)

### CSS
- `assets/css/game-library.css` - Styling cho game library

### HTML
- `profile.html` - Trang chính của game library

## Ảnh mặc định
- Sử dụng `assets/images/game-01.jpg` làm ảnh mặc định cho game
- Nếu link ảnh không hợp lệ hoặc không có, sẽ tự động sử dụng ảnh mặc định
- Ảnh mặc định cũng được hiển thị khi thư viện trống

## Lưu ý kỹ thuật

### Firebase Setup
- Cần bật Firestore Database trong Firebase Console
- Cấu hình security rules cho phép user đọc/ghi dữ liệu của mình

### Security Rules (Firestore)
```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /users/{userId}/games/{gameId} {
      allow read, write: if request.auth != null && request.auth.uid == userId;
    }
  }
}
```

### Browser Support
- Chrome, Firefox, Safari, Edge (modern versions)
- Cần JavaScript enabled
- Cần internet connection để kết nối Firebase

## Troubleshooting

### Lỗi thường gặp
1. **"Bạn cần đăng nhập"**: Đăng nhập trước khi sử dụng
2. **"Lỗi khi tải thư viện"**: Kiểm tra kết nối internet
3. **"Lỗi khi thêm game"**: Kiểm tra tên game không được để trống

### Debug
- Mở Developer Tools (F12)
- Xem Console để kiểm tra lỗi
- Kiểm tra Network tab để xem kết nối Firebase

## Tính năng tương lai

### Đã lên kế hoạch
- [ ] Import game từ Steam/Epic Games
- [ ] Export dữ liệu game library
- [ ] Chia sẻ thư viện với bạn bè
- [ ] Achievement system
- [ ] Gaming goals và challenges
- [ ] Game recommendations
- [ ] Multi-platform support

### Đang phát triển
- [ ] Real-time sync giữa các thiết bị
- [ ] Offline mode
- [ ] Advanced analytics
- [ ] Social features 