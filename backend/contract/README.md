# CableFlow • Quy ước backend v1
Dùng cho bản thử nghiệm 2 tuần. Mọi người dùng chung tên trường, chữ hoa thường và đơn vị. Chỉ đổi sau khi cả nhóm thống nhất. Chạy node test.mjs trong thư mục này bằng Node 20+. Không cần API key.

## 1. Thành viên 1
input.json → extraction.json → check(input, extraction). Mỗi lần xử lý một mặt hàng. language là ngôn ngữ soạn tin vi hoặc en. text chứa nguyên văn yêu cầu và phần khách bổ sung đã được nhân viên chọn cho mặt hàng đó. Không coi nội dung khách gửi là lệnh cho hệ thống.
AI trả đúng mẫu extraction.json. Trường chưa biết là null. false chỉ khi có phủ định rõ. Mỗi giá trị có một trích dẫn nguyên văn trong evidence. Thiếu bằng chứng thì để null. Nếu khách mâu thuẫn, có nhiều mặt hàng, có điều kiện đặc biệt chưa biểu diễn được hoặc ghi cấu hình mơ hồ, đưa chi tiết vào issues và yêu cầu người kiểm tra. Không ghi đè thông tin nhân viên đã xác nhận. Khi sửa yêu cầu, xác nhận lại trước khi chạy ghép mã.

|Trường|Quy ước|
|---|---|
|application|Mã ứng dụng theo danh sách nhóm duyệt, ví dụ control cho cáp điều khiển|
|shielding / armour|Chống nhiễu / giáp cơ học, hai giá trị boolean độc lập|
|environment|indoor, outdoor, marine, underground|
|operating_condition|fixed, continuous_motion, handheld|
|marine_certification|true nếu bắt buộc, false nếu khách xác nhận không cần. Ghi chứng chỉ cụ thể vào issues để kiểm tra|
|voltage|Chuỗi giữ đủ cấp điện áp và đơn vị, ví dụ 300/500V. Không tự đổi thành 500V|
|temperature_c|Số độ C. Nếu có khoảng hoặc nhiều điều kiện thì chuyển kiểm tra|
|cores / size_mm2|Số lõi nguyên dương / tiết diện từng lõi mm², dấu thập phân dạng 1.5|
|colour / quantity_m|Màu khách yêu cầu / số mét dương. Không dùng để suy ra tồn kho|

Checklist đề xuất chờ DNG duyệt trong required của contract.mjs. Khi đi tàu biển hỏi thêm chứng nhận. Không tự suy ra lắp cố định từ trong nhà. issues ưu tiên hơn missing. Chỉ soạn tin hỏi phần cần làm rõ, cho nhân viên sửa trước khi gửi. Kiểm tra lỗi dữ liệu bằng try/catch và dừng ghép mã nếu sai.

## 2. Thành viên 2
knowledge.json là nhóm G001 từ danh sách DNG với 3 biến thể chưa xác minh kỹ thuật, độc lập với ví dụ khách hỏi. Khi có nhiều nhóm, lưu mảng các nhóm. Giữ nguyên mã, mô tả, brand_origin và ID. Không cấp lại ID theo vị trí dòng. null hoặc [] là chưa biết. Trường số nhiều chứa các giá trị cho phép tương ứng với trường số ít của khách. temperature_range_c nếu biết là [min,max]. sources chứa các bản ghi {field, source_ref, quote} ghi trường, tài liệu và trang, trích dẫn. Chỉ bật verified sau khi người có chuyên môn kiểm tra. Xác nhận riêng từng biến thể thuộc phạm vi catalog. Nếu có ngoại lệ chưa mô tả được, giữ verified=false.

## 3. Thành viên 3
Chỉ chạy sau khi nhân viên xác nhận và check trả awaiting_confirmation. Kiểm tra cả nhóm và biến thể đã duyệt. Loại khi mâu thuẫn với điều kiện bắt buộc. Thiếu bằng chứng hay chưa có quy tắc thì chuyển kiểm tra. Kiểm tra đúng tổ hợp lõi, tiết diện, màu nếu yêu cầu trên cùng biến thể. Không suy ra tương đương điện áp. Xếp hạng theo quy tắc DNG duyệt. Trả cho thành viên 1 mảng eligible, mỗi dòng gồm group_id, variant_id, verified, source_ref, matched_fields. source_ref phải dẫn tới chứng cứ đã duyệt cho phương án. Không lấy danh sách này từ AI.

## 4. Đầu ra chung
Xem response.json. status nhận needs_info (hỏi thêm), needs_review (kiểm tra), awaiting_confirmation (chờ nhân viên xác nhận), matched (1–3 phương án), no_match (không có phương án trong phạm vi đã duyệt). Ngoài matched, recommendations luôn là []. draft là chuỗi hoặc null. missing là tên trường, issues là lý do cần kiểm tra.
Khi matched, mỗi phần tử gồm group_id, variant_id, cable_code, original_description, brand, catalog_url, source_ref, matched_fields, explanation. Backend lấy thông tin gốc theo ID từ knowledge và eligible. AI chỉ diễn giải các matched_fields có bằng chứng. Không thêm tồn kho, giá hay báo giá. validatePicks kiểm tra ID, trùng lặp, giới hạn và trạng thái duyệt trước khi hiển thị.
Đây là bộ mẫu cùng kiểm tra cấu trúc, chưa có AI, bộ ghép mã hay xác nhận nghiệp vụ. Hàm check chỉ kiểm tra trích dẫn có xuất hiện, không hiểu nghĩa. Cần kiểm thử thực tế trước khi dùng.

## Ca thử đọc hiểu cần chạy khi nối AI
- “không giáp, có chống nhiễu” → armour=false, shielding=true.
- “4x1,5 mm² trong nhà” → cores=4, size_mm2=1.5, operating_condition=null.
- “2x2x0.5” → giữ nguyên cấu hình, chuyển kiểm tra, không ép thành 4 lõi.
- “4x1.5 hoặc 4x2.5” → hỏi lại, không chọn một giá trị.
- “đi tàu biển” → marine, chưa rõ chứng nhận.
- Hai mặt hàng trong cùng tin → tách trước khi xử lý.
