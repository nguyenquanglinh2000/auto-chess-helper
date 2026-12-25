# Trợ thủ Auto Chess

Trang web một màn hình hỗ trợ chơi Auto Chess (Dragonest/Drodo). Không cần cài gì, dữ liệu lưu trong trình duyệt.

## Mở
- Trên máy này: mở `index.html`.
- Trên điện thoại cùng Wi-Fi: chạy `python3 -m http.server 8080 --directory .` trong thư mục này, rồi mở `http://<IP máy tính>:8080`. Xem IP bằng `hostname -I`.

Địa chỉ khác nhau thì trình duyệt lưu dữ liệu riêng. Chuyển qua lại bằng menu, mục Sao lưu.

## Phím tắt
`1`–`8`: thêm 1 bản tướng chủ lực, `Shift` + số: địch có thêm 1 bản, `Backspace`: bớt 1 bản tướng đang chọn, `+`/`-` đổi cấp, `Z` hoàn tác.

## File
- `data.js`: tướng, tỉ lệ shop, kho, đội hình mẫu. Nguồn ghi ở đầu file.
- `art/`: chân dung 117 tướng, cắt từ ảnh thẻ trong game; `art/syn/` là biểu tượng tộc hệ từ trang chính thức. Dùng được khi không có mạng.
- `calc.js`: phần tính toán. Test: `node --test tests/calc.test.js tests/see.test.js tests/sync.test.js tests/pwa.test.js tests/plan.test.js` (`tests/frames/` là khung hình thật đã cắt).
- `items.js`: 76 món đồ, đồ của từng đội hình mẫu, cách khắc chế 17 đội địch. Nguồn: các bài mùa S39, S40 của kinpira_pirapira trên note.com. Tên tiếng Anh của đồ là tạm dịch, nhận theo hình. `art/item/` là biểu tượng.
- `plan.js`: chia đồ, xếp hạng đội hình, khắc chế, tự điền đội hình mới.
- `app.js`, `style.css`, `index.html`: giao diện.

## Cần biết
- Bàn cờ: hàng trên là tuyến trước. Chạm quân để thêm 1 bản, nhấn giữ để ghi địch có thêm 1, kéo để đổi chỗ, kéo ra ngoài để bỏ. Dãy bên dưới là tướng ghép được, kéo lên bàn để thêm.
- Trên bàn cờ: ♛ và viền vàng là chủ lực, ☆☆☆ vàng là cần gom 3★, ☆☆ là chỉ cần 2★, sao thứ ba màu xanh là để cuối trận. Sao đặc là đã đạt, số ở góc là số bản đang có.
- Dải dưới bàn cờ là tộc hệ. `Knight 3/6`: đang có 3 trong 6 con cần. Vạch vàng đặc là mốc đang có, viền vàng là sẽ có khi mua đủ bàn. Trong lúc kéo quân, dải này hiện sẵn mốc được hoặc mất. Chạm một tộc hệ để soi quân và lọc tướng thêm được.
- Mốc tộc hệ đọc từ ảnh trong game (S37–S40). Chưa kiểm chứng: Goblin, Spirits, Kira, Mech, Martial Artist, Witcher. Witcher của địch và vật phẩm thêm tộc hệ chưa được tính.
- Theo dõi trận (nút con mắt, chỉ trên máy tính): app xem hình cửa sổ game qua chia sẻ màn hình của trình duyệt, đọc shop bằng biểu tượng tộc hệ và giá (`see.js`, mẫu trong `see-data.js`), gợi ý Mua/Tùy/Bỏ và tự cộng số bản khi thẻ biến mất cùng lúc vàng giảm đúng giá. Hình chỉ xử lý trong máy. Điều khoản Dragonest cấm công cụ bên thứ ba chưa được cho phép, tự cân nhắc khi dùng.
- Theo dõi trận lần đầu cần giữ shop mở khoảng nửa phút để dò vị trí, sau đó nhớ theo cỡ cửa sổ. Nếu không thấy shop: bấm Xem hình để xem app đang nhận gì và kéo khung quanh game (bắt buộc khi chia sẻ cả màn hình mà game chạy trong cửa sổ). Nổi trên game đưa lời khuyên ra cửa sổ nhỏ luôn ở trên (Chrome, Edge).
- Tạo đội hình: kéo quân lên bàn là sao, chủ lực, đồ, talent, cấm, cấp roll tự điền. Sửa tay phần nào thì phần đó ngừng tự đổi, bấm Tự điền lại tất cả để về tự động. Đây là quy tắc ước lượng, không phải số liệu tỉ lệ thắng.
- Đồ: đội mẫu theo bài hướng dẫn, đội tự tạo thì chia theo vai trò của tướng. Mỗi tướng tối đa 6 món là giả định, sửa ở `MAX_ITEMS` trong `plan.js`.
- Đồng bộ (menu → Đồng bộ): `sync.js` gộp đội hình, `api/sync.mjs` là hàm Vercel lưu vào Upstash Redis. Cần nối kho Redis với project để có `KV_REST_API_URL` và `KV_REST_API_TOKEN`. Kho chỉ giữ dấu băm của mã; dữ liệu tự xóa nếu 400 ngày không dùng.
- Cài như app: `manifest.webmanifest`, `icons/`, `sw.js` (lưu code và ảnh để mở khi mất mạng). Thêm file code hoặc ảnh mới thì thêm vào danh sách trong `sw.js`; `tests/pwa.test.js` báo nếu thiếu.
- Màn sửa đội hình: danh sách tướng xếp theo Giá (cũng là phẩm), Tộc, Hệ hoặc Gợi ý; trong mỗi nhóm xếp tiếp theo giá, tộc, hệ. Chạm tên đội ở trên để đổi tên, cấp roll, ghi chú, về bàn mẫu hoặc xóa.
- Nút Talent hiện sẵn nhánh nên chọn ở mốc kế tiếp. App không biết bạn đang ở vòng mấy nên không tự chọn thay, vì chọn sớm sẽ làm sai tỉ lệ shop và giá mua.
- Mỗi đội hình có một bàn cờ hoàn chỉnh, không đổi theo cấp. Xếp trong màn Sửa đội hình. Thay đổi ở màn chính chỉ tính cho trận đang chơi, trừ khi bấm Lưu bàn này vào đội hình.
- Dữ liệu theo bản 2.43.2 (12/2026). Tướng Undead và Pandaman 4$ không bán trong shop nên không tính vào tỉ lệ.
- App giả định mỗi shop có 5 tướng. Nếu trong game khác, sửa ở menu, mục Luật.
- Hệ Druid ghép sao cần ít bản hơn, app chưa tính.
- Phông chữ tải từ Google Fonts. Không có mạng thì dùng phông của máy.
