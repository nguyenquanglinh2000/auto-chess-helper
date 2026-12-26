// Cách chơi từng đội hình mẫu, viết lại ngắn từ các bài hướng dẫn S39, S40 của きんぴら (note.com/kinpira_pirapira).
// when: lúc nào nên đi đội này. steps: từng giai đoạn, r là khoảng vòng gần đúng, head việc chính,
// up lúc nào lên cấp, roll lúc nào roll, play ra bài gì; ban/gom/late: giai đoạn này cần cấm, gom sao, gom cuối trận.
// Nhóm cấm, tướng gom, đồ, talent lấy từ đội hình nên không ghi lại ở đây.
// place: cách xếp quân. end: bài cuối trận.
// vs: cách đánh riêng khi gặp một đội địch, khóa là mã trong FOES của items.js. Chỉ ghi điều có trong nguồn.
(function (root) {
  const GUIDES = {
    's-hunter': {
      when: ['Vòng 3 có Dwarf\'s Oath', 'Nhiều tướng 1$, 2$ hệ Hunter tự về', 'Trong trận có nhiều người chơi Wings'],
      steps: [
        { at: 'Vòng 1–10', r: [1, 10], head: 'Giữ tiền, dựng bài đầu trận', up: 'Tới vòng 11 phải đủ kinh nghiệm lên cấp 6', roll: 'Chưa roll. Giữ đủ 10$ ở vòng 3 để có lãi', play: 'Hunter 3 ghép Cave, Beast hoặc Goblin. Bài xấu thì ra 2 Priest và chấp nhận thua' },
        { at: 'Cấp 6', r: [11, 19], head: 'Roll ở cấp 6 gom 3★', up: 'Ở lại cấp 6 cho tới khi Dwarf Sniper và Skull Hunter 3★, muộn nhất vòng 20', roll: 'Cấm xong mới roll. Chỉ roll phần tiền trên 40$', play: 'Hunter 6', ban: true, gom: true },
        { at: 'Cấp 7', r: [20, 24], head: 'Dồn tiền lên cấp', up: 'Giữ trên 40$, phần dư mua kinh nghiệm', roll: 'Chỉ roll tiếp nếu Dwarf Sniper hoặc Skull Hunter chưa 3★', play: 'Hunter 6, thêm Mist Phantom King hoặc quân Cave. Thấy Siren, Spider Queen thì mua giữ', gom: true },
        { at: 'Cấp 8', r: [25, 29], head: 'Chuẩn bị Hunter 9', up: 'Đủ 9 loại Hunter và đủ tiền thì lên cấp 9 ngay, bỏ qua tiền lãi', roll: 'Hạn chế roll, dành tiền lên cấp', play: 'Hunter 6 với Beast 4. Nhiều đội đánh vật lý thì Hunter 6 với Horn 2' },
        { at: 'Cấp 9', r: [30, 99], head: 'Hunter 9, tìm Siren 3★', up: 'Đừng vội lên cấp 10, Siren 3★ đáng hơn', roll: 'Roll tìm Siren, nhất là sau talent vòng 35', play: 'Hunter 9. Ô thứ 10 cho Argali Knight, Storm Shaman hoặc Mist Phantom King', late: true },
      ],
      place: ['Shining Archer đứng góc chéo với chủ lực địch để choáng lâu nhất', 'Siren đứng giữa bàn để hóa đá trúng nhiều quân', 'Skull Hunter đứng trước đỡ đòn, Dwarf Sniper ở góc sau'],
      end: 'Hunter 9. Ô thứ 10 dành cho Argali Knight, Storm Shaman hoặc Mist Phantom King.',
      vs: {
        hunter: 'Dễ bị tranh quân nên gom Dwarf Sniper sớm. Thêm Omen of Disaster hoặc đưa Book of the Dead cho Skull Hunter để có quân đỡ đạn.',
        wings: 'Giảm giáp của Hunter rất hợp để hạ Wings. Cho Shining Archer cầm Proof of Reversal.',
        insect: 'Hunter hạ từng con nên thiếu sát thương diện rộng. Bắt buộc có Twin Fangs, tốt nhất thêm Thor\'s Hammer. Giữ Spider Queen, đừng bán.',
        beast: 'Cần Twin Fangs và Thor\'s Hammer để dọn quân triệu hồi.',
        civet: 'Cần Twin Fangs và Thor\'s Hammer để dọn quân nhân đôi. Siren cầm Ancient Dragon Horn cùng Eternity để tung kỹ năng trước.',
        shaman: 'Cú đẩy lùi của Hunter 9 gỡ được biến hình. Đưa Skull Hunter và Spider Queen ra sau để đón quân nhảy vào.',
        assassin: 'Dồn cả đội về một bên, không chừa khe giữa hai tuyến. Đưa Skull Hunter, Spider Queen ra sau cạnh Dwarf Sniper.',
        dragon: 'Tản quân ra, đừng đứng cụm. Siren và Dwarf Sniper cần Eternity. Thêm Mist Phantom King để làm chậm kỹ năng đầu trận.',
        divinity: 'Tản quân ra, đừng đứng cụm. Siren và Dwarf Sniper cần Eternity. Thêm Mist Phantom King để làm chậm kỹ năng đầu trận.',
        mage: 'Tản quân ra, đừng đứng cụm. Siren và Dwarf Sniper cần Eternity.',
        venom: 'Skull Hunter và Wind Ranger có công cao hơn Dwarf Sniper nên làm mồi cho Venom. Cho Skull Hunter cầm Book of the Dead.',
        primordial: 'Cú đẩy lùi của Hunter 9 vẫn trúng quân Primordial, cứ giữ bài.',
        kira: 'Hunter hạ một chủ lực rất tốt. Thêm Mercy Pendant là chắc hơn.',
        warrior: 'Xếp chồng giảm giáp: Hunter 6, Erosion Blade và Crystal Axe.',
      },
    },
    's-knight': {
      when: ['Vòng 3 có Dwarf\'s Oath', 'Light Blade về nhiều', 'Trong trận có nhiều Civet, Insectoid, Shaman hoặc nhiều người giành Hunter'],
      steps: [
        { at: 'Vòng 1–10', r: [1, 10], head: 'Giữ tiền, dựng bài đầu trận', up: 'Tới vòng 11 phải đủ kinh nghiệm lên cấp 6', roll: 'Chưa roll. Giữ đủ 10$ ở vòng 3 để có lãi', play: 'Hunter 3 hoặc Knight 4 với tướng khỏe nhất đang có. Bài xấu thì ra 2 Priest và chấp nhận thua' },
        { at: 'Cấp 6', r: [11, 19], head: 'Roll ở cấp 6 tìm Light Blade 3★', up: 'Ở lại cấp 6 cho tới khi Light Blade 3★, muộn nhất vòng 20', roll: 'Có khoảng 50$ thì cấm rồi roll. Chỉ roll phần tiền trên 40$', play: 'Knight 4, Glacier 2, Dwarf 2. Thấy Knight 4$ thì mua giữ', ban: true, gom: true },
        { at: 'Cấp 7', r: [20, 24], head: 'Ra Knight 6, dồn tiền lên cấp', up: 'Giữ trên 40$, phần dư mua kinh nghiệm', roll: 'Chỉ roll nếu Light Blade chưa 3★', play: 'Knight 6, Dwarf 2', gom: true },
        { at: 'Cấp 8', r: [25, 29], head: 'Thêm Glacier', up: 'Tiếp tục mua kinh nghiệm lên cấp 9, vẫn giữ trên 40$', roll: 'Hạn chế roll', play: 'Knight 6, Glacier 2, Dwarf 2' },
        { at: 'Cấp 9 trở lên', r: [30, 99], head: 'Thêm quân khống chế', up: 'Dư tiền thì lên cấp 10', roll: 'Roll tìm quân 4$, 5$ khỏe', play: 'Knight 6, Dwarf 2 và Taboo Witcher, Pirate Captain hoặc quân choáng 5$', late: true },
      ],
      place: ['Light Blade cầm Dwarf\'s Oath, đứng hàng thứ hai từ dưới lên', 'Dwarf Sniper đứng góc sau, chéo với chủ lực địch', 'Hell Knight thường đứng trước để dùng kỹ năng sớm'],
      end: 'Knight 6, Dwarf 2 và 3 quân tự chọn. Có Berserker thì ra Glacier 4 được.',
      vs: {
        insect: 'Đòn diện rộng của Light Blade dọn quân đông rất tốt, giữ nguyên bài.',
        shaman: 'Đòn diện rộng của Light Blade có lợi. Để Hell Knight cạnh Light Blade đón quân nhảy vào.',
        civet: 'Đòn diện rộng của Light Blade có lợi, giữ nguyên bài.',
        kira: 'Đổi chủ lực sang Cannon Granny 3★ thay cho Light Blade.',
        assassin: 'Light Blade rất sợ bị áp sát. Đặt Hell Knight sát bên và quân bắn xa vây quanh nó.',
        venom: 'Hell Knight có công cao hơn Light Blade nên làm mồi cho Venom.',
      },
    },
    's-wings': {
      when: ['Bài và đồ đầu trận xấu', 'Đang mất nhiều máu ở vòng 10', 'Warpwood Sage hoặc Qin Xuan về nhiều'],
      steps: [
        { at: 'Vòng 1–10', r: [1, 10], head: 'Giữ tiền, dựng bài đầu trận', up: 'Tới vòng 11 phải đủ kinh nghiệm lên cấp 6', roll: 'Chưa roll. Giữ đủ 10$ ở vòng 3 để có lãi', play: 'Wings 3 hoặc Goblin với tướng khỏe nhất đang có' },
        { at: 'Lên cấp 7', r: [11, 15], head: 'Không roll, lên cấp 7 sớm', up: 'Mọi tiền dư dồn lên cấp 7', roll: 'Chưa roll. Tới cấp 7 thì cấm trước đã', play: 'Wings 3 với tướng khỏe. Chưa có Soul Devourer thì mua Grand Herald dùng tạm', ban: true },
        { at: 'Cấp 7', r: [16, 24], head: 'Roll ở cấp 7 gom 3★', up: 'Ở lại cấp 7 cho tới khi Qin Xuan 3★', roll: 'Bắt đầu roll từ vòng 16, chỉ phần tiền trên 40$', play: 'Wizard 4, Wings 9', gom: true },
        { at: 'Cấp 8', r: [25, 29], head: 'Thêm quân khỏe, lên cấp 9', up: 'Giữ trên 40$, phần dư mua kinh nghiệm', roll: 'Roll ít, tìm Warpwood Sage thứ hai nếu đang nhiều bản', play: 'Thêm Mist Phantom King, Taboo Witcher, Doom Arbiter hoặc Warpwood Sage thứ hai' },
        { at: 'Cấp 9', r: [30, 99], head: 'Dừng ở cấp 9 tìm 3★', up: 'Hiếm khi cần cấp 10', roll: 'Roll tìm quân 4$, 5$, sau vòng 35 thì tìm 3★', play: 'Wizard 4, Wings 9. Hay thua vì bị khống chế thì chuyển sang Primordial', late: true },
      ],
      place: ['Quân chính đứng quanh Warpwood Sage để được hồi máu', 'Carnation Elf đứng riêng để bị đánh sớm và tạo ảo ảnh', 'Grimtouch đứng gần quân quan trọng nhất của địch', 'Quân không thuộc Wings lùi xuống 1 ô'],
      end: 'Wizard 4, Wings 9. Bị khống chế nhiều hoặc địch có Ruyi Staff thì thay quân Wizard bằng Primordial.',
      vs: {
        hunter: 'Cho Qin Xuan cầm Glint Ring và Chalice\'s Blessing, nhắm chỗ đáp gần Warpwood Sage.',
        venom: 'Cho Qin Xuan cầm Glint Ring và Chalice\'s Blessing, nhắm chỗ đáp gần Warpwood Sage.',
        wings: 'Thêm Penitent Bishop, nguyền trúng Warpwood Sage của địch là lan sát thương ra cả cụm.',
        divinity: 'Bị khống chế liên tục thì chuyển sang Primordial, giữ Qin Xuan, Taboo Witcher, Grimtouch và Doom Arbiter.',
        mage: 'Bị khống chế liên tục thì chuyển sang Primordial, giữ Qin Xuan, Taboo Witcher, Grimtouch và Doom Arbiter.',
      },
    },
    's-dragon-god': {
      when: ['Vòng 3 có Egersis Pact', 'Vòng 10 lấy được thánh vật cho kinh nghiệm hoặc tiền', 'Đã thấy God of Thunder hoặc Frostblaze Dragon'],
      steps: [
        { at: 'Vòng 1–10', r: [1, 10], head: 'Giữ tiền, dựng bài đầu trận', up: 'Ưu tiên tiền lãi, vòng 10 chọn thánh vật cho kinh nghiệm hoặc tiền', roll: 'Chưa roll. Giữ đủ 10$ ở vòng 3 để có lãi', play: 'Có Egersis Pact thì đeo cho một tướng 1$ trên bàn để ra Winter Chiropteran. Bài xấu thì ra 2 Priest' },
        { at: 'Vòng 11–20', r: [11, 20], head: 'Dồn vàng lên cấp 9', up: 'Mục tiêu là đúng vòng 21 có cấp 9', roll: 'Không roll, trừ khi cần thắng một vòng để giữ máu', play: 'Knight 6 hoặc Mage với Watcher để giữ máu. Tortola Elder, Pirate Captain thì mua giữ', ban: true },
        { at: 'Vòng 21, cấp 9', r: [21, 29], head: 'Ra Dragon 5, roll tìm 2★', up: 'Các tướng 4$ đủ 2★ mới lên cấp 10', roll: 'Roll mạnh tay tìm Tortola Elder 2★ trước, đây là quân bắt buộc', play: 'Dragon 5, ưu tiên có God of Thunder hoặc Frostblaze Dragon', gom: true },
        { at: 'Cấp 10 trở lên', r: [30, 99], head: 'Ra Divinity 4, lên cấp tiếp', up: 'Sau Limit Break ở vòng 35 thì lên cấp 11, 12', roll: 'Chỉ roll khi còn tướng chính chưa 2★', play: 'Dragon 5, Divinity 4. Lên cao hơn thì Divinity 6 hoặc quân 5$', late: true },
      ],
      place: ['Tortola Elder đứng sao cho quân quan trọng của địch nằm trên đường bắn', 'Tsunami Stalker đứng giữa bàn để choáng trúng nhiều quân'],
      end: 'Dragon 5, Divinity 4 với Storm Shaman, Tsunami Stalker hoặc Mountain Chief ở ô trống. Chủ lực luôn phải có Eternity.',
      vs: {},
    },
    's-dragon-soul': {
      when: ['Vòng 3 có Egersis Pact', 'Vòng 10 lấy được thánh vật cho kinh nghiệm hoặc tiền', 'Không có God of Thunder trong trận'],
      steps: [
        { at: 'Vòng 1–10', r: [1, 10], head: 'Giữ tiền, dựng bài đầu trận', up: 'Ưu tiên tiền lãi, vòng 10 chọn thánh vật cho kinh nghiệm hoặc tiền', roll: 'Chưa roll. Giữ đủ 10$ ở vòng 3 để có lãi', play: 'Đeo Egersis Pact cho một tướng 1$ trên bàn để ra Winter Chiropteran. Bài xấu thì ra 2 Priest' },
        { at: 'Vòng 11–20', r: [11, 20], head: 'Dồn vàng lên cấp 9', up: 'Mục tiêu là đúng vòng 21 có cấp 9', roll: 'Không roll, trừ khi cần thắng một vòng để giữ máu', play: 'Chuyển Egersis Pact sang tướng 3$ để ra Umbra. Knight 6 hoặc Mage với Watcher để giữ máu', ban: true },
        { at: 'Vòng 21, cấp 9', r: [21, 29], head: 'Ra Dragon 5, tìm Soul Blade', up: 'Các tướng 4$ đủ 2★ mới lên cấp 10', roll: 'Roll tìm Tortola Elder 2★ trước, đây là quân bắt buộc', play: 'Dragon 5. Có tướng 5$ thì đeo Egersis Pact cho nó để ra Soul Blade, trừ God of Thunder và Frostblaze Dragon', gom: true },
        { at: 'Cuối trận', r: [30, 99], head: 'Tìm Soul Blade 3★', up: 'Dư tiền mới lên cấp', roll: 'Sau Odd Call ở vòng 35 thì roll gom 4 Strange Egg cho Soul Blade', play: 'Dragon 5 với Tsunami Stalker, Storm Shaman hoặc Mountain Chief', late: true },
      ],
      place: ['Tortola Elder đứng sao cho quân quan trọng của địch nằm trên đường bắn', 'Tsunami Stalker đứng giữa bàn để choáng trúng nhiều quân'],
      end: 'Dragon 5 với Soul Blade gánh, ô trống dành cho Tsunami Stalker, Storm Shaman hoặc Mountain Chief. Chủ lực luôn phải có Eternity.',
      vs: {},
    },
    's-assassin': {
      when: ['Vòng 3 có đồ đánh thường như Cursed Vampire Mask hoặc Thunder Hammer', 'Abyssalcrawler, Sunchaser Samurai, Ancient Dominator về nhiều', 'Đã thấy Assassin 5$'],
      steps: [
        { at: 'Vòng 1–10', r: [1, 10], head: 'Giữ tiền, dựng bài đầu trận', up: 'Tới vòng 11 phải đủ kinh nghiệm lên cấp 6', roll: 'Chưa roll. Giữ đủ 10$ ở vòng 3 để có lãi', play: 'Assassin 3 hoặc Goblin với tướng khỏe nhất đang có' },
        { at: 'Cấp 6', r: [11, 19], head: 'Roll ở cấp 6 gom 3★', up: 'Ở lại cấp 6 tới khi đủ 3 con 3★. Bài xấu thì chỉ cần Abyssalcrawler 3★, muộn nhất vòng 20', roll: 'Có khoảng 50$ thì cấm rồi roll. Chỉ roll phần tiền trên 40$', play: 'Assassin 6. Dư chỗ thì giữ Unknown Horror, Sunchaser Shaman, Khan', ban: true, gom: true },
        { at: 'Cấp 7', r: [20, 24], head: 'Thêm Horn hoặc Night Demon', up: 'Giữ trên 40$, phần dư mua kinh nghiệm', roll: 'Chỉ roll nếu Abyssalcrawler chưa 3★', play: 'Assassin 6 với Horn 2 khi địch đánh vật lý, với Night Demon khi địch dùng phép', gom: true },
        { at: 'Cấp 8', r: [25, 29], head: 'Thêm tộc hệ, lên cấp 9', up: 'Tiếp tục mua kinh nghiệm lên cấp 9', roll: 'Hạn chế roll', play: 'Assassin 6 có cả Horn và Night Demon. Cấp 9 thì thêm Marine' },
        { at: 'Cấp 9 trở lên', r: [30, 99], head: 'Chốt bài cuối trận', up: 'Giữ Assassin thì lên cấp 10. Chuyển Primordial thì ở lại cấp 9', roll: 'Roll tìm Assassin 4$, 5$', play: 'Assassin 9 với Horn 2, hoặc Assassin 6 với Marine 4 khi địch dùng phép', late: true },
      ],
      place: ['Chủ lực không đứng giữa hàng sau, vì dễ kẹt vào totem của địch', 'Sunchaser Shaman đứng chéo với chủ lực, vì tường của nó chặn đường quân cận chiến', 'Mist Phantom King đứng chéo với quân quan trọng của địch', 'Unknown Horror ở giữa bàn hoặc góc sau'],
      end: 'Assassin 9 với Horn 2 khi địch đánh vật lý, Assassin 6 với Marine 4 khi địch dùng phép.',
      vs: {
        hunter: 'Địch đánh vật lý nên ưu tiên Horn 2: Khan và Sunchaser Shaman.',
        knight: 'Ưu tiên Horn 2 và lấy Demon Glove để phá giáp. Nhắm vào góc của Light Blade.',
        warrior: 'Ưu tiên Horn 2 và lấy Demon Glove để phá giáp.',
        assassin: 'Đẩy quân lên hàng trước để totem của Horn mọc ở phía sau. Có Khan thì chơi Assassin 6, Horn 4.',
        dragon: 'Chuyển sang Assassin 6, Marine 4. Thêm Mist Phantom King thứ hai, Doom Arbiter hoặc Storm Shaman.',
        divinity: 'Chuyển sang Assassin 6, Marine 4. Vẫn thua vì bị khống chế thì sang Primordial.',
        wings: 'Đúc lại SSR để tìm Ruyi Staff.',
      },
    },
    's-cave': {
      when: ['Đang chơi Warrior nhưng vòng 10 không có thánh vật cho kinh nghiệm hoặc tiền', 'Swordman về nhiều'],
      steps: [
        { at: 'Vòng 1–10', r: [1, 10], head: 'Giữ tiền, dựng bài đầu trận', up: 'Tới vòng 11 phải đủ kinh nghiệm lên cấp 6', roll: 'Chưa roll. Giữ đủ 10$ ở vòng 3 để có lãi', play: 'Warrior với tướng khỏe nhất đang có' },
        { at: 'Cấp 6', r: [11, 19], head: 'Roll ở cấp 6 gom 3★', up: 'Ở lại cấp 6 tới khi 3 con đầu 3★. Bài xấu thì chỉ cần Swordman 3★, muộn nhất vòng 20', roll: 'Có khoảng 44$ thì cấm rồi roll. Chỉ roll phần tiền trên 40$', play: 'Cave 4, Divinity 2', ban: true, gom: true },
        { at: 'Cấp 7', r: [20, 24], head: 'Ra Divinity 4', up: 'Giữ trên 40$, phần dư mua kinh nghiệm', roll: 'Chỉ roll nếu Swordman chưa 3★', play: 'Cave 4, Divinity 4 nhờ Grand Herald và Grimtouch', gom: true },
        { at: 'Cấp 8', r: [25, 29], head: 'Thêm quân khỏe', up: 'Tiếp tục mua kinh nghiệm lên cấp 9', roll: 'Hạn chế roll', play: 'Thêm Skull Hunter, Cave Prodigy hoặc quân khỏe' },
        { at: 'Cấp 9 trở lên', r: [30, 99], head: 'Ra Cave 6, Divinity 4', up: 'Dư tiền thì lên cấp 10 để thêm quân 5$', roll: 'Roll tìm quân 5$ có kỹ năng mạnh', play: 'Cave 6, Divinity 4. Storm Shaman 2★ thì có thể thay Swordman làm chủ lực', late: true },
      ],
      place: ['Redaxe Chief đứng trước quân quan trọng của địch để khiêu khích', 'Địch không có kỹ năng diện rộng thì đứng cụm để Goddess of Light hồi máu đều', 'Địch có Horn thì Swordman tránh đứng giữa'],
      end: 'Cave 6, Divinity 4. Storm Shaman 2★ thì có thể thay Swordman làm chủ lực.',
      vs: {
        dragon: 'Địch có kỹ năng diện rộng nên đừng đứng cụm quanh Goddess of Light.',
        divinity: 'Địch có kỹ năng diện rộng nên đừng đứng cụm quanh Goddess of Light.',
        mage: 'Địch có kỹ năng diện rộng nên đừng đứng cụm quanh Goddess of Light.',
      },
    },
    's-mage': {
      when: ['Đang mất nhiều máu ở vòng 10', 'Thunder Spirit về nhiều'],
      steps: [
        { at: 'Vòng 1–10', r: [1, 10], head: 'Giữ tiền, dựng bài đầu trận', up: 'Tới vòng 11 phải đủ kinh nghiệm lên cấp 6', roll: 'Chưa roll. Giữ đủ 10$ ở vòng 3 để có lãi', play: 'Mage 3 hoặc Goblin với tướng khỏe nhất đang có' },
        { at: 'Cấp 7', r: [11, 24], head: 'Lên cấp 7, roll tìm Thunder Spirit 3★', up: 'Lên cấp 7 trước đã. Thunder Spirit 3★ là lên cấp 8, các con khác không gấp', roll: 'Có khoảng 46$ thì cấm rồi roll. Chỉ roll phần tiền trên 40$', play: 'Wizard 4, Mage 9. Đủ quân Wizard thì ra ngay', ban: true, gom: true },
        { at: 'Cấp 8', r: [25, 29], head: 'Thêm quân khỏe', up: 'Giữ trên 40$, phần dư mua kinh nghiệm', roll: 'Hạn chế roll', play: 'Thêm Taboo Witcher, Pirate Captain, Mist Phantom King hoặc Doom Arbiter' },
        { at: 'Cấp 9', r: [30, 99], head: 'Thêm quân khống chế', up: 'Ở cấp 9 là đủ mạnh', roll: 'Roll tìm quân 4$, 5$, sau vòng 35 thì tìm 3★', play: 'Wizard 4, Mage 9 với Pirate Captain, Tsunami Stalker, Storm Shaman. Thua vì bị khống chế thì sang Primordial', late: true },
      ],
      place: ['Trong trận có Witcher thì phải tắt Demon bằng 2 quân Demon khác loại trở lên, nếu không sẽ mất Wizard 4', 'Taboo Witcher là chủ lực thứ hai'],
      end: 'Wizard 4, Mage 9 với quân khống chế. Eternity là món bắt buộc vì đội này sợ câm lặng.',
      vs: {
        insect: 'Đóng băng gần như không có tác dụng với đội này. Chuyển sang Primordial, chủ lực là Taboo Witcher hoặc Cannon Granny.',
        divinity: 'Thua vì bị khống chế thì chuyển sang Primordial, chủ lực là Taboo Witcher hoặc Cannon Granny.',
      },
    },
    's-venom': {
      when: ['Vòng 3 có Egersis Pact', 'Đã thấy Frostblaze Dragon hoặc God of Thunder', 'Venom về nhiều'],
      steps: [
        { at: 'Vòng 1–10', r: [1, 10], head: 'Giữ tiền, dựng bài đầu trận', up: 'Tới vòng 11 phải đủ kinh nghiệm lên cấp 6', roll: 'Chưa roll. Giữ đủ 10$ ở vòng 3 để có lãi', play: 'Có Egersis Pact thì đeo cho một tướng 1$ trên bàn để ra Winter Chiropteran. Bài xấu thì ra 2 Priest' },
        { at: 'Lên cấp 7', r: [11, 15], head: 'Không roll, lên cấp 7 sớm', up: 'Mọi tiền dư dồn lên cấp 7', roll: 'Chưa roll. Tới cấp 7 thì cấm trước đã', play: 'Chuyển dần sang quân Watcher', ban: true },
        { at: 'Cấp 7', r: [16, 20], head: 'Roll ở cấp 7 tìm Venom 3★', up: 'Ở lại cấp 7 cho tới khi Venom 3★', roll: 'Bắt đầu roll từ vòng 16, chỉ phần tiền trên 40$', play: 'Dragon 3, Mage 3, Assassin 3, Watcher 2, Night Demon 2', gom: true },
        { at: 'Cấp 8', r: [21, 29], head: 'Thêm Warlock, gom nốt 3★', up: 'Các con đều 3★ hoặc Doom Arbiter 2★ thì lên cấp 9', roll: 'Vẫn roll phần trên 40$ để gom các con chưa 3★', play: 'Thêm Dark Spirit để có Warlock. Thấy Doom Arbiter thì mua', gom: true },
        { at: 'Cấp 9 trở lên', r: [30, 99], head: 'Thêm Doom Arbiter', up: 'Lên cấp 10, hoặc ở lại cấp 9 tìm Doom Arbiter 3★', roll: 'Roll tìm 3★ còn thiếu, nhất là sau vòng 35', play: 'Thêm Doom Arbiter. Cấp 10 thêm Tsunami Stalker hoặc Storm Shaman', late: true },
      ],
      place: ['Đặt một quân sau lưng Venom để nó không bị quân nhảy vào bám', 'Unknown Horror ở giữa bàn hoặc góc sau', 'Mist Phantom King ở sau, chọn nửa bàn cần làm câm lặng', 'Dark Spirit đứng trước để tung kỹ năng sớm'],
      end: 'Bộ Venom với Doom Arbiter. Đồ của Venom đủ rồi thì chuyển đồ cho Ronin, Dark Spirit.',
      vs: {
        assassin: 'Luôn có quân đứng sau Venom, đặt Unknown Horror ở góc sau để làm rối quân nhảy vào.',
        mage: 'Thêm Tsunami Stalker và Siren để có Marine.',
        insect: 'Thêm quân choáng diện rộng như Pirate Captain, Tsunami Stalker để Venom sống lâu hơn.',
      },
    },
  };
  // Đội tự tạo: nhịp chơi chung của nguồn theo cấp roll.
  const BY_ROLL = {
    low: [
      { at: 'Vòng 1–10', r: [1, 10], head: 'Giữ tiền, dựng bài đầu trận', up: 'Tới vòng 11 phải đủ kinh nghiệm lên cấp 6', roll: 'Chưa roll. Giữ đủ 10$ ở vòng 3 để có lãi', play: 'Ghép 3 quân cùng hệ với tướng khỏe nhất đang có. Bài xấu thì thua có chủ đích để dồn tiền' },
      { at: 'Cấp 6', r: [11, 19], head: 'Roll ở cấp 6 gom 3★', up: 'Ở lại cấp 6 tới khi chủ lực 3★, muộn nhất vòng 20', roll: 'Cấm xong mới roll. Chỉ roll phần tiền trên 40$', play: 'Tộc hệ chính ở mốc giữa', ban: true, gom: true },
      { at: 'Cấp 7–8', r: [20, 29], head: 'Dồn tiền lên cấp', up: 'Giữ trên 40$, phần dư mua kinh nghiệm', roll: 'Chỉ roll nếu chủ lực chưa 3★', play: 'Thêm tộc hệ phụ và quân 4$ khỏe', gom: true },
      { at: 'Cấp 9 trở lên', r: [30, 99], head: 'Hoàn chỉnh đội hình', up: 'Dư tiền thì lên cấp 10', roll: 'Roll tìm quân 4$, 5$', play: 'Đủ quân như bàn cờ của đội', late: true },
    ],
    mid: [
      { at: 'Vòng 1–10', r: [1, 10], head: 'Giữ tiền, dựng bài đầu trận', up: 'Tới vòng 11 phải đủ kinh nghiệm lên cấp 6', roll: 'Chưa roll. Giữ đủ 10$ ở vòng 3 để có lãi', play: 'Ghép 3 quân cùng hệ với tướng khỏe nhất đang có. Bài xấu thì thua có chủ đích để dồn tiền' },
      { at: 'Lên cấp 7', r: [11, 15], head: 'Không roll, lên cấp 7 sớm', up: 'Mọi tiền dư dồn lên cấp 7', roll: 'Chưa roll. Tới cấp 7 thì cấm trước đã', play: 'Giữ bài đầu trận, mua dần quân chính', ban: true },
      { at: 'Cấp 7', r: [16, 24], head: 'Roll ở cấp 7 gom 3★', up: 'Ở lại cấp 7 tới khi chủ lực 3★', roll: 'Bắt đầu roll từ vòng 16, chỉ phần tiền trên 40$', play: 'Tộc hệ chính', gom: true },
      { at: 'Cấp 8', r: [25, 29], head: 'Thêm quân khỏe', up: 'Giữ trên 40$, phần dư mua kinh nghiệm', roll: 'Hạn chế roll', play: 'Thêm quân 4$ khỏe' },
      { at: 'Cấp 9 trở lên', r: [30, 99], head: 'Hoàn chỉnh đội hình', up: 'Dư tiền thì lên cấp 10', roll: 'Roll tìm quân 4$, 5$', play: 'Đủ quân như bàn cờ của đội', late: true },
    ],
    high: [
      { at: 'Vòng 1–10', r: [1, 10], head: 'Giữ tiền, dựng bài đầu trận', up: 'Ưu tiên tiền lãi, vòng 10 chọn thánh vật cho kinh nghiệm hoặc tiền', roll: 'Chưa roll. Giữ đủ 10$ ở vòng 3 để có lãi', play: 'Ghép 3 quân cùng hệ với tướng khỏe nhất đang có. Bài xấu thì thua có chủ đích để dồn tiền' },
      { at: 'Vòng 11–20', r: [11, 20], head: 'Dồn vàng lên cấp 9', up: 'Mục tiêu là vòng 21 có cấp 9', roll: 'Không roll, trừ khi cần thắng một vòng để giữ máu', play: 'Tướng khỏe nhất đang có, mua giữ quân 4$ của đội', ban: true },
      { at: 'Vòng 21, cấp 9', r: [21, 29], head: 'Ra bài hoàn chỉnh, tìm 2★', up: 'Các tướng chính đủ 2★ mới lên cấp 10', roll: 'Roll tìm 2★ cho các tướng chính', play: 'Đủ quân như bàn cờ của đội', gom: true },
      { at: 'Cuối trận', r: [30, 99], head: 'Lên cấp hoặc tìm 3★', up: 'Dư tiền thì lên cấp để thêm tộc hệ', roll: 'Roll khi còn tướng chính chưa đủ sao', play: 'Thêm quân 5$', late: true },
    ],
  };
  const API = { GUIDES, BY_ROLL };
  if (typeof module !== 'undefined' && module.exports) module.exports = API; else root.Guide = API;
})(this);
