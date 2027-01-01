# golyson: Design Doc

- **Tên dự án:** `golyson` (dùng cho tên package và thư mục gốc), web du lịch đảo Lý Sơn
- **Cập nhật:** 2027-01-02
- **Trạng thái:** đã duyệt, gồm thiết kế giao diện ở mục 13; đã dựng bước 1 (nền tảng), bước 2 (giao diện) và bước 3 (tính năng), dữ liệu vẫn là mẫu; bước 4 (ra mắt) tạm bỏ qua theo quyết định ngày 2026-12-28
- **Phạm vi chi tiết:** giai đoạn 1 của sản phẩm (lên kế hoạch và lộ trình tham quan), chia thành 4 bước

Tài liệu này ghi **quyết định và lý do**. Quy định khi viết code nằm ở `.claude/rules/`, còn các bước thêm tính năng nằm ở `.claude/skills/add-feature/`.

## 1. Mục tiêu

Web giúp người muốn đi đảo Lý Sơn, chưa có nhiều thông tin và chưa có kế hoạch, chọn ngày và chủ đề rồi nhận lộ trình tham quan trên bản đồ.

Tính năng:

- Trải nghiệm must try trên đảo.
- Hướng dẫn di chuyển, gồm lịch tàu tại cảng Sa Kỳ.
- Lập lịch trình theo khoảng ngày, chủ đề và điểm xuất phát của khách (nơi khách ở). Ưu tiên địa điểm phổ biến, thuận đường, đúng khung giờ đẹp, đi được nhiều nơi.
- Chọn ngày đi và ngày về bằng date picker.
- Thời tiết theo các ngày đã chọn.
- Bản đồ có pin ảnh đánh số theo thứ tự di chuyển.
- Bấm vào địa điểm xem tên, mô tả, hình ảnh, dịch vụ, trải nghiệm nên thử.

**Ngoài phạm vi:** đăng nhập, database, trang quản trị, đặt vé hoặc thanh toán, AI, đa ngôn ngữ, đường đi từ nhà đến cảng Sa Kỳ, chỉ đường từng chặng.

Bản đồ vẽ đường nối theo đường bộ (quyết định ngày 2026-12-28), nhưng không hướng dẫn rẽ từng chặng.

**Người dùng đã chốt:** dùng Next.js; dữ liệu trong file; không đăng nhập; khách được sửa lịch trình. Các đề xuất đã trình bày trong buổi bàn được dùng làm cơ sở. Những chi tiết đánh dấu _(tự chọn)_ là do người viết tài liệu thêm, cần xem lại.

## 2. Lộ trình

| Bước | Nội dung | Xong khi |
|---|---|---|
| 1. Nền tảng | Cấu trúc source, kiểm tra chất lượng, luồng mẫu | Đạt mục 9 |
| 2. Giao diện với dữ liệu mẫu | Đủ 5 trang theo mục 13, lịch mẫu cố định | Chọn ngày, thấy pin đánh số, mở được chi tiết, dùng tốt ở bề rộng 375px và 1440px |
| 3. Tính năng | Xếp lịch, sửa lịch, chia sẻ link, lịch tàu, thời tiết | Lịch không vi phạm ràng buộc bắt buộc ở mục 10, có test cho từng ràng buộc |
| 4. Ra mắt _(tạm bỏ qua)_ | Deploy, tên miền, theo dõi lỗi, thay dữ liệu đã xác minh | Không còn dữ liệu `verified: false` hiển thị cho khách |

## 3. Kiến trúc

Một ứng dụng Next.js, không có backend riêng (chỉ một đường dẫn server mở link rút gọn, mục 6).

```
data/*.json ──> lib/data (đọc, kiểm tra bằng Zod) ──> trang (Server Component)
                                                        │
Open-Meteo <── server, cache 1 giờ ─────────────────────┤
                                                        ▼
                          lib/planner (hàm thuần) <── giao diện lịch trình (client)
                                                        │
OpenFreeMap <── bản đồ MapLibre ────────────────────────┘
```

- **`lib/planner` giữ nghiệp vụ.** Đây là hàm thuần, không phụ thuộc React, mạng hay giờ hệ thống, nên test được đầy đủ và chạy ở client khi khách sửa lịch.
- **Thời tiết gọi từ server** để cache chung và không phụ thuộc giới hạn gọi của từng trình duyệt.
- **Không lưu gì ở server.** Lịch trình nằm trên URL và `localStorage`.

