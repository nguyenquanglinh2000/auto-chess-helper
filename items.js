// Đồ, đồ theo đội hình và cách khắc chế. Nguồn: note.com/kinpira_pirapira, bài tổng hợp đồ (26/9/2026), tổng hợp S39 và các bài đội hình S40.
// Tên tiếng Anh tạm dịch từ bản tiếng Nhật nên có thể khác trong game; nhận theo hình cho chắc.
// Mỗi món: [id, tên, bậc trong phẩm (S tốt nhất), tác dụng, điểm hợp: r = bắn xa, m = đánh gần, s = phép, t = đỡ đòn, h = hỗ trợ (0-3)].
(function (root) {
  const RARITY = ['N', 'R', 'SR', 'SSR', 'UR'];
  const LIST = {
    N: [
      ['leather-armor', 'Leather Armor', 'B', 'Giáp +5', { t: 1 }],
      ['magic-crystal', 'Magic Crystal', 'A', 'Hồi năng lượng +50%', { s: 3, h: 2 }],
      ['critical-sword', 'Critical Sword', 'B', '20% đánh ra 200% sát thương', { r: 1, m: 2 }],
      ['life-crystal', 'Life Crystal', 'B', 'Máu +300', { t: 2, h: 1 }],
      ['magic-rod', 'Magic Rod', 'A', 'Sát thương phép +20%', { s: 3 }],
      ['wooden-club', 'Wooden Club', 'S', 'Tốc đánh +20%', { r: 3, m: 3 }],
      ['battle-horn', 'Battle Horn', 'C', 'Quân triệu hồi: tốc đánh +100%, tồn tại lâu gấp đôi', {}],
      ['glint-ring', 'Glint Ring', 'S', 'Nhảy tới ô xa nhất mà vẫn đánh được địch, hồi 15 giây', { m: 3, s: 1 }],
      ['spirit-amulet', 'Spirit Amulet', 'S', 'Kháng phép +25%, miễn điều khiển tinh thần', { r: 1, m: 1, s: 1, t: 1, h: 2 }],
      ['erosion-blade', 'Erosion Blade', 'S', 'Đòn đánh giảm 5 giáp địch', { r: 3, m: 2 }],
      ['clover', 'Four-leaf Clover', 'C', 'Tỉ lệ kích hoạt tộc hệ +30%', { m: 1 }],
      ['sigma-hammer', 'Sigma Hammer', 'A', 'Quân cận chiến: 20% choáng 1,5 giây', { m: 3 }],
      ['chalice', "Chalice's Blessing", 'A', 'Hồi 15 máu mỗi 2 giây cho quân quanh, di chuyển nhanh', { m: 2, t: 3 }],
      ['gale-staff', 'Gale Staff', 'A', 'Phép +10%. Bị áp sát thì dịch chuyển đi và hồi 20 năng lượng', { r: 1, s: 2, h: 2 }],
      ['greed-gauntlet', 'Greedy Gauntlet', 'C', 'Xóa 1 quân triệu hồi yếu máu hơn, được 1$', {}],
      ['reversal-proof', 'Proof of Reversal', 'S', 'Công +10, +25% sát thương lên địch cùng tộc hoặc hệ', { r: 2, m: 2 }],
      ['reversed-fate', 'Reversed Fate', 'B', '+25% sát thương lên địch có giá bằng hoặc cao hơn', { r: 2, m: 1 }],
      ['wise-hat', 'Hat of Clarity', 'A', 'Kháng phép +25%, giá trị quân +1. Đeo cho quân làm mồi', { t: 1 }],
    ],
    R: [
      ['magic-cloak', 'Magic Cloak', 'A', 'Kháng phép +50%', { t: 2, h: 1, m: 1 }],
      ['mana-crystal', 'Mana Crystal', 'A', 'Vào trận có sẵn 50 năng lượng', { s: 3, h: 3 }],
      ['bone-chain', 'Bloodthirsty Bone Chain', 'C', 'Quân đứng quanh hút máu 25%', { r: 2, m: 2, t: 1 }],
      ['vampire-mask', 'Cursed Vampire Mask', 'B', 'Hút máu 25%, tốc đánh +20%, người đeo không dùng được kỹ năng', { r: 3, m: 2 }],
      ['tower-shield', 'Tower Shield', 'E', 'Đỡ 30 sát thương mỗi đòn đánh', { t: 2 }],
      ['counter-charm', 'Counter Charm', 'D', 'Giáp +5, trả lại 50% sát thương nhận trong 5 giây', { t: 1 }],
      ['dwarf-oath', "Dwarf's Oath", 'C', 'Công +25, thêm tộc Dwarf cho người đeo', { r: 3 }],
      ['rest-crystal', 'Resting Crystal', 'S', 'Công +25, đúc lại được tính thêm 1. Có là lấy', {}],
      ['thunder-hammer', 'Thunder Hammer', 'A', 'Tốc đánh +15%, 20% phóng sét 100 lên 3 địch', { r: 3, m: 3 }],
      ['magic-ring', 'Magic Ring', 'C', 'Sát thương phép +30%, năng lượng +25%', { s: 3 }],
      ['mother-egg', 'Mother Egg', 'B', 'Né +25%, tính là quân Insectoid', {}],
      ['apostle-crystal', "Apostle's Crystal", 'E', 'Lấy 1 kỹ năng ngẫu nhiên của địch', {}],
      ['undead-pact', 'Egersis Pact', 'B', 'Biến người đeo thành quân Undead cùng giá, cùng sao sau trận', {}],
      ['steel-shield', 'Steel Bone Shield', 'D', 'Giáp +5 và tăng dần khi bị đánh', { t: 2 }],
      ['arcane-pendant', 'Arcane Pendant', 'D', 'Mọi sát thương thành sát thương phép', {}],
      ['turbo', 'Turbo Accelerator', 'C', 'Quân đứng quanh tốc đánh +25%', { r: 2, m: 1, t: 2, h: 1 }],
    ],
    SR: [
      ['mercy-pendant', 'Mercy Pendant', 'B', 'Né +25%, tước vũ khí địch có công cao nhất 6 giây', { t: 1, h: 3 }],
      ['sun-drum', 'Sunchaser Drum', 'B', 'Quân quanh +40 năng lượng mỗi 15 giây', { s: 1, h: 3 }],
      ['prism', 'Magic Prism', 'A', 'Phép +20%, kỹ năng và đồ đơn mục tiêu trúng thêm 1 địch', { s: 2, h: 1 }],
      ['sacrifice-wand', 'Sacrifice Wand', 'A', 'Máu +600, địch chết có thể cộng dồn 10% phép', { s: 3 }],
      ['abyss-orb', 'Abyss Orb', 'S', 'Kháng phép +50%, bị đánh thì cả nhóm +50% kháng phép', { t: 3, h: 1 }],
      ['twin-fangs', 'Twin Fangs', 'B', 'Công +25, đánh lan 50% lên 2 địch trùng tên', { r: 1, m: 1 }],
      ['crystal-axe', 'Crystal Axe', 'D', 'Công +25, đòn đánh giảm 10 giáp', { r: 3, m: 1 }],
      ['winter-embrace', "Winter's Embrace", 'C', 'Giáp +10, giảm 50% tốc đánh địch quanh trong 5 giây', { t: 2 }],
      ['fire-will', "Fire Spirit's Will", 'S', 'Máu +600, sống lại đầy máu 1 lần nhưng mất tộc hệ', { s: 3, m: 3, r: 2, t: 1 }],
      ['silver-armor', 'Secret Silver Armor', 'C', 'Máu +300, chặn kỹ năng và đồ nhắm riêng vào người đeo', { r: 1, m: 1, s: 1 }],
      ['guard-shield', 'Guardian Shield', 'E', 'Đỡ sát thương vật lý cho cả nhóm 8 giây', { t: 2 }],
      ['wraith-crystal', 'Wraith Crystal', 'E', 'Tốc đánh +50%', { r: 2, m: 2 }],
      ['light-orb', 'Orb of Light', 'C', 'Hồi 500 máu cho quân quanh, hồi 12 giây', { t: 3, h: 2 }],
      ['purify-orb', 'Purifying Orb', 'S', 'Tốc đánh +30%, đòn đánh xóa tộc hệ của mục tiêu', { r: 3, m: 3 }],
      ['warlord-blade', 'Warlord Blade', 'D', 'Công +25, hút máu 25%, +50% sát thương lên Demon và Undead', { r: 1, m: 2 }],
    ],
    SSR: [
      ['refresh-orb', 'Refresh Orb', 'B', 'Dùng xong kỹ năng thì hồi lại ngay kỹ năng và đồ', { s: 2, h: 3 }],
      ['eternity', 'Eternity', 'S', 'Máu +600, xóa hiệu ứng xấu và miễn kỹ năng 5 giây', { r: 3, m: 3, s: 3, t: 1, h: 2 }],
      ['rage-axe', 'Axe of Fury', 'D', 'Công +50, đánh gần lan 50% sát thương chuẩn', { m: 2 }],
      ['ruyi', 'Ruyi Staff', 'B', 'Tốc đánh +40%, đánh không trượt và thêm 70 sát thương', { r: 2, m: 2 }],
      ['shadow-blade', 'Shadow Blade', 'C', 'Né +40%, tốc đánh +30%, bị đánh thì gấp đôi trong 6 giây', { m: 2 }],
      ['morning-star', 'Morning Star Hammer', 'A', 'Công +50, choáng địch sát bên 5 giây, xuyên miễn khống chế', { m: 2, t: 3 }],
      ['exorcism-armor', 'Exorcism Armor', 'D', 'Bị đánh thì cả nhóm hồi 500 máu, 30 năng lượng', { t: 1, h: 2 }],
      ['arcane-chain', 'Arcane Chain', 'B', 'Tốc đánh +30%, trói quân giá cao nhất của địch 4 giây', { r: 2, s: 2, h: 2 }],
      ['book-dead', 'Book of the Dead', 'D', 'Triệu hồi lính xương', {}],
      ['judge-scepter', 'Scepter of Judgment', 'A', 'Phép +40%, đánh 800 phép lên 1 địch mỗi 10 giây', { s: 3, h: 1 }],
      ['magic-mirror', 'Magic Mirror', 'C', 'Công +35, tạo 2 ảo ảnh trong 7 giây', { r: 1, m: 1 }],
      ['crimson-ripper', 'Crimson Ripper', 'A', 'Câm lặng quân giá cao nhất của địch và nó nhận gấp đôi sát thương', { r: 3, m: 2, s: 2, h: 1 }],
      ['mighty-ring', 'Mighty Ring', 'C', 'Kháng phép +25%, đỡ 100 mỗi đòn, kéo địch đánh mình', { t: 3 }],
      ['shining-crown', 'Shining Crown', 'B', 'Né +25%, đốt 100 mỗi 3 giây, địch quanh đánh trượt 25%', { m: 2, t: 2 }],
      ['dragon-horn', 'Ancient Dragon Horn', 'A', 'Vào trận đầy năng lượng, thêm tộc Dragon', { s: 2, h: 3 }],
    ],
    UR: [
      ['legend-armor', 'Legendary Armor', 'A', 'Giáp +15, tốc đánh +20%, quân ta +10 giáp, địch −10 giáp', { r: 1, m: 2, t: 3 }],
      ['penguin-scythe', "Penguin Emperor's Scythe", 'S', 'Phép +60%, biến quân giá cao nhất của địch thành chim cánh cụt', { s: 3, h: 2 }],
      ['thor-hammer', "Thor's Hammer", 'S', 'Tốc đánh +60%, 20% giáng sét 200 lên 5 địch', { r: 3, m: 3 }],
      ['bloody-skull', 'Bloodbath Skull', 'B', 'Máu +600, hút máu 50%, tính là Primordial', { r: 2, m: 2 }],
      ['mania', 'Mania', 'C', 'Công +75, 20% đánh ra 400% sát thương', { r: 2, m: 2 }],
      ['immortal', 'Immortal', 'A', 'Không chết được trong 3,5 giây khi nhận đòn chí tử, 1 lần', { r: 1, m: 2, s: 2, t: 1 }],
      ['demon-glove', 'Demon Gloves', 'A', 'Công +50, mọi sát thương thành sát thương chuẩn', { r: 2, m: 2 }],
      ['antique-sword', 'Antique Longsword', 'C', 'Công +400, phép +25%. Thua trên sân nhà là mất đồ', {}],
      ['magus-staff', 'Grand Magus Staff', 'S', 'Phép +40%, kỹ năng +1 cấp', { s: 3, h: 3 }],
      ['mirror-shield', 'Celestial Mirror Shield', 'S', 'Đỡ 60, 50% phản sát thương và hiệu ứng xấu', { m: 2, t: 3, s: 1 }],
      ['kira-mark', 'Mark of Kira', 'B', 'Máu +900, kháng phép +25%, giá trị +2, tính là Kira', {}],
      ['aziz-gaze', "Aziz's Gaze", 'S', 'Máu +600, gây sát thương là giảm 50% tốc đánh, hồi máu, hồi năng lượng', { r: 3, m: 2, s: 3 }],
    ],
  };
  const ITEMS = RARITY.flatMap((rar) => LIST[rar].map(([id, name, tier, what, fit]) => ({ id, name, rar, tier, what, fit, icon: `art/item/${id}.webp` })));

  // Lối đánh của tướng khi khác với cách đoán theo hệ và tầm đánh.
  const KIND = {
    'light-blade': 'r', 'cannon-granny': 'r', helicopter: 'r', siren: 'r', 'the-exile': 'm', 'shining-assassin': 'm', 'taboo-witcher': 'm', 'space-walker': 'm', 'soul-blade': 'm', berserker: 'm', 'avenge-knight': 'm',
    venom: 's', swordman: 's', 'frost-knight': 's', 'thunder-spirit': 's', 'dark-spirit': 's', 'unknown-horror': 's', 'water-spirit': 's', 'primeval-whisper': 's', 'fel-titan': 's', 'duke-janus': 's', devastator: 's', 'soul-devourer': 's', 'poisonous-worm': 's',
    'tsunami-stalker': 'h', 'mountain-chief': 'h', 'storm-shaman': 'h', 'phantom-queen': 'h', 'mist-phantom-king': 'h', 'pirate-captain': 'h', 'doom-arbiter': 'h', 'omen-of-disaster': 'h', khan: 'h', 'sun-chaser-shaman': 'h', ronin: 'm',
    'argali-knight': 't', 'skull-hunter': 't', 'spider-queen': 't', werewolf: 't', 'warpwood-sage': 't', 'lava-shaman': 's',
  };

  // Tướng mà các bài hướng dẫn dùng làm chủ lực, được ưu tiên khi tự điền đội hình.
  const CARRY = ['dwarf-sniper', 'siren', 'light-blade', 'cannon-granny', 'qin-xuan', 'taboo-witcher', 'tortola-elder', 'god-of-thunder', 'soul-blade', 'abyssalcrawler', 'sun-chaser-samurai', 'the-exile', 'swordman', 'thunder-spirit', 'venom', 'avenge-knight', 'shining-assassin', 'helicopter', 'space-walker'];

  // Chỉ những con này nên đeo Cursed Vampire Mask, vì người đeo mất kỹ năng.
  const MASK = ['dwarf-sniper', 'light-blade', 'abyssalcrawler', 'sun-chaser-samurai', 'sacred-lancer'];

  // Đồ cho đội hình mẫu. on: ai cầm gì. want: đồ nên lấy theo từng phẩm, món đầu ưu tiên nhất.
  const PLANS = {
    's-hunter': {
      on: { 'dwarf-sniper': ['vampire-mask', 'crystal-axe', 'crimson-ripper', 'thor-hammer'], siren: ['arcane-chain', 'eternity', 'aziz-gaze'], 'skull-hunter': ['morning-star', 'legend-armor'], 'tsunami-stalker': ['dragon-horn', 'magus-staff'], 'wind-ranger': ['dwarf-oath', 'erosion-blade'] },
      want: { N: ['erosion-blade', 'wooden-club', 'reversal-proof', 'reversed-fate', 'spirit-amulet'], R: ['dwarf-oath', 'vampire-mask', 'thunder-hammer', 'turbo', 'bone-chain'], SR: ['crystal-axe', 'purify-orb', 'twin-fangs', 'abyss-orb', 'mercy-pendant'], SSR: ['arcane-chain', 'crimson-ripper', 'eternity', 'dragon-horn', 'morning-star'], UR: ['thor-hammer', 'aziz-gaze', 'mania', 'bloody-skull', 'legend-armor'] },
      recast: 'UR',
    },
    's-knight': {
      on: { 'light-blade': ['dwarf-oath', 'thunder-hammer', 'thor-hammer', 'aziz-gaze'], 'hell-knight': ['wise-hat', 'morning-star', 'legend-armor'], 'cannon-granny': ['purify-orb', 'demon-glove'], 'dwarf-sniper': ['vampire-mask', 'erosion-blade'] },
      want: { N: ['wooden-club', 'erosion-blade', 'reversal-proof', 'reversed-fate', 'spirit-amulet'], R: ['dwarf-oath', 'vampire-mask', 'thunder-hammer', 'turbo', 'bone-chain'], SR: ['purify-orb', 'abyss-orb', 'fire-will', 'twin-fangs'], SSR: ['eternity', 'ruyi', 'crimson-ripper', 'arcane-chain'], UR: ['thor-hammer', 'aziz-gaze', 'legend-armor', 'demon-glove', 'mirror-shield'] },
      recast: 'UR',
    },
    's-wings': {
      on: { 'qin-xuan': ['glint-ring', 'chalice', 'sigma-hammer', 'aziz-gaze'], 'taboo-witcher': ['eternity', 'magus-staff'], 'warpwood-sage': ['light-orb', 'legend-armor', 'mirror-shield'], 'doom-arbiter': ['prism'] },
      want: { N: ['sigma-hammer', 'glint-ring', 'chalice', 'wooden-club', 'erosion-blade'], R: ['bone-chain', 'turbo', 'mana-crystal'], SR: ['purify-orb', 'abyss-orb', 'fire-will', 'twin-fangs'], SSR: ['eternity', 'morning-star', 'ruyi', 'crimson-ripper', 'shining-crown'], UR: ['legend-armor', 'mirror-shield', 'aziz-gaze', 'bloody-skull', 'thor-hammer'] },
      recast: 'UR',
    },
    's-dragon-god': {
      on: { 'god-of-thunder': ['magus-staff', 'penguin-scythe', 'judge-scepter', 'eternity'], 'tortola-elder': ['sacrifice-wand', 'eternity', 'aziz-gaze'], 'tsunami-stalker': ['eternity', 'glint-ring'] },
      want: { N: ['glint-ring', 'magic-rod', 'magic-crystal'], R: ['undead-pact', 'mana-crystal', 'magic-ring'], SR: ['sacrifice-wand', 'purify-orb', 'fire-will', 'abyss-orb', 'prism'], SSR: ['eternity', 'judge-scepter', 'crimson-ripper', 'morning-star'], UR: ['magus-staff', 'penguin-scythe', 'aziz-gaze', 'immortal'] },
      recast: 'UR',
    },
    's-dragon-soul': {
      on: { 'soul-blade': ['eternity', 'thor-hammer', 'mirror-shield', 'immortal'], 'tortola-elder': ['aziz-gaze', 'eternity'], 'dragon-knight': ['morning-star'] },
      want: { N: ['glint-ring', 'wooden-club'], R: ['undead-pact', 'thunder-hammer'], SR: ['purify-orb', 'fire-will', 'abyss-orb', 'twin-fangs'], SSR: ['eternity', 'shining-crown', 'morning-star', 'crimson-ripper'], UR: ['thor-hammer', 'mirror-shield', 'immortal', 'aziz-gaze', 'legend-armor'] },
      recast: 'UR',
    },
    's-assassin': {
      on: { abyssalcrawler: ['vampire-mask', 'sigma-hammer', 'thor-hammer'], 'the-exile': ['eternity', 'shining-crown', 'bloody-skull', 'aziz-gaze'], 'sun-chaser-samurai': ['wooden-club', 'erosion-blade'] },
      want: { N: ['sigma-hammer', 'chalice', 'wooden-club', 'erosion-blade'], R: ['vampire-mask', 'bone-chain', 'turbo', 'thunder-hammer'], SR: ['purify-orb', 'abyss-orb', 'fire-will', 'twin-fangs'], SSR: ['eternity', 'morning-star', 'ruyi', 'crimson-ripper'], UR: ['thor-hammer', 'bloody-skull', 'legend-armor', 'mirror-shield', 'aziz-gaze'] },
      recast: 'UR',
    },
    's-cave': {
      on: { swordman: ['sun-drum', 'mana-crystal', 'aziz-gaze'], 'lava-shaman': ['sun-drum', 'magic-ring'], 'omen-of-disaster': ['magic-crystal', 'eternity'], 'redaxe-chief': ['chalice', 'legend-armor'] },
      want: { N: ['magic-crystal', 'wooden-club', 'magic-rod', 'chalice', 'glint-ring'], R: ['mana-crystal', 'magic-ring', 'turbo', 'thunder-hammer'], SR: ['sun-drum', 'abyss-orb', 'fire-will', 'sacrifice-wand', 'light-orb'], SSR: ['eternity', 'morning-star', 'exorcism-armor', 'judge-scepter', 'arcane-chain'], UR: ['mirror-shield', 'aziz-gaze', 'legend-armor', 'penguin-scythe', 'thor-hammer'] },
      recast: 'SR',
    },
    's-mage': {
      on: { 'thunder-spirit': ['mana-crystal', 'sacrifice-wand', 'eternity', 'judge-scepter'], 'taboo-witcher': ['magus-staff', 'eternity'], 'ogre-mage': ['winter-embrace', 'refresh-orb'] },
      want: { N: ['magic-crystal', 'magic-rod', 'gale-staff', 'spirit-amulet'], R: ['mana-crystal', 'magic-ring'], SR: ['sacrifice-wand', 'fire-will', 'purify-orb', 'winter-embrace', 'sun-drum'], SSR: ['eternity', 'judge-scepter', 'refresh-orb', 'morning-star', 'crimson-ripper'], UR: ['penguin-scythe', 'aziz-gaze', 'immortal', 'legend-armor', 'mirror-shield'] },
      recast: 'SSR',
    },
    's-venom': {
      on: { venom: ['sacrifice-wand', 'prism', 'fire-will', 'aziz-gaze', 'penguin-scythe', 'glint-ring'], ronin: ['morning-star'], 'dark-spirit': ['refresh-orb'], 'doom-arbiter': ['eternity'] },
      want: { N: ['glint-ring', 'gale-staff', 'magic-rod', 'spirit-amulet'], R: ['undead-pact', 'magic-ring', 'mana-crystal'], SR: ['sacrifice-wand', 'prism', 'fire-will'], SSR: ['eternity', 'judge-scepter', 'refresh-orb', 'crimson-ripper', 'morning-star'], UR: ['aziz-gaze', 'penguin-scythe', 'mirror-shield', 'immortal', 'legend-armor'] },
      recast: 'SR',
    },
    's-warrior': {
      on: { 'the-exile': ['glint-ring', 'eternity', 'shining-crown', 'thor-hammer', 'mirror-shield'], 'sacred-lancer': ['wooden-club', 'thunder-hammer'], berserker: ['purify-orb', 'aziz-gaze'] },
      want: { N: ['wooden-club', 'erosion-blade', 'glint-ring', 'spirit-amulet'], R: ['thunder-hammer', 'turbo', 'bone-chain'], SR: ['purify-orb', 'abyss-orb', 'fire-will'], SSR: ['eternity', 'shining-crown', 'morning-star', 'ruyi', 'crimson-ripper', 'arcane-chain'], UR: ['thor-hammer', 'legend-armor', 'mirror-shield', 'bloody-skull', 'aziz-gaze', 'demon-glove', 'immortal'] },
      recast: 'UR',
    },
    's-knight-star': {
      on: { 'the-exile': ['eternity', 'shining-crown', 'thor-hammer', 'mirror-shield'], 'cannon-granny': ['wooden-club', 'purify-orb', 'demon-glove'], 'taboo-witcher': ['fire-will', 'aziz-gaze'] },
      want: { N: ['wooden-club', 'erosion-blade', 'spirit-amulet'], R: ['vampire-mask', 'thunder-hammer', 'turbo', 'bone-chain'], SR: ['purify-orb', 'abyss-orb', 'fire-will', 'light-orb'], SSR: ['eternity', 'shining-crown', 'morning-star', 'ruyi', 'crimson-ripper', 'arcane-chain'], UR: ['thor-hammer', 'legend-armor', 'mirror-shield', 'bloody-skull', 'aziz-gaze', 'demon-glove', 'immortal'] },
      recast: 'UR',
    },
    's-knight-ice': {
      on: { 'light-blade': ['dwarf-oath', 'thunder-hammer', 'thor-hammer', 'aziz-gaze'], 'the-exile': ['eternity', 'mirror-shield'], 'dwarf-sniper': ['vampire-mask', 'erosion-blade'], 'hell-knight': ['legend-armor'] },
      want: { N: ['wooden-club', 'erosion-blade', 'reversal-proof', 'reversed-fate', 'spirit-amulet'], R: ['dwarf-oath', 'vampire-mask', 'thunder-hammer', 'turbo', 'bone-chain'], SR: ['purify-orb', 'abyss-orb', 'fire-will', 'twin-fangs'], SSR: ['eternity', 'ruyi', 'crimson-ripper', 'arcane-chain'], UR: ['thor-hammer', 'demon-glove', 'legend-armor', 'mirror-shield', 'aziz-gaze', 'immortal', 'mania'] },
      recast: 'UR',
    },
    's-heli': {
      on: { helicopter: ['kira-mark', 'eternity', 'purify-orb', 'mirror-shield', 'aziz-gaze', 'demon-glove'], 'dwarf-sniper': ['dwarf-oath'] },
      want: { N: ['wooden-club', 'erosion-blade', 'glint-ring', 'spirit-amulet'], R: ['dwarf-oath', 'thunder-hammer', 'turbo', 'bone-chain', 'vampire-mask'], SR: ['purify-orb', 'abyss-orb', 'fire-will', 'silver-armor'], SSR: ['eternity', 'ruyi', 'crimson-ripper', 'arcane-chain'], UR: ['kira-mark', 'mirror-shield', 'aziz-gaze', 'demon-glove', 'immortal', 'thor-hammer', 'legend-armor'] },
      recast: 'UR',
    },
    's-wings-pure': {
      on: { 'qin-xuan': ['glint-ring', 'sigma-hammer', 'fire-will', 'aziz-gaze'], 'taboo-witcher': ['eternity', 'shining-crown', 'thor-hammer'], 'warpwood-sage': ['legend-armor'] },
      want: { N: ['wooden-club', 'erosion-blade', 'sigma-hammer', 'glint-ring', 'spirit-amulet'], R: ['thunder-hammer', 'turbo', 'bone-chain'], SR: ['purify-orb', 'abyss-orb', 'fire-will'], SSR: ['eternity', 'shining-crown', 'morning-star', 'ruyi', 'crimson-ripper', 'arcane-chain'], UR: ['thor-hammer', 'legend-armor', 'mirror-shield', 'bloody-skull', 'aziz-gaze', 'demon-glove', 'immortal'] },
      recast: 'UR',
    },
    's-divinity': {
      on: { 'storm-shaman': ['dragon-horn', 'magus-staff', 'aziz-gaze'], 'tsunami-stalker': ['mana-crystal', 'eternity'], 'god-of-thunder': ['judge-scepter', 'penguin-scythe'] },
      want: { N: ['magic-crystal', 'glint-ring', 'magic-rod', 'gale-staff', 'spirit-amulet'], R: ['mana-crystal', 'magic-ring'], SR: ['sun-drum', 'purify-orb', 'abyss-orb', 'fire-will', 'mercy-pendant', 'prism', 'sacrifice-wand'], SSR: ['eternity', 'dragon-horn', 'refresh-orb', 'judge-scepter', 'crimson-ripper', 'arcane-chain'], UR: ['magus-staff', 'penguin-scythe', 'aziz-gaze'] },
      recast: 'UR',
    },
    's-civet': {
      on: { 'empress-light': ['sun-drum', 'thor-hammer', 'demon-glove', 'purify-orb'], 'pirate-captain': ['glint-ring', 'eternity'], 'storm-shaman': ['magus-staff'] },
      want: { N: ['wooden-club', 'erosion-blade', 'glint-ring', 'spirit-amulet'], R: ['thunder-hammer', 'turbo', 'bone-chain'], SR: ['sun-drum', 'purify-orb', 'abyss-orb', 'fire-will', 'prism'], SSR: ['eternity', 'morning-star', 'ruyi', 'crimson-ripper', 'arcane-chain'], UR: ['thor-hammer', 'legend-armor', 'mirror-shield', 'mania', 'magus-staff', 'demon-glove'] },
      recast: 'SR',
    },
    's-insect': {
      on: { 'spider-queen': ['kira-mark'], 'the-scryer': ['mother-egg', 'eternity', 'aziz-gaze'], venomancer: ['purify-orb'] },
      want: { N: ['wise-hat', 'wooden-club', 'erosion-blade', 'glint-ring', 'spirit-amulet'], R: ['mother-egg', 'thunder-hammer', 'turbo', 'bone-chain', 'mana-crystal'], SR: ['purify-orb', 'abyss-orb', 'fire-will', 'mercy-pendant'], SSR: ['eternity', 'dragon-horn', 'morning-star', 'crimson-ripper', 'arcane-chain'], UR: ['kira-mark', 'legend-armor', 'mirror-shield', 'aziz-gaze'] },
      recast: 'UR',
    },
    's-shaman': {
      on: { 'storm-shaman': ['dragon-horn', 'eternity'], 'empress-light': ['sun-drum', 'purify-orb'], 'sun-chaser-shaman': ['glint-ring', 'immortal'], 'lava-shaman': ['glint-ring'], 'jade-army': ['glint-ring', 'wise-hat'] },
      want: { N: ['glint-ring', 'wise-hat'], R: ['mana-crystal'], SR: ['sun-drum', 'purify-orb', 'mercy-pendant', 'abyss-orb'], SSR: ['eternity', 'crimson-ripper', 'dragon-horn', 'arcane-chain'], UR: ['immortal'] },
      recast: 'SSR',
    },
    's-primordial': {
      on: { 'the-exile': ['eternity', 'thor-hammer', 'mirror-shield', 'aziz-gaze', 'fire-will'], 'taboo-witcher': ['bloody-skull', 'demon-glove'], 'doom-arbiter': ['legend-armor'] },
      want: { N: ['wooden-club', 'erosion-blade', 'spirit-amulet'], R: ['thunder-hammer', 'turbo', 'bone-chain'], SR: ['fire-will', 'purify-orb', 'abyss-orb'], SSR: ['eternity', 'shining-crown', 'ruyi', 'morning-star'], UR: ['bloody-skull', 'thor-hammer', 'aziz-gaze', 'legend-armor', 'mirror-shield', 'demon-glove', 'immortal'] },
      recast: 'UR',
    },
  };

  // Đội địch hay gặp. add: quân nên thêm [id, lý do]. items: đồ nên ưu tiên. place: cách xếp. good/bad: đội mẫu lợi hoặc thiệt khi gặp.
  // syn: tộc hệ nhận ra đội này.
  const FOES = [
    { id: 'hunter', name: 'Hunter', syn: 'Hunter', risk: 'Bắn chết từng con một, đẩy lùi và giảm giáp', add: [['phantom-queen', 'Gây rối cả đội hình đứng cụm'], ['omen-of-disaster', 'Quân triệu hồi đỡ đạn'], ['sun-chaser-shaman', 'Đi cùng Khan để đủ Horn 2, totem cản sát thương vật lý']], items: ['purify-orb', 'glint-ring', 'chalice', 'arcane-chain'], place: 'Cho chủ lực cầm Glint Ring và Chalice để nhảy ra sau. Hunter đứng cụm nên kỹ năng diện rộng rất có lợi.', good: ['s-dragon-god', 's-dragon-soul'], bad: ['s-wings', 's-heli', 's-wings-pure'] },
    { id: 'wings', name: 'Wings', syn: 'Feathered', risk: 'Né đòn nhiều, hồi máu cả cụm', add: [['devastator', 'Sát thương vật lý diện rộng'], ['dark-spirit', 'Sát thương chuẩn không né được'], ['pirate-captain', 'Choáng diện rộng']], items: ['ruyi', 'purify-orb', 'aziz-gaze', 'demon-glove'], place: 'Địch thường chuyển sang Primordial ở cuối trận, giữ sẵn Purifying Orb.', good: ['s-hunter'], bad: [] },
    { id: 'knight', name: 'Knight', syn: 'Knight', risk: 'Lì đòn, giáp cao', add: [['cannon-granny', 'Giảm giáp mục tiêu'], ['dark-spirit', 'Sát thương chuẩn diện rộng'], ['mist-phantom-king', 'Làm rối Light Blade ở tuyến sau']], items: ['demon-glove', 'crystal-axe', 'purify-orb', 'crimson-ripper'], place: 'Light Blade sợ bị áp sát: cho Assassin hoặc quân cầm Glint Ring nhảy vào góc của nó.', good: ['s-assassin'], bad: [] },
    { id: 'warrior', name: 'Warrior', syn: 'Warrior', risk: 'Giáp rất cao, đánh lâu', add: [['cannon-granny', 'Giảm giáp mục tiêu'], ['dark-spirit', 'Sát thương chuẩn diện rộng']], items: ['demon-glove', 'purify-orb', 'crystal-axe', 'bloody-skull'], place: 'Giữ khoảng cách với hàng đầu của địch để có thời gian đánh tan giáp.', good: [], bad: [] },
    { id: 'dragon', name: 'Dragon', syn: 'Dragon', risk: 'Tung kỹ năng diện rộng ngay đầu trận', add: [['mist-phantom-king', 'Câm lặng lúc vào trận'], ['grimtouch', 'Làm chậm năng lượng trước khi địch kịp dùng kỹ năng'], ['siren', 'Đi cùng Tsunami Stalker để đủ Marine 2, thêm kháng phép'], ['storm-shaman', 'Câm lặng diện rộng']], items: ['eternity', 'abyss-orb', 'immortal', 'glint-ring'], place: 'Xếp thưa, đừng đứng cụm. Quân chính phải có Eternity.', good: [], bad: [] },
    { id: 'divinity', name: 'Divinity', syn: 'Divinity', risk: 'Hồi chiêu nhanh, khống chế liên tục', add: [['mist-phantom-king', 'Câm lặng lúc vào trận'], ['siren', 'Đi cùng Tsunami Stalker để đủ Marine 2'], ['taboo-witcher', 'Đốt năng lượng của địch']], items: ['eternity', 'abyss-orb', 'magic-cloak', 'silver-armor'], place: 'Xếp thưa. Bị khống chế quá nhiều thì chuyển sang Primordial.', good: ['s-primordial'], bad: ['s-assassin', 's-insect'] },
    { id: 'mage', name: 'Mage', syn: 'Mage', risk: 'Phép mạnh, đóng băng liên tục', add: [['tsunami-stalker', 'Đi cùng Siren để đủ Marine 2'], ['siren', 'Đủ Marine 2, hóa đá diện rộng'], ['storm-shaman', 'Mage sợ bị câm lặng'], ['mist-phantom-king', 'Câm lặng lúc vào trận']], items: ['abyss-orb', 'eternity', 'magic-cloak', 'immortal'], place: 'Xếp thưa để ít quân dính một kỹ năng.', good: [], bad: [] },
    { id: 'venom', name: 'Watcher Venom', syn: 'Watcher', risk: 'Venom khóa quân có công cao nhất, Eternity không chặn được', add: [['mist-phantom-king', 'Làm chậm kỹ năng đầu trận'], ['tsunami-stalker', 'Đi cùng Siren để đủ Marine 2'], ['storm-shaman', 'Câm lặng diện rộng']], items: ['silver-armor', 'abyss-orb', 'glint-ring', 'chalice', 'magic-mirror'], place: 'Để một quân phụ có công cao hơn chủ lực làm mồi cho Venom.', good: [], bad: ['s-knight'] },
    { id: 'assassin', name: 'Assassin', syn: 'Assassin', risk: 'Nhảy ra sau, chí mạng ngay đòn đầu', add: [['sun-chaser-shaman', 'Đi cùng Khan để đủ Horn 2, totem cản sát thương vật lý'], ['omen-of-disaster', 'Quân triệu hồi đỡ đòn'], ['unknown-horror', 'Đặt ở góc sau để gây rối quân nhảy vào']], items: ['counter-charm', 'legend-armor', 'immortal', 'magic-mirror'], place: 'Dồn đội về một góc, đưa vài quân cận chiến ra sau và không chừa khe trống.', good: [], bad: ['s-knight'] },
    { id: 'shaman', name: 'Shaman', syn: 'Shaman', risk: 'Biến quân thành chim cánh cụt, gây nhiều sát thương lên người chơi', add: [['duke-janus', 'Trừ máu theo phần trăm lên quân biến hình'], ['siren', 'Hóa đá, trừ máu quân triệu hồi'], ['storm-shaman', 'Câm lặng diện rộng'], ['dark-spirit', 'Sát thương chuẩn diện rộng']], items: ['fire-will', 'immortal', 'bloody-skull', 'eternity'], place: 'Đưa quân cận chiến ra sau để đón Shaman cầm Glint Ring. Vòng 25 nên chọn Cocoon.', good: ['s-knight', 's-knight-ice'], bad: [] },
    { id: 'insect', name: 'Insectoid', syn: 'Insectoid', risk: 'Quân đông, thua là mất nhiều máu', add: [['pirate-captain', 'Choáng và gây sát thương diện rộng'], ['siren', 'Trừ máu quân triệu hồi'], ['tsunami-stalker', 'Choáng diện rộng ở giữa bàn'], ['redfox-swordsman', 'Chém diện rộng'], ['devastator', 'Sát thương diện rộng']], items: ['twin-fangs', 'thor-hammer', 'greed-gauntlet', 'bloody-skull'], place: 'Đặt quân choáng diện rộng ở giữa bàn. Vòng 25 nên chọn Cocoon.', good: ['s-knight', 's-knight-ice', 's-heli', 's-divinity'], bad: ['s-hunter', 's-mage'] },
    { id: 'beast', name: 'Beast', syn: 'Beast', risk: 'Triệu hồi đông, hay dùng Book of the Dead', add: [['redfox-swordsman', 'Chém diện rộng'], ['siren', 'Trừ máu quân triệu hồi'], ['pirate-captain', 'Choáng diện rộng']], items: ['twin-fangs', 'thor-hammer', 'greed-gauntlet'], place: 'Giữ chủ lực xa hàng trước để không bị quân triệu hồi vây.', good: [], bad: ['s-hunter'] },
    { id: 'civet', name: 'Civet', syn: 'Civet', risk: 'Nhân đôi tướng 4$, 5$, tung kỹ năng ngay', add: [['helicopter', 'Đội này rất sợ Helicopter'], ['mist-phantom-king', 'Câm lặng lúc vào trận'], ['dark-spirit', 'Sát thương chuẩn diện rộng'], ['berserker', 'Mạnh khi địch đông quân']], items: ['twin-fangs', 'thor-hammer', 'eternity'], place: 'Xếp thưa, đặt Mist Phantom King đối diện quân chính của địch.', good: ['s-knight', 's-heli'], bad: ['s-hunter'] },
    { id: 'kira', name: 'Kira, một chủ lực', syn: 'Kira', risk: 'Dồn hết đồ cho một con, hay gặp là Helicopter', add: [['venom', 'Khóa quân có công cao nhất'], ['cannon-granny', 'Giảm giáp, mạnh khi đánh một mục tiêu'], ['doom-arbiter', 'Khóa kỹ năng và chặn hồi máu']], items: ['mercy-pendant', 'aziz-gaze', 'crimson-ripper', 'penguin-scythe'], place: 'Đặt quân khống chế đối diện chủ lực của địch.', good: ['s-hunter', 's-venom'], bad: ['s-knight', 's-civet', 's-insect'] },
    { id: 'primordial', name: 'Primordial', syn: 'Primordial', risk: 'Miễn khống chế cả đội', add: [['mountain-chief', 'Vẫn tóm được quân miễn khống chế']], items: ['purify-orb', 'aziz-gaze', 'immortal', 'demon-glove'], place: 'Mercy Pendant, Crimson Ripper và quân khống chế gần như vô dụng, chuyển sang quân gây sát thương.', good: ['s-hunter'], bad: [] },
    { id: 'undead', name: 'Undead', syn: 'Undead', risk: 'Giảm giáp cả đội mình', add: [['argali-knight', 'Tăng giáp và hồi máu cho cả đội']], items: ['warlord-blade', 'legend-armor'], place: 'Warlord Blade gây thêm 50% sát thương lên Undead và Demon.', good: [], bad: [] },
    { id: 'priest', name: 'Priest', syn: 'Priest', risk: 'Điều khiển tinh thần quân của mình', add: [], items: ['spirit-amulet', 'magic-cloak'], place: 'Đeo Spirit Amulet cho chủ lực để không bị điều khiển.', good: [], bad: [] },
  ];

  // Món đồ gợi ra đội hình, thường thấy từ vòng 3.
  const HOOKS = [
    { item: 'dwarf-oath', comps: ['s-hunter', 's-knight', 's-knight-ice', 's-heli'] },
    { item: 'undead-pact', comps: ['s-dragon-god', 's-dragon-soul', 's-venom'] },
    { item: 'mother-egg', comps: ['s-insect'] },
    { item: 'vampire-mask', comps: ['s-assassin'] },
  ];

  const API = { RARITY, ITEMS, KIND, CARRY, MASK, PLANS, FOES, HOOKS };
  if (typeof module !== 'undefined' && module.exports) module.exports = API;
  else root.Items = API;
})(this);
