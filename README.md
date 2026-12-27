# Trợ thủ Auto Chess

Trang web hướng dẫn chơi Auto Chess (Dragonest/Drodo): chọn đội của mình và đội địch, xem từng giai đoạn nên lên cấp, roll, cấm, gom và lấy đồ gì, rồi cách khắc chế. Không cần cài gì, dữ liệu lưu trong trình duyệt.

## Mở
- Trên máy này: mở `index.html`.
- Trên điện thoại cùng Wi-Fi: chạy `python3 -m http.server 8080 --directory .` trong thư mục này, rồi mở `http://<IP máy tính>:8080`. Xem IP bằng `hostname -I`.

Địa chỉ khác nhau thì trình duyệt lưu dữ liệu riêng. Chuyển qua lại bằng menu, mục Sao lưu.

## File
- `data.js`: tướng, tỉ lệ shop, kho, đội hình mẫu. Nguồn ghi ở đầu file.
- `art/`: chân dung 117 tướng, cắt từ ảnh thẻ trong game; `art/syn/` là biểu tượng tộc hệ từ trang chính thức. Dùng được khi không có mạng.
- `calc.js`: phần tính toán. Test: `node --test tests/calc.test.js tests/sync.test.js tests/pwa.test.js tests/plan.test.js`.
- `items.js`: 76 món đồ, đồ của từng đội hình mẫu, cách khắc chế 17 đội địch. Nguồn: các bài mùa S39, S40 của kinpira_pirapira trên note.com. Tên tiếng Anh của đồ là tạm dịch, nhận theo hình. `art/item/` là biểu tượng.
- `guide.js`: cách chơi từng giai đoạn của 19 đội mẫu và cách đánh với từng đội địch, viết lại từ các bài S39, S40 cùng nguồn. Đội tự tạo dùng nhịp chơi chung theo cấp roll.
- `plan.js`: ghép hướng dẫn với cấm, đồ, talent của đội, chia đồ, xếp hạng đội hình, khắc chế, tự điền đội hình mới.
- `app.js`, `style.css`, `index.html`: giao diện.

## Cần biết
- Hướng dẫn xoay quanh chủ lực: mỗi giai đoạn mở đầu bằng việc cần làm với chủ lực, món của chủ lực đứng trước, lệnh cấm ghi rõ giúp chủ lực dễ ra hơn bao nhiêu. Vai trò từng tướng và quân cầm đồ tạm nằm trong `guide.js` (`ROLES`, `CORES`).
- "Nên chơi đội nào?" chấm điểm theo dấu hiệu trong bài gốc: đồ vòng 3, quân về nhiều, tướng 5$ có trong trận, thánh vật vòng 10, máu, đội địch. Dấu hiệu lấy từ nguồn, trọng số do app tự đặt.
- Khoảng vòng của từng giai đoạn là gần đúng, bài gốc chủ yếu chia theo cấp. Cấm, tướng cần gom, đồ và talent lấy từ đội hình nên sửa đội hình thì hướng dẫn đổi theo.
- Đổi chủ lực hoặc cấp roll của đội mẫu thì bài hướng dẫn riêng không còn đúng, app chuyển sang nhịp chơi chung.
- "Thay cho" trong phần Khắc chế là app tự tính: không bỏ chủ lực hay tướng cần gom, chọn con mất ít mốc tộc hệ nhất.
- Trên bàn cờ: ♛ là chủ lực, số sao là sao cần đạt.
- Mốc tộc hệ đọc từ ảnh trong game (S37–S40). Chưa kiểm chứng: Goblin, Spirits, Kira, Mech, Martial Artist, Witcher. Witcher của địch và vật phẩm thêm tộc hệ chưa được tính.
- Tạo đội hình: kéo quân lên bàn là sao, chủ lực, đồ, talent, cấm, cấp roll tự điền. Sửa tay phần nào thì phần đó ngừng tự đổi, bấm Tự điền lại tất cả để về tự động. Đây là quy tắc ước lượng, không phải số liệu tỉ lệ thắng.
- Đồ: đội mẫu theo bài hướng dẫn, đội tự tạo thì chia theo vai trò của tướng. Mỗi tướng tối đa 6 món là giả định, sửa ở `MAX_ITEMS` trong `plan.js`.
- Cách dùng chủ lực (tab Đội hình): `HERO` trong `guide.js`, `HERO_KIND` là lời khuyên chung cho chủ lực chưa có bài riêng.
- Đồng bộ (menu → Đồng bộ): tự bật khi mở app lần đầu, mỗi máy có một mã riêng, mọi đội tạo, sửa, xóa, nhập đều tự lưu. Link `#ma=...` hoặc mã dùng để nối nhiều máy. `sync.js` gộp đội hình, `api/sync.mjs` là hàm Vercel lưu vào Upstash Redis. Cần nối kho Redis với project để có `KV_REST_API_URL` và `KV_REST_API_TOKEN`. Kho chỉ giữ dấu băm của mã; dữ liệu tự xóa nếu 400 ngày không dùng.
- Cài như app: `manifest.webmanifest`, `icons/`, `sw.js` (lưu code và ảnh để mở khi mất mạng). Thêm file code hoặc ảnh mới thì thêm vào danh sách trong `sw.js`; `tests/pwa.test.js` báo nếu thiếu.
- Màn sửa đội hình: danh sách tướng xếp theo Giá (cũng là phẩm), Tộc, Hệ hoặc Gợi ý; trong mỗi nhóm xếp tiếp theo giá, tộc, hệ. Chạm tên đội ở trên để đổi tên, cấp roll, ghi chú, về bàn mẫu hoặc xóa.
- Dữ liệu theo bản 2.43.2 (12/2026). Tướng Undead và Pandaman 4$ không bán trong shop nên không tính vào tỉ lệ.
- App giả định mỗi shop có 5 tướng. Nếu trong game khác, sửa ở menu, mục Luật.
- Hệ Druid ghép sao cần ít bản hơn, app chưa tính.
- Phông chữ tải từ Google Fonts. Không có mạng thì dùng phông của máy.
