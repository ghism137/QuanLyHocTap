# Đồng bộ bằng Firebase

Khi chạy **trên claude.ai**, trang dùng kho dữ liệu của claude.ai và bỏ qua phần này.
Khi chạy **ở nơi khác** (localhost, Google AI Studio, Firebase Hosting), trang dùng Firebase nếu `js/firebase-config.js` có cấu hình; nếu không thì chỉ lưu trong trình duyệt (huy hiệu `LOCAL`).

Hai kho này **tách biệt**: dữ liệu trên claude.ai không tự sang Firebase và ngược lại. Muốn chuyển, dùng Hồ sơ → Sao chép JSON ở bên này rồi Gộp ở bên kia.

## Firebase là gì (phần dùng ở đây)

- **Firestore**: cơ sở dữ liệu dạng document của Google, gọi thẳng từ trình duyệt, không cần tự viết máy chủ.
- **Authentication**: đăng nhập bằng tài khoản Google; mỗi người có một `uid`.
- **Security Rules** (`firestore.rules`): luật chạy trên máy chủ của Google, chỉ cho `uid` đọc/ghi `quanlyhoctap/{uid}/...`. Đây là thứ bảo vệ dữ liệu, nên cấu hình web (`apiKey`…) để công khai trong code là bình thường.
- **Hosting** (tuỳ chọn): đưa trang lên địa chỉ `https://<project>.web.app`, miễn phí.

Gói miễn phí (Spark) đủ cho một người: khoảng 50k lượt đọc và 20k lượt ghi mỗi ngày. Trang đọc toàn bộ vài document khi mở, mỗi 60 giây và trước mỗi lần ghi, nên dùng thường ngày chỉ vài nghìn lượt.

## Dùng lại project Firebase đã có

Được. Dữ liệu nằm ở nhánh riêng `quanlyhoctap/{uid}/docs/...` nên không đụng dữ liệu app khác. Chỉ cần:
Firestore đã có thì **thêm** khối `match /quanlyhoctap/...` vào rules sẵn có (không xoá khối khác);
Authentication đã bật Google thì giữ nguyên; thêm một web app mới (hoặc dùng lại cấu hình web app có sẵn).

## Tạo project (một lần, ~5 phút)

1. Vào <https://console.firebase.google.com>, đăng nhập Google, **Create a project** (tên ví dụ `quanlyhoctap`). Google Analytics: tắt cũng được.
2. **Build → Firestore Database → Create database**. Chọn vị trí `asia-southeast1` (Singapore). Chọn **production mode**.
3. Trong Firestore, tab **Rules**: dán nội dung file `firestore.rules`, bấm **Publish**.
4. **Build → Authentication → Get started → Sign-in method → Google → Enable**, chọn email hỗ trợ, Save.
5. **Project settings** (bánh răng) → **Your apps** → biểu tượng **Web `</>`** → đặt tên app → **Register app**. Không cần tick Hosting ở bước này.
6. Copy khối `firebaseConfig` hiện ra và điền vào `js/firebase-config.js`:

   ```js
   window.LT_FIREBASE_CONFIG = {
     apiKey: '...',
     authDomain: 'quanlyhoctap-xxxx.firebaseapp.com',
     projectId: 'quanlyhoctap-xxxx',
     appId: '...',
   };
   ```

7. **Authentication → Settings → Authorized domains**: thêm các tên miền sẽ mở trang (đã có sẵn `localhost` và `<project>.web.app`). Đăng nhập Google chỉ chạy trên tên miền nằm trong danh sách này.

## Dùng

Mở trang → **Hồ sơ → Đồng bộ → Đăng nhập Google**. Dữ liệu đang có trên máy được gộp lên, huy hiệu chuyển `SYNC`. Mở ở máy khác, đăng nhập cùng tài khoản là có cùng dữ liệu.

## Đưa lên Firebase Hosting (khuyến nghị thay cho bản xem trước của AI Studio)

Project đang dùng: `time-manager-added` (dùng chung với QuanLyThoiGian), ghi trong `.firebaserc`.
Trang lên một **site Hosting riêng** `quanlyhoctap-ghism` (khai báo trong `firebase.json`) để không đè trang của QuanLyThoiGian.

```bash
npm install -g firebase-tools
firebase login
firebase hosting:sites:create quanlyhoctap-ghism   # một lần; tên đã có người dùng thì đổi tên khác và sửa "site" trong firebase.json
firebase deploy --only hosting
```

Luôn dùng `--only hosting`. `firebase.json` cố ý **không** khai báo Firestore để lệnh deploy không ghi đè rules của QuanLyThoiGian;
rules của QuanLyHocTap (`firestore.rules`) được dán tay vào console.
Site mới cần được thêm vào Authentication → Settings → Authorized domains (`quanlyhoctap-ghism.web.app`).

## Lưu ý về Google AI Studio

Bản xem trước của AI Studio chạy trong một khung có tên miền riêng và có thể đổi. Đăng nhập Google chỉ chạy nếu tên miền đó có trong Authorized domains, và popup có thể bị chặn trong khung. Nên dùng AI Studio để sửa code, còn chạy phiên học trên `web.app`, localhost hoặc claude.ai.