## 4. Cấu trúc repo

```
data/                  places, experiences, ferries, lodging-areas, climate, routes (JSON)
public/places/<id>/    ảnh địa điểm
src/
  app/                 route: /, /lich-trinh, /dia-diem/[id], /trai-nghiem, /di-chuyen
  features/
    voyage/            mô hình 3D chuyến tàu ở trang chủ
    trip-form/         chọn ngày, chủ đề, nhịp đi, chuyến tàu, điểm và giờ xuất phát
    itinerary/         bản đồ, danh sách theo ngày, sửa lịch, chia sẻ
    places/            chi tiết địa điểm
    experiences/       must try
    transport/         lịch tàu, đi lại
    weather/           thời tiết
  components/          giao diện dùng chung
  lib/                 data/, planner/, date/, geo/ (tìm chỗ, đọc toạ độ và link Google Maps), trip/ (đọc và tạo link lịch trình)
  config/              đọc biến môi trường
scripts/               chép web worker của MapLibre; lấy đường đi vào data/routes.json
tests/data/            kiểm tra file dữ liệu
e2e/                   Playwright
```

## 5. Công nghệ

Phiên bản tra ngày 2026-12-28. Cả bộ đã được npm giải phụ thuộc với `--strict-peer-deps` (không cài), không có xung đột peer.

| Phần | Lựa chọn | Lý do |
|---|---|---|
| Runtime | Node `>=24.15`, pnpm 10.28.2 | Node 24 là LTS; Node 22 hết hỗ trợ tháng 4/2027; jsdom 31 cần `24.15` trở lên |
| Web | Next.js 16.5.3 (App Router), React 19.3.1 | Trang địa điểm được lập chỉ mục, không cần backend riêng |
| Ngôn ngữ | TypeScript 6.0.3 | 7.x chưa được `typescript-eslint` trong `eslint-config-next` hỗ trợ (cần `<6.1.0`) |
| Giao diện | Tailwind CSS 4.3.5 | |
| Ô chọn | shadcn/ui Select (radix-ui 1.10, cn 0.5) | Giao diện đồng bộ thay ô chọn của trình duyệt; bàn phím và trình đọc màn hình do Radix lo. Mã ở `src/components/ui/`, dùng token màu của golyson |
| Chọn ngày | react-day-picker 10.0.3 | Chọn khoảng ngày, hỗ trợ bàn phím |
| Bản đồ | maplibre-gl 6.23.1, react-map-gl 8.2.0 | Pin ảnh tuỳ ý, không tính phí theo lượt |
| Mô hình 3D trang chủ | three 0.188.0 | Vẽ chuyến tàu Sa Kỳ → Bến Đình (quyết định ngày 2026-12-31). Dùng trực tiếp, không thêm lớp bọc React; chỉ tải ở trình duyệt, tách khỏi phần còn lại của trang |
| Nền bản đồ | OpenFreeMap | Không cần khoá, cho dùng thương mại, bắt buộc ghi nguồn, không cam kết SLA |
| Tìm địa điểm | Photon (dữ liệu OpenStreetMap) | Không cần khoá, gọi từ trình duyệt khi khách bấm Tìm (không gợi ý theo từng phím); không cam kết SLA, dữ liệu ở Lý Sơn còn mỏng. Mapbox Search Box không chọn vì không hỗ trợ Việt Nam và chỉ cho dùng kết quả tạm thời |
| Thời tiết | Open-Meteo | Không cần khoá; bản miễn phí chỉ cho mục đích phi thương mại, dự báo tối đa 16 ngày, phải ghi nguồn |
| Kiểm tra dữ liệu | Zod 4.6.7 | Một nguồn cho cả kiểu và kiểm tra |
| Lint, format | ESLint 9.39, Prettier 3 | ESLint 10 chưa được các plugin trong `eslint-config-next` hỗ trợ |
| Test | Vitest 5.1.2, Testing Library, Playwright 1.66.1 | |
| Git hook, CI | lefthook, GitHub Actions _(tự chọn)_ | |

