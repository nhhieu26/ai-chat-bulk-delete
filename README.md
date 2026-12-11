# AI Chat Bulk Delete

Chrome extension (Manifest V3) để chọn và xóa nhiều cuộc trò chuyện cùng lúc trên **ChatGPT**, **Claude** và **Gemini**.

## Hướng dẫn từng bước

> Ảnh minh họa dùng dữ liệu mẫu, không phải chat thật.

### Bước 1 – Cài extension
1. Tải mã nguồn (**Code → Download ZIP**) và giải nén.
2. Mở `chrome://extensions` và bật **Developer mode** (góc trên bên phải).
3. Bấm **Load unpacked** và chọn thư mục vừa giải nén (thư mục chứa `manifest.json`).

### Bước 2 – Mở popup
Vào chatgpt.com, claude.ai hoặc gemini.google.com (nhớ tải lại trang sau khi cài) và bấm nút đỏ **🗑 Xóa nhiều chat** ở góc dưới bên phải.

![Nút Xóa nhiều chat](docs/1-button.png)

### Bước 3 – Xem danh sách chat
Popup tự tải toàn bộ cuộc trò chuyện. Dùng ô **Lọc theo tiêu đề** nếu muốn tìm nhanh.

![Popup danh sách chat](docs/2-popup.png)

### Bước 4 – Chọn các chat cần xóa
Tick từng chat. Phía trên có bộ đếm `Đã chọn X / Y`.

![Chọn nhiều chat](docs/3-select.png)

Hoặc tick **Chọn tất cả** để chọn mọi chat đang hiển thị (nếu đang lọc thì chỉ chọn các chat khớp bộ lọc).

![Chọn tất cả](docs/4-select-all.png)

### Bước 5 – Xóa
Bấm **Xóa đã chọn** và xác nhận. Các chat lần lượt biến mất khỏi popup và sidebar, dòng trạng thái ở dưới cùng cho biết tiến độ (`Đang xóa… 3/8`). **Xóa là không thể hoàn tác.**

Mẹo: để tab ở cửa sổ đang nhìn thấy cho đến khi xong. Chrome làm chậm các tab nền, đặc biệt với Gemini.

## Cách hoạt động
| Trang | Cách xóa |
|---|---|
| ChatGPT | API nội bộ `PATCH /backend-api/conversation/{id}` |
| Claude | API nội bộ `DELETE /api/organizations/{org}/chat_conversations/{id}` |
| Gemini | Điều khiển menu ⋮ → Delete trong giao diện |

Mọi thứ chạy trong trình duyệt của bạn, không gửi dữ liệu đến máy chủ nào khác và không thu thập gì.

## Lưu ý
- **Xóa là không thể hoàn tác.** Hãy thử với một chat không quan trọng trước.
- Extension dựa vào API/giao diện không công khai nên có thể hỏng khi các dịch vụ thay đổi.
- Việc dùng API nội bộ có thể không phù hợp điều khoản dịch vụ của các bên. Dùng với trách nhiệm của bạn.
- Dự án không liên kết với OpenAI, Anthropic hay Google.

## License
MIT
