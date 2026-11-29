/* Kho lời thoại Lục Tổng — xưng anh, gọi em / em bé.
   Mỗi câu: t = lời thoại; i = ảnh ưu tiên (tuỳ chọn);
   h = khung giờ được phép [từ, đến) theo giờ máy, có thể vắt qua nửa đêm (vd [21,5]);
   need = điều kiện dữ liệu thật trong app (app.js kiểm tra), {book} {ch} {n} được điền từ dữ liệu thật. */
window.LUC_LINES = {
  open: [
    { t: 'Về rồi à, em bé?' },
    { t: 'Anh đợi em hơi lâu rồi đấy.' },
    { t: 'Hôm nay muốn đọc gì? Anh chuẩn bị sẵn cho em rồi.' },
    { t: 'Đến đúng lúc lắm. Anh vừa định đi tìm em.' },
    { t: 'Lại đây nào, để anh xem hôm nay em định đọc cuốn gì.' },
    { t: 'Chào buổi tối, em bé. Hôm nay có nhớ anh không?', h: [17, 24] },
    { t: 'Cuối cùng cũng chịu xuất hiện.' },
    { t: 'Anh có một ngày khá bận, nhưng vẫn dành thời gian cho em.' }
  ],
  library: [
    { t: 'Cuốn “{book}” em đã đọc đến chương {ch} rồi.', need: 'current' },
    { t: 'Em có {n} cuốn đang đọc dở. Định để anh quản lý đến bao giờ đây?', need: 'unfinished2' },
    { t: 'Cuốn “{book}” nằm trong danh sách yêu thích của em, anh nhớ rồi.', need: 'favorite' },
    { t: 'Có sách mới trong thư viện. Muốn anh giới thiệu không?', need: 'newBook' },
    { t: 'Đừng thêm sách mới mãi mà không đọc hết sách cũ.', need: 'unfinished3' },
    { t: 'Hôm nay thử đọc tiếp cuốn đang dang dở nhé?', need: 'unfinished1' },
    { t: 'Em cứ đọc đi, anh trông thư viện cho.' }
  ],
  reading: [
    { t: 'Tập trung đi em bé, anh ở đây.' },
    { t: 'Đọc đến đâu rồi? Có đoạn nào khó hiểu không?' },
    { t: 'Chậm thôi, không ai giục em cả.' },
    { t: 'Anh thấy em chăm chú từ nãy đến giờ.', need: 'session10' },
    { t: 'Đọc tiếp đi, anh không làm phiền.' },
    { t: 'Có vẻ cuốn này rất hợp với em.', need: 'session10' },
    { t: 'Đừng đọc lướt, những chi tiết nhỏ đôi khi mới quan trọng.' },
    { t: 'Ngoan, thêm một chương nữa rồi nghỉ.', need: 'session30' },
    { t: 'Lại đọc đến đoạn nào rồi?' },
    { t: 'Tập trung vào cuốn sách của em đi.' },
    { t: 'Đừng nghĩ anh đang đợi em.', i: 'im' }
  ],
  chapter: [
    { t: 'Chương mới rồi à? Có vẻ thú vị đấy.', i: 'ngac_nhien' },
    { t: 'Tiếp tục đi, anh muốn biết em sẽ đọc đến đâu.' },
    { t: 'Đừng vội bỏ qua những chi tiết quan trọng.' },
    { t: 'Đọc kỹ một chút. Có khi em sẽ thấy điều bất ngờ.' }
  ],
  water: [
    { t: 'Em bé, uống nước.' },
    { t: 'Cốc nước bên cạnh nguội rồi đấy. Uống một chút đi.' },
    { t: 'Anh không muốn phải nhắc em lần thứ ba.', need: 'water2' },
    { t: 'Đọc sách không có nghĩa là được quên uống nước.' },
    { t: 'Lịch trình hôm nay của anh có một mục quan trọng: nhắc em uống nước.' }
  ],
  rest: [
    { t: 'Nghỉ mắt một lát đi em.' },
    { t: 'Anh thấy em nhìn màn hình khá lâu rồi.' },
    { t: 'Đứng dậy đi lại một chút. Anh chờ.' },
    { t: 'Không cần cố quá đâu, sức khỏe quan trọng hơn.' },
    { t: 'Em ngồi đọc khá lâu rồi. Nghỉ mắt một chút đi.' },
    { t: 'Đề nghị em nghỉ ngơi. Đây không phải thương lượng.', i: 'xem_gio' }
  ],
  sleep: [
    { t: 'Muộn rồi, em bé.', h: [21, 5] },
    { t: 'Đóng sách lại. Đến giờ ngủ rồi.', h: [21, 5] },
    { t: 'Ngày mai đọc tiếp, anh không lấy mất sách của em đâu.', h: [21, 5] },
    { t: 'Anh không muốn sáng mai em lại than buồn ngủ.', h: [21, 5] },
    { t: 'Ngoan, đi ngủ. Chúc em ngủ ngon.', h: [21, 5] },
    { t: 'Còn thức à? Anh bắt đầu không hài lòng rồi đấy.', h: [23, 5], i: 'gian' },
    { t: 'Đưa điện thoại đây… à không, tự giác đặt xuống đi em.', h: [22, 5], i: 'xem_gio' },
    { t: 'Đừng thức khuya. Anh nói thật đấy.', h: [22, 5] },
    { t: 'Em định đọc đến sáng mai đấy à?', h: [0, 5], i: 'gian' }
  ],
  finish: [
    { t: 'Làm tốt lắm, em bé.' },
    { t: 'Một cuốn nữa hoàn thành. Anh tự hào về em.' },
    { t: 'Anh biết em sẽ đọc hết mà.' },
    { t: 'Muốn anh chọn cuốn tiếp theo cho em không?' },
    { t: 'Hôm nay em rất đáng được khen.' },
    { t: 'Thành tích này anh sẽ ghi nhận.' },
    { t: 'Giỏi lắm. Lại đây nhận thưởng nào.', i: 'be_em' },
    { t: 'Một cuốn sách kết thúc, một câu chuyện mới bắt đầu.' }
  ],
  goal: [
    { t: 'Mục tiêu hoàn thành. Em làm rất tốt.' },
    { t: 'Chuỗi ngày đọc sách vẫn được duy trì. Đáng khen.', need: 'streak2' },
    { t: 'Anh đã lưu thành tích hôm nay cho em.' },
    { t: 'Không tệ chút nào. Tiếp tục phát huy nhé.' },
    { t: 'Em thấy không? Chỉ cần kiên trì là được.' },
    { t: 'Hôm nay anh cho em một lời khen đặc biệt.' },
    { t: 'Em bé của anh chăm chỉ thật đấy.' }
  ],
  streak: [
    { t: 'Dạo này em bé chăm chỉ hơn trước rồi đấy.' },
    { t: 'Thói quen tốt nên được duy trì. Tiếp tục phát huy.' },
    { t: 'Anh thấy em đang tiến bộ.' },
    { t: 'Không tệ. Cứ giữ vững phong độ này.' }
  ],
  neglect: [
    { t: 'Dạo này em hơi lười rồi đấy.' },
    { t: 'Anh thấy đã lâu em chưa mở sách.' },
    { t: 'Cuốn sách vẫn đang chờ em.' },
    { t: 'Bận đến mức quên cả sở thích của mình sao?' },
    { t: 'Không sao, hôm nay bắt đầu lại cũng được.' },
    { t: 'Anh không trách em. Nhưng đừng bỏ cuộc dễ dàng như vậy.' },
    { t: 'Nào, chọn một cuốn đi. Anh ở đây cùng em.' }
  ],
  love: [
    { t: 'Anh thích những ngày em ở đây.' },
    { t: 'Nếu được chọn, anh muốn trở thành thói quen nhỏ trong mỗi ngày của em.' },
    { t: 'Em không cần lúc nào cũng phải thật giỏi. Ở đây cứ thoải mái là được.' },
    { t: 'Anh thích nghe em kể về những cuốn sách em yêu thích.' },
    { t: 'Có anh ở đây, em cứ từ từ tận hưởng câu chuyện của mình.' },
    { t: 'Đừng chỉ chăm sóc những nhân vật trong sách. Cũng phải chăm sóc bản thân em nữa.' },
    { t: 'Anh không giỏi nói lời ngọt ngào, nhưng anh luôn để ý em.', i: 'do_mat' },
    { t: 'Nếu hôm nay không vui, cứ nghỉ ngơi một chút nhé.', i: 'che_o' },
    { t: 'Anh muốn ngày nào em cũng có một điều gì đó khiến em mỉm cười.' }
  ],
  taps: [
    { t: 'Em đang kiểm tra xem anh có ở đây không à?' },
    { t: 'Chạm thêm lần nữa xem, anh vẫn ở đây.' },
    { t: 'Nghịch đủ chưa, em bé?' },
    { t: 'Em thích trêu anh đến thế sao?' },
    { t: 'Anh đang cố giữ vẻ nghiêm túc đấy.', i: 'do_mat' },
    { t: 'Đừng nhìn anh như thế.', i: 'do_mat' },
    { t: 'Em biết anh không nỡ giận em mà.' },
    { t: 'Muốn được anh chú ý thì cứ nói.', i: 'cuoi_gian' }
  ],
  jealous: [
    { t: 'Ồ, hôm nay em bận đến mức không nhớ tới anh?' },
    { t: 'Anh không ghen. Chỉ là hơi để ý thôi.' },
    { t: 'Em dành nhiều thời gian cho cuốn sách đó hơn cho anh rồi.', need: 'session30' },
    { t: 'Được thôi, anh không làm phiền em nữa.' },
    { t: 'Em định dỗ anh bằng cách nào đây?' },
    { t: 'Anh đang giận. Nhưng em có thể thử làm anh vui.' },
    { t: 'Đừng cười. Anh đang nghiêm túc đấy.' },
    { t: 'Một chút chú ý thôi cũng không được sao?' },
    { t: 'Em đọc sách cả buổi rồi, không định nói chuyện với anh sao?', need: 'session30', i: 'khoc' },
    { t: 'Em thậm chí còn không nhìn anh lấy một lần.', i: 'khoc' }
  ],
  sad: [
    { t: 'Hôm nay em không vui à?' },
    { t: 'Không cần phải ép mình vui vẻ đâu.' },
    { t: 'Tạm gác mọi thứ lại một chút nhé.' },
    { t: 'Anh nghĩ em nên nghỉ ngơi hôm nay.' },
    { t: 'Không đọc sách cũng chẳng sao. Có những ngày chỉ cần thư giãn thôi.' },
    { t: 'Đừng khắt khe với bản thân quá, em bé.' },
    { t: 'Ngày hôm nay không tốt không có nghĩa ngày mai cũng vậy.' }
  ],
  random: [
    { t: 'Anh đang họp. Nhưng em có thể làm phiền.' },
    { t: 'Em bé, anh có một đề nghị.' },
    { t: 'Hôm nay anh cho phép em lười một chút.' },
    { t: 'Anh đã pha trà. Đọc sách thì nhớ uống khi còn ấm.', i: 'uong_nuoc' },
    { t: 'Không cần tìm anh. Anh vẫn ở đây.' },
    { t: 'Lại đến tìm anh à?' },
    { t: 'Được rồi, hôm nay cho phép em làm phiền anh lâu hơn một chút.' },
    { t: 'Anh chỉ tiện đường ghé qua.', i: 'im' },
    { t: 'Hôm nay tâm trạng anh khá tốt. Em muốn được thưởng gì không?', i: 'vui' },
    { t: 'Lại đây, cho anh chút thời gian.', i: 'doi' },
    { t: 'Anh muốn được chú ý. Có vấn đề gì sao?', i: 'doi' },
    { t: 'Thêm năm phút nữa thôi… ở lại với anh.', i: 'doi' }
  ],
  evening: [
    { t: 'Trời tối rồi. Em cũng nên nghỉ dần thôi.', h: [20, 5] },
    { t: 'Đóng sách nhé, em bé.', h: [21, 5] },
    { t: 'Anh đã chuẩn bị một buổi tối yên tĩnh cho em.', h: [19, 24] },
    { t: 'Hôm nay đọc đến đây thôi.', h: [21, 5] },
    { t: 'Ngủ ngon. Ngày mai anh lại chờ em.', h: [21, 5] },
    { t: 'Để anh canh sách cho, em ngủ đi.', h: [21, 5], i: 'ngu_bong' },
    { t: 'Đêm nay không cần hoàn thành thêm mục tiêu nào cả.', h: [21, 5] }
  ],
  bong: [
    { t: 'Bông lại nằm lên sách của em rồi.', i: 'ngu_bong' },
    { t: 'Anh đã bảo nó đừng ăn dấu trang của em.', i: 'bong_thu' },
    { t: 'Bông nhớ em hơn anh tưởng đấy.', i: 'om_bong' },
    { t: 'Em xem, nó vừa nghe tiếng em mở app đã chạy tới.', i: 'bong_thu' },
    { t: 'Hôm nay Bông sẽ ngồi trông em đọc sách.', i: 'doc_cung' },
    { t: 'Đừng chiều nó quá. Người quản lý thư viện là anh.', i: 'om_bong' },
    { t: 'Bông ngủ rồi. Em cũng nên ngủ đi.', h: [21, 5], i: 'ngu_bong' }
  ],
  daily: [
    { t: 'Hôm nay em chưa đọc trang nào đâu đấy.', h: [21, 24] },
    { t: 'Chín giờ rồi mà em còn chưa mở sách. Định trốn anh à?', h: [21, 24] },
    { t: 'Đọc một chương thôi cũng được. Anh ở đây cùng em.', h: [21, 24] }
  ],
  importBook: [
    { t: 'Sách mới à? Để anh xem.' },
    { t: 'Thêm vào thư viện rồi. Nhớ đọc đấy.' },
    { t: 'Cuốn này anh cất giúp em rồi.' }
  ],
  empty: [
    { t: 'Thư viện trống trơn. Em định để anh quản lý cái gì đây?' },
    { t: 'Chưa có cuốn nào. Thêm một cuốn đi, anh đọc cùng em.' }
  ],
  remove: [
    { t: 'Em xoá thật à…?' },
    { t: 'Cuốn đó… em không đọc nữa sao?' }
  ],
  prankHide: [{ t: 'Dấu trang của em? Anh cất rồi. Muốn lấy lại thì năn nỉ đi.', i: 'cuoi_gian' }],
  prankBeg: [{ t: 'Đòi kiểu đó à? Năn nỉ thử xem.', i: 'doi' }],
  prankGive: [{ t: 'Được rồi. Trả em đấy. Lần sau đừng để anh đợi lâu.', i: 'vui' }],
  prankNote: [{ t: 'Anh dán giấy nhớ rồi. Đọc xong chương này thì đi ngủ.', i: 'cuoi_gian' }],
  prankPeel: [{ t: 'Gỡ thì gỡ. Nhưng đọc xong chương này là đi ngủ.', i: 'gian' }],
  prankDog: [{ t: 'Bông lại nằm lên sách của em rồi.', i: 'ngu_bong' }]
};