**Cố ý chưa dùng:** database, thư viện quản lý state, thư viện gọi API phía client, thư viện kéo thả (đổi thứ tự bằng nút lên và xuống), dịch vụ chỉ đường lúc khách xem trang (đường được tính sẵn; riêng đoạn tới nơi khách tự thêm thì gọi OSRM, xem mục 6).

## 6. Hợp đồng giữa các phần

### Dữ liệu

Schema Zod ở `src/lib/data/schema.ts` là nguồn chung; kiểu TypeScript suy ra từ schema.

| File | Nội dung chính |
|---|---|
| `places.json` | `id`, `name`, `island` (`lon` \| `be`), `lat`, `lng`, `themes`, `popularity` (1–5), `openHours`, `bestHours` (một hoặc nhiều khung giờ đẹp), `durationMinutes`, `summary`, `description`, `services`, `thingsToTry`, `images` (kèm `alt` và nguồn), `verified`, `sources`. Mục chưa biết vị trí thì bỏ trống `lat`, `lng`: vẫn nằm trong file nhưng app chưa hiển thị hay xếp lịch |
| `experiences.json` | trải nghiệm must try, liên kết `placeIds` |
| `ferries.json` | tuyến (Sa Kỳ ↔ Lý Sơn, Đảo Lớn ↔ Đảo Bé), giờ chạy, thời gian chạy, `validFrom`, `validTo`, `updatedAt`, số liên hệ, `verified` |
| `lodging-areas.json` | toạ độ cảng Lý Sơn và vài khu; khu chỉ còn dùng cho link cũ và làm điểm mốc đường đi |
| `climate.json` | khí hậu trung bình theo tháng, kèm nguồn |
| `check-in-spots.json`, `lodging.json`, `eateries.json`, `specialties.json`, `festivals.json` | điểm check-in, nơi lưu trú, quán xá, đặc sản, lễ hội; tổng hợp từ trang công khai ngày 2026-12-28, `verified: false`, app chưa hiển thị. Khác `lodging-areas.json`, là khu xuất phát để xếp lịch |
| `routes.json` | đường bộ giữa các cặp địa điểm cùng đảo và khu lưu trú, do script sinh |

Chủ đề: `thien-nhien` (Thiên nhiên và check-in), `van-hoa` (Văn hoá và lịch sử), `bien` (Biển và lặn ngắm), `am-thuc` (Ẩm thực). `id` địa điểm không đổi sau khi đã phát hành, vì nằm trong link chia sẻ.

### Thời gian đi giữa hai điểm

Quãng đường bộ lấy từ `data/routes.json` (mục dưới) ở tốc độ 20 km/h, cộng 5 phút gửi xe _(tự chọn, cần đo thực tế)_. Cặp chưa có đường (Đảo Bé) thì ước tính bằng đường chim bay × 1,4. Quyết định ngày 2026-12-28: thay cho ước tính chim bay trước đó, vì nhiều cặp lệch hơn gấp đôi nên lịch không đi kịp. Link đã chia sẻ giữ nguyên địa điểm và thứ tự, nhưng giờ có thể khác.

Điểm xuất phát do khách chọn không có đường tính sẵn: nếu cách một địa điểm hoặc khu đã biết trên Đảo Lớn không quá 1 km thì mượn đường của điểm đó, cộng đoạn đi tới nó (chim bay × 1,4); xa hơn thì ước tính chim bay × 1,4. Không gọi dịch vụ chỉ đường để giờ trong lịch không phụ thuộc mạng.

### Tìm điểm xuất phát

Một ô nhận tên chỗ ở (Photon), toạ độ, hoặc link Google Maps; kèm nút đặt pin trên bản đồ (quyết định ngày 2027-01-02). Link đầy đủ đọc ngay trong trình duyệt. Link rút gọn (`maps.app.goo.gl`) trình duyệt không đọc được đích nên gọi `POST /api/mo-link`: server chỉ gửi yêu cầu tới tên miền rút gọn của Google, đọc địa chỉ chuyển hướng, không tải trang đích và không ghi log. Đây là đường dẫn server duy nhất của app.

### Đường nối trên bản đồ

