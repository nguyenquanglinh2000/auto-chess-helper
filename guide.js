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
      when: ['Vòng 3 có đồ đánh thường như Cursed Vampire Mask hoặc Thunder Hammer', 'Abyssalcrawler, Sunchaser Servant, Ancient Dominator về nhiều', 'Đã thấy Assassin 5$'],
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
    's-warrior': {
      when: ['Vòng 10 đã có Swordman 2★', 'Thấy sớm Sacred Lancer, The Exile, Doom Arbiter hoặc Pirate Captain', 'Trận này có Berserker hoặc Mountain Chief trong shop 5$'],
      steps: [
        { at: 'Vòng 1–10', r: [1, 10], head: 'Giữ tiền, dựng bài đầu trận', up: 'Ưu tiên tiền lãi. Vòng 10 phải chọn thánh vật cho kinh nghiệm hoặc tiền, không có thì đổi sang đội roll cấp 6 hoặc 7', roll: 'Chưa roll. Giữ đủ 10$ ở vòng 3 để có lãi', play: 'Warrior 3 với Beast, Glacier hoặc tướng khỏe như Dark Lord. Bài xấu thì ra 2 Priest và chấp nhận thua' },
        { at: 'Vòng 11–20', r: [11, 20], head: 'Dồn vàng lên cấp 9', up: 'Mục tiêu là đúng vòng 21 có cấp 9', roll: 'Không cần roll nhiều, chỉ roll khi cần thắng để giữ chuỗi hoặc giữ máu', play: 'Warrior 6 với Marine 2, Beast 2 hoặc Glacier 2. Thêm Dark Lord, Taboo Witcher, Cannon Granny nếu có', ban: true },
        { at: 'Vòng 21, cấp 9', r: [21, 29], head: 'Ra Warrior 9, lên 2★', up: 'Có The Exile và ít nhất 6 loại Warrior đã lên sao thì để dành tiền lên cấp 10. Máu thấp thì ở lại cấp 9', roll: 'Roll tìm The Exile trước, rồi 2★ cho các Warrior 4$', play: 'Warrior 9. Có Mountain Chief và Berserker thì bỏ Redaxe Chief và Swordman', gom: true },
        { at: 'Cấp 10 trở lên', r: [30, 99], head: 'Glacier 4, The Exile 3★', up: 'Cấp 10 là đủ', roll: 'Sau vòng 35 roll tìm The Exile 3★ trước', play: 'Có Berserker thì thêm quân Wizard để đủ Glacier 4. Không có thì ô thứ 10 cho Tsunami Stalker hoặc Argali Knight', late: true },
      ],
      place: ['The Exile đứng 2 hàng trước. Lùi về 2 hàng sau là thành Assassin và mất Warrior 9', 'Cho The Exile cầm Glint Ring để nhảy ra sau và nhân bản nhanh', 'Mountain Chief, Pirate Captain đứng giữa để choáng được nhiều quân'],
      end: 'Warrior 9, Glacier 4, Marine 2. Hay thua vì bị khống chế thì chuyển sang Primordial. Có Empress Light 2★ thì có thể chuyển sang Civet 2.',
      vs: {
        divinity: 'Bị khống chế liên tục nên chuẩn bị chuyển sang Primordial, ưu tiên Bloodbath Skull.',
        mage: 'Địch dùng phép thì Sacred Lancer có khi gánh tốt hơn The Exile. Ưu tiên Abyss Orb.',
        insect: 'Berserker rất mạnh khi địch đông quân.',
        beast: 'Berserker rất mạnh khi địch đông quân.',
        hunter: 'Địch đứng cụm nên Berserker rất có lợi.',
        warrior: 'Lùi Doom Arbiter một hàng để nó sống lâu hơn. Ưu tiên Demon Gloves.',
      },
    },
    's-knight-star': {
      when: ['Vòng 10 đã có Hell Knight hoặc Light Blade 2★', 'Thấy sớm Cannon Granny hoặc Dragon Knight', 'Trận này có Argali Knight, Berserker, Tsunami Stalker hoặc Shining Assassin trong shop 5$'],
      steps: [
        { at: 'Vòng 1–10', r: [1, 10], head: 'Giữ tiền, dựng bài đầu trận', up: 'Ưu tiên tiền lãi. Vòng 10 phải chọn thánh vật cho kinh nghiệm hoặc tiền, không có thì đổi sang đội roll cấp 6 hoặc 7', roll: 'Chưa roll. Giữ đủ 10$ ở vòng 3 để có lãi', play: 'Knight 2 hoặc Knight 4 với tướng khỏe nhất. Bài xấu thì ra 2 Priest và chấp nhận thua' },
        { at: 'Vòng 11–20', r: [11, 20], head: 'Dồn vàng lên cấp 9', up: 'Mục tiêu là đúng vòng 21 có cấp 9', roll: 'Đội này mạnh từ cấp 8 nên được phép roll ở cấp 8 khi cần', play: 'Knight 6 với Ancestor 2 hoặc Glacier 2. Thêm Taboo Witcher, Space Walker, Pirate Captain, Doom Arbiter nếu có', ban: true },
        { at: 'Vòng 21, cấp 9', r: [21, 29], head: 'Ra Knight 6, tìm 2★', up: 'Các tướng 4$ chính đủ 2★ thì lên cấp 10', roll: 'Roll tìm 2★ cho tướng 4$', play: 'Knight 6 với quân khỏe. Có Berserker thì ra Glacier 4', gom: true },
        { at: 'Cuối trận', r: [30, 99], head: 'Tìm 3★ hoặc lên cấp 10', up: 'Định chuyển sang Primordial thì ở lại cấp 9 tìm 3★', roll: 'Sau vòng 35 roll tìm 3★ cho The Exile, Taboo Witcher, Cannon Granny', play: 'Knight 6 với các quân khống chế 5$', late: true },
      ],
      place: ['Cannon Granny và The Exile đứng góc sau, các Knight đứng kín hàng đầu', 'Tsunami Stalker và Pirate Captain đứng gần giữa để choáng nhiều quân'],
      end: 'Knight 6 với quân 4$, 5$ khỏe nhất đang có. Hay thua vì bị khống chế thì bỏ Knight, thêm quân Primordial.',
      vs: {
        wings: 'Nên ghép Ancestor 4 với Knight 6, Argali Knight rất có giá trị.',
        warrior: 'Nên ghép Ancestor 4 với Knight 6, Argali Knight rất có giá trị.',
        insect: 'Nên ghép Ancestor 4 với Knight 6, Argali Knight rất có giá trị.',
        divinity: 'Bị khống chế liên tục nên chuẩn bị chuyển sang Primordial.',
      },
    },
    's-knight-ice': {
      when: ['Vòng 3 có Dwarf\'s Oath', 'Light Blade về nhiều', 'Trận này có Berserker trong shop 5$'],
      steps: [
        { at: 'Vòng 1–10', r: [1, 10], head: 'Giữ tiền, dựng bài đầu trận', up: 'Tới vòng 11 phải đủ kinh nghiệm lên cấp 6', roll: 'Chưa roll. Giữ đủ 10$ ở vòng 3 để có lãi', play: 'Hunter 3 hoặc Knight 4 với tướng khỏe nhất đang có. Bài xấu thì ra 2 Priest và chấp nhận thua' },
        { at: 'Cấp 6', r: [11, 19], head: 'Roll ở cấp 6 tìm Light Blade 3★', up: 'Ở lại cấp 6 cho tới khi Light Blade 3★, muộn nhất vòng 20', roll: 'Có khoảng 50$ thì cấm rồi roll. Chỉ roll phần tiền trên 40$', play: 'Knight 4, Glacier 2, Dwarf 2', ban: true, gom: true },
        { at: 'Cấp 7', r: [20, 24], head: 'Ra Knight 6, dồn tiền lên cấp', up: 'Giữ trên 40$, phần dư mua kinh nghiệm', roll: 'Chỉ roll nếu Light Blade chưa 3★', play: 'Knight 6, Dwarf 2. Thiếu Knight thì thêm Mist Phantom King hoặc Taboo Witcher', gom: true },
        { at: 'Cấp 8–9', r: [25, 34], head: 'Thêm Glacier, lên cấp 10', up: 'Tiếp tục mua kinh nghiệm, vẫn giữ trên 40$', roll: 'Hạn chế roll. Thấy The Exile, Berserker thì mua', play: 'Knight 6, Glacier 2, Dwarf 2 rồi thêm The Exile' },
        { at: 'Cấp 10', r: [35, 99], head: 'Ra Glacier 4, tìm 3★', up: 'Chọn Limit Break ở vòng 35 thì lên cấp 12 để ra Glacier 6', roll: 'Roll tìm The Exile, Cannon Granny 3★', play: 'Knight 6, Glacier 4, Dwarf 2', late: true },
      ],
      place: ['Light Blade và Dwarf Sniper đứng góc chéo với chủ lực của địch, càng xa càng đau nhờ Dwarf 2', 'The Exile đứng 2 hàng sau, Berserker và Hell Knight chặn phía trước'],
      end: 'Knight 6, Glacier 4, Dwarf 2. Không có Berserker thì thay phần Glacier bằng Pirate Captain, Mountain Chief, Tsunami Stalker hoặc Storm Shaman.',
      vs: {
        insect: 'Light Blade đánh diện rộng, Berserker mạnh khi địch đông quân nên đội này có lợi.',
        shaman: 'Light Blade đánh diện rộng nên đội này có lợi.',
      },
    },
    's-heli': {
      when: ['Trận này có Helicopter trong shop 5$', 'Vòng 3 có Dwarf\'s Oath', 'Ít người chơi Hunter 9'],
      steps: [
        { at: 'Vòng 1–10', r: [1, 10], head: 'Giữ tiền, dựng bài đầu trận', up: 'Ưu tiên tiền lãi. Vòng 10 phải chọn thánh vật cho kinh nghiệm hoặc tiền, không có thì đổi sang đội roll cấp 6 hoặc 7', roll: 'Chưa roll. Giữ đủ 10$ ở vòng 3 để có lãi', play: 'Hunter 3 với Cave hoặc Beast. Bài xấu thì ra 2 Priest và chấp nhận thua' },
        { at: 'Vòng 11–20', r: [11, 20], head: 'Dồn vàng lên cấp 9', up: 'Mục tiêu là đúng vòng 21 có cấp 9', roll: 'Không cần roll nhiều, chỉ roll khi cần thắng để giữ chuỗi hoặc giữ máu', play: 'Hunter 6 với Cave hoặc Beast. Tới cấp 8 thì ra Hunter 6, Beast 4', ban: true },
        { at: 'Vòng 21, cấp 9', r: [21, 29], head: 'Tìm Helicopter và Mark of Kira', up: 'Helicopter 2★ rồi mới lên cấp 10', roll: 'Roll tìm Helicopter. Đồ thừa đúc lại ra UR tới khi có Mark of Kira', play: 'Hunter 6, Beast 4. Có Helicopter thì chuyển sang Beast 6, Dwarf 2', gom: true },
        { at: 'Cuối trận', r: [30, 99], head: 'Kira Helicopter hoàn chỉnh', up: 'Lên cấp 10 để đủ Horn 2 và Warlock 2', roll: 'Roll tìm Khan, Razorclaw 3★ để làm mồi cho Kira. Có Mark of Kira rồi thì đúc lại ra SSR tìm Eternity', play: 'Beast 4, Horn 2, Warlock 2, Dwarf 2 và Kira', late: true },
      ],
      place: ['Khan, Razorclaw, Space Walker đứng sát Helicopter để làm mồi cho Kira', 'Mountain Chief để choáng địch, đừng cho Kira ăn', 'Horn 2 che trước mặt Helicopter'],
      end: 'Beast 4, Horn 2, Warlock 2, Dwarf 2, Kira. Gặp đội Helicopter khác thì đổi sang Beast 6.',
      vs: {
        hunter: 'Bạn bất lợi. Cho Helicopter cầm Glint Ring và hướng nó nhảy về phía Dwarf Sniper của địch.',
        kira: 'Cùng chơi Helicopter thì ra Beast 6 dễ thắng hơn.',
        civet: 'Civet rất sợ Helicopter, cứ giữ bài.',
        insect: 'Insectoid yếu trước Helicopter, cứ giữ bài.',
      },
    },
    's-wings-pure': {
      when: ['Vòng 10 đã có Warpwood Sage 2★', 'Thấy sớm Qin Xuan hoặc Taboo Witcher', 'Trận này có Shining Assassin, Water Spirit hoặc The Scryer trong shop 5$'],
      steps: [
        { at: 'Vòng 1–10', r: [1, 10], head: 'Giữ tiền, dựng bài đầu trận', up: 'Ưu tiên tiền lãi. Vòng 10 phải chọn thánh vật cho kinh nghiệm hoặc tiền, không có thì đổi sang đội roll cấp 6 hoặc 7', roll: 'Chưa roll. Giữ đủ 10$ ở vòng 3 để có lãi', play: 'Wings 3 hoặc Goblin với tướng khỏe nhất đang có' },
        { at: 'Vòng 11–20', r: [11, 20], head: 'Dồn vàng lên cấp 9', up: 'Mục tiêu là đúng vòng 21 có cấp 9', roll: 'Không cần roll nhiều, chỉ roll khi cần thắng để giữ chuỗi hoặc giữ máu', play: 'Wizard 4, Wings 9 ở cấp 7 như đội Wizard 4 Wings 9', ban: true },
        { at: 'Vòng 21, cấp 9', r: [21, 34], head: 'Ra Wings 9, đủ 2★ cả bàn', up: 'Ở lại cấp 9 tới hết trận, không để dành tiền mua kinh nghiệm', roll: 'Roll hết phần tiền trên 40$ cho tới khi cả bàn 2★', play: 'Wings 9 không cần Wizard. Có Shining Assassin, Water Spirit thì thay Wind Ranger, Shining Archer', gom: true },
        { at: 'Cuối trận', r: [35, 99], head: 'Tìm 3★, kết thúc sớm', up: 'Vẫn ở cấp 9', roll: 'Roll tìm 3★ cho Taboo Witcher, Shining Assassin, Water Spirit', play: 'Wings 9 với các quân 5$', late: true },
      ],
      place: ['Tuyến trước là Warpwood Sage, Qin Xuan, Taboo Witcher', 'Shadowcrawler và Shining Assassin đứng hàng cuối để nhảy ra sau lưng địch'],
      end: 'Wings 9 với Shining Assassin, Water Spirit. Bị khống chế nhiều thì chuyển sang Primordial, nhưng tốt nhất là thắng trước lúc đó.',
      vs: {
        divinity: 'Bị khống chế liên tục nên chuẩn bị chuyển sang Primordial.',
      },
    },
    's-divinity': {
      when: ['Trận này có God of Thunder, Primeval Whisper, Storm Shaman, Tsunami Stalker hoặc Mountain Chief trong shop 5$', 'Đang chơi Warrior hoặc Knight mà gặp sớm các quân trên'],
      steps: [
        { at: 'Vòng 1–10', r: [1, 10], head: 'Giữ tiền, dựng bài đầu trận', up: 'Ưu tiên tiền lãi. Vòng 10 phải chọn thánh vật cho kinh nghiệm hoặc tiền, không có thì đổi sang đội roll cấp 6 hoặc 7', roll: 'Chưa roll. Giữ đủ 10$ ở vòng 3 để có lãi', play: 'Divinity với Priest, hoặc Warrior với tướng khỏe nhất đang có' },
        { at: 'Vòng 11–20', r: [11, 20], head: 'Dồn vàng lên cấp 9', up: 'Mục tiêu là đúng vòng 21 có cấp 9', roll: 'Không cần roll nhiều, chỉ roll khi cần thắng để giữ chuỗi hoặc giữ máu', play: 'Divinity với Priest, Divinity với Warrior, hoặc Knight 6', ban: true },
        { at: 'Vòng 21, cấp 9', r: [21, 29], head: 'Gom quân 5$ rồi mới chuyển', up: 'Quân 5$ chính đủ 2★ thì lên cấp 10', roll: 'Roll tìm Storm Shaman, Tsunami Stalker, God of Thunder. Đã có đồ hồi năng lượng thì đúc ra UR, chưa có thì đúc ra SSR', play: 'Chưa đủ quân thì cầm cự bằng Pirate Captain hoặc Divinity 4, Priest 4', gom: true },
        { at: 'Cuối trận', r: [30, 99], head: 'Horn 4, Divinity 6', up: 'Cấp 10 mới đủ đội', roll: 'Sau vòng 35 roll tìm quân 5$ 3★', play: 'Horn 4, Divinity 6 nhờ Wizard 2', late: true },
      ],
      place: ['Khan và God of War đứng góc trước, Storm Shaman và Sunchaser Servant nấp phía sau', 'Tsunami Stalker đứng giữa hàng đầu để choáng được nhiều quân'],
      end: 'Horn 4, Divinity 6, Wizard 2. Ít nhất phải có Eternity và Ancient Dragon Horn rồi hãy chuyển sang.',
      vs: {
        primordial: 'Primordial miễn khống chế, cần Purifying Orb để xóa tộc hệ của địch.',
        insect: 'Insectoid yếu trước Divinity 6, cứ giữ bài.',
      },
    },
    's-civet': {
      when: ['Trận này có Empress Light trong shop 5$', 'Trận này không có Helicopter', 'Đang chơi Warrior hoặc Knight mà gặp sớm Empress Light'],
      steps: [
        { at: 'Vòng 1–10', r: [1, 10], head: 'Giữ tiền, dựng bài đầu trận', up: 'Ưu tiên tiền lãi. Vòng 10 phải chọn thánh vật cho kinh nghiệm hoặc tiền, không có thì đổi sang đội roll cấp 6 hoặc 7', roll: 'Chưa roll. Giữ đủ 10$ ở vòng 3 để có lãi', play: 'Warrior hoặc Knight với tướng khỏe nhất đang có' },
        { at: 'Vòng 11–20', r: [11, 20], head: 'Dồn vàng lên cấp 9', up: 'Mục tiêu là đúng vòng 21 có cấp 9', roll: 'Không cần roll nhiều, chỉ roll khi cần giữ chuỗi thắng hoặc giữ máu', play: 'Warrior 6 hoặc Knight 6. Đây chỉ là bài tạm' },
        { at: 'Vòng 21, cấp 9', r: [21, 29], head: 'Tìm Empress Light và Sunchaser Drum', up: 'Chưa cần vội lên cấp 10', roll: 'Roll tìm Empress Light. Vòng 25 vẫn chưa có thì chơi luôn Warrior 9 hoặc Knight 6', play: 'Giữ Warrior 9 hoặc Knight 6. Empress Light 2★ và có Sunchaser Drum rồi mới chuyển sang Civet 2', ban: true, gom: true },
        { at: 'Cuối trận', r: [30, 99], head: 'Civet 2, nhân đôi quân khỏe', up: 'Lên cấp 10 để đủ hai cặp quân giống nhau', roll: 'Roll tìm đủ hai bản 2★ của Pirate Captain, Doom Arbiter, rồi tìm 3★', play: 'Ra hai con giống nhau để Civet tạo thêm bản sao', late: true },
      ],
      place: ['Đứng cụm quanh Empress Light cầm Sunchaser Drum để cả đội có năng lượng ngay đầu trận', 'Chừa ô trống quanh Cave Prodigy, nếu không nó không hồi sinh được quân', 'Gem Artisan chỉ để đủ Civet 2, không cần lên sao'],
      end: 'Civet 2 với hai Pirate Captain, hai Doom Arbiter, hai Tsunami Stalker và Cave Prodigy 3★.',
      vs: {
        kira: 'Bạn rất sợ Helicopter. Thấy địch có nó thì nên đi đội khác.',
        divinity: 'Cho Empress Light cầm Purifying Orb.',
        primordial: 'Cho Empress Light cầm Purifying Orb.',
        assassin: 'Đưa Mountain Chief ra sau để đón quân nhảy vào.',
        insect: 'Berserker hoặc Space Walker rất có giá trị khi địch đông quân.',
        beast: 'Berserker hoặc Space Walker rất có giá trị khi địch đông quân.',
      },
    },
    's-insect': {
      when: ['Vòng 3 hoặc 15 có Mother Egg', 'Trận này có The Scryer trong shop 5$', 'Không ai chơi Divinity 6 hay Kira Helicopter'],
      steps: [
        { at: 'Vòng 1–10', r: [1, 10], head: 'Giữ tiền, dựng bài đầu trận', up: 'Ưu tiên tiền lãi. Vòng 10 phải chọn thánh vật cho kinh nghiệm hoặc tiền, không có thì đổi sang đội roll cấp 6 hoặc 7', roll: 'Chưa roll. Giữ đủ 10$ ở vòng 3 để có lãi', play: 'Warrior, Hunter hoặc Knight với tướng khỏe nhất. Có Mother Egg thì lấy ngay' },
        { at: 'Vòng 11–20', r: [11, 20], head: 'Dồn vàng lên cấp 9', up: 'Mục tiêu là đúng vòng 21 có cấp 9', roll: 'Không cần roll nhiều, chỉ roll khi cần thắng để giữ chuỗi hoặc giữ máu', play: 'Warrior 6, Hunter 6 hoặc Knight 6. Vòng 15 vẫn không có Mother Egg thì chơi tiếp đội đang có', ban: true },
        { at: 'Vòng 21, cấp 9', r: [21, 29], head: 'Ra Insectoid 4, tìm Mark of Kira', up: 'Spider Queen 2★ và có Mark of Kira thì lên cấp 10', roll: 'Roll tìm Spider Queen, The Scryer. Đúc lại ra UR liên tục tới khi có Mark of Kira', play: 'Insectoid 4 nhờ Mother Egg. Chưa có quân 5$ thì Pirate Captain hoặc Cave Prodigy cầm Mother Egg', gom: true },
        { at: 'Cuối trận', r: [30, 99], head: 'Đầu trận sinh ra quân 5$ 3★', up: 'Cấp 10 là đủ', roll: 'Dư tiền thì roll tìm Cave Prodigy 3★', play: 'Thêm nhiều bản 1★ của Spider Queen và The Scryer quanh con chính', late: true },
      ],
      place: ['Spider Queen 2★ cầm Mark of Kira, các con Spider Queen 1★ đứng sát bên để nó hút', 'The Scryer 2★ cầm Mother Egg, quân sinh ra sẽ là The Scryer 3★', 'Chừa ô trống quanh Cave Prodigy'],
      end: 'Insectoid 4 với Kira. Chưa có Mark of Kira thì đeo Hat of Clarity cho quân làm mồi. Chỉ cần một Mother Egg.',
      vs: {
        divinity: 'Bạn bất lợi. Cố kết thúc trận trước khi địch đủ Divinity 6.',
        kira: 'Bạn bất lợi trước Helicopter. Cố kết thúc trận trước khi địch đủ bài.',
      },
    },
    's-shaman': {
      when: ['Trước vòng 10 Pandaman mời được Jade General', 'Trận này có Storm Shaman, Empress Light hoặc Duke Janus có hệ Shaman trong shop 5$'],
      steps: [
        { at: 'Vòng 1–10', r: [1, 10], head: 'Giữ tiền, dựng bài đầu trận', up: 'Ưu tiên tiền lãi. Vòng 10 phải chọn thánh vật cho kinh nghiệm hoặc tiền, không có thì đổi sang đội roll cấp 6 hoặc 7', roll: 'Chưa roll. Giữ đủ 10$ ở vòng 3 để có lãi', play: 'Tướng khỏe nhất đang có, giữ Brewmaster để mời Pandaman. Bài xấu thì ra 2 Priest và chấp nhận thua' },
        { at: 'Vòng 11–20', r: [11, 20], head: 'Dồn vàng lên cấp 9', up: 'Mục tiêu là đúng vòng 21 có cấp 9', roll: 'Không cần roll nhiều, chỉ roll khi cần thắng để giữ chuỗi hoặc giữ máu', play: 'Shaman 3 với Pandaman. Gom Glint Ring, cần ít nhất 3 cái', ban: true },
        { at: 'Vòng 21, cấp 9', r: [21, 29], head: 'Gom đủ Shaman', up: 'Đủ quân Shaman 5$ thì lên cấp 10', roll: 'Roll tìm Storm Shaman, Empress Light', play: 'Horn 2, Shaman 3 hoặc Wizard 4, Shaman 6 trong lúc chờ đủ quân', gom: true },
        { at: 'Cuối trận', r: [30, 99], head: 'Horn 4, Shaman 6', up: 'Cấp càng cao thì Shaman biến thành quân càng mạnh', roll: 'Roll tìm Cave Prodigy, Khan 3★', play: 'Horn 4, Shaman 6, Cave 4', late: true },
      ],
      place: ['Mỗi Shaman phải có một món kích hoạt được như Glint Ring thì mới biến hình đầu trận', 'Shaman đứng cách nhau ra, đứng kẹt góc thì biến hình xong không đi được', 'Empress Light cầm Sunchaser Drum thì đứng giữa các Shaman'],
      end: 'Horn 4, Shaman 6, Cave 4. Hay hết giờ biến hình thì đúc ra UR tìm Immortal, có nó thì biến hình không giới hạn thời gian.',
      vs: {
        divinity: 'Bị khống chế lúc biến hình là mất lượt. Ưu tiên Eternity.',
        shaman: 'Ai dùng kỹ năng trước thì lợi: Storm Shaman cầm Ancient Dragon Horn, thêm Duke Janus.',
        dragon: 'Storm Shaman cầm Ancient Dragon Horn để dùng kỹ năng trước.',
        venom: 'Mist Phantom King của địch chặn được Sunchaser Drum, nên dùng Glint Ring thay thế.',
      },
    },
    's-primordial': {
      when: ['Đang chơi Warrior 9, Knight 6 hoặc Wings 9 mà thua vì bị khống chế', 'The Exile hoặc Taboo Witcher sắp 3★', 'Đã có Bloodbath Skull'],
      steps: [
        { at: 'Vòng 1–10', r: [1, 10], head: 'Giữ tiền, dựng bài đầu trận', up: 'Ưu tiên tiền lãi. Vòng 10 phải chọn thánh vật cho kinh nghiệm hoặc tiền, không có thì đổi sang đội roll cấp 6 hoặc 7', roll: 'Chưa roll. Giữ đủ 10$ ở vòng 3 để có lãi', play: 'Warrior, Knight hoặc Wings với tướng khỏe nhất đang có' },
        { at: 'Vòng 11–20', r: [11, 20], head: 'Dồn vàng lên cấp 9', up: 'Mục tiêu là đúng vòng 21 có cấp 9', roll: 'Không cần roll nhiều, chỉ roll khi cần thắng để giữ chuỗi hoặc giữ máu', play: 'Warrior 6, Knight 6 hoặc Wizard 4 Wings 9' },
        { at: 'Vòng 21, cấp 9', r: [21, 34], head: 'Đánh bằng bài cũ, gom quân lẻ khỏe', up: 'Ở lại cấp 9 để tìm 3★ quân 4$', roll: 'Roll tìm The Exile, Taboo Witcher. Giữ sẵn Ancient Dominator và Unknown Horror', play: 'Warrior 9, Knight 6 hoặc Wings 9. Chưa bị khống chế quá nhiều thì chưa cần chuyển', ban: true, gom: true },
        { at: 'Từ vòng 35', r: [35, 99], head: 'Chuyển sang Primordial, tìm 3★', up: 'Vẫn ở cấp 9', roll: 'Roll tìm The Exile, Taboo Witcher 3★', play: 'Primordial 2 với quân lẻ khỏe nhất', late: true },
      ],
      place: ['The Exile đứng 2 hàng sau để tính là Assassin', 'Kiểm tra dòng tộc hệ: chỉ được sáng một mình Primordial', 'Để hai loại Demon trên bàn để tắt tộc Demon'],
      end: 'Primordial 2 với The Exile, Taboo Witcher 3★. Có Bloodbath Skull thì bỏ Unknown Horror, thay bằng Mist Phantom King.',
      vs: {
        divinity: 'Miễn khống chế nên đây là lúc nên chuyển sang đội này nhất.',
      },
    },
  };
  // Đội tự tạo: nhịp chơi chung của nguồn theo cấp roll.
  // Vai trò từng tướng, tóm từ danh sách quân cờ 6/12/2026 của cùng tác giả.
  // Chữ đầu: t đỡ đòn, c khống chế, d sát thương, h hỗ trợ, s triệu hồi.
  const ROLES = Object.fromEntries(Object.entries({
    'redaxe-chief': 't Đứng trước, khiêu khích', 'tusk-champion': 'c Đứng trước, làm choáng', bobo: 'h Tăng sát thương của quân triệu hồi', unicorn: 'c Giảm tốc đánh diện rộng',
    'desperate-doctor': 'c Làm choáng', defector: 'c Khóa hành động', 'fortune-teller': 'h Giúp đồng đội sống lâu', 'evil-knight': 't Khiên và sát thương phép diện rộng', 'the-source': 'h Hồi năng lượng cho cả đội',
    'winter-chiropteran': 'h Hồi máu', 'soul-taker': 'd Sát thương phép một mục tiêu, kiếm thêm vàng', 'sky-breaker': 'c Làm choáng', 'heaven-bomber': 'd Sát thương phép', 'shining-archer': 'c Choáng địch ở xa nhất',
    'carnation-elf': 'c Trói chân', 'light-spirit': 'c Giảm tốc đánh, chặn hồi máu', 'god-of-war': 't Đứng trước đỡ đòn', brewmaster: 'c Giảm chính xác diện rộng', 'sun-chaser-samurai': 'c Làm choáng',
    'unknown-horror': 'c Trói chân', 'penitent-bishop': 'h Lan sát thương sang địch bên cạnh', hawk: 'd Đánh theo mỗi khi đồng đội dùng kỹ năng', 'stone-spirit': 'c Làm choáng, chết thì tăng máu vĩnh viễn',
    swordman: 'd Sát thương phép diện rộng', 'skull-hunter': 's Triệu hồi', 'lava-shaman': 'd Sát thương chuẩn diện rộng, câm lặng', 'frost-knight': 't Sát thương phép kéo dài quanh mình', 'underworld-enforcer': 'd Miễn sát thương vật lý khi dùng kỹ năng',
    'resentful-murk': 'h Đổi chỗ với một quân lúc vào trận', abyssalcrawler: 'd Hút tốc đánh, gánh sát thương', 'deep-voice': 'c Ru ngủ diện rộng', 'flame-wizard': 'd Sát thương một mục tiêu', 'dwarf-sniper': 'd Bắn xa một mục tiêu, gánh sát thương',
    ripper: 'd Sát thương chuẩn diện rộng', 'hell-knight': 't Đứng trước, kỹ năng bị động', grimtouch: 'c Vào trận làm chậm tốc đánh và hồi năng lượng', 'wind-ranger': 'c Choáng diện rộng', 'light-blade': 'd Chém diện rộng, gánh sát thương',
    'light-dragon': 'd Sát thương phép diện rộng', 'wisper-seer': 's Triệu hồi', 'goddess-of-light': 'h Hồi máu diện rộng', 'ancient-dominator': 'h Tăng tốc đánh đội mình, giảm của địch', 'sand-queen': 'd Sát thương phép diện rộng',
    'dark-lord': 'd Sát thương phép diện rộng, trâu', 'gem-artisan': 'd Sát thương chuẩn', 'sacred-lancer': 'd Gánh sát thương', 'ghost-kid': 'c Kéo quân xa nhất lại và làm choáng', 'egersis-ranger': 'c Đẩy lùi',
    'eclipse-of-darkness': 'h Hút máu tối đa của địch cho đội mình', 'abyssal-guard': 'c Choáng diện rộng', werewolf: 's Triệu hồi', 'avenge-knight': 't Phản đòn', umbra: 's Gọi hai con biết làm choáng', venom: 'd Sát thương phép một mục tiêu, giảm tốc đánh',
    'shadow-devil': 'd Sát thương phép diện rộng', 'fallen-witcher': 'h Biến đồng đội gần đó thành bản sao', 'warpwood-sage': 't Đứng trước, hồi máu diện rộng', 'qin-xuan': 'd Sát thương phép diện rộng, gánh sát thương', 'dark-spirit': 'd Sát thương chuẩn diện rộng',
    'thunder-spirit': 'd Sát thương phép diện rộng', 'grand-herald': 'h Chép kỹ năng', 'lord-of-sand': 'c Choáng và sát thương phép diện rộng', 'poisonous-worm': 's Triệu hồi', 'sun-chaser-shaman': 'c Choáng diện rộng', 'mist-phantom-king': 'c Vào trận làm câm lặng, mù diện rộng',
    'goddess-of-war': 'c Choáng diện rộng', 'ogre-mage': 'h Giúp đồng đội dùng kỹ năng liên tiếp', ronin: 'd Bắt buộc có khi chơi Watcher', 'cave-prodigy': 'h Hồi sinh quân đã chết', 'redfox-swordsman': 'd Sát thương vật lý diện rộng', razorclaw: 's Triệu hồi',
    'space-walker': 'd Đánh diện rộng kèm choáng', nightmare: 'd Dùng kỹ năng nhanh, đấu tay đôi tốt', 'dark-mage': 'd Phép nảy ra cả đội địch', siren: 'c Hóa đá diện rộng', 'pirate-captain': 'c Choáng diện rộng', 'dragon-knight': 'd Gánh sát thương', 'tortola-elder': 'd Sát thương phép diện rộng, gánh sát thương',
    'cannon-granny': 'd Giảm giáp địch, gánh sát thương', venomancer: 'h Giảm giáp diện rộng, tăng tốc đánh', 'doom-arbiter': 'c Khóa kỹ năng, chặn hồi máu', 'soul-devourer': 'd Sát thương chuẩn một mục tiêu', shadowcrawler: 'd Né kỹ năng, chí mạng', 'taboo-witcher': 'd Đốt năng lượng, phép diện rộng, gánh sát thương',
    'fire-spirit': 'd Bắn tia lửa lúc vào trận', 'spider-queen': 's Triệu hồi, giảm chính xác', 'thorn-predator': 'c Phản đòn, làm choáng', 'ember-blade': 'd Sát thương vật lý diện rộng', 'thunder-sage': 'd Sát thương phép diện rộng', 'jade-army': 'd Đánh diện rộng, làm choáng', 'yin-strategist': 'd Sát thương phép diện rộng',
    'evernight-watcher': 'c Choáng diện rộng', khan: 't Đứng trước, để đủ Horn 4', 'the-exile': 'd Gánh sát thương. Hai hàng trước là Warrior, hai hàng sau là Assassin', 'omen-of-disaster': 'c Triệu hồi, làm choáng', 'storm-shaman': 'd Phép diện rộng, câm lặng', 'mountain-chief': 'c Choáng diện rộng',
    berserker: 'd Sát thương vật lý diện rộng', 'soul-reaper': 'd Kết liễu bằng kỹ năng', 'soul-blade': 'd Tạo phân thân mang cả đồ đang đeo', isolde: 'h Hồi sinh tại chỗ đồng đội đứng gần', 'tsunami-stalker': 'c Choáng diện rộng', 'argali-knight': 'h Tăng giáp, kháng phép, xóa hiệu ứng xấu cho đồng đội',
    'frostblaze-dragon': 'd Sát thương phép diện rộng', helicopter: 'd Bắn vật lý diện rộng, gánh sát thương', devastator: 'd Sát thương vật lý diện rộng', 'rogue-guard': 'd Tăng sát thương quân Demon', 'phantom-queen': 'c Gây rối loạn diện rộng', 'shining-assassin': 'd Đánh thường diện rộng, gánh sát thương',
    'the-scryer': 'd Dùng kỹ năng ngẫu nhiên', 'water-spirit': 'd Máu cao thì đánh nhanh, máu thấp thì trâu', 'god-of-thunder': 'd Phép theo phần trăm máu, gánh sát thương', 'primeval-whisper': 'd Sát thương phép diện rộng', 'empress-light': 'd Gánh sát thương', 'duke-janus': 'h Mỗi trận có ba hệ ngẫu nhiên', 'fel-titan': 's Gọi cổng quỷ lúc vào trận',
    'strange-egg': 'h Thay cho bản còn thiếu của mọi tướng khi lên sao',
  }).map(([k, v]) => [k, { tag: v[0], text: v.slice(2) }]));

  // Chủ lực: temp là quân cầm đồ tạm khi chưa có chủ lực, fail là cách xử lý khi không ra chủ lực. Ghi theo các bài hướng dẫn.
  const CORES = {
    's-hunter': { fail: 'Tới vòng 20 chưa 3★ vẫn lên cấp 7, rồi roll tiếp ở cấp 7. Skull Hunter 3★ gánh tạm được.' },
    's-knight': { fail: 'Light Blade không về thì Cannon Granny 3★ làm chủ lực thay.' },
    's-wings': { fail: 'Qin Xuan chưa 3★ thì ở lại cấp 7. Có Taboo Witcher 2★ thì chia đồ cho nó gánh cùng.' },
    's-dragon-god': { temp: ['pirate-captain', 'light-dragon'], fail: 'Chưa có Tortola Elder 2★ thì chưa lên cấp 10. Knight 6 hoặc Mage với Watcher giữ máu trong lúc tìm.' },
    's-dragon-soul': { temp: ['dragon-knight', 'light-dragon'], fail: 'Chưa ra Soul Blade thì Tortola Elder 2★ gánh trước, rồi chuyển đồ sau.' },
    's-assassin': { fail: 'Bài xấu thì chỉ cần Abyssalcrawler 3★, bỏ hai con còn lại.' },
    's-cave': { fail: 'Storm Shaman 2★ thay được Swordman làm chủ lực ở cuối trận.' },
    's-mage': { fail: 'Thunder Spirit chưa 3★ thì ở lại cấp 7. Cuối trận Taboo Witcher gánh cùng.' },
    's-venom': { fail: 'Đồ của Venom đủ rồi thì chuyển món dư cho Ronin, Dark Spirit.' },
    's-warrior': { temp: ['sacred-lancer', 'swordman'], fail: 'Chưa có The Exile thì Sacred Lancer gánh. Địch dùng phép thì Sacred Lancer có khi còn tốt hơn.' },
    's-knight-star': { temp: ['light-blade', 'hell-knight'], fail: 'Con nào trong ba chủ lực lên 2★ trước thì dồn đồ cho con đó. Space Walker cũng gánh được.' },
    's-knight-ice': { fail: 'Tới vòng 20 chưa 3★ vẫn lên cấp 7. Không có The Exile thì Cannon Granny gánh cùng.' },
    's-heli': { temp: ['skull-hunter', 'dwarf-sniper'], fail: 'Không có Helicopter trong trận thì đừng đi đội này. Đang chờ thì giữ Hunter 6, Beast 4.' },
    's-wings-pure': { fail: 'Taboo Witcher, Shining Assassin hoặc Water Spirit gánh thay được khi lên 2★.' },
    's-divinity': { temp: ['pirate-captain'], fail: 'Chưa có quân 5$ thì Pirate Captain gánh, hoặc ra Divinity 4, Priest 4. Chưa có Eternity và Ancient Dragon Horn thì chưa chuyển.' },
    's-civet': { temp: ['pirate-captain'], fail: 'Vòng 25 chưa có Empress Light thì chơi luôn Warrior 9 hoặc Knight 6.' },
    's-insect': { temp: ['pirate-captain', 'cave-prodigy'], fail: 'Vòng 15 vẫn không có Mother Egg thì chơi tiếp đội đang có.' },
    's-shaman': { temp: ['lava-shaman'], fail: 'Chưa đủ Shaman thì ra Horn 2, Shaman 3 hoặc Wizard 4, Shaman 6 để chờ.' },
    's-primordial': { fail: 'Cannon Granny hoặc Space Walker gánh thay được. Chưa có con nào sắp 3★ thì khoan chuyển.' },
  };

  // Cách dùng từng chủ lực, cùng nguồn. pos: đứng đâu. tips: cách phát huy. items: món hợp nhất và lý do.
  // mates: quân nên đi cùng. fear: điểm yếu. vs: cách đánh riêng với một đội địch (mã ở Items.FOES).
  const HERO = {
    'dwarf-sniper': { pos: 'Góc sau, chéo xa chủ lực địch. Có hệ Dwarf thì càng xa địch bắn càng đau.', tips: ['Ở Hunter 9, đeo Cursed Vampire Mask để nó bỏ kỹ năng, chỉ bắn thường.', 'Đặt Hunter đánh gần cạnh nó để chặn quân nhảy ra sau.'], items: [['vampire-mask', 'Khóa kỹ năng, bắn thường liên tục mạnh hơn'], ['legend-armor', 'Khi địch có Assassin hoặc Glint Ring nhảy tới']], mates: ['skull-hunter', 'spider-queen'], fear: 'Bị Assassin hoặc quân đeo Glint Ring áp sát.', vs: { assassin: 'Dồn quân về một góc, để Skull Hunter hoặc Spider Queen sát bên nó.', kira: 'Helicopter đeo Glint Ring hay bay thẳng tới nó. Đừng để ô trống quanh nó.' } },
    siren: { pos: 'Đã 3★ thì cho đứng tách riêng.', tips: ['Quân hóa đá không làm gì được và mất giáp.', 'Hóa đá xuyên được Eternity của địch.', 'Đòn đánh tách nhiều tia, không bị né.'], items: [['arcane-chain', 'Khi nó ra kỹ năng chậm'], ['legend-armor', 'Nguồn khuyên để nó cầm món này'], ['kira-mark', 'Khi đi Beast 6 và để nó gánh chính']], mates: ['dwarf-sniper', 'tsunami-stalker'], fear: 'Ra kỹ năng chậm hơn địch.', vs: { insect: 'Quân triệu hồi bị hóa đá thì chịu sát thương chuẩn, nên ưu tiên lên 3★.' } },
    'light-blade': { pos: 'Đeo Dwarf\'s Oath thì đứng góc sau. Chưa có thì đứng hàng trước để đòn nảy trúng nhiều quân.', tips: ['Đòn đánh nảy sang quân khác, địch càng đông càng lợi.', 'Cho một quân khác đeo Hat of Clarity để hút Crimson Ripper, Arcane Chain, Penguin Scythe thay nó.'], items: [['dwarf-oath', 'Thêm tộc Dwarf, đứng xa đánh đau hơn'], ['aziz-gaze', 'Đòn nảy làm chậm và hồi máu trên nhiều địch'], ['legend-armor', 'Khi địch có quân nhảy ra sau']], mates: ['dwarf-sniper', 'cannon-granny'], fear: 'Night Demon, Assassin và quân đeo Glint Ring áp sát.', vs: { assassin: 'Xếp quân bắn xa quanh nó để không còn ô cho địch nhảy vào.', insect: 'Có lợi: địch đông nên đòn nảy trúng nhiều.', shaman: 'Có lợi: địch đông nên đòn nảy trúng nhiều.', civet: 'Có lợi: địch đông nên đòn nảy trúng nhiều.', beast: 'Có lợi: địch đông nên đòn nảy trúng nhiều.' } },
    'qin-xuan': { pos: 'Hàng trước, cạnh Warpwood Sage nếu có để được hồi máu.', tips: ['Kỹ năng đã tự tăng tốc đánh, nên ưu tiên đồ sống lâu và đồ tăng sát thương.', 'Chưa 3★ thì để Warpwood Sage cầm đồ phòng thủ trước.', 'Mạnh từ sớm, thấy trong shop đầu trận là mua.'], items: [['sigma-hammer', 'Đánh nhanh nên choáng liên tục'], ['glint-ring', 'Nhảy tới chủ lực đứng sau của địch'], ['chalice', 'Đi cùng Glint Ring khi gặp đội bắn xa']], mates: ['warpwood-sage', 'taboo-witcher'], fear: 'Đội bắn xa và Venom hạ nó trước khi tới nơi.', vs: { hunter: 'Đeo Glint Ring và Chalice\'s Blessing để nhảy thẳng vào hàng sau.', venom: 'Đeo Glint Ring và Chalice\'s Blessing để nhảy thẳng vào hàng sau.' } },
    'taboo-witcher': { pos: 'Đối diện quân có kỹ năng quan trọng nhất của địch. Đứng sau nếu cần đón quân nhảy bằng Glint Ring.', tips: ['Đốt năng lượng nên địch không ra được kỹ năng.', 'Đừng đặt trước mặt quân không dùng năng lượng, nó đốt không được gì.', 'Đội có Warpwood Sage thì đứng gần để được hồi máu.'], items: [['magic-mirror', 'Năng lượng ảo ảnh đốt được cũng cộng cho nó'], ['eternity', 'Không bị khống chế lúc đầu trận']], mates: ['warpwood-sage', 'qin-xuan'], fear: 'Quân không dùng năng lượng.', vs: { mage: 'Đặt đối diện quân phép chính của địch để nó không ra được kỹ năng.', wings: 'Địch cũng hay có Taboo Witcher. Đừng nhảy vào chỗ nó đang chờ sẵn.' } },
    'tortola-elder': { pos: 'Góc sau, để đường phép quét được nhiều địch nhất.', tips: ['Kỹ năng phải tụ lực, tụ đủ mới mạnh. Che cho nó khỏi bị ngắt.', 'Cần 2★ sớm, đáng chi thêm vàng để có.'], items: [['sacrifice-wand', 'Càng hạ nhiều địch phép càng mạnh'], ['eternity', 'Tụ lực mà không bị khống chế']], mates: ['dragon-knight', 'pirate-captain', 'god-of-thunder'], fear: 'Bị choáng, câm lặng lúc tụ lực. Địch có Horn 4 thì không tụ đầy được.', vs: { shaman: 'Địch có Horn 4 nên nó không tụ đầy được. Chia đồ cho chủ lực khác.' } },
    'god-of-thunder': { tips: ['Sét trúng ít nhất 1 địch, may thì trúng tất cả. Dồn đồ tăng phép.', 'Tự nó đã mạnh, đừng đeo Egersis Pact để biến thành quân khác.'], items: [['magus-staff', 'Tăng phép và thêm một cấp kỹ năng'], ['sacrifice-wand', 'Càng hạ nhiều địch phép càng mạnh'], ['penguin-scythe', 'Tăng phép nhiều nhất']], mates: ['tortola-elder', 'tsunami-stalker', 'storm-shaman'], fear: 'Kỹ năng phụ thuộc may rủi, cần quân khống chế kéo dài trận.' },
    'soul-blade': { tips: ['Tạo bằng Egersis Pact đeo cho một quân 5$. Có rồi thì chuyển hết đồ sang nó.', 'Phân thân mang cả đồ đang đeo, nên lấy đồ có tác dụng tự động.', 'Gây sát thương lớn lên địch đứng lẻ. Sau lưng địch phải có ô trống mới tạo được phân thân.'], items: [['thor-hammer', 'Phân thân cũng giáng sét'], ['mirror-shield', 'Phân thân cũng phản sát thương'], ['eternity', 'Không bị khống chế nên ra được phân thân']], mates: ['tortola-elder', 'dragon-knight'], fear: 'Twin Fangs đánh lan sang phân thân. Địch xếp sát mép sau cũng khó tạo phân thân.' },
    abyssalcrawler: { pos: 'Đừng đứng sau Sunchaser Shaman, tường của nó sẽ chặn đường ra.', tips: ['Hút tốc đánh của địch nên đánh rất nhanh, hợp đồ kích hoạt theo đòn.', 'Assassin 3 đầu trận rất mạnh, thấy là mua.', 'Để Ancient Dominator có công cao hơn nó, làm mồi cho Mercy Pendant.'], items: [['sigma-hammer', 'Đánh nhanh nên choáng liên tục'], ['vampire-mask', 'Có từ sớm là dấu hiệu nên đi Assassin'], ['mirror-shield', 'Món lý tưởng cuối trận'], ['bloody-skull', 'Món lý tưởng cuối trận'], ['kira-mark', 'Món lý tưởng cuối trận'], ['eternity', 'Món lý tưởng cuối trận']], mates: ['ancient-dominator', 'sun-chaser-samurai'], fear: 'Yếu hẳn khi mất tộc hệ, nên Fire Spirit\'s Will không hợp lắm.', vs: { insect: 'Ưu tiên Twin Fangs, địch có nhiều quân trùng tên.' } },
    'the-exile': { pos: 'Hai hàng trước thì tính là Warrior, hai hàng sau thì tính là Assassin. Đặt đúng phía đội bạn cần.', tips: ['Đánh thường có thể tạo phân thân, phân thân cũng tạo tiếp. Càng đánh được lâu càng mạnh.', 'Phân thân giữ tác dụng tự động của đồ.', 'Đừng cấm Warrior hoặc Assassin, nó sẽ không ra trong shop nữa.', 'Nhiều người tranh, thấy là mua giữ.'], items: [['eternity', 'Bị khống chế thì không tạo được phân thân'], ['glint-ring', 'Nhảy ra sau địch, tạo phân thân dễ hơn'], ['shining-crown', 'Phân thân cũng đốt địch xung quanh'], ['thor-hammer', 'Phân thân cũng giáng sét'], ['mirror-shield', 'Phân thân cũng phản sát thương']], mates: ['berserker', 'sacred-lancer'], fear: 'Twin Fangs và khống chế liên tục. Sigma Hammer không có tác dụng với nó. Thua vì khống chế thì chuyển sang Primordial.' },
    swordman: { pos: 'Địch có Horn thì đừng đứng giữa, vướng cột totem là kỹ năng bị ngắt.', tips: ['Tốc đánh càng cao kỹ năng càng đau.', '3★ và có Divinity 4 thì gần như dùng kỹ năng không ngừng.'], items: [['sun-drum', 'Cả nhóm quanh nó ra kỹ năng nhanh hơn']], mates: ['lava-shaman', 'redaxe-chief'], fear: 'Bị ngắt lúc đang dùng kỹ năng.', vs: { shaman: 'Địch có Horn: xếp nó lệch sang một bên, đừng để ở giữa.', divinity: 'Địch có Horn: xếp nó lệch sang một bên, đừng để ở giữa.' } },
    'lava-shaman': { tips: ['Sát thương chuẩn nổ chậm một nhịp. Đi cùng Redaxe Chief để địch bị kéo lại trong vùng nổ.', 'Địch nhiều giáp không đỡ được sát thương này.'], items: [['sun-drum', 'Cả nhóm quanh nó ra kỹ năng nhanh hơn']], mates: ['redaxe-chief', 'swordman'], fear: 'Địch đi khỏi vùng nổ trước khi nổ.', vs: { knight: 'Có lợi: sát thương chuẩn bỏ qua giáp Knight.', warrior: 'Có lợi: sát thương chuẩn bỏ qua giáp Warrior.' } },
    'omen-of-disaster': { tips: ['Gọi quỷ lửa và làm choáng. Dồn đồ cho quỷ đánh nhanh hoặc ra thêm.'], items: [['battle-horn', 'Quỷ đánh nhanh gấp đôi và tồn tại lâu hơn'], ['refresh-orb', 'Dùng xong hồi lại ngay, gọi thêm một lượt'], ['book-dead', 'Thêm quân triệu hồi trên bàn']], mates: ['swordman', 'storm-shaman'], fear: 'Đội có nhiều sát thương diện rộng dọn sạch quân triệu hồi.', vs: { assassin: 'Có lợi: địch ít sát thương diện rộng nên quỷ sống lâu.', hunter: 'Có lợi: địch ít sát thương diện rộng nên quỷ sống lâu.' } },
    'thunder-spirit': { tips: ['Cùng Ogre Mage ra kỹ năng liên tục là cách thắng chính.', 'Thêm quân khống chế để nó có thời gian ra kỹ năng.', '3★ rồi mới lên cấp 8.'], items: [['mana-crystal', 'Ra kỹ năng đầu tiên sớm'], ['sacrifice-wand', 'Càng hạ nhiều địch phép càng mạnh']], mates: ['ogre-mage', 'pirate-captain', 'tsunami-stalker', 'taboo-witcher'], fear: 'Bị câm lặng hoặc khống chế trước khi ra kỹ năng.' },
    venom: { pos: 'Đừng ở hàng cuối. Đặt một quân phía sau lưng để địch nhảy xuống không chạm được nó.', tips: ['Khi có Watcher, nó nhắm quân công cao nhất của địch. Thêm Magic Prism thì trúng thêm 1 quân.', 'Làm chậm xuyên được Eternity, nên rất trị chủ lực vật lý.', 'Đủ đồ rồi thì chuyển món dư cho Ronin hoặc Dark Spirit.'], items: [['prism', 'Kỹ năng trúng thêm 1 địch'], ['sacrifice-wand', 'Càng hạ nhiều địch phép càng mạnh'], ['penguin-scythe', 'Tăng phép nhiều nhất'], ['judge-scepter', 'Tăng phép, thêm một nguồn sát thương'], ['glint-ring', 'Tự nhảy khỏi chỗ nguy hiểm']], mates: ['ronin', 'dark-spirit'], fear: 'Bị áp sát ngay lúc đang ra kỹ năng đầu trận. Quân mồi có công cao hút mất kỹ năng.', vs: { assassin: 'Xếp quân kín phía sau và hai bên nó.', hunter: 'Skull Hunter hay làm mồi vì công cao. Có Magic Prism thì vẫn trúng được chủ lực.' } },
    'cannon-granny': { pos: 'Hàng sau, càng ít bị đánh càng tốt.', tips: ['Bắn làm giảm giáp nên cả đội vật lý đánh đau hơn.', 'Ưu tiên đồ tăng công và đồ hồi máu.'], items: [['warlord-blade', 'Vừa tăng công vừa hút máu'], ['demon-glove', 'Tăng công, mọi sát thương thành sát thương chuẩn']], mates: ['light-blade', 'dragon-knight'], fear: 'Bị áp sát ở hàng sau.' },
    helicopter: { pos: 'Gần giữa bàn để bắn trúng nhiều địch.', tips: ['Công gốc thấp nên cần Beast để tăng công.', 'Có Kira nữa thì dọn bàn địch rất nhanh.', 'Đòn đánh diện rộng, không bị né.'], items: [['kira-mark', 'Món bắt buộc để thành Kira'], ['eternity', 'Chống bị tước vũ khí và khống chế'], ['demon-glove', 'Bù công gốc thấp'], ['glint-ring', 'Khi gặp Hunter, nhảy tới Dwarf Sniper']], mates: ['mountain-chief', 'razorclaw'], fear: 'Mercy Pendant tước vũ khí. Hunter 9 cũng rất trị nó.', vs: { hunter: 'Đội này khắc bạn. Đeo Glint Ring và đặt sao cho nó nhảy về phía Dwarf Sniper.', kira: 'Hai bên cùng Kira thì đi Beast 6 mạnh hơn.' } },
    'storm-shaman': { tips: ['Đeo Ancient Dragon Horn để ra kỹ năng ngay đầu trận.', 'Tự nó đã mạnh, đừng đeo Egersis Pact.', 'Có Empress Light đeo Sunchaser Drum thì đặt nó sát bên để đủ năng lượng ngay.'], items: [['dragon-horn', 'Đầy năng lượng ngay khi vào trận'], ['magus-staff', 'Tăng phép và thêm một cấp kỹ năng'], ['eternity', 'Không bị câm lặng trước']], mates: ['empress-light', 'tsunami-stalker'], fear: 'Địch câm lặng trước, ví dụ Duke Janus hoặc Storm Shaman khác.' },
    'tsunami-stalker': { pos: 'Giữa bàn để choáng được nhiều địch.', tips: ['Việc chính là choáng, không phải gánh sát thương. Chỉ gom đồ cho nó khi đi Divinity 6.', 'Bên nào choáng trước thì thắng, nên cần năng lượng sớm.'], items: [['dragon-horn', 'Choáng ngay đầu trận'], ['eternity', 'Không bị choáng trước'], ['refresh-orb', 'Choáng thêm lần nữa ngay sau đó'], ['magus-staff', 'Thêm một cấp kỹ năng']], mates: ['storm-shaman', 'god-of-thunder'], fear: 'Địch khống chế nhanh hơn.' },
    'empress-light': { pos: 'Đeo Sunchaser Drum thì đứng giữa, xếp quân phép sát quanh nó.', tips: ['Đầu trận tự tạo phân thân mang cùng đồ. Có Civet 2 thì ảo ảnh cũng mang đồ.', 'Đeo Sunchaser Drum: quân quanh được 80 năng lượng, có Civet 2 thì 120.', 'Muốn nó biến hình với Shaman thì cho đeo thêm món kích hoạt như Glint Ring.'], items: [['sun-drum', 'Cả nhóm ra kỹ năng ngay đầu trận'], ['thor-hammer', 'Mỗi phân thân đều giáng sét'], ['mania', 'Mỗi phân thân đều đánh rất đau'], ['purify-orb', 'Phân thân cũng xóa tộc hệ địch']], mates: ['storm-shaman', 'thunder-spirit'], fear: 'Twin Fangs đánh lan sang phân thân. Bị câm lặng ngay đầu trận.', vs: { kira: 'Helicopter dọn phân thân rất nhanh. Cố thắng trước khi địch đủ bài.' } },
    'spider-queen': { pos: 'Địch có Arcane Chain thì cho đeo Hat of Clarity và đứng tách riêng để làm mồi.', tips: ['Con 2★ đeo Mark of Kira, tướng 5$ như The Scryer đeo Mother Egg.', 'Để thêm Spider Queen 1★ trên bàn cho Mother Egg hút, vào trận tướng 5$ thành 3★.', 'Làm địch đánh trượt, kể cả đội Primordial.'], items: [['kira-mark', 'Mở đầu cho cách ghép với Mother Egg'], ['wise-hat', 'Làm mồi cho Arcane Chain']], mates: ['the-scryer', 'pirate-captain'], fear: 'Helicopter Kira và Divinity 6 dọn quân triệu hồi rất nhanh.', vs: { kira: 'Địch khắc bạn. Phải thắng trước khi Helicopter đủ đồ.', divinity: 'Địch khắc bạn. Phải thắng trước khi địch đủ Divinity 6.', primordial: 'Có lợi: nó làm cả Primordial đánh trượt.' } },
    'the-scryer': { tips: ['Kỹ năng ngẫu nhiên nhưng cái nào cũng mạnh.', '3★ thì hồi kỹ năng chỉ 1 giây, dùng gần như liên tục.', 'Đeo Mother Egg và có Spider Queen 1★ trên bàn thì vào trận thành 3★.'], items: [['mother-egg', 'Lên 3★ lúc vào trận nhờ Spider Queen'], ['magus-staff', 'Con 2★ dùng kỹ năng như 3★'], ['eternity', 'Không bị khống chế']], mates: ['spider-queen'], fear: 'Bị khống chế nên không ra kỹ năng được.' },
  };
  // Chủ lực chưa có bài riêng: theo kiểu đánh (Plan.kindOf)
  const HERO_KIND = {
    r: { pos: 'Góc sau, xa chủ lực địch nhất.', tips: ['Để quân đỡ đòn che đường tới nó.', 'Ưu tiên tốc đánh và công.'], fear: 'Bị Assassin hoặc quân đeo Glint Ring áp sát.' },
    m: { pos: 'Lệch sang một bên, sau quân đỡ đòn một nhịp.', tips: ['Cần sống lâu: thêm hút máu và chống khống chế.'], fear: 'Bị khống chế liên tục trước khi chạm được địch.' },
    s: { pos: 'Hàng sau, cạnh quân cho năng lượng nếu có.', tips: ['Ra kỹ năng trước là thắng: ưu tiên năng lượng, rồi tới sát thương phép.'], fear: 'Câm lặng và đốt năng lượng.' },
    t: { pos: 'Hàng đầu, đối diện chủ lực địch.', tips: ['Ưu tiên máu, giáp và phản sát thương.'], fear: 'Sát thương chuẩn và sát thương theo phần trăm máu.' },
    h: { pos: 'Hàng sau, sát quân nó hỗ trợ.', tips: ['Cần ra kỹ năng sớm và sống tới giữa trận.'], fear: 'Bị câm lặng hoặc bị hạ sớm.' },
  };

  // Dấu hiệu nên đi đội này, cùng nguồn. items: đồ có sớm. fives: tướng 5$ có trong trận. ups: quân về nhiều.
  // need: bắt buộc phải có. avoid: tướng 5$ có trong trận thì không nên. low: hợp khi máu thấp, bài xấu. late: chỉ để chuyển sang cuối trận.
  const SIGNS = {
    's-hunter': { items: ['dwarf-oath'], ups: ['dwarf-sniper', 'skull-hunter'], avoid: ['storm-shaman', 'empress-light'] },
    's-knight': { items: ['dwarf-oath'], ups: ['light-blade'] },
    's-wings': { ups: ['warpwood-sage', 'qin-xuan'], low: true },
    's-dragon-god': { items: ['undead-pact'], fives: ['god-of-thunder', 'frostblaze-dragon'], need: ['undead-pact'] },
    's-dragon-soul': { items: ['undead-pact'], need: ['undead-pact'], avoid: ['god-of-thunder'] },
    's-assassin': { items: ['vampire-mask', 'thunder-hammer', 'bone-chain', 'turbo'], ups: ['abyssalcrawler', 'sun-chaser-samurai', 'ancient-dominator'], fives: ['shining-assassin', 'phantom-queen', 'water-spirit'] },
    's-cave': { ups: ['swordman'] },
    's-mage': { ups: ['thunder-spirit'], low: true },
    's-venom': { items: ['undead-pact'], ups: ['venom'], fives: ['frostblaze-dragon', 'god-of-thunder'] },
    's-warrior': { ups: ['the-exile', 'sacred-lancer', 'swordman', 'doom-arbiter', 'pirate-captain'], fives: ['berserker', 'mountain-chief'] },
    's-knight-star': { ups: ['cannon-granny', 'dragon-knight', 'hell-knight', 'light-blade'], fives: ['argali-knight', 'berserker', 'tsunami-stalker', 'shining-assassin'] },
    's-knight-ice': { items: ['dwarf-oath'], ups: ['light-blade'], fives: ['berserker'], need: ['berserker'] },
    's-heli': { items: ['dwarf-oath'], fives: ['helicopter'], need: ['helicopter'] },
    's-wings-pure': { ups: ['warpwood-sage', 'qin-xuan', 'taboo-witcher'], fives: ['shining-assassin', 'water-spirit', 'the-scryer'] },
    's-divinity': { fives: ['god-of-thunder', 'primeval-whisper', 'storm-shaman', 'tsunami-stalker', 'mountain-chief'] },
    's-civet': { fives: ['empress-light'], need: ['empress-light'], avoid: ['helicopter'] },
    's-insect': { items: ['mother-egg'], fives: ['the-scryer'], need: ['mother-egg'] },
    's-shaman': { ups: ['jade-army'], fives: ['storm-shaman', 'empress-light'] },
    's-primordial': { late: true },
  };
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
  const API = { GUIDES, BY_ROLL, SIGNS, ROLES, CORES, HERO, HERO_KIND };
  if (typeof module !== 'undefined' && module.exports) module.exports = API; else root.Guide = API;
})(this);
