# AI Chat Bulk Delete

Chrome extension (Manifest V3) để chọn và xóa nhiều cuộc trò chuyện cùng lúc trên **ChatGPT**, **Claude** và **Gemini**.

## Cài đặt
1. Tải mã nguồn (Code → Download ZIP) và giải nén.
2. Mở `chrome://extensions`, bật **Developer mode**.
3. Bấm **Load unpacked** và chọn thư mục vừa giải nén.
4. Mở chatgpt.com / claude.ai / gemini.google.com, bấm nút đỏ **🗑 Xóa nhiều chat** ở góc dưới bên phải.

## Cách dùng
Popup liệt kê toàn bộ chat. Lọc theo tiêu đề, tick từng chat hoặc **Chọn tất cả**, rồi **Xóa đã chọn**.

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