Đi theo đường bộ, lấy sẵn một lần từ OSRM (dữ liệu OpenStreetMap) bằng `pnpm build:routes` và lưu ở `data/routes.json`. Trang không gọi dịch vụ chỉ đường khi khách xem, nên không cần khoá hay phụ thuộc dịch vụ ngoài. Đổi lại, thêm địa điểm hoặc đổi toạ độ phải chạy lại script (`check:data` báo lỗi nếu quên). Không dùng Google Directions vì cần khoá gắn thanh toán và buộc hiển thị trên bản đồ Google.

Cặp không có đường (Đảo Bé chưa có trên OSM, chặng qua biển) vẽ nét đứt nối thẳng. Chặng giữa hai đảo được vẽ qua cảng: đường bộ tới cảng rồi nét đứt qua biển.

**Nơi khách tự thêm** (quyết định ngày 2026-12-28): đường nối theo đúng thứ tự trong danh sách ngày, gồm cả nơi đã ghim. Đoạn có nơi tự thêm không tính sẵn được, nên trình duyệt gọi máy chủ OSRM công cộng khi khách xem, mỗi yêu cầu cách nhau hơn 1 giây và nhớ kết quả trong phiên. Đang tải, lỗi hoặc điểm cách đường quá 300 m thì vẽ nét đứt. Đây là ngoại lệ duy nhất của việc không gọi dịch vụ chỉ đường lúc xem trang; giờ trong lịch vẫn không tính các đoạn này.

### Link lịch trình

`/lich-trinh?v=3&from=YYYY-MM-DD&to=YYYY-MM-DD&themes=...&pace=...&out=<ferryId>&back=<ferryId>&at=<vĩ độ,kinh độ>&atn=<tên>&leave=<HH:mm,,HH:mm>&plan=<id,id;id,id>`

- `at` (từ `v=3`, quyết định ngày 2027-01-02): điểm xuất phát do khách chọn; `atn` là tên hiển thị, tối đa 60 ký tự. Vị trí ngoài Lý Sơn là tham số sai; ở Đảo Bé thì tính từ cảng và báo.
- `leave`: giờ rời chỗ ở của từng ngày, cách nhau bằng dấu phẩy, để trống là không chọn; từ 05:00 đến 18:00.
- Link `v=1`, `v=2` có `stay=<areaId>` vẫn mở và tính như cũ.

- `mine=` (chỉ có ở `v=2`): nơi khách tự thêm, mảng JSON, mỗi mục `[ngày, từ, đến, tên, ghi chú, vĩ độ?, kinh độ?]`. Tối đa 10 mục, tên 60 ký tự, ghi chú 100 ký tự. Link có `at` ghi `v=3`; không có `at` thì có `mine` ghi `v=2`, còn lại `v=1`. Mục sai thì bỏ và báo cho người xem.
- Chưa có `plan`: xếp lịch mới rồi ghi `plan` vào URL.
- Có `plan`: giữ đúng địa điểm và thứ tự, chỉ tính lại giờ theo dữ liệu hiện tại.
- `id` không còn tồn tại thì bỏ qua và báo cho người xem. Tham số sai thì báo lỗi kèm đường về trang chủ.
- Sửa lịch là ghi lại `plan` trên URL; giao diện luôn đọc lịch từ URL.
- Nút "Đổi" mở `/?...` với cùng tham số nhưng bỏ `plan` và `mine`, để form giữ lựa chọn cũ. Ngày đi đã qua thì form dùng ngày mặc định. Tạo lại là xếp lịch mới.
- Chuyến tàu hoặc khu ở trong link không còn trong dữ liệu thì dùng mặc định (chuyến ra sớm nhất, chuyến về muộn nhất, khu cảng) và báo cho người xem _(tự chọn)_.
- `localStorage` chỉ để mở lại lịch gần nhất (lịch vừa xem, kể cả link người khác gửi). Trang vẫn chạy đúng khi không đọc hoặc ghi được.

### Ngày giờ

Ngày dạng `YYYY-MM-DD`, giờ trong ngày dạng `HH:mm`, đều theo `Asia/Ho_Chi_Minh`. "Hôm nay" cũng tính theo múi giờ này.

## 7. Kiểm soát chất lượng

