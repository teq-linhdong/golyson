import { expect, test, type Page } from '@playwright/test';

test.beforeEach(async ({ page }) => {
  await page.route('https://router.project-osrm.org/**', (route) =>
    route.fulfill({
      json: {
        code: 'Ok',
        routes: [{ geometry: { coordinates: [[109.1, 15.38]] } }],
        waypoints: [{ distance: 1 }, { distance: 1 }],
      },
    }),
  );
  // Có một nguồn geojson để MapLibre buộc phải chạy web worker.
  await page.route('https://tiles.openfreemap.org/**', (route) =>
    route.fulfill({
      json: {
        version: 8,
        sources: {
          point: { type: 'geojson', data: { type: 'Point', coordinates: [109.1, 15.38] } },
        },
        layers: [{ id: 'point', type: 'circle', source: 'point' }],
      },
    }),
  );
});

const details = (page: Page) => page.getByRole('region', { name: 'Chi tiết địa điểm' });

async function choose(page: Page, dropdown: string, option: string) {
  await page.getByRole('combobox', { name: dropdown }).click();
  await page.getByRole('option', { name: option }).click();
}

async function noHorizontalScroll(page: Page) {
  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
  );
  expect(overflow).toBeLessThanOrEqual(0);
}

test('chọn ngày, tạo lịch, thấy pin đánh số và mở được chi tiết', async ({ page }) => {
  await page.goto('/');
  await noHorizontalScroll(page);
  await page.getByRole('button', { name: /Ngày về/ }).click();
  await expect(page.getByRole('grid')).toBeVisible();
  await page.getByRole('button', { name: /Ngày về/ }).click();
  await choose(page, 'Tàu ra đảo', '10:30 (mẫu)');
  // Link rút gọn của Google Maps được mở qua server; ở đây chặn để không gọi mạng ngoài.
  await page.route('**/api/mo-link', (route) =>
    route.fulfill({ json: { point: { lat: 15.3755, lng: 109.11 } } }),
  );
  await page
    .getByLabel('Điểm xuất phát (nơi bạn lưu trú trên đảo)')
    .fill('https://maps.app.goo.gl/abc');
  await page.getByRole('button', { name: 'Tìm' }).click();
  await expect(page.getByText('Đã chọn: Chỗ bạn ở')).toBeVisible();
  await page.getByRole('button', { name: 'Đặt pin trên bản đồ' }).click();
  await expect(page.getByRole('button', { name: 'Đặt ở giữa bản đồ' })).toBeVisible();
  await noHorizontalScroll(page);
  await page.getByRole('button', { name: 'Đóng bản đồ' }).click();
  await page.locator('input[type="time"]').nth(1).fill('07:30');
  await page.getByRole('button', { name: 'Tạo lịch trình' }).click();

  await expect(page).toHaveURL(/lich-trinh\?v=3&from=/);
  await expect(page.locator('[data-map-state="ready"]')).toBeVisible();
  await noHorizontalScroll(page);
  await expect(page).toHaveURL(/plan=/);
  await expect(page).toHaveURL(/out=out-1030&back=back-1600&at=15\.3755/);
  await expect(page.getByText(/về Chỗ bạn ở cất đồ/)).toBeVisible();
  await expect(page.getByRole('img', { name: 'Điểm xuất phát: Chỗ bạn ở' })).toBeVisible();
  await page
    .getByRole('button', { name: /^(CN|T\d) \d\d\/\d\d/ })
    .nth(1)
    .click();
  await expect(page.getByText('Xuất phát từ Chỗ bạn ở lúc 07:30')).toBeVisible();
  await page
    .getByRole('button', { name: /^(CN|T\d) \d\d\/\d\d/ })
    .first()
    .click();
  const pin = page.getByRole('button', { name: /^1\. / });
  const name = (await pin.getAttribute('aria-label'))!.slice(3);
  await pin.click();
  await expect(details(page).getByRole('heading', { name })).toBeVisible();
  await details(page).getByRole('link', { name: 'Xem đầy đủ' }).click();
  await expect(page.getByRole('heading', { level: 1, name })).toBeVisible();
  await noHorizontalScroll(page);
  // Quay về từ menu thì mở lại lịch gần nhất.
  await page.getByRole('link', { name: '← Về lịch trình' }).click();
  await expect(page).toHaveURL(/plan=/);
  await expect(page.getByRole('button', { name: `1. ${name}` })).toBeVisible();
});

const link = '/lich-trinh?v=1&from=2027-01-10&to=2027-01-11&plan=chua-hang,hang-cau;chua-duc';
const pins = (page: Page) => page.locator('button[aria-label*=". "]');