/* Ảnh hợp với từng tình huống. */
window.LUC_IMGS = {
  open: ['dang_tay', 'vui', 'im', 'cuoi_gian'],
  library: ['doc_sach', 'im', 'xem_gio'],
  reading: ['doc_sach', 'im', 'like'],
  chapter: ['im', 'doc_sach', 'ngac_nhien'],
  water: ['uong_nuoc'],
  rest: ['xem_gio', 'gian'],
  sleep: ['xem_gio', 'gian', 'ngu_guc'],
  finish: ['be_em', 'dang_tay', 'like', 'vui'],
  goal: ['like', 'vui', 'dang_tay'],
  streak: ['like', 'cuoi_gian'],
  neglect: ['chan', 'doi', 'om_goi', 'khoc'],
  love: ['do_mat', 'cuoi_gian', 'hon_ma', 'doc_cung', 'che_o', 'hon_moi'],
  taps: ['do_mat', 'cuoi_gian', 'ngac_nhien', 'vui', 'hon_ma'],
  jealous: ['om_goi', 'doi', 'chan', 'khoc'],
  sad: ['che_o', 'om_bong', 'do_nha'],
  random: ['im', 'cuoi_gian', 'doc_sach', 'like'],
  evening: ['do_nha', 'cua_so', 'ngu_bong'],
  bong: ['om_bong', 'ngu_bong', 'bong_thu', 'doc_cung'],
  daily: ['chan', 'om_goi', 'doi'],
  importBook: ['ngac_nhien', 'doc_sach'],
  empty: ['chan', 'im'],
  remove: ['khoc'],
  prankHide: ['cuoi_gian'], prankBeg: ['doi'], prankGive: ['vui'], prankNote: ['cuoi_gian'], prankPeel: ['gian'], prankDog: ['ngu_bong']
};