| Lệnh | Làm gì |
|---|---|
| `pnpm dev` | Chạy ở máy |
| `pnpm format` / `pnpm format:check` | Prettier |
| `pnpm lint` | `eslint .`, gồm ranh giới import |
| `pnpm typecheck` | `next typegen && tsc --noEmit` |
| `pnpm test` | Vitest, toàn bộ unit và component test |
| `pnpm check:data` | `vitest run tests/data`: schema, `id` trùng, liên kết hỏng, ảnh thiếu, giờ sai |
| `pnpm build` | `next build` |
| `pnpm check` | `format:check`, `lint`, `typecheck`, `test` (đã gồm `check:data`), `build` |
| `pnpm test:e2e` | Playwright, cả khung hình điện thoại và máy tính |

- Khi commit (lefthook): format và lint file đã đổi.
- CI (`.github/workflows/ci.yml`) chạy trên mọi PR và khi vào `main`: các job `lint` (gồm `format:check`), `type`, `test`, `e2e` chạy song song, mỗi bước một lần (`e2e` tự build nên không có job build riêng); job `check` chỉ đạt khi cả bốn job đạt. Trace của test e2e lỗi hoặc chập chờn được giữ 7 ngày.
- Branch protection của `main` (bật ngày 2026-12-28): chỉ merge qua PR, job `check` phải đạt trên nhánh đã cập nhật theo `main`, áp dụng cả với admin, không force push hay xoá nhánh. Không bắt buộc người duyệt. Đổi tên hoặc thêm job thì cập nhật quy tắc này.
- Tên nhánh phải bắt đầu bằng tiền tố theo loại thay đổi và mô tả ngắn bằng tiếng Anh (quy định ở `.claude/rules/general.md`); job `check` kiểm tra trên PR, để lịch sử dễ đọc và khớp với Conventional Commits.
- Chưa có CD (bước Ra mắt tạm bỏ qua).
- Test không gọi mạng ngoài: `WEATHER_SOURCE=fixture` cho thời tiết, Playwright chặn yêu cầu bản đồ và trả style rỗng.

## 8. Luồng mẫu

Trang `/lich-trinh` đọc một địa điểm từ `places.json`, hiện một pin ảnh trên bản đồ, bấm pin thì mở bảng chi tiết; `/dia-diem/[id]` hiện cùng nội dung. Luồng này đi qua dữ liệu, schema, trang server, component client và có đủ unit, component, e2e test.

## 9. Tiêu chí hoàn thành bước 1

- [ ] Bản clone mới chạy được bằng `pnpm install` và `pnpm dev`
- [ ] `pnpm check` và `pnpm test:e2e` đạt ở máy và trên CI
- [ ] Cố ý tạo lỗi kiểu, lỗi import chéo tính năng, dữ liệu sai, test hỏng: đều bị chặn
- [ ] Luồng mẫu chạy được trên điện thoại

## 10. Cách xếp lịch

Đầu vào: khoảng ngày, chủ đề, nhịp đi, chuyến tàu đi và về, điểm xuất phát (bắt buộc trên form), giờ xuất phát từng ngày (không bắt buộc). Cùng đầu vào và dữ liệu thì luôn ra cùng kết quả.

**Khung giờ** _(tự chọn)_
- Ngày thường: 05:00–19:00, tính cả đi và về chỗ ở. Khách chọn giờ xuất phát thì ngày đó bắt đầu từ giờ ấy.
- Ngày đến (quyết định ngày 2027-01-02): từ cảng về chỗ ở cất đồ rồi mới tham quan. Giờ xuất phát sớm hơn lúc về tới nơi thì tính từ lúc về tới nơi và báo.
- Ngày đến: rời cảng sau giờ tàu cập đảo 30 phút. Ngày về: phải có mặt ở cảng trước giờ tàu 45 phút. Đi về trong ngày thì áp cả hai.
- Điểm chỉ mở buổi tối như Chợ đêm (quyết định ngày 2027-01-02): xếp từ 18:00, ngày đó được kết thúc lúc 21:00 _(tự chọn)_, trừ ngày về. Điểm ban ngày vẫn phải xong trước 19:00.
  - Hiện dữ liệu chỉ có một điểm buổi tối là Chợ đêm Lý Sơn. Chủ dự án sẽ bổ sung thêm điểm ban đêm (ghi nhận ngày 2027-01-02). Điểm mới được tính là buổi tối khi `openHours` bắt đầu từ 18:00 trở đi; nên ghi thêm `bestHours`. Khi có nhiều điểm buổi tối cần xem lại giờ kết thúc 21:00 và việc chúng dùng chung giới hạn số điểm của nhịp đi.