test('điện thoại: mở chi tiết thì phủ mờ và khoá cuộn trang', async ({ page }, testInfo) => {
  await page.goto(link);
  await expect(page.locator('[data-map-state="ready"]')).toBeVisible();
  const overlay = page.getByTestId('details-overlay');
  const overflow = () => page.evaluate(() => getComputedStyle(document.body).overflowY);

  await page.getByRole('button', { name: /^1\. / }).click();
  await expect(details(page)).toBeVisible();

  if (testInfo.project.name !== 'mobile') {
    await expect(overlay).toBeHidden();
    expect(await overflow()).not.toBe('hidden');
    return;
  }

  await expect(overlay).toBeVisible();
  expect(await overflow()).toBe('hidden');
  // Chạm vào phần phủ mờ (phía trên khung) thì đóng và cuộn lại được.
  await overlay.click({ position: { x: 20, y: 20 } });
  await expect(details(page)).toBeHidden();
  await expect(overlay).toBeHidden();
  expect(await overflow()).not.toBe('hidden');
});

test('sửa lịch, link giữ nguyên sau khi tải lại, xếp lại phải xác nhận', async ({ page }) => {
  await page.goto(link);
  await page.getByRole('button', { name: 'Sửa lịch' }).click();
  await page.getByRole('button', { name: 'Đưa Hang Câu lên' }).click();
  await expect(page).toHaveURL(/plan=hang-cau%2Cchua-hang%3Bchua-duc/);
  await page.getByRole('button', { name: 'Bỏ Chùa Hang' }).click();
  await choose(page, 'Thêm địa điểm', 'Cổng Tò Vò');
  await page.reload();
  await expect(pins(page)).toHaveCount(2);
  await expect(page.getByRole('button', { name: '2. Cổng Tò Vò' })).toBeVisible();
  await noHorizontalScroll(page);

  await page.getByRole('button', { name: 'Sửa lịch' }).click();
  await page.getByRole('button', { name: 'Xếp lại tự động' }).click();
  await expect(pins(page)).toHaveCount(2);
  await page.getByRole('button', { name: 'Đồng ý xếp lại' }).click();
  await expect(page).not.toHaveURL(/plan=hang-cau%2Ccong-to-vo%3Bchua-duc/);
});

test('thêm, sửa, xoá nơi của mình; giờ trùng lịch thì không lưu', async ({ page }) => {
  await page.route('https://photon.komoot.io/**', (route) =>
    route.fulfill({
      json: {
        features: [
          { geometry: { coordinates: [109.11, 15.38] }, properties: { name: 'Quán Biển' } },
        ],
      },
    }),
  );
  await page.goto(link);
  await page.getByRole('button', { name: 'Sửa lịch' }).click();
  await page.getByRole('button', { name: '+ Thêm nơi của bạn' }).click();
  const form = page.getByRole('form', { name: 'Thêm nơi của bạn' });
  await form.getByLabel('Tên địa điểm').fill('quán');
  await form.getByRole('button', { name: 'Tìm' }).click();
  await form.getByRole('button', { name: 'Quán Biển' }).click();
  await expect(form.getByText('Đã có vị trí')).toBeVisible();

  // Giờ của điểm đề xuất đầu tiên thì không lưu được.
  const stop = page.getByRole('button', { name: /^1 .*\d\d:\d\d–/ });
  const [, start, end] = (await stop.innerText()).match(/(\d\d:\d\d)–(\d\d:\d\d)/)!;
  await form.getByLabel('Từ').fill(start!);
  await form.getByLabel('Đến').fill(end!);
  await form.getByRole('button', { name: 'Lưu' }).click();
  await expect(form.getByRole('alert')).toContainText('Trùng giờ');

  await form.getByLabel('Từ').fill('21:00');
  await form.getByLabel('Đến').fill('22:00');
  // Lưu xong thì xin đường từ điểm cuối trong danh sách tới nơi vừa ghim.
  const road = page.waitForRequest(/router\.project-osrm\.org.*;109\.11,15\.38\?/);
  await form.getByRole('button', { name: 'Lưu' }).click();
  await road;
  await expect(page).toHaveURL(/v=2&.*mine=/);
  await noHorizontalScroll(page);
  await page.reload();
  await expect(page.getByText('21:00–22:00 · Bạn tự thêm')).toBeVisible();
  await expect(page.getByRole('img', { name: 'Nơi của bạn: Quán Biển' })).toBeVisible();

  // Đặt pin bằng tay khi sửa, rồi đổi tên.
  await page.getByRole('button', { name: 'Sửa lịch' }).click();
  await page.getByRole('button', { name: 'Sửa Quán Biển' }).click();
  const edit = page.getByRole('form', { name: 'Sửa nơi của bạn' });
  await edit.getByRole('button', { name: 'Bỏ vị trí' }).click();
  await edit.getByRole('button', { name: 'Đặt pin trên bản đồ' }).click();
  await page.locator('[data-map-state] canvas').click({ position: { x: 120, y: 200 } });
  await expect(edit.getByText('Đã có vị trí')).toBeVisible();
  await edit.getByLabel('Tên địa điểm').fill('Nhà bạn');
  await edit.getByRole('button', { name: 'Lưu' }).click();
  await expect(page.getByRole('img', { name: 'Nơi của bạn: Nhà bạn' })).toBeVisible();

  await page.getByRole('button', { name: 'Xoá Nhà bạn' }).click();
  await expect(page).not.toHaveURL(/mine=/);
  await expect(page.getByText('Bạn tự thêm')).toHaveCount(0);
});

