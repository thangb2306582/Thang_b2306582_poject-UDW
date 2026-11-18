<template>
  <div class="borrow-rules-page">
    <!-- Page Header (Concept 1: Modern Ivory Header) -->
    <div class="page-header">
      <div class="page-header__left">
        <h1 class="page-title">Quy định & Điều khoản Mượn - Trả sách</h1>
        <p class="page-sub">
          Chính sách xử phạt trễ hạn, bồi thường hư hỏng rách sách và mất sách áp dụng cho độc giả Thư viện sách Online
        </p>
      </div>
      <div class="page-header__right">
        <div class="badge-rules-pill">
          <i class="fas fa-shield-halved" aria-hidden="true"></i>
          <span>Nội quy Thư viện 2026</span>
        </div>
      </div>
    </div>

    <!-- 3 Key Topic Pillars tailored to project -->
    <div class="pillars-grid">
      <!-- Pillar 1: Trả sách muộn -->
      <div class="pillar-card pillar-card--late">
        <div class="pillar-head">
          <div class="pillar-icon">
            <i class="fas fa-clock-rotate-left" aria-hidden="true"></i>
          </div>
          <div>
            <h2 class="pillar-title">1. Quy định Trả sách muộn</h2>
            <div class="pillar-subtitle">Hạn mượn chuẩn: 14 ngày/lần</div>
          </div>
        </div>
        <ul class="pillar-rule-list">
          <li>
            <i class="fas fa-check-circle" aria-hidden="true"></i>
            <span>Mức phạt quá hạn: <strong>2.000 VNĐ / ngày / quyển</strong>.</span>
          </li>
          <li>
            <i class="fas fa-check-circle" aria-hidden="true"></i>
            <span>Tự động gửi email/thông báo nhắc nhở sau ngày hẹn trả.</span>
          </li>
          <li>
            <i class="fas fa-check-circle" aria-hidden="true"></i>
            <span><strong>Khóa quyền mượn sách mới</strong> ngay khi có 1 sách quá hạn.</span>
          </li>
          <li>
            <i class="fas fa-check-circle" aria-hidden="true"></i>
            <span>Quá hạn > 30 ngày: Khóa toàn bộ tài khoản, chuyển diện chiếm dụng.</span>
          </li>
        </ul>
      </div>

      <!-- Pillar 2: Rách & Hư hỏng -->
      <div class="pillar-card pillar-card--damage">
        <div class="pillar-head">
          <div class="pillar-icon">
            <i class="fas fa-bandage" aria-hidden="true"></i>
          </div>
          <div>
            <h2 class="pillar-title">2. Quy định Rách & Hư hỏng</h2>
            <div class="pillar-subtitle">Kiểm tra trực tiếp tại quầy trả</div>
          </div>
        </div>
        <ul class="pillar-rule-list">
          <li>
            <i class="fas fa-check-circle" aria-hidden="true"></i>
            <span><strong>Hư hỏng nhẹ</strong> (rách mép, bong gáy, vẽ chì): Phạt <strong>10% – 30% giá bìa</strong> (phí phục chế).</span>
          </li>
          <li>
            <i class="fas fa-check-circle" aria-hidden="true"></i>
            <span><strong>Hư hỏng nặng</strong> (ướt nước, mất trang, rách nát): Xem như mất sách, bồi thường tài liệu mới.</span>
          </li>
          <li>
            <i class="fas fa-check-circle" aria-hidden="true"></i>
            <span>Độc giả đối chiếu và kiểm tra tình trạng sách cùng thủ thư khi nhận.</span>
          </li>
        </ul>
      </div>

      <!-- Pillar 3: Mất sách -->
      <div class="pillar-card pillar-card--lost">
        <div class="pillar-head">
          <div class="pillar-icon">
            <i class="fas fa-book-skull" aria-hidden="true"></i>
          </div>
          <div>
            <h2 class="pillar-title">3. Quy định Mất sách</h2>
            <div class="pillar-subtitle">Bồi thường tài sản thư viện</div>
          </div>
        </div>
        <ul class="pillar-rule-list">
          <li>
            <i class="fas fa-check-circle" aria-hidden="true"></i>
            <span><strong>Cách 1 (Khuyên dùng)</strong>: Mua đền 01 bản sách mới đúng tựa + <strong>20.000đ</strong> phí kỹ thuật.</span>
          </li>
          <li>
            <i class="fas fa-check-circle" aria-hidden="true"></i>
            <span><strong>Cách 2</strong>: Đền tiền mặt <strong>100% – 200% đơn giá sách</strong> (đặc biệt với sách hiếm/ngừng xuất bản).</span>
          </li>
          <li>
            <i class="fas fa-check-circle" aria-hidden="true"></i>
            <span>Tài khoản được mở khóa quyền mượn ngay sau khi hoàn tất đền bù.</span>
          </li>
        </ul>
      </div>
    </div>

    <!-- Main Detailed Rules Table (Accurately mirrors user's configuration table) -->
    <div class="rules-card">
      <div class="rules-card-head">
        <div class="rules-card-title">
          <i class="fas fa-table-list" style="color: #1e6b53;" aria-hidden="true"></i>
          <span>Bảng tóm tắt cấu hình quy tắc & chế tài xử lý (Dành cho hệ thống Thư viện)</span>
        </div>
        <span class="rules-card-tag">
          <i class="fas fa-bolt me-1" aria-hidden="true"></i>Tự động áp dụng & Kiểm soát qua Phiếu Trả
        </span>
      </div>

      <div class="table-responsive">
        <table class="rules-table">
          <thead>
            <tr>
              <th style="width: 22%;">Trạng thái / Hành vi</th>
              <th style="width: 20%;">Thời gian áp dụng</th>
              <th style="width: 36%;">Hình thức xử lý / Chế tài</th>
              <th style="width: 22%;">Trạng thái tài khoản</th>
            </tr>
          </thead>
          <tbody>
            <!-- Row 1: Quá hạn (1–7 ngày) -->
            <tr>
              <td>
                <span class="violation-pill violation-pill--warning">
                  <i class="fas fa-clock" aria-hidden="true"></i> Quá hạn (1–7 ngày)
                </span>
              </td>
              <td>
                <span class="time-badge">
                  <i class="fas fa-calendar-day" aria-hidden="true"></i> Sau ngày hẹn trả
                </span>
              </td>
              <td>
                <div class="sanction-main">Phạt tiền theo ngày (2.000đ/ngày/quyển) + Nhắc nhở tự động</div>
                <div class="sanction-desc">Số tiền phạt ghi nhận vào phiếu trả; hệ thống gửi thông báo nhắc nhở qua email độc giả</div>
              </td>
              <td>
                <span class="account-badge account-badge--lock-borrow">
                  <i class="fas fa-lock" aria-hidden="true"></i> Khóa quyền mượn mới
                </span>
              </td>
            </tr>

            <!-- Row 2: Quá hạn nghiêm trọng (>30 ngày) -->
            <tr>
              <td>
                <span class="violation-pill violation-pill--danger">
                  <i class="fas fa-triangle-exclamation" aria-hidden="true"></i> Quá hạn nghiêm trọng (>30 ngày)
                </span>
              </td>
              <td>
                <span class="time-badge">
                  <i class="fas fa-calendar-xmark" aria-hidden="true"></i> Sau 30 ngày trễ hạn
                </span>
              </td>
              <td>
                <div class="sanction-main" style="color: #b91c1c;">Chuyển sang diện cảnh báo chiếm dụng tài sản</div>
                <div class="sanction-desc">Lập danh sách gửi về văn phòng Khoa/Lớp; tạm dừng xét học bổng hoặc hồ sơ liên quan</div>
              </td>
              <td>
                <span class="account-badge account-badge--lock-all">
                  <i class="fas fa-ban" aria-hidden="true"></i> Khóa toàn bộ tính năng
                </span>
              </td>
            </tr>

            <!-- Row 3: Hư hỏng nhẹ -->
            <tr>
              <td>
                <span class="violation-pill violation-pill--orange">
                  <i class="fas fa-bandage" aria-hidden="true"></i> Hư hỏng nhẹ
                </span>
              </td>
              <td>
                <span class="time-badge">
                  <i class="fas fa-magnifying-glass" aria-hidden="true"></i> Lúc kiểm tra trả sách
                </span>
              </td>
              <td>
                <div class="sanction-main">Phạt 10% – 30% giá bìa (phí phục chế)</div>
                <div class="sanction-desc">Áp dụng: rách mép giấy nhỏ, bong gáy mỏng, viết vẽ bằng bút chì có thể tẩy sạch được</div>
              </td>
              <td>
                <span class="account-badge account-badge--unlock-fee">
                  <i class="fas fa-key" aria-hidden="true"></i> Mở khóa sau khi đóng phạt
                </span>
              </td>
            </tr>

            <!-- Row 4: Mất sách / Hư hỏng nặng -->
            <tr>
              <td>
                <span class="violation-pill violation-pill--purple">
                  <i class="fas fa-book-skull" aria-hidden="true"></i> Mất sách / Hư hỏng nặng
                </span>
              </td>
              <td>
                <span class="time-badge">
                  <i class="fas fa-receipt" aria-hidden="true"></i> Khi báo mất hoặc trả sách
                </span>
              </td>
              <td>
                <div class="sanction-main">Đền sách mới + phí kỹ thuật HOẶC đền 100%–200% giá trị</div>
                <div class="sanction-desc">Phí kỹ thuật dán nhãn & dập mã vạch: 20.000đ; Sách quý/ngừng in đền 200% đơn giá gốc trong CSDL</div>
              </td>
              <td>
                <span class="account-badge account-badge--unlock-comp">
                  <i class="fas fa-key" aria-hidden="true"></i> Mở khóa sau khi hoàn tất đền bù
                </span>
              </td>
            </tr>

            <!-- Row 5: Bỏ hẹn không lấy sách -->
            <tr>
              <td>
                <span class="violation-pill violation-pill--neutral">
                  <i class="fas fa-user-xmark" aria-hidden="true"></i> Bỏ hẹn không lấy sách
                </span>
              </td>
              <td>
                <span class="time-badge">
                  <i class="fas fa-hourglass-end" aria-hidden="true"></i> Quá 48h sau khi đặt online
                </span>
              </td>
              <td>
                <div class="sanction-main">Tự động hủy đơn đặt, trừ điểm uy tín</div>
                <div class="sanction-desc">Sách được trả về kho phục vụ độc giả khác; độc giả bị nhắc nhở cảnh cáo trên hệ thống</div>
              </td>
              <td>
                <span class="account-badge account-badge--warning">
                  <i class="fas fa-circle-check" aria-hidden="true"></i> Bình thường (cảnh cáo)
                </span>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <!-- 3 Real-life Calculation Examples for Reader Transparency -->
    <div class="calc-examples-grid">
      <div class="calc-card">
        <div class="calc-card-title">
          <i class="fas fa-calculator" aria-hidden="true"></i>
          <span>Ví dụ 1: Trả trễ 4 ngày</span>
        </div>
        <div class="calc-formula">Độc giả mượn 2 quyển sách, trễ hẹn 4 ngày so với ngày hẹn trả:</div>
        <div class="calc-result">Tiền phạt: 4 ngày × 2 quyển × 2.000đ = <strong>16.000 VNĐ</strong></div>
      </div>

      <div class="calc-card">
        <div class="calc-card-title">
          <i class="fas fa-calculator" aria-hidden="true"></i>
          <span>Ví dụ 2: Sách bị rách mép nhẹ</span>
        </div>
        <div class="calc-formula">Sách "Dế Mèn Phiêu Lưu Ký" (giá bìa 50.000đ) bị rách góc trang (20%):</div>
        <div class="calc-result">Phí phục chế: 50.000đ × 20% = <strong>10.000 VNĐ</strong></div>
      </div>

      <div class="calc-card">
        <div class="calc-card-title">
          <i class="fas fa-calculator" aria-hidden="true"></i>
          <span>Ví dụ 3: Làm mất sách giáo trình</span>
        </div>
        <div class="calc-formula">Làm mất sách "Lập trình Web" (giá gốc 85.000đ, sách đã ngừng in):</div>
        <div class="calc-result">Đền bù sách ngừng in (200%): 85.000đ × 2 = <strong>170.000 VNĐ</strong></div>
      </div>
    </div>

    <!-- Notice & PDF Download Banner -->
    <div class="notice-banner">
      <div class="notice-left">
        <div class="notice-icon">
          <i class="fas fa-file-invoice-dollar" aria-hidden="true"></i>
        </div>
        <div>
          <div class="notice-title">Minh bạch tài chính & Xuất biên lai nộp phạt PDF</div>
          <div class="notice-desc">
            Khi nộp phạt hoặc bồi thường tại quầy, thủ thư sẽ cấp biên nhận hoặc bạn có thể tải file PDF biên lai nộp phạt ngay tại trang Lịch sử mượn.
          </div>
        </div>
      </div>
      <button class="btn-goto-history" @click="goToHistory">
        <i class="fas fa-clock-rotate-left me-2" aria-hidden="true"></i>
        <span>Xem lịch sử mượn & biên lai</span>
      </button>
    </div>
  </div>
</template>

<script>
import { inject } from 'vue';

export default {
  name: 'BorrowRules',
  setup() {
    const navigateToTab = inject('navigateToTab', null);

    const goToHistory = () => {
      if (navigateToTab) {
        navigateToTab('BorrowHistory');
      }
    };

    return {
      goToHistory,
    };
  },
};
</script>

<style scoped>
/* ── Google Fonts ── */
@import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap');

.borrow-rules-page {
  font-family: 'Plus Jakarta Sans', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
  color: #123328;
  max-width: 1360px;
  margin: 0 auto;
  padding: 1.5rem 1rem 3rem;
}

/* Page Header */
.page-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  flex-wrap: wrap;
  gap: 1rem;
  margin-bottom: 1.5rem;
}

