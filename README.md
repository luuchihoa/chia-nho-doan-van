# 📝 Ứng Dụng Chia Nhỏ Đoạn Văn Bản Thông Minh

Ứng dụng giúp bạn tự động chia nhỏ các đoạn văn bản dài thành các câu, đoạn văn ngắn gọn, dễ đọc, hỗ trợ ngắt dòng linh hoạt cho nhiều mục đích như: **Làm video TikTok/CapCut, Viết bài Facebook/Threads, Thu âm Text-to-Speech (TTS), Phụ đề SRT/Video**.

---

## 🌟 1. Cách sử dụng Web App (Giao diện trực quan)

### 🚀 Khởi chạy nhanh
- Chỉ cần **mở trực tiếp file `index.html`** bằng bất kỳ trình duyệt nào (Google Chrome, Cốc Cốc, Safari, Microsoft Edge).
- Không cần cài đặt bất kỳ phần mềm hoặc môi trường lập trình nào.

### ✨ Các tính năng nổi bật trên Web App:
1. **Chế độ chia đoạn đa dạng**:
   - **Theo số câu**: Tự động ngắt sau mỗi 1, 2 hoặc $N$ câu (`.`, `!`, `?`, `…`).
   - **Theo số từ / ký tự**: Giới hạn độ dài đoạn (ví dụ: tối đa 30 từ hoặc 150 ký tự mỗi đoạn), tự động giữ nguyên vẹn câu hoặc vế câu.
   - **Theo vế câu / dấu phẩy**: Rất phù hợp khi làm kịch bản video ngắn, đọc voiceover, phụ đề.
   - **Theo ký tự ngắt tùy chỉnh**: Ngắt theo dấu chấm `.`, gạch ngang `-`, chấm phẩy `;`, hoặc ký hiệu bất kỳ.
2. **Kiểu ngắt dòng & Đánh số đoạn**:
   - Chọn cách dòng đơn (`\n`), cách dòng đôi (`\n\n`), dòng kẻ ngang (`---`), hoặc ký hiệu phân cách (` | `).
   - Tự động đánh số thứ tự: `1. `, `[1] `, `Đoạn 1: `, `- `, `• `, `👉 `.
3. **Xử lý tiếng Việt thông minh**:
   - Tránh ngắt nhầm các chữ viết tắt phổ biến (`TP.HCM`, `v.v.`, `ThS.`, `TS.`, `Dr.`) và số thập phân (`3.14`, `15.5%`).
   - Tự động chuẩn hóa khoảng trắng thừa, xóa dấu cách trước dấu câu (`chữ , chữ .` $\rightarrow$ `chữ, chữ.`).
   - Tự động viết hoa chữ cái đầu mỗi đoạn.
4. **Tiện ích thao tác 1-Click**:
   - **Sao chép nhanh** vào Clipboard để dán ngay vào CapCut/Facebook.
   - **Tải file `.txt`** về máy tính.
   - **Tải file văn bản lên** (`.txt`, `.md`, `.srt`).
   - **Giao diện Sáng / Tối (Dark Mode)** bảo vệ mắt.

---

## 💻 2. Cách sử dụng công cụ Dòng lệnh (Python CLI)

Nếu bạn muốn xử lý tự động nhiều file hoặc tích hợp vào hệ thống, file `split_text.py` đã sẵn sàng:

### Cú pháp cơ bản:
```bash
python3 split_text.py <file_input.txt> -o <file_output.txt> [options]
```

### Các ví dụ thông dụng:

1. **Chia mỗi câu thành 1 đoạn (cách 1 dòng trống):**
   ```bash
   python3 split_text.py van_ban.txt -m sentences -n 1 -l double -o ket_qua.txt
   ```

2. **Chia theo vế câu (dấu phẩy, chấm phẩy) và đánh số thứ tự:**
   ```bash
   python3 split_text.py van_ban.txt -m commas -p number_dot -o kich_ban.txt
   ```

3. **Chia mỗi đoạn tối đa 30 từ (phù hợp TTS):**
   ```bash
   python3 split_text.py van_ban.txt -m words -n 30 -o tts_input.txt
   ```

4. **Nhập trực tiếp từ dòng lệnh:**
   ```bash
   python3 split_text.py -m sentences -n 1 <<< "Văn bản của bạn tại đây."
   ```

### Bảng tham số CLI:
| Tham số | Ý nghĩa | Lựa chọn | Mặc định |
| :--- | :--- | :--- | :--- |
| `-m`, `--mode` | Chế độ chia đoạn | `sentences`, `words`, `chars`, `delimiters`, `commas` | `sentences` |
| `-n`, `--number` | Số câu / từ / ký tự | Số nguyên dương | `1` |
| `-l`, `--linebreak`| Kiểu xuống dòng | `single` (`\n`), `double` (`\n\n`), `dash` (`---`) | `double` |
| `-p`, `--prefix` | Đánh số / Tiền tố | `none`, `number_dot` (`1.`), `number_bracket` (`[1]`), `paragraph_label` (`Đoạn 1:`), `dash` (`-`), `bullet` (`•`) | `none` |
| `-o`, `--output` | Đường dẫn file lưu kết quả | Đường dẫn file `.txt` | Xuất ra màn hình |

---

## 📁 Cấu trúc thư mục

```
Chia nhỏ đoạn văn/
├── index.html        # Giao diện Web App chính
├── style.css         # Định kiểu giao diện & hiệu ứng
├── script.js         # Toàn bộ thuật toán xử lý & ngắt đoạn
├── split_text.py     # Công cụ dòng lệnh Python CLI
└── README.md         # Hướng dẫn sử dụng chi tiết
```
