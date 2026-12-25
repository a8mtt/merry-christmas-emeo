# Merry Christmas — emeo

Trang web được chia nhỏ để chỉnh sửa dễ hơn, nhưng vẫn chạy như một trải nghiệm chuyển cảnh liền mạch.

## Cấu trúc

- `index.html`: trang khởi chạy, tải các màn hình và nạp ứng dụng.
- `scenes/intro.html`: màn hình mở đầu.
- `scenes/tree.html`: màn hình cây thông Noel 3D.
- `scenes/gift.html`: hộp quà 3D.
- `scenes/letter.html`: thiệp cuối cùng, giữ lời chúc ngắn.
- `styles.css`: toàn bộ giao diện và hiệu ứng CSS.
- `js/app.js`: hiệu ứng 3D, tuyết, ông già Noel, tuần lộc, âm nhạc và điều khiển chuyển cảnh.
- `christmas-spirit.mp3`: nhạc nền.

## Cách chỉnh sửa

Muốn đổi chữ ở màn hình nào thì sửa file HTML tương ứng trong `scenes/`.
Muốn đổi màu, kích thước hoặc hoạt ảnh giao diện thì sửa `styles.css`.
Muốn chỉnh hoạt động 3D, chuyển cảnh hoặc tương tác thì sửa `js/app.js`.

Các file trong `scenes/` là HTML fragment được `index.html` nạp vào cùng trang, không mở trực tiếp từng file.