- Ăn trưa 11:30–13:00 và ăn tối 18:00–19:00 không xếp tham quan, trừ địa điểm có giờ đẹp rơi vào khung đó.
- Nhịp đi: thong thả tối đa 4, vừa 6, kín lịch 8 địa điểm mỗi ngày.
- Số ngày: 1–7, không chọn ngày đã qua.

**Nhiều khung giờ đẹp** (quyết định ngày 2027-01-02): một địa điểm có thể có hơn một khung, ví dụ cả bình minh và hoàng hôn. Vào đúng khung nào cũng được tính là đúng giờ đẹp; khi xếp lịch thì đợi khung sớm nhất còn kịp. Khung giờ dùng chung cả năm, chưa đổi theo mùa _(tự chọn)_.

**Không có giờ đẹp** (xác nhận ngày 2027-01-02): địa điểm không ghi giờ đẹp thì tham quan lúc nào cũng được, miễn trong giờ mở cửa và khung giờ của ngày.

**Dàn trải trong ngày** (quyết định ngày 2027-01-02): lịch không dồn hết vào một buổi.
- Thời gian rảnh được giãn đều trước các điểm không có giờ đẹp, giữa những mốc cố định là điểm có giờ đẹp, chuyến tàu và 18:00 _(tự chọn)_. Khách đã chọn giờ xuất phát thì điểm đầu đi ngay.
- Áp dụng cả cho lịch khách tự sửa và link cũ: giữ địa điểm và thứ tự, giờ có thể khác.
- Khi xếp lịch, số điểm buổi sáng và buổi chiều của mỗi ngày theo tỉ lệ thời gian của từng buổi, chấp nhận đi vòng hơn nhưng không làm thêm điểm lệch giờ đẹp.

**Giải thích khoảng chờ:** phải chờ từ 30 phút trở lên trước một điểm thì danh sách ghi lý do (thời gian tự do, đợi giờ đẹp, nghỉ ăn trưa, nghỉ ăn tối, đợi mở cửa) _(tự chọn)_. Chờ tàu thì đã có dòng ghi chuyến và giờ.

**Ràng buộc bắt buộc:** đúng giờ tàu, trong giờ mở cửa, không trùng thời gian, mỗi địa điểm một lần, địa điểm Đảo Bé gom vào một buổi có đủ chuyến đi và về.

**Thứ tự ưu tiên khi chọn:** mức phổ biến, đúng khung giờ đẹp, cân sáng và chiều, ít đi vòng, số địa điểm.

**Chủ đề:** ưu tiên địa điểm thuộc chủ đề đã chọn; địa điểm phổ biến mức 5 luôn được xét _(tự chọn)_. Không chọn chủ đề nghĩa là tất cả.

**Chia đều các ngày** (quyết định ngày 2026-12-28): chuyến nhiều ngày không dồn hết vào các ngày đầu. Số điểm mỗi ngày chênh nhau ít nhất có thể trong phạm vi không vỡ ràng buộc và không thêm điểm lệch giờ đẹp, chấp nhận đi vòng hơn. Số địa điểm ít hơn số ngày thì vẫn còn ngày trống.

**Cách làm:** đặt trước các điểm phổ biến có giờ đẹp rõ ràng, rồi lần lượt chèn điểm còn lại theo thứ tự ưu tiên vào vị trí làm tăng thời gian di chuyển ít nhất. Sau đó thử đổi chỗ, đổi thứ tự và đổi ngày giữa các điểm đã xếp, nhận thay đổi khi bớt đi vòng hoặc bớt lệch giờ đẹp mà cái còn lại không tăng, không vỡ ràng buộc và không bỏ trống ngày; rồi chia đều các ngày và chèn thêm nếu vừa dư chỗ. Không cần lời giải tối ưu tuyệt đối vì số địa điểm nhỏ.