.page-title {
  font-size: 1.65rem;
  font-weight: 800;
  color: #123328;
  display: flex;
  align-items: center;
  gap: 12px;
  letter-spacing: -0.5px;
  margin-bottom: 0.35rem;
}

.page-title::before {
  content: '';
  display: inline-block;
  width: 5px;
  height: 24px;
  background: #1e6b53;
  border-radius: 4px;
}

.page-sub {
  font-size: 0.92rem;
  color: #556c62;
  margin-left: 17px;
  line-height: 1.45;
}

.badge-rules-pill {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 8px 18px;
  background: rgba(30, 107, 83, 0.09);
  border: 1px solid rgba(30, 107, 83, 0.22);
  border-radius: 999px;
  color: #1e6b53;
  font-size: 0.85rem;
  font-weight: 700;
}

/* 3 Main Pillars Cards */
.pillars-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 1.25rem;
  margin-bottom: 1.5rem;
}

.pillar-card {
  background: #ffffff;
  border: 1px solid #e7e3d8;
  border-radius: 16px;
  padding: 1.35rem;
  box-shadow: 0 4px 16px rgba(18, 50, 38, 0.03);
  position: relative;
  overflow: hidden;
}

.pillar-card::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: 4px;
}

.pillar-card--late::before { background: #f59e0b; }
.pillar-card--damage::before { background: #f97316; }
.pillar-card--lost::before { background: #8b5cf6; }

.pillar-head {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 12px;
}

.pillar-icon {
  width: 42px;
  height: 42px;
  border-radius: 12px;
  display: grid;
  place-items: center;
  font-size: 1.15rem;
  flex-shrink: 0;
}

.pillar-card--late .pillar-icon { background: #fef3c7; color: #b45309; }
.pillar-card--damage .pillar-icon { background: #ffedd5; color: #c2410c; }
.pillar-card--lost .pillar-icon { background: #f3e8ff; color: #7e22ce; }

.pillar-title {
  font-size: 1rem;
  font-weight: 800;
  color: #123328;
  margin: 0;
}

.pillar-subtitle {
  font-size: 0.78rem;
  color: #6d867b;
  margin-top: 2px;
}

.pillar-rule-list {
  list-style: none;
  padding: 0;
  margin: 0;
  font-size: 0.82rem;
  color: #344f43;
  display: flex;
  flex-direction: column;
  gap: 8px;
  border-top: 1px solid #f1eee5;
  padding-top: 10px;
}

.pillar-rule-list li {
  display: flex;
  align-items: flex-start;
  gap: 8px;
  line-height: 1.45;
}

.pillar-rule-list li i {
  margin-top: 3px;
  font-size: 0.75rem;
  color: #1e6b53;
  flex-shrink: 0;
}

.pillar-rule-list strong {
  color: #123328;
}

/* Rules Table Card */
.rules-card {
  background: #ffffff;
  border: 1px solid #e7e3d8;
  border-radius: 18px;
  overflow: hidden;
  box-shadow: 0 4px 18px rgba(18, 50, 38, 0.04);
  margin-bottom: 1.5rem;
}

.rules-card-head {
  padding: 1.1rem 1.5rem;
  background: #faf8f2;
  border-bottom: 1px solid #eeebe2;
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex-wrap: wrap;
  gap: 0.5rem;
}

.rules-card-title {
  font-size: 1.02rem;
  font-weight: 800;
  color: #123328;
  display: flex;
  align-items: center;
  gap: 9px;
}

.rules-card-tag {
  font-size: 0.78rem;
  font-weight: 700;
  color: #1e6b53;
  background: rgba(30, 107, 83, 0.1);
  padding: 4px 12px;
  border-radius: 999px;
}

.rules-table {
  width: 100%;
  border-collapse: collapse;
  font-size: 0.85rem;
}

.rules-table th {
  background: #f4f1e8;
  padding: 12px 18px;
  text-align: left;
  font-weight: 700;
  color: #4a6157;
  font-size: 0.78rem;
  text-transform: uppercase;
  letter-spacing: 0.4px;
  border-bottom: 1px solid #e2ddd0;
}

.rules-table td {
  padding: 14px 18px;
  border-bottom: 1px solid #f1eee5;
  color: #244437;
  vertical-align: middle;
  line-height: 1.5;
}

.rules-table tr:last-child td {
  border-bottom: none;
}

.rules-table tr:hover {
  background: #fdfcf9;
}

.violation-pill {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  font-weight: 700;
  font-size: 0.82rem;
  padding: 5px 12px;
  border-radius: 8px;
}

.violation-pill--warning { background: #fef3c7; color: #b45309; }
.violation-pill--danger { background: #fee2e2; color: #b91c1c; }
.violation-pill--orange { background: #ffedd5; color: #c2410c; }
.violation-pill--purple { background: #f3e8ff; color: #7e22ce; }
.violation-pill--neutral { background: #f1f5f9; color: #475569; }

.time-badge {
  font-size: 0.8rem;
  color: #556c62;
  font-weight: 600;
  display: inline-flex;
  align-items: center;
  gap: 6px;
}

.sanction-main {
  font-weight: 700;
  color: #163e30;
}

.sanction-desc {
  font-size: 0.76rem;
  color: #688275;
  margin-top: 3px;
}

.account-badge {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 4px 10px;
  border-radius: 6px;
  font-size: 0.76rem;
  font-weight: 700;
}

.account-badge--lock-borrow { background: #fee2e2; color: #dc2626; }
.account-badge--lock-all { background: #7f1d1d; color: #ffffff; }
.account-badge--unlock-fee { background: #fef3c7; color: #92400e; }
.account-badge--unlock-comp { background: #f3e8ff; color: #6b21a8; }
.account-badge--warning { background: #ecfdf5; color: #047857; }

/* Calculation Examples Box */
.calc-examples-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 1.25rem;
  margin-bottom: 1.5rem;
}

.calc-card {
  background: #fbfaf6;
  border: 1px dashed #dcd6c8;
  border-radius: 14px;
  padding: 1rem 1.2rem;
}

.calc-card-title {
  font-size: 0.85rem;
  font-weight: 800;
  color: #1e6b53;
  margin-bottom: 6px;
  display: flex;
  align-items: center;
  gap: 7px;
}

.calc-formula {
  font-size: 0.8rem;
  color: #3b5449;
  line-height: 1.45;
}

.calc-result {
  margin-top: 6px;
  font-weight: 800;
  color: #123328;
  font-size: 0.86rem;
}

/* Notice Bottom Banner */
.notice-banner {
  background: linear-gradient(135deg, rgba(30, 107, 83, 0.08), rgba(22, 83, 64, 0.04));
  border: 1px solid rgba(30, 107, 83, 0.2);
  border-radius: 16px;
  padding: 1.1rem 1.5rem;
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 1.25rem;
}

.notice-left {
  display: flex;
  align-items: center;
  gap: 14px;
}

.notice-icon {
  width: 42px;
  height: 42px;
  border-radius: 12px;
  background: #1e6b53;
  color: #ffffff;
  display: grid;
  place-items: center;
  font-size: 1.15rem;
  flex-shrink: 0;
}

.notice-title {
  font-size: 0.92rem;
  font-weight: 800;
  color: #123328;
  margin-bottom: 2px;
}

.notice-desc {
  font-size: 0.8rem;
  color: #516a5f;
}

.btn-goto-history {
  background: #ffffff;
  border: 1.5px solid #1e6b53;
  color: #1e6b53;
  font-size: 0.82rem;
  font-weight: 700;
  padding: 9px 18px;
  border-radius: 10px;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  white-space: nowrap;
  transition: all 0.2s ease;
}

.btn-goto-history:hover {
  background: #1e6b53;
  color: #ffffff;
  box-shadow: 0 4px 12px rgba(30, 107, 83, 0.25);
}

/* Responsive */
@media (max-width: 992px) {
  .pillars-grid {
    grid-template-columns: 1fr;
  }
  .calc-examples-grid {
    grid-template-columns: 1fr;
  }
}

@media (max-width: 600px) {
  .page-title {
    font-size: 1.35rem;
  }
  .notice-banner {
    flex-direction: column;
    align-items: flex-start;
  }
  .btn-goto-history {
    width: 100%;
    justify-content: center;
  }
}
</style>