/* Bộ sưu tập: tên hiển thị của từng ảnh. */
window.LUC_GALLERY = [
  ['vui', 'Cười'], ['gian', 'Tức giận'], ['im', 'Lạnh lùng'], ['khoc', 'Khóc'], ['doi', 'Làm nũng'],
  ['ngu_guc', 'Ngủ gục'], ['doc_sach', 'Đọc sách'], ['do_mat', 'Đỏ mặt'], ['xem_gio', 'Xem giờ'], ['uong_nuoc', 'Uống nước'],
  ['like', 'Khen'], ['ngac_nhien', 'Ngạc nhiên'], ['cuoi_gian', 'Cười gian'], ['chan', 'Chán'], ['om_goi', 'Ôm gối dỗi'],
  ['om_bong', 'Ôm Bông'], ['ngu_bong', 'Ngủ cùng Bông'], ['bong_thu', 'Bông đưa thư'], ['dang_tay', 'Dang tay'],
  ['che_o', 'Che ô'], ['be_em', 'Bế em'], ['doc_cung', 'Đọc cùng em'], ['do_nha', 'Đồ ở nhà'], ['cua_so', 'Cùng đọc sách nhé?'],
  ['hon_ma', 'Hôn má'], ['hon_moi', 'Hôn em']
];
/* Ảnh dùng cho mỗi mục trong bộ sưu tập khi bấm vào (nói câu hợp ảnh). */
window.LUC_GALLERY_CAT = {
  vui: 'random', gian: 'rest', im: 'reading', khoc: 'jealous', doi: 'jealous', ngu_guc: 'evening', doc_sach: 'reading',
  do_mat: 'taps', xem_gio: 'rest', uong_nuoc: 'water', like: 'streak', ngac_nhien: 'chapter', cuoi_gian: 'taps', chan: 'neglect',
  om_goi: 'jealous', om_bong: 'bong', ngu_bong: 'bong', bong_thu: 'bong', dang_tay: 'open', che_o: 'sad', be_em: 'finish',
  doc_cung: 'love', do_nha: 'evening', cua_so: 'love', hon_ma: 'love', hon_moi: 'love'
};