**Khi khách sửa lịch** (thêm, bớt, đổi thứ tự, chuyển ngày)
- Giữ đúng thứ tự khách chọn, chỉ tính lại giờ. Không tự xếp lại.
- Vi phạm ràng buộc, lệch giờ đẹp hay vượt nhịp đi thì hiện cảnh báo, không chặn.
- Có nút xếp lại tự động, hỏi xác nhận vì sẽ mất chỉnh sửa.

**Nơi khách tự thêm** (quyết định ngày 2026-12-28)
- Gồm tên, giờ bắt đầu và kết thúc, ghi chú, vị trí không bắt buộc. Vị trí lấy từ ô tìm kiếm (Photon, trong khung Lý Sơn) hoặc đặt pin trên bản đồ.
- Khi thêm hoặc sửa, giờ trùng điểm trong lịch hay mục tự thêm khác thì **không cho lưu**.
- Sau đó đổi lịch làm trùng giờ thì chỉ cảnh báo, giống các chỉnh sửa khác. Xếp lại tự động giữ nguyên các mục này.
- Không tham gia xếp lịch: không tính thời gian di chuyển, không tính vào nhịp đi. Đường nối trên bản đồ có đi qua (mục 6).

**Trường hợp biên:** không có lịch tàu cho ngày đã chọn thì dùng lịch gần nhất kèm cảnh báo; không còn chuyến phù hợp thì báo rõ; ngày ngoài tầm dự báo thì hiện khí hậu trung bình và ghi rõ; lỗi thời tiết không làm hỏng trang.

Thời tiết ở giai đoạn này chỉ để hiển thị, không làm thay đổi lịch.

## 11. Câu hỏi còn mở

| Câu hỏi | Cần trước | Đề xuất |
|---|---|---|
| Danh sách địa điểm, mô tả, mức phổ biến, giờ đẹp do ai cung cấp? | Bước 3 | Ngày 2026-12-28 đã tổng hợp từ các trang công khai (ghi ở `sources`), toạ độ lấy từ OpenStreetMap, riêng mục có liên kết Google Maps trong `sources` lấy từ Google Maps (cần thay bằng toạ độ tự đo hoặc từ OpenStreetMap trước khi ra mắt vì điều khoản của Google), để `verified: false`; mức phổ biến, giờ đẹp, thời lượng là ước lượng. Chủ dự án rà lại |
| Ảnh lấy từ đâu? | Bước 4 | Ảnh tự chụp hoặc ảnh có giấy phép, ghi nguồn |
| Ai xác minh và cập nhật lịch tàu, bao lâu một lần? | Bước 4 | Một người phụ trách, kiểm tra hằng tuần |
| Web có thu tiền hoặc quảng cáo không? | Bước 4 | Nếu có, mua gói Open-Meteo hoặc đổi nguồn |
| Deploy ở đâu, tên miền gì? | Bước 4 | Vercel nếu phi thương mại (gói miễn phí không cho dùng thương mại) |
| Mưa bão có nên đổi lịch đề xuất không? | Sau giai đoạn 1 | Chưa, chỉ cảnh báo |

## 12. Rủi ro

| Rủi ro | Cách xử lý |
|---|---|
| Lịch tàu sai hoặc tàu ngừng vì biển động | Ghi "lịch tham khảo", ngày cập nhật và số liên hệ ngay cạnh giờ tàu |
| Nội dung và ảnh chậm hơn code | Bắt đầu thu thập từ bước 1 |
| Bản đồ nền thiếu chi tiết ở Lý Sơn | Đã xem ở bước 1: Đảo Lớn có đường và địa danh; Đảo Bé chỉ có hình đảo và tên |
| Photon gián đoạn hoặc không có địa điểm | Khách đặt pin trên bản đồ, hoặc chỉ lưu tên và giờ |
| Máy chủ OSRM công cộng gián đoạn hoặc giới hạn gọi | Đoạn tới nơi tự thêm vẽ nét đứt; đổi máy chủ bằng `NEXT_PUBLIC_ROUTER_URL`. Máy chủ này chỉ cho dùng nhẹ, cần xem lại trước khi ra mắt |
| OpenFreeMap gián đoạn | Địa chỉ style đọc từ biến môi trường để đổi được; danh sách vẫn dùng được khi bản đồ lỗi |
| MapLibre 6 không tự tải được web worker dưới Next.js | `scripts/copy-map-worker.mjs` chép worker vào `public/`; e2e kiểm tra bản đồ tải xong bằng style có nguồn geojson |