test('chia sẻ thì chép đúng link', async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(navigator, 'share', { value: undefined });
    Object.defineProperty(navigator, 'clipboard', {
      value: { writeText: async (text: string) => void (document.body.dataset.copied = text) },
    });
  });
  await page.goto(link);
  await page.getByRole('button', { name: 'Chia sẻ lịch' }).click();
  await expect(page.getByRole('status').filter({ hasText: 'Đã chép link.' })).toBeVisible();
  await expect(page.locator('body')).toHaveAttribute(
    'data-copied',
    /plan=chua-hang,hang-cau;chua-duc/,
  );
});

test('thêm vào lịch trình từ trang địa điểm', async ({ page }) => {
  await page.goto(link);
  await expect(pins(page)).toHaveCount(2);
  await page.goto('/dia-diem/cong-to-vo');
  await choose(page, 'Thêm vào lịch trình', 'T2 11/01');
  await expect(page).toHaveURL(/plan=chua-hang%2Chang-cau%3Bchua-duc%2Ccong-to-vo/);
});

test('id không còn tồn tại thì bỏ qua và báo', async ({ page }) => {
  await page.goto('/lich-trinh?v=1&from=2027-01-10&to=2027-01-10&plan=khong-co,chua-hang');
  await expect(page.getByText('Đã bỏ 1 địa điểm')).toBeVisible();
  await expect(pins(page)).toHaveCount(1);
});

test('link sai thì báo lỗi và có đường về trang chủ', async ({ page }) => {
  await page.goto('/lich-trinh?v=1&from=abc');
  await expect(page.getByRole('heading', { name: 'Link lịch trình không hợp lệ' })).toBeVisible();
});

test('trang must try và di chuyển', async ({ page }, testInfo) => {
  await page.goto('/trai-nghiem');
  await noHorizontalScroll(page);
  await expect(page.getByRole('link', { name: /Cổng Tò Vò/ })).toBeVisible();

  await page.goto('/di-chuyen');
  await noHorizontalScroll(page);
  const back = page.getByRole('region', { name: 'Lý Sơn → Sa Kỳ' });
  if (testInfo.project.name === 'mobile') {
    await expect(back).toBeHidden();
    await page.getByRole('button', { name: 'Lý Sơn → Sa Kỳ' }).click();
  }
  await expect(back).toBeVisible();
});

test('bấm Đổi thì form giữ lựa chọn đã tạo lịch', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'Biển, lặn ngắm' }).click();
  await choose(page, 'Tàu ra đảo', '10:30 (mẫu)');
  await page.getByLabel('Điểm xuất phát (nơi bạn lưu trú trên đảo)').fill('15.3755, 109.11');
  await page.getByLabel('Điểm xuất phát (nơi bạn lưu trú trên đảo)').press('Enter');
  await expect(page.getByText('Đã chọn:')).toBeVisible();
  await page.getByRole('button', { name: 'Tạo lịch trình' }).click();
  await page.getByRole('link', { name: 'Đổi', exact: true }).click();
  await expect(page.getByText('Đã chọn: Chỗ bạn ở (15.3755, 109.11)')).toBeVisible();

  await expect(page.getByRole('button', { name: 'Biển, lặn ngắm' })).toHaveAttribute(
    'aria-pressed',
    'true',
  );
  await expect(page.getByRole('combobox', { name: 'Tàu ra đảo' })).toHaveText('10:30 (mẫu)');
});

test('đường dẫn không tồn tại thì báo bằng tiếng Việt và có đường về trang chủ', async ({
  page,
}) => {
  await page.goto('/khong-co');
  await expect(page.getByRole('heading', { name: 'Không tìm thấy trang' })).toBeVisible();
  await page.getByRole('link', { name: 'Về trang chủ' }).click();
  await expect(page.getByRole('button', { name: 'Tạo lịch trình' })).toBeVisible();
});
