/* Cấu hình Firebase cho bản chạy ngoài claude.ai (localhost, AI Studio, Firebase Hosting).
 * Lấy ở Firebase console → Project settings → Your apps → Web app → SDK setup and configuration → Config.
 * Cấu hình web không phải bí mật: dữ liệu được bảo vệ bằng quy tắc trong firestore.rules (mỗi người chỉ đọc/ghi được của mình).
 * Để null thì trang chỉ lưu trên máy (LOCAL). Trên claude.ai trang luôn dùng kho của claude.ai, bỏ qua cấu hình này. */
window.LT_FIREBASE_CONFIG = {
  apiKey: 'AIzaSyCVjDMEX-k7trw64SIMmQd52A67IAVxu7A',
  authDomain: 'time-manager-added.firebaseapp.com',
  projectId: 'time-manager-added',
  storageBucket: 'time-manager-added.firebasestorage.app',
  messagingSenderId: '458889385494',
  appId: '1:458889385494:web:c8f1fb9db74189048cc737',
};
/* Ví dụ:
window.LT_FIREBASE_CONFIG = {
  apiKey: '...',
  authDomain: 'ten-project.firebaseapp.com',
  projectId: 'ten-project',
  appId: '...',
};
*/