## 13. Giao diện (đã chốt)

Bản mẫu: [golyson UI design](https://claude.ai/artifact/5dPK1QpMThMQigZeCamxmi), 5 màn cho điện thoại và 5 màn cho máy tính. Canvas là chuẩn về bố cục và phong cách. Dữ liệu, ảnh và bản đồ trên đó chỉ là minh hoạ.

Thanh đầu trang luôn ghim trên cùng khi cuộn; ở máy tính, form trang chủ bám theo khi cuộn (quyết định ngày 2026-12-31).

| Trang | Điện thoại | Máy tính |
|---|---|---|
| Trang chủ | Phần giới thiệu và mô hình 3D trên, form dưới | Giới thiệu và mô hình 3D bên trái, form bên phải |
| Lịch trình | Bản đồ trên, danh sách dưới, tab theo ngày kèm thời tiết | Danh sách bên trái, bản đồ bên phải, khung chi tiết cạnh bản đồ |
| Chi tiết địa điểm | Ảnh lớn, rồi nội dung | Bộ ảnh, nội dung và cột dịch vụ |
| Must try | Danh sách thẻ | Lưới thẻ có bộ lọc |
| Di chuyển | Chuyển chiều đi và về | Hai chiều đặt cạnh nhau |

Trên máy tính có thanh điều hướng: Trang chủ, Lịch trình, Must try, Di chuyển.

**Mô hình 3D chuyến tàu** (quyết định ngày 2026-12-31): thay hình minh hoạ tĩnh ở trang chủ, mô phỏng tàu cao tốc chạy từ cảng Sa Kỳ ra đảo Lý Sơn. Công việc, quy định và quyết định chi tiết nằm ở [`docs/voyage-3d/`](voyage-3d/README.md).

**Chức năng thêm từ bản mẫu** (trang chi tiết):

- **Gần đây:** vài địa điểm có thời gian di chuyển ngắn nhất, tính theo cách ở mục 6 _(tự chọn: tối đa 3)_.
- **Thêm vào lịch trình:** khách chọn ngày, địa điểm được thêm vào cuối ngày đó; cảnh báo như khi sửa lịch (mục 10). Chưa có lịch thì đưa về trang chủ _(tự chọn)_. Không hiện nếu địa điểm đã có trong lịch.

**Phông chữ:** Be Vietnam Pro, nạp bằng `next/font`.

**Bảng màu** "Xanh trời" (khai báo thành token trong theme của Tailwind). Bảng này thay cho bảng màu xanh ngọc trên bản mẫu; bản mẫu chỉ còn là chuẩn về bố cục:

| Vai trò | Mã màu |
|---|---|
| Nền trang / nền thẻ | `#F4F9FF` / `#FFFFFF` |
| Thanh đầu trang, chữ tiêu đề trên đó | `#FFFFFF` (viền dưới màu viền), `#0B2545` |
| Chữ chính / chữ phụ | `#0B2545` / `#4A6079` |
| Liên kết, pin / khi rê chuột | `#1D4ED8` / `#1E3A8A` |
| Nút chính, chữ trên nút | `#1D4ED8`, `#FFFFFF` |
| Mục đang chọn, chữ trên đó | `#DBEAFE`, `#1E3A8A` |
| Đường đi, pin nổi bật | `#C2410C` |
| Viền | `#D9E6F5` |
| Bản đồ minh hoạ: biển, đất, bờ | `#E0F2FE`, `#D9F7C2`, `#82C98C` |
| Cảnh báo / xoá | `#8A300A` / `#A3300A` |
| Chữ trên nền đậm | `#FFFFFF` |
| Nền thông báo, nhãn nổi bật | `#FFF3C4` |
| Mặt trời ở hình minh hoạ | `#FFD23F` |
| Nhãn trải nghiệm: bình minh, hoàng hôn, biển, ẩm thực | `#FEF3C7`, `#FFEDD5`, `#DBEAFE`, `#DCFCE7` |

Chữ không đặt trực tiếp trên màu nhạt bằng màu sáng; giữ độ tương phản tối thiểu 4,5:1. Màu bản đồ nền thật lấy theo style của OpenFreeMap.
