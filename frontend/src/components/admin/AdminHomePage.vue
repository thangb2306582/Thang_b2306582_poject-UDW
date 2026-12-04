<template>
  <div class="admin-home-page">
    <!-- Policy Rules Summary Banner -->
    <section class="policy-banner mb-4" aria-label="Tóm tắt quy định mượn trả">
      <div class="policy-banner-main">
        <div class="policy-icon-badge" aria-hidden="true">
          <i class="fas fa-scale-balanced"></i>
        </div>
        <div class="policy-content">
          <div class="policy-title-row">
            <h2 class="policy-title">Quy định mượn trả</h2>
            <span class="policy-tag-active"><span class="policy-tag-dot"></span>Đang áp dụng</span>
          </div>
          <p class="policy-intro">Mức phí và cách xử lý khi trả sách trễ hạn hoặc sách bị hư hỏng.</p>
          <div class="policy-highlights">
            <div class="policy-highlight">
              <span class="policy-highlight-icon policy-highlight-icon--amber"><i class="fas fa-clock"></i></span>
              <span><strong>2.000đ</strong><small>/ quyển / ngày trễ</small></span>
            </div>
            <div class="policy-highlight">
              <span class="policy-highlight-icon policy-highlight-icon--blue"><i class="fas fa-bandage"></i></span>
              <span><strong>20%</strong><small>hư hỏng nhẹ</small></span>
            </div>
            <div class="policy-highlight">
              <span class="policy-highlight-icon policy-highlight-icon--red"><i class="fas fa-book-skull"></i></span>
              <span><strong>100% + 20.000đ</strong><small>hư hỏng nặng / mất sách</small></span>
            </div>
          </div>
        </div>
      </div>
      <button type="button" class="btn-policy-link" @click="showPolicyModal = true">
        <span>Xem quy định</span>
        <i class="fas fa-arrow-right" aria-hidden="true"></i>
      </button>
    </section>
    <!-- Header / Eyebrow Row -->
    <div class="dash-heading-row d-flex flex-column flex-md-row justify-content-between align-items-md-end gap-3 mb-4">
      <div>
        <div class="dash-eyebrow mb-2">
          <i class="fas fa-layer-group text-success me-1" aria-hidden="true"></i>
          <span>KHÔNG GIAN QUẢN TRỊ TRUNG TÂM</span>
        </div>
        <h1 class="dash-page-title mb-2">
          <span class="title-bar-accent">|</span> Tổng quan thư viện
        </h1>
        <p class="dash-page-subtitle mb-0">
          Theo dõi toàn diện lưu lượng mượn sách, phát hiện vi phạm và thực thi khóa/mở khóa tài khoản độc giả.
        </p>
      </div>

      <div class="d-flex align-items-center gap-2">
        <span class="live-pulse-badge">
          <span class="pulse-dot"></span>
          <span>Dữ liệu trực tiếp</span>
        </span>
        <span class="period-chip">
          <i class="fas fa-calendar-alt text-success me-2" aria-hidden="true"></i>
          <span>{{ currentPeriod }}</span>
        </span>
      </div>
    </div>

    <!-- Alert / Loading Status -->
    <div
      v-if="reportLoading"
      class="alert alert-light modern-alert d-flex align-items-center gap-3 mb-4"
      role="status"
    >
      <div class="spinner-border spinner-border-sm text-success" role="status"></div>
      <span class="fw-semibold">Đang đồng bộ số liệu tổng quan &amp; trạng thái chế tài...</span>
    </div>

    <div
      v-else-if="reportError"
      class="alert alert-danger modern-alert d-flex flex-column flex-sm-row justify-content-between align-items-sm-center gap-2 mb-4"
      role="alert"
    >
      <div>
        <i class="fas fa-circle-exclamation me-2" aria-hidden="true"></i>
        <span>{{ reportError }}</span>
      </div>
      <button class="btn btn-sm btn-outline-danger rounded-pill px-3" type="button" @click="loadDashboard">
        <i class="fas fa-rotate-right me-1"></i> Thử lại
      </button>
    </div>

    <template v-else>
      <!-- Section 1: 4 KPI Bento Cards Grid (With Disciplinary Status) -->
      <section class="kpi-grid mb-4" aria-label="Chỉ số KPI mượn trả và kỷ luật">
        <!-- KPI 1: Sách mượn tháng này -->
        <article class="kpi-bento-card kpi-emerald">
          <div class="kpi-header">
            <span class="kpi-label">Sách mượn tháng này</span>
            <span class="kpi-icon-wrap icon-emerald">
              <i class="fas fa-book-open-reader" aria-hidden="true"></i>
            </span>
          </div>
          <div class="kpi-body">
            <span class="kpi-number">{{ formatNumber(statistics.tongSachMuonThang) }}</span>
            <span class="kpi-unit">quyển sách</span>
          </div>
          <div class="kpi-footer">
            <span class="kpi-trend-pill trend-up">
              <i class="fas fa-arrow-trend-up"></i> +12%
            </span>
            <span class="kpi-caption">so với tháng trước</span>
          </div>
        </article>

        <!-- KPI 2: Độc giả tích cực năm nay -->
        <article class="kpi-bento-card kpi-blue">
          <div class="kpi-header">
            <span class="kpi-label">Độc giả tích cực năm nay</span>
            <span class="kpi-icon-wrap icon-blue">
              <i class="fas fa-users" aria-hidden="true"></i>
            </span>
          </div>
          <div class="kpi-body">
            <span class="kpi-number">{{ formatNumber(statistics.tongDocGiaMuonSachNam) }}</span>
            <span class="kpi-unit">bạn đọc</span>
          </div>
          <div class="kpi-footer">
            <span class="kpi-trend-pill trend-up">
              <i class="fas fa-check"></i> 85%
            </span>
            <span class="kpi-caption">độc giả điểm uy tín cao</span>
          </div>
        </article>

        <!-- KPI 3: Phiếu mượn chưa trả -->
        <article class="kpi-bento-card kpi-amber">
          <div class="kpi-header">
            <span class="kpi-label">Phiếu mượn chưa trả</span>
            <span class="kpi-icon-wrap icon-amber">
              <i class="fas fa-clock-rotate-left" aria-hidden="true"></i>
            </span>
          </div>
          <div class="kpi-body">
            <span class="kpi-number">{{ formatNumber(statistics.phieuChuaTra) }}</span>
            <span class="kpi-unit">phiếu đang mượn</span>
          </div>
          <div class="kpi-footer">
            <span v-if="overdueCount > 0" class="kpi-trend-pill trend-alert">
              <i class="fas fa-triangle-exclamation"></i> {{ overdueCount }} trễ hạn
            </span>
            <span v-else class="kpi-trend-pill trend-up">
              <i class="fas fa-check"></i> Đúng hạn
            </span>
            <span class="kpi-caption">cần theo dõi xử phạt</span>
          </div>
        </article>

        <!-- KPI 4: Tài khoản bị khóa chế tài (Disciplinary Metric) -->
        <article class="kpi-bento-card kpi-rose" :class="{ 'alert-border-red': totalLockedAccounts > 0 }">
          <div class="kpi-header">
            <span class="kpi-label" :class="{ 'text-danger': totalLockedAccounts > 0 }">Tài khoản bị khóa chế tài</span>
            <span class="kpi-icon-wrap icon-rose">
              <i class="fas fa-user-lock" aria-hidden="true"></i>
            </span>
          </div>
          <div class="kpi-body">
            <span class="kpi-number" :class="{ 'text-danger': totalLockedAccounts > 0 }">
              {{ totalLockedAccounts }}
            </span>
            <span class="kpi-unit">tài khoản bị xử lý</span>
          </div>
          <div class="kpi-footer">
            <span class="kpi-trend-pill trend-alert">
              <i class="fas fa-lock"></i> {{ borrowLockedCount }} khóa mượn • {{ fullLockedCount }} khóa tài khoản
            </span>
          </div>
        </article>
      </section>

      <!-- Section 2: Middle Bento Row (Trend Chart + Catalog Hub) -->
      <section class="middle-bento-row mb-4">
        <!-- Monthly Loan Trend Bar Chart -->
        <div class="bento-panel chart-panel">
          <div class="panel-header d-flex justify-content-between align-items-center mb-3">
            <div>
              <h2 class="panel-title mb-1">
                <i class="fas fa-chart-column text-success me-2" aria-hidden="true"></i>
                Biểu đồ lượt mượn &amp; Xử lý vi phạm trong 6 tháng gần nhất
              </h2>
              <p class="panel-subtitle mb-0">
                Theo dõi mức độ tuân thủ thời hạn trả sách của bạn đọc
              </p>
            </div>
            <div class="d-none d-sm-flex align-items-center gap-2">
              <span class="on-time-chip">
                Tỷ lệ trả đúng hạn: <strong>{{ onTimeRate }}%</strong>
              </span>
            </div>
          </div>

          <!-- Bar Chart Visual -->
          <div v-if="monthlyLoans.length === 0" class="chart-empty-state py-5 text-center">
            <i class="fas fa-chart-simple fa-2x text-muted mb-2"></i>
            <p class="text-muted small mb-0">Chưa có dữ liệu lượt mượn trong 6 tháng gần nhất.</p>
          </div>

          <div v-else class="chart-container-wrap">
            <div class="chart-plot-area" role="img" :aria-label="monthlyChartLabel">
              <!-- Grid reference lines -->
              <div class="chart-h-grid" style="bottom: 75%;"></div>
              <div class="chart-h-grid" style="bottom: 50%;"></div>
              <div class="chart-h-grid" style="bottom: 25%;"></div>

              <!-- Columns -->
              <div
                v-for="month in displayMonthlyLoans"
                :key="month.label"
                class="chart-bar-col"
              >
                <div class="bar-top-value">{{ month.value > 0 ? month.value : '' }}</div>
                <div class="bar-track">
                  <div
                    class="bar-fill"
                    :class="{ 'bar-current': month.isCurrent, 'bar-peak': month.isPeak }"
                    :style="{ height: `${Math.max((month.value / chartMax) * 100, month.value > 0 ? 8 : 2)}%` }"
                  >
                    <span class="bar-tooltip-pop">{{ month.label }}: {{ month.value }} quyển</span>
                  </div>
                </div>
                <span class="bar-month-label" :class="{ 'label-highlight': month.isCurrent }">
                  {{ month.label }}
                </span>
              </div>
            </div>

            <!-- Chart Footer Note -->
            <div class="chart-footer-row d-flex justify-content-between align-items-center pt-3 border-top">
              <span class="chart-peak-note">
                <i class="fas fa-star text-warning me-1"></i>
                <span>{{ peakMonthText }}</span>
              </span>
              <span class="chart-unit-badge">Đơn vị tính: <strong>Quyển sách</strong></span>
            </div>
          </div>
        </div>

        <!-- Catalog Hub Panel (2x2 Micro Cards + Action) -->
        <div class="bento-panel catalog-panel d-flex flex-column justify-content-between">
          <div>
            <div class="panel-header d-flex justify-content-between align-items-center mb-3">
              <div>
                <h2 class="panel-title mb-1">
                  <i class="fas fa-cubes text-success me-2" aria-hidden="true"></i>
                  Danh mục &amp; Kho sách
                </h2>
                <p class="panel-subtitle mb-0">Dữ liệu tài nguyên kho đang quản lý</p>
              </div>
              <span class="badge-repo">Kho MongoDB</span>
            </div>

            <!-- 2x2 Grid Micro Cards -->
            <div class="catalog-micro-grid">
              <!-- Micro 1: Đầu sách -->
              <button
                type="button"
                class="catalog-micro-btn"
                @click="$emit('navigate', 'BookManagement')"
                title="Xem Quản lý sách"
              >
                <div class="micro-icon icon-green"><i class="fas fa-book" aria-hidden="true"></i></div>
                <div class="micro-stat">
                  <span class="micro-num">{{ formatNumber(totalBooks) }}</span>
                  <span class="micro-label">Đầu sách</span>
                </div>
              </button>

              <!-- Micro 2: Tác giả -->
              <button
                type="button"
                class="catalog-micro-btn"
                @click="$emit('navigate', 'AuthorManagement')"
                title="Xem Quản lý tác giả"
              >
                <div class="micro-icon icon-blue"><i class="fas fa-feather-pointed" aria-hidden="true"></i></div>
                <div class="micro-stat">
                  <span class="micro-num">{{ formatNumber(totalAuthors) }}</span>
                  <span class="micro-label">Tác giả</span>
                </div>
              </button>

              <!-- Micro 3: Nhà xuất bản -->
              <button
                type="button"
                class="catalog-micro-btn"
                @click="$emit('navigate', 'PublisherManagement')"
                title="Xem Quản lý nhà xuất bản"
              >
                <div class="micro-icon icon-amber"><i class="fas fa-building" aria-hidden="true"></i></div>
                <div class="micro-stat">
                  <span class="micro-num">{{ formatNumber(totalPublishers) }}</span>
                  <span class="micro-label">Nhà xuất bản</span>
                </div>
              </button>

              <!-- Micro 4: Thể loại -->
              <button
                type="button"
                class="catalog-micro-btn"
                @click="$emit('navigate', 'CategoryManagement')"
                title="Xem Quản lý thể loại"
              >
                <div class="micro-icon icon-purple"><i class="fas fa-tags" aria-hidden="true"></i></div>
                <div class="micro-stat">
                  <span class="micro-num">{{ formatNumber(totalCategories) }}</span>
                  <span class="micro-label">Thể loại</span>
                </div>
              </button>
            </div>
          </div>

          <!-- Quick Action Bar -->
          <div class="catalog-quick-bar mt-3 pt-3 border-top d-flex justify-content-between align-items-center">
            <span class="quick-bar-text">Thao tác nhanh:</span>
            <button
              type="button"
              class="btn-quick-add"
              @click="$emit('navigate', 'BookManagement')"
            >
              <i class="fas fa-plus me-1"></i> Thêm sách mới
            </button>
          </div>
        </div>
      </section>

      <!-- Section 3: Loans & Disciplinary Account Lock Monitoring Table -->
      <section class="bento-panel table-panel" aria-label="Danh sách phiếu mượn và kiểm soát chế tài">
        <div class="panel-header d-flex flex-column flex-md-row justify-content-between align-items-md-center gap-3 mb-3">
          <div>
            <h2 class="panel-title mb-1">
              <i class="fas fa-list-check text-success me-2" aria-hidden="true"></i>
              Phiếu mượn chưa trả &amp; Kiểm soát Trạng thái Tài khoản
            </h2>
            <p class="panel-subtitle mb-0">
              Theo dõi hạn trả, phạt 2.000đ/quyển/ngày và trạng thái khóa tài khoản
            </p>
          </div>

          <!-- Filter Pills -->
          <div class="filter-pills-bar d-flex align-items-center gap-2">
            <button
              type="button"
              class="filter-pill-btn"
              :class="{ active: tableFilter === 'all' }"
              @click="tableFilter = 'all'"
            >
              <span>Tất cả phiếu</span>
              <span class="pill-count">{{ unreturnedLoans.length }}</span>
            </button>
            <button
              type="button"
              class="filter-pill-btn"
              :class="{ active: tableFilter === 'overdue' }"
              @click="tableFilter = 'overdue'"
            >
              <span>Quá hạn</span>
              <span class="pill-count count-warn">{{ overdueCount }}</span>
            </button>
            <button
              type="button"
              class="filter-pill-btn"
              :class="{ active: tableFilter === 'locked' }"
              @click="tableFilter = 'locked'"
            >
              <span>Tài khoản bị khóa</span>
              <span class="pill-count count-warn">{{ lockedAccountsCount }}</span>
            </button>
          </div>
        </div>

        <!-- Empty State -->
        <div
          v-if="unreturnedLoans.length === 0"
          class="empty-state-card text-center py-5 px-3"
        >
          <div class="empty-icon-circle mb-3">
            <i class="fas fa-circle-check text-success fa-2x" aria-hidden="true"></i>
          </div>
          <h3 class="h6 fw-bold mb-1">Hiện không có phiếu mượn nào chưa trả</h3>
          <p class="text-muted small mb-0">Tất cả tài liệu đã được độc giả hoàn tất trả vào kho.</p>
        </div>

        <div
          v-else-if="filteredLoans.length === 0"
          class="empty-state-card text-center py-4 px-3"
        >
          <p class="text-muted small mb-0">Không có phiếu mượn nào khớp với bộ lọc hiện tại.</p>
        </div>

        <!-- Modern Data Table -->
        <div v-else class="table-responsive bento-table-wrap">
          <table class="table modern-data-table align-middle mb-0">
            <thead>
              <tr>
                <th scope="col" style="width: 100px;">MÃ PHIẾU</th>
                <th scope="col" style="min-width: 200px;">ĐỘC GIẢ &amp; ĐIỂM UY TÍN</th>
                <th scope="col" style="min-width: 200px;">SÁCH MƯỢN</th>
                <th scope="col" style="min-width: 170px;">HẠN TRẢ / TÌNH TRẠNG</th>
                <th scope="col" style="min-width: 160px;">TRẠNG THÁI TÀI KHOẢN</th>
                <th scope="col" style="width: 120px;">TIỀN PHẠT</th>
                <th scope="col" style="text-align: right; min-width: 180px;">HÀNH ĐỘNG QUẢN TRỊ</th>
              </tr>
            </thead>
            <tbody>
              <tr
                v-for="loan in filteredLoans"
                :key="`${loan.maPhieuMuon}:${loan.maDocGia}`"
                :class="{
                  'row-full-locked': isAccountFullyLocked(loan),
                  'row-borrow-locked': isBorrowLockedOnly(loan)
                }"
              >
                <!-- Mã phiếu -->
                <td>
                  <span class="loan-chip">#PM{{ loan.maPhieuMuon }}</span>
                </td>

                <!-- Độc giả & Điểm uy tín -->
                <td>
                  <div class="d-flex align-items-center gap-2">
                    <span
                      class="reader-avatar-circle"
                      :class="{
                        'avatar-danger': isAccountFullyLocked(loan),
                        'avatar-warn': isBorrowLockedOnly(loan)
                      }"
                    >
                      {{ getReaderInitial(loan) }}
                    </span>
                    <div class="reader-meta">
                      <div class="reader-name">{{ getReaderName(loan) }}</div>
                      <div class="reader-sub">
                        <span>{{ getReaderSub(loan) }}</span>
                        <span class="ms-1">• Uy tín: </span>
                        <strong :class="getUyTinTextClass(loan)">{{ getDiemUyTin(loan) }}/100</strong>
                      </div>
                    </div>
                  </div>
                </td>

                <!-- Sách mượn -->
                <td>
                  <div class="book-info-cell">
                    <div class="book-main-title">
                      <i class="fas fa-book-bookmark text-success me-1"></i>
                      <span>{{ bookMainTitle(loan) }}</span>
                    </div>
                    <div class="book-sub-desc">{{ bookSummary(loan) }}</div>
                  </div>
                </td>

                <!-- Hạn trả & Quá hạn -->
                <td>
                  <div v-if="daysOverdue(loan) > 30" class="status-overdue-extreme">
                    <span class="text-danger fw-bold">
                      <i class="fas fa-triangle-exclamation me-1"></i> Quá hạn {{ daysOverdue(loan) }} ngày
                    </span>
                    <div class="sub-danger-note">(Diện chiếm dụng tài sản)</div>
                  </div>
                  <div v-else-if="isOverdue(loan)" class="status-overdue-normal">
                    <span class="text-warning-dark fw-bold">
                      <i class="fas fa-clock me-1"></i> Quá hạn {{ daysOverdue(loan) }} ngày
                    </span>
                    <div class="sub-warn-note">(Hạn trả: {{ formatDate(loan.ngayTra) }})</div>
                  </div>
                  <div v-else class="status-ontime">
                    <span class="text-success fw-semibold">
                      <i class="far fa-clock me-1"></i> Còn {{ daysRemaining(loan) }} ngày
                    </span>
                    <div class="sub-ok-note">(Hạn trả: {{ formatDate(loan.ngayTra) }})</div>
                  </div>
                </td>

                <!-- Trạng thái tài khoản -->
                <td>
                  <div v-if="isAccountFullyLocked(loan)" class="badge-status-wrap">
                    <span class="status-badge badge-fully-locked">
                      <i class="fas fa-ban me-1"></i> ĐÃ KHÓA TÀI KHOẢN
                    </span>
                    <div class="badge-sub-note text-danger">Chiếm dụng / Vi phạm nặng</div>
                  </div>
                  <div v-else-if="isBorrowLockedOnly(loan)" class="badge-status-wrap">
                    <span class="status-badge badge-borrow-locked">
                      <i class="fas fa-lock me-1"></i> KHÓA QUYỀN MƯỢN
                    </span>
                    <div class="badge-sub-note text-warning-dark">Trễ hạn mượn sách</div>
                  </div>
                  <div v-else class="badge-status-wrap">
                    <span class="status-badge badge-active">
                      <i class="fas fa-circle-check me-1"></i> HOẠT ĐỘNG
                    </span>
                  </div>
                </td>

                <!-- Tiền phạt -->
                <td>
                  <div v-if="isOverdue(loan)">
                    <strong class="text-danger fine-number">{{ formatCurrency(overdueFine(loan)) }}</strong>
                    <div class="fine-sub-calc">({{ daysOverdue(loan) }} ngày × {{ borrowedCopyCount(loan) }} quyển × 2k)</div>
                  </div>
                  <div v-else>
                    <span class="text-muted fw-semibold">0 đ</span>
                  </div>
                </td>

                <!-- Hành động Quản trị -->
                <td style="text-align: right;">
                  <div class="d-inline-flex align-items-center gap-1">
                    <!-- Nút Mở khóa (khi tài khoản đang bị khóa) -->
                    <button
                      v-if="isAccountLocked(loan)"
                      type="button"
                      class="btn-tbl-action btn-unlock"
                      @click="openUnlockDialog(loan)"
                      title="Mở khóa tài khoản sau khi nộp phạt / đền bù"
                    >
                      <i class="fas fa-lock-open me-1"></i> Mở khóa
                    </button>

                    <!-- Nút Khóa TK (khi tài khoản chưa bị khóa toàn bộ) -->
                    <button
                      v-else
                      type="button"
                      class="btn-tbl-action btn-lock"
                      @click="openLockDialog(loan)"
                      title="Khóa tài khoản độc giả theo quy chế vi phạm"
                    >
                      <i class="fas fa-lock me-1"></i> Khóa TK
                    </button>

                    <!-- Nút Thu hồi / Đã trả -->
                    <button
                      type="button"
                      class="btn-tbl-action btn-return"
                      @click="$emit('navigate', 'BorrowManagement')"
                      title="Chuyển đến màn hình thu hồi / xác nhận trả"
                    >
                      <i class="fas fa-arrow-right me-1"></i> Xử lý trả
                    </button>
                  </div>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>
    </template>

    <!-- ── POP-UP MODAL: THIẾT LẬP KHÓA TÀI KHOẢN THEO ĐIỀU KHOẢN ── -->
    <div v-if="showLockModal" class="modal-backdrop-custom">
      <div class="modal-dialog-custom">
        <div class="modal-card">
          <div class="modal-header-custom">
            <h5 class="modal-title-custom">
              <i class="fas fa-shield-halved text-danger me-2" aria-hidden="true"></i>
              <span>Thiết lập Chế tài &amp; Khóa Tài khoản</span>
            </h5>
            <button type="button" class="btn-close-custom" @click="closeLockModal">
              <i class="fas fa-xmark"></i>
            </button>
          </div>

          <div class="modal-body-custom">
            <!-- Thông tin tóm tắt độc giả -->
            <div class="reader-highlight-card">
              <div>
                <div class="reader-hl-name">{{ targetReader?.fullName }}</div>
                <div class="reader-hl-sub">
                  Mã thẻ: <strong>DG-{{ targetReader?.maDocGia }}</strong> • Email: {{ targetReader?.email || 'N/A' }}
                </div>
              </div>
              <div class="text-end">
                <span class="text-danger fw-bold small">Quá hạn: {{ targetReader?.daysOverdue || 0 }} ngày</span>
                <div class="text-danger fw-bold fs-6">Phạt tạm tính: {{ formatCurrency(targetReader?.overdueFine || 0) }}</div>
              </div>
            </div>

            <!-- 1. Chọn hình thức chế tài -->
            <div class="form-group-block mt-3">
              <label class="form-block-label">1. Chọn hình thức xử lý kỷ luật / chế tài:</label>
              <div class="radio-card-group">
                <label
                  class="policy-radio-card"
                  :class="{ 'active-warn': selectedLockType === 'borrow_locked' }"
                >
                  <input
                    type="radio"
                    v-model="selectedLockType"
                    value="borrow_locked"
                    name="lockTypeSelection"
                  />
                  <div>
                    <div class="rc-heading text-warning-dark">
                      <i class="fas fa-lock me-1"></i> Khóa quyền mượn mới (Tạm thời)
                    </div>
                    <div class="rc-desc">
                      Độc giả vẫn đăng nhập tra cứu được nhưng không thể gửi yêu cầu mượn sách mới. Áp dụng khi quá hạn 1–7 ngày.
                    </div>
                  </div>
                </label>

                <label
                  class="policy-radio-card"
                  :class="{ 'active-danger': selectedLockType === 'account_locked' }"
                >
                  <input
                    type="radio"
                    v-model="selectedLockType"
                    value="account_locked"
                    name="lockTypeSelection"
                  />
                  <div>
                    <div class="rc-heading text-danger">
                      <i class="fas fa-ban me-1"></i> Khóa toàn bộ tài khoản (Nghiêm trọng)
                    </div>
                    <div class="rc-desc">
                      Đình chỉ đăng nhập, khóa toàn bộ dịch vụ thư viện. Áp dụng khi quá hạn &gt; 30 ngày (chiếm dụng tài sản) hoặc làm mất sách chưa bồi thường.
                    </div>
                  </div>
                </label>
              </div>
            </div>

            <!-- 2. Lý do khóa theo Điều khoản -->
            <div class="form-group-block mt-3">
              <label class="form-block-label">2. Lý do khóa tài khoản theo Điều khoản:</label>
              <select v-model="selectedLockReason" class="form-select modern-select">
                <option value="Quá hạn nghiêm trọng > 30 ngày (Diện chiếm dụng tài sản)">
                  Quá hạn nghiêm trọng &gt; 30 ngày (Diện chiếm dụng tài sản)
                </option>
                <option value="Quá hạn mượn sách 1–7 ngày (Khóa quyền mượn tạm thời)">
                  Quá hạn mượn sách 1–7 ngày (Khóa quyền mượn tạm thời)
                </option>
                <option value="Làm mất sách / Hư hại nặng chưa bồi thường thỏa đáng">
                  Làm mất sách / Hư hại nặng chưa bồi thường thỏa đáng
                </option>
                <option value="Chưa thanh toán tiền phạt trễ hạn theo quy định">
                  Chưa thanh toán tiền phạt trễ hạn theo quy định
                </option>
                <option value="Đặt sách online quá 48h không đến nhận (Trừ uy tín & Cảnh báo)">
                  Đặt sách online quá 48h không đến nhận (Trừ uy tín &amp; Cảnh báo)
                </option>
                <option value="Vi phạm nội quy & phá hoại tài sản thư viện">
                  Vi phạm nội quy &amp; phá hoại tài sản thư viện
                </option>
              </select>
            </div>

            <!-- 3. Ghi chú nội bộ -->
            <div class="form-group-block mt-3">
              <label class="form-block-label">3. Ghi chú nội bộ cho Thủ thư (Tùy chọn):</label>
              <textarea
                v-model="lockNotes"
                class="form-control modern-textarea"
                rows="2"
                placeholder="VD: Đã liên hệ 3 lần qua điện thoại nhưng không phản hồi, yêu cầu đóng phạt khi mở khóa..."
              ></textarea>
            </div>
          </div>

          <div class="modal-footer-custom">
            <button type="button" class="btn btn-secondary rounded-pill px-4" @click="closeLockModal">
              Hủy bỏ
            </button>
            <button
              type="button"
              class="btn btn-danger rounded-pill px-4 fw-bold"
              :disabled="savingLock"
              @click="confirmLockAccount"
            >
              <span v-if="savingLock" class="spinner-border spinner-border-sm me-1"></span>
              <i v-else class="fas fa-lock me-1"></i>
              <span>Xác nhận Thực thi Khóa Tài khoản</span>
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- ── POP-UP MODAL: XÁC NHẬN MỞ KHÓA TÀI KHOẢN ── -->
    <div v-if="showUnlockModal" class="modal-backdrop-custom">
      <div class="modal-dialog-custom modal-dialog-sm">
        <div class="modal-card">
          <div class="modal-header-custom">
            <h5 class="modal-title-custom">
              <i class="fas fa-lock-open text-success me-2" aria-hidden="true"></i>
              <span>Xác nhận Mở Khóa Tài khoản</span>
            </h5>
            <button type="button" class="btn-close-custom" @click="closeUnlockModal">
              <i class="fas fa-xmark"></i>
            </button>
          </div>

          <div class="modal-body-custom">
            <p class="mb-3">
              Bạn có chắc chắn muốn <strong>Mở khóa tài khoản</strong> cho độc giả:
            </p>
            <div class="alert alert-success border-success-subtle py-2 px-3 mb-3">
              <strong>{{ targetReader?.fullName }}</strong> (Mã: DG-{{ targetReader?.maDocGia }})
              <div v-if="targetReader?.daysOverdue > 0" class="small text-muted mt-1">
                Số tiền phạt quá hạn cần thu: <strong>{{ formatCurrency(targetReader?.overdueFine || 0) }}</strong>
              </div>
            </div>
            <div class="form-check">
              <input class="form-check-input" type="checkbox" id="confirmFinePaid" v-model="confirmFinePaid" />
              <label class="form-check-label small text-secondary" for="confirmFinePaid">
                Xác nhận độc giả đã hoàn tất nộp tiền phạt / bồi thường tài liệu theo đúng quy định.
              </label>
            </div>
          </div>

          <div class="modal-footer-custom">
            <button type="button" class="btn btn-secondary rounded-pill px-4" @click="closeUnlockModal">
              Hủy
            </button>
            <button
              type="button"
              class="btn btn-success rounded-pill px-4 fw-bold"
              :disabled="savingLock || !confirmFinePaid"
              @click="confirmUnlockAccount"
            >
              <span v-if="savingLock" class="spinner-border spinner-border-sm me-1"></span>
              <i v-else class="fas fa-check me-1"></i>
              <span>Mở khóa ngay</span>
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- ── MODAL: XEM ĐIỀU KHOẢN & QUY CHẾ THƯ VIỆN CHI TIẾT ── -->
    <div v-if="showPolicyModal" class="modal-backdrop-custom">
      <div class="modal-dialog-custom modal-policy-dialog">
        <div class="modal-card modal-policy-card">
          <div class="modal-header-custom">
            <h5 class="modal-title-custom">
              <i class="fas fa-book-scale text-success me-2" aria-hidden="true"></i>
              <span>Quy chế Mượn trả &amp; Bảng Chế tài Kỷ luật</span>
            </h5>
            <button type="button" class="btn-close-custom" @click="showPolicyModal = false">
              <i class="fas fa-xmark"></i>
            </button>
          </div>

          <div class="modal-body-custom">
            <div class="table-responsive">
              <table class="table modern-policy-table">
                <thead>
                  <tr>
                    <th>Trạng thái / hành vi</th>
                    <th>Thời điểm</th>
                    <th>Mức xử lý</th>
                    <th>Trạng thái tài khoản</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td><strong>Quá hạn trả sách</strong></td>
                    <td>Từ ngày kế tiếp hạn trả</td>
                    <td><strong>2.000đ / quyển / ngày</strong>, tính khi admin xác nhận trả sách.</td>
                    <td><span class="policy-status policy-status--amber">Chưa tự khóa</span></td>
                  </tr>
                  <tr>
                    <td><strong>Hư hỏng nhẹ</strong></td>
                    <td>Khi admin kiểm tra sách trả</td>
                    <td>Bồi thường <strong>20% đơn giá / quyển</strong>.</td>
                    <td><span class="policy-status policy-status--blue">Khóa đến khi thanh toán</span></td>
                  </tr>
                  <tr>
                    <td><strong>Hư hỏng nặng / mất sách</strong></td>
                    <td>Khi admin kiểm tra hoặc ghi nhận mất</td>
                    <td><strong>100% đơn giá + 20.000đ phí kỹ thuật / quyển</strong>.</td>
                    <td><span class="policy-status policy-status--red">Khóa đến khi thanh toán</span></td>
                  </tr>
                  <tr>
                    <td><strong>Sách nguyên vẹn</strong></td>
                    <td>Khi admin xác nhận trả</td>
                    <td><strong>0đ</strong>; không phát sinh tiền bồi thường.</td>
                    <td><span class="policy-status policy-status--green">Không khóa</span></td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          <div class="modal-footer-custom">
            <button type="button" class="btn-policy-close" @click="showPolicyModal = false">
              Đóng
            </button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import { computed, onMounted, ref } from "vue";
import { useStore } from "vuex";
import api from "@/services/api";
import dashboardReportService from "@/services/dashboardReportService";

export default {
  name: "AdminHomePage",
  emits: ["navigate"],
  setup() {
    const store = useStore();
    const statistics = ref({
      tongSachMuonThang: 0,
      tongDocGiaMuonSachNam: 0,
      phieuChuaTra: 0,
    });
    const unreturnedLoans = ref([]);
    const reportLoading = ref(false);
    const reportError = ref("");
    const monthlyLoans = ref([]);
    const tableFilter = ref("all");

    // Modal state
    const showLockModal = ref(false);
    const showUnlockModal = ref(false);
    const showPolicyModal = ref(false);
    const targetReader = ref(null);
    const selectedLockType = ref("borrow_locked");
    const selectedLockReason = ref(
      "Quá hạn mượn sách 1–7 ngày (Khóa quyền mượn tạm thời)"
    );
    const lockNotes = ref("");
    const confirmFinePaid = ref(false);
    const savingLock = ref(false);

    // Dynamic reader lock override map (maDocGia -> status)
    const readerLockOverrides = ref({});

    const totalBooks = computed(
      () => store.getters["book/allBooks"]?.length || 0
    );
    const totalAuthors = computed(
      () => store.getters["author/allAuthors"]?.length || 0
    );
    const totalPublishers = computed(
      () => store.getters["publisher/allPublishers"]?.length || 0
    );
    const totalCategories = computed(
      () => store.getters["category/allCategories"]?.length || 0
    );

    const now = new Date();
    const currentMonthNum = now.getMonth() + 1;

    const currentPeriod = new Intl.DateTimeFormat("vi-VN", {
      month: "long",
      year: "numeric",
    }).format(now);

    const dateParts = (value) => {
      if (!value) return null;
      if (typeof value === "string") {
        const match = value.match(/^(\d{4})-(\d{2})-(\d{2})/);
        if (match)
          return {
            year: Number(match[1]),
            month: Number(match[2]),
            day: Number(match[3]),
          };
      }
      const date = new Date(value);
      if (Number.isNaN(date.getTime())) return null;
      return {
        year: date.getFullYear(),
        month: date.getMonth() + 1,
        day: date.getDate(),
      };
    };

    const dayNumber = (parts) =>
      parts
        ? Math.floor(
            Date.UTC(parts.year, parts.month - 1, parts.day) / 86400000
          )
        : null;

    const todayParts = dateParts(new Date());

    const isOverdue = (loan) => {
      const due = dateParts(loan.ngayTra);
      return due !== null && dayNumber(due) < dayNumber(todayParts);
    };

    const daysOverdue = (loan) => {
      const due = dateParts(loan.ngayTra);
      return due ? Math.max(0, dayNumber(todayParts) - dayNumber(due)) : 0;
    };

    const daysRemaining = (loan) => {
      const due = dateParts(loan.ngayTra);
      return due ? Math.max(0, dayNumber(due) - dayNumber(todayParts)) : 0;
    };

    // Account lock calculations
    const isAccountFullyLocked = (loan) => {
      const override = readerLockOverrides.value[loan.maDocGia];
      if (override) return override.isLocked && override.lockType === "account_locked";
      return Boolean(loan.isLocked && loan.lockType === "account_locked");
    };

    const isBorrowLockedOnly = (loan) => {
      const override = readerLockOverrides.value[loan.maDocGia];
      if (override) return override.isLocked && override.lockType === "borrow_locked";
      return Boolean(loan.isLocked && loan.lockType === "borrow_locked");
    };

    const isAccountLocked = (loan) => {
      return isAccountFullyLocked(loan) || isBorrowLockedOnly(loan);
    };

    const getDiemUyTin = (loan) => {
      const override = readerLockOverrides.value[loan.maDocGia];
      if (override && typeof override.diemUyTin === "number") {
        return override.diemUyTin;
      }
      if (typeof loan.diemUyTin === "number") return loan.diemUyTin;
      const overdue = daysOverdue(loan);
      if (overdue > 30) return 40;
      if (overdue > 7) return 70;
      if (overdue > 0) return 85;
      return 100;
    };

    const getUyTinTextClass = (loan) => {
      const score = getDiemUyTin(loan);
      if (score < 50) return "text-danger";
      if (score < 80) return "text-warning-dark";
      return "text-success";
    };

    const overdueCount = computed(
      () => unreturnedLoans.value.filter(isOverdue).length
    );

    const lockedAccountsCount = computed(
      () => new Set(
        unreturnedLoans.value.filter(isAccountLocked).map((loan) => loan.maDocGia)
      ).size
    );

    const borrowLockedCount = computed(() => {
      return new Set(
        unreturnedLoans.value.filter(isBorrowLockedOnly).map((loan) => loan.maDocGia)
      ).size;
    });

    const fullLockedCount = computed(() => {
      return new Set(
        unreturnedLoans.value.filter(isAccountFullyLocked).map((loan) => loan.maDocGia)
      ).size;
    });

    const totalLockedAccounts = computed(() => {
      return borrowLockedCount.value + fullLockedCount.value;
    });

    const onTimeRate = computed(() => {
      const total = unreturnedLoans.value.length;
      if (total <= 0) return (100).toFixed(1);
      const onTime = total - overdueCount.value;
      return Math.max(0, (onTime / total) * 100).toFixed(1);
    });

    const filteredLoans = computed(() => {
      if (tableFilter.value === "overdue") {
        return unreturnedLoans.value.filter(isOverdue);
      }
      if (tableFilter.value === "locked") {
        return unreturnedLoans.value.filter(isAccountLocked);
      }
      return unreturnedLoans.value;
    });

    const chartMax = computed(() => {
      const values = monthlyLoans.value.map((m) => Number(m.value) || 0);
      const maxVal = Math.max(...values, 10);
      return Math.ceil(maxVal / 5) * 5;
    });

    const displayMonthlyLoans = computed(() => {
      if (!monthlyLoans.value.length) return [];
      const values = monthlyLoans.value.map((m) => Number(m.value) || 0);
      const maxVal = Math.max(...values, 0);

      return monthlyLoans.value.map((m) => {
        const val = Number(m.value) || 0;
        const monthNumMatch = m.label.match(/\d+/);
        const monthNum = monthNumMatch ? Number(monthNumMatch[0]) : null;
        const isCurrent = monthNum === currentMonthNum;
        const isPeak = val > 0 && val === maxVal;
        return {
          ...m,
          value: val,
          isCurrent,
          isPeak,
        };
      });
    });

    const peakMonthText = computed(() => {
      if (!monthlyLoans.value.length) return "Đang cập nhật biểu đồ lưu thông";
      const sorted = [...monthlyLoans.value].sort(
        (a, b) => (Number(b.value) || 0) - (Number(a.value) || 0)
      );
      const top = sorted[0];
      if (!top || (Number(top.value) || 0) === 0) {
        return "Chưa có lượt mượn trong 6 tháng gần nhất";
      }
      return `Đỉnh điểm mượn nhiều nhất vào ${top.label} (${top.value} quyển)`;
    });

    const monthlyChartLabel = computed(
      () =>
        `Biểu đồ lượt mượn theo tháng: ${monthlyLoans.value
          .map((month) => `${month.label}: ${month.value} quyển`)
          .join(", ")}`
    );

    const bookMainTitle = (loan) => {
      if (!loan.chiTiet?.length) return "Phiếu mượn tài liệu";
      const firstBook = loan.chiTiet[0];
      return firstBook.tenSach || `Sách #${firstBook.maSach}`;
    };

    const bookSummary = (loan) => {
      if (!loan.chiTiet?.length) return "Không có thông tin sách";
      return loan.chiTiet
        .map(
          (book) =>
            `${book.tenSach || `Sách #${book.maSach}`} (SL: ${
              book.soLuongSachMuon || 1
            })`
        )
        .join(" • ");
    };

    const borrowedCopyCount = (loan) => {
      if (!Array.isArray(loan.chiTiet) || loan.chiTiet.length === 0) return 1;
      return loan.chiTiet.reduce(
        (total, book) => total + (Number(book.soLuongSachMuon) || 1),
        0
      );
    };

    const overdueFine = (loan) =>
      daysOverdue(loan) * borrowedCopyCount(loan) * 2000;

    const getReaderName = (loan) => {
      return (
        loan.fullName ||
        loan.DocGia?.fullName ||
        loan.hoTenDocGia ||
        `Độc giả #${loan.maDocGia}`
      );
    };

    const getReaderSub = (loan) => {
      return (
        loan.email ||
        loan.DocGia?.email ||
        loan.soDienThoai ||
        `Mã: DG-${loan.maDocGia}`
      );
    };

    const getReaderInitial = (loan) => {
      const name = getReaderName(loan);
      const parts = name.trim().split(/\s+/);
      return parts[parts.length - 1].charAt(0).toUpperCase();
    };

    // Modal Actions
    const openLockDialog = (loan) => {
      targetReader.value = {
        maDocGia: loan.maDocGia,
        fullName: getReaderName(loan),
        email: getReaderSub(loan),
        daysOverdue: daysOverdue(loan),
        overdueFine: overdueFine(loan),
      };
      if (daysOverdue(loan) > 30) {
        selectedLockType.value = "account_locked";
        selectedLockReason.value =
          "Quá hạn nghiêm trọng > 30 ngày (Diện chiếm dụng tài sản)";
      } else {
        selectedLockType.value = "borrow_locked";
        selectedLockReason.value =
          "Quá hạn mượn sách 1–7 ngày (Khóa quyền mượn tạm thời)";
      }
      lockNotes.value = "";
      showLockModal.value = true;
    };

    const closeLockModal = () => {
      showLockModal.value = false;
      targetReader.value = null;
    };

    const openUnlockDialog = (loan) => {
      targetReader.value = {
        maDocGia: loan.maDocGia,
        fullName: getReaderName(loan),
        email: getReaderSub(loan),
        daysOverdue: daysOverdue(loan),
        overdueFine: overdueFine(loan),
      };
      confirmFinePaid.value = false;
      showUnlockModal.value = true;
    };

    const closeUnlockModal = () => {
      showUnlockModal.value = false;
      targetReader.value = null;
    };

    const confirmLockAccount = async () => {
      if (!targetReader.value) return;
      savingLock.value = true;
      try {
        await api.patch(`/docgia/${targetReader.value.maDocGia}/lock-status`, {
          isLocked: true,
          lockType: selectedLockType.value,
          lockReason: selectedLockReason.value,
          diemUyTin: selectedLockType.value === "account_locked" ? 40 : 75,
        });

        // Update local override
        readerLockOverrides.value[targetReader.value.maDocGia] = {
          isLocked: true,
          lockType: selectedLockType.value,
          lockReason: selectedLockReason.value,
          diemUyTin: selectedLockType.value === "account_locked" ? 40 : 75,
        };

        closeLockModal();
      } catch (err) {
        console.warn("Lỗi khi khóa tài khoản:", err);
        window.alert(err.response?.data?.error || "Không thể khóa tài khoản. Vui lòng thử lại.");
      } finally {
        savingLock.value = false;
      }
    };

    const confirmUnlockAccount = async () => {
      if (!targetReader.value) return;
      savingLock.value = true;
      try {
        await api.patch(`/docgia/${targetReader.value.maDocGia}/lock-status`, {
          isLocked: false,
          lockType: "none",
          lockReason: null,
          diemUyTin: 100,
        });

        // Update local override
        readerLockOverrides.value[targetReader.value.maDocGia] = {
          isLocked: false,
          lockType: "none",
          lockReason: null,
          diemUyTin: 100,
        };

        closeUnlockModal();
      } catch (err) {
        console.warn("Lỗi khi mở khóa:", err);
        window.alert(err.response?.data?.error || "Không thể mở khóa tài khoản. Vui lòng thử lại.");
      } finally {
        savingLock.value = false;
      }
    };

    const loadDashboard = async () => {
      reportLoading.value = true;
      reportError.value = "";
      try {
        const [report] = await Promise.all([
          dashboardReportService.getDashboardReport(),
          store
            .dispatch("book/fetchBooks")
            .catch((err) => console.warn("Failed to load books count:", err)),
          store
            .dispatch("author/fetchAuthors")
            .catch((err) => console.warn("Failed to load authors count:", err)),
          store
            .dispatch("publisher/fetchPublishers")
            .catch((err) => console.warn("Failed to load publishers count:", err)),
          store
            .dispatch("category/fetchCategories")
            .catch((err) => console.warn("Failed to load categories count:", err)),
        ]);
        statistics.value = report.statistics;
        unreturnedLoans.value = report.unreturnedLoans;
        monthlyLoans.value = report.monthlyLoans || [];
      } catch (error) {
        reportError.value = error.message || "Không thể tải số liệu tổng quan.";
      } finally {
        reportLoading.value = false;
      }
    };

    const formatNumber = (value) =>
      new Intl.NumberFormat("vi-VN").format(Number(value) || 0);

    const formatCurrency = (value) =>
      new Intl.NumberFormat("vi-VN").format(Number(value) || 0) + " VND";

    const formatDate = (value) => {
      const parts = dateParts(value);
      return parts
        ? `${String(parts.day).padStart(2, "0")}/${String(parts.month).padStart(
            2,
            "0"
          )}/${parts.year}`
        : "—";
    };

    onMounted(loadDashboard);

    return {
      statistics,
      unreturnedLoans,
      monthlyLoans,
      displayMonthlyLoans,
      reportLoading,
      reportError,
      currentPeriod,
      chartMax,
      peakMonthText,
      monthlyChartLabel,
      tableFilter,
      overdueCount,
      lockedAccountsCount,
      borrowLockedCount,
      fullLockedCount,
      totalLockedAccounts,
      onTimeRate,
      filteredLoans,
      isOverdue,
      daysOverdue,
      daysRemaining,
      isAccountLocked,
      isAccountFullyLocked,
      isBorrowLockedOnly,
      getDiemUyTin,
      getUyTinTextClass,
      bookMainTitle,
      bookSummary,
      borrowedCopyCount,
      overdueFine,
      getReaderName,
      getReaderSub,
      getReaderInitial,
      totalBooks,
      totalAuthors,
      totalPublishers,
      totalCategories,
      formatNumber,
      formatCurrency,
      formatDate,
      loadDashboard,
      // Modals
      showLockModal,
      showUnlockModal,
      showPolicyModal,
      targetReader,
      selectedLockType,
      selectedLockReason,
      lockNotes,
      confirmFinePaid,
      savingLock,
      openLockDialog,
      closeLockModal,
      openUnlockDialog,
      closeUnlockModal,
      confirmLockAccount,
      confirmUnlockAccount,
    };
  },
};
</script>

<style scoped>
@import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap');

.admin-home-page {
  font-family: 'Plus Jakarta Sans', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
  color: #123328;
}

/* ── Policy Banner ── */
.policy-banner {
  position: relative;
  background: linear-gradient(120deg, #f2faf6 0%, #f8fbf8 62%, #edf7f2 100%);
  border: 1px solid #cfe5db;
  border-radius: 18px;
  padding: 18px 22px 18px 24px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 24px;
  box-shadow: 0 8px 24px rgba(18, 51, 40, 0.045);
  overflow: hidden;
}

.policy-banner::before {
  content: '';
  position: absolute;
  inset: 0 auto 0 0;
  width: 5px;
  background: linear-gradient(180deg, #24b384, #167154);
}

.policy-banner-main {
  display: flex;
  align-items: flex-start;
  gap: 16px;
  min-width: 0;
}

.policy-icon-badge {
  width: 48px;
  height: 48px;
  border-radius: 15px;
  background: linear-gradient(145deg, #21845f, #135b46);
  color: #ffffff;
  display: grid;
  place-items: center;
  font-size: 19px;
  flex-shrink: 0;
  box-shadow: 0 6px 14px rgba(30, 107, 83, 0.2);
}

.policy-content {
  min-width: 0;
}

.policy-title-row {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 10px;
}

.policy-title {
  margin: 0;
  font-size: 1rem;
  font-weight: 800;
  color: #123328;
}

.policy-tag-active {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  font-size: 0.7rem;
  background: #e1f4e9;
  color: #18744f;
  padding: 5px 10px;
  border-radius: 999px;
  font-weight: 800;
}

.policy-tag-dot {
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background: #22a36d;
  box-shadow: 0 0 0 3px rgba(34, 163, 109, 0.12);
}

.policy-intro {
  margin: 5px 0 12px;
  font-size: 0.8rem;
  color: #556c62;
}

.policy-highlights {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.policy-highlight {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 7px 10px;
  border: 1px solid #e1ebe5;
  border-radius: 11px;
  background: rgba(255, 255, 255, 0.78);
  color: #234337;
}

.policy-highlight > span:last-child {
  display: flex;
  align-items: baseline;
  flex-wrap: wrap;
  gap: 4px;
}

.policy-highlight strong {
  font-size: 0.75rem;
  font-weight: 850;
}

.policy-highlight small {
  color: #6c8077;
  font-size: 0.68rem;
}

.policy-highlight-icon {
  width: 27px;
  height: 27px;
  border-radius: 8px;
  display: grid;
  place-items: center;
  font-size: 0.75rem;
  flex: 0 0 auto;
}

.policy-highlight-icon--amber { background: #fff4d5; color: #a66a00; }
.policy-highlight-icon--blue { background: #e4f3fb; color: #28759a; }
.policy-highlight-icon--red { background: #ffebec; color: #ba3b45; }

.btn-policy-link {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 10px;
  padding: 11px 16px;
  border-radius: 999px;
  background: #176b50;
  border: 1px solid #176b50;
  color: #ffffff;
  font-size: 0.8rem;
  font-weight: 800;
  cursor: pointer;
  white-space: nowrap;
  transition: all 0.18s ease;
  box-shadow: 0 5px 13px rgba(23, 107, 80, 0.16);
  flex: 0 0 auto;
}

.btn-policy-link:hover {
  background: #10563f;
  border-color: #10563f;
  transform: translateY(-1px);
  box-shadow: 0 7px 16px rgba(23, 107, 80, 0.22);
}

/* ── Heading / Eyebrow ── */
.dash-eyebrow {
  display: inline-flex;
  align-items: center;
  font-size: 0.72rem;
  font-weight: 800;
  letter-spacing: 0.08em;
  color: #1e6b53;
  text-transform: uppercase;
}

.dash-page-title {
  font-size: clamp(1.5rem, 2.3vw, 2rem);
  font-weight: 800;
  color: #123328;
  letter-spacing: -0.03em;
  line-height: 1.2;
}

.title-bar-accent {
  color: #1fa57a;
  font-weight: 400;
  margin-right: 4px;
}

.dash-page-subtitle {
  font-size: 0.88rem;
  color: #556c62;
  font-weight: 500;
}

.live-pulse-badge {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  background: #eef7f3;
  border: 1px solid #cbe6db;
  border-radius: 999px;
  padding: 6px 14px;
  font-size: 0.76rem;
  font-weight: 700;
  color: #165340;
}

.pulse-dot {
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background: #1fa57a;
  box-shadow: 0 0 0 rgba(31, 165, 122, 0.4);
  animation: pulse-ring 1.8s infinite;
}

@keyframes pulse-ring {
  0% { box-shadow: 0 0 0 0 rgba(31, 165, 122, 0.7); }
  70% { box-shadow: 0 0 0 6px rgba(31, 165, 122, 0); }
  100% { box-shadow: 0 0 0 0 rgba(31, 165, 122, 0); }
}

.period-chip {
  display: inline-flex;
  align-items: center;
  background: #ffffff;
  border: 1px solid #e2ded5;
  border-radius: 999px;
  padding: 6px 14px;
  font-size: 0.76rem;
  font-weight: 600;
  color: #556c62;
  box-shadow: 0 2px 6px rgba(0, 0, 0, 0.02);
}

.modern-alert {
  border-radius: 14px;
  border: 1px solid #e2ded5;
}

/* ── Section 1: KPI Bento Cards Grid ── */
.kpi-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 16px;
}

.kpi-bento-card {
  background: #ffffff;
  border-radius: 18px;
  padding: 20px 22px;
  border: 1px solid #e7e2d6;
  box-shadow: 0 4px 18px rgba(18, 50, 38, 0.03);
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  transition: all 0.2s ease;
}

.kpi-bento-card.alert-border-red {
  border-color: #fca5a5;
  background: linear-gradient(180deg, #ffffff, #fffaf9);
}

.kpi-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 12px;
}

.kpi-label {
  font-size: 0.8rem;
  font-weight: 700;
  color: #556c62;
  text-transform: uppercase;
  letter-spacing: 0.03em;
}

.kpi-icon-wrap {
  width: 38px;
  height: 38px;
  border-radius: 11px;
  display: grid;
  place-items: center;
  font-size: 0.95rem;
}

.icon-emerald { background: #eaf6f0; color: #1e6b53; }
.icon-blue { background: #eff6ff; color: #2563eb; }
.icon-amber { background: #fef8ee; color: #d97706; }
.icon-rose { background: #fef2f2; color: #dc2626; }

.kpi-body {
  display: flex;
  align-items: baseline;
  gap: 8px;
  margin-bottom: 10px;
}

.kpi-number {
  font-size: 2rem;
  font-weight: 800;
  color: #123328;
  line-height: 1;
  letter-spacing: -0.04em;
}

.kpi-unit {
  font-size: 0.82rem;
  font-weight: 600;
  color: #71897e;
}

.kpi-footer {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 0.76rem;
  color: #637a70;
}

.kpi-trend-pill {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  font-weight: 750;
  padding: 2px 8px;
  border-radius: 999px;
  font-size: 0.72rem;
  white-space: nowrap;
}

.trend-up { background: #e8f7f0; color: #166534; }
.trend-alert { background: #fee2e2; color: #b91c1c; }

.kpi-caption {
  font-weight: 500;
}

/* ── Section 2: Middle Bento Row (65% / 35%) ── */
.middle-bento-row {
  display: grid;
  grid-template-columns: 1.85fr 1fr;
  gap: 20px;
}

.bento-panel {
  background: #ffffff;
  border-radius: 20px;
  border: 1px solid #e7e2d6;
  box-shadow: 0 4px 18px rgba(18, 50, 38, 0.03);
  padding: 22px 24px;
}

.panel-title {
  font-size: 1.05rem;
  font-weight: 800;
  color: #123328;
  letter-spacing: -0.01em;
}

.panel-subtitle {
  font-size: 0.8rem;
  color: #71897e;
  font-weight: 500;
}

.on-time-chip {
  padding: 5px 12px;
  border-radius: 999px;
  font-size: 0.76rem;
  font-weight: 700;
  background: #eaf6f0;
  color: #166534;
  border: 1px solid #bbf7d0;
}

/* Chart visualization */
.chart-container-wrap {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.chart-plot-area {
  height: 220px;
  display: flex;
  align-items: flex-end;
  gap: 12px;
  padding: 24px 6px 6px;
  position: relative;
}

.chart-h-grid {
  position: absolute;
  left: 0;
  right: 0;
  border-top: 1px dashed #e6e2d6;
  pointer-events: none;
}

.chart-bar-col {
  flex: 1;
  height: 100%;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: flex-end;
  gap: 6px;
  z-index: 2;
}

.bar-top-value {
  font-size: 0.72rem;
  font-weight: 800;
  color: #1e6b53;
  line-height: 1;
  min-height: 14px;
}

.bar-track {
  width: 100%;
  max-width: 32px;
  height: calc(100% - 38px);
  display: flex;
  align-items: flex-end;
  justify-content: center;
}

.bar-fill {
  width: 100%;
  border-radius: 6px 6px 0 0;
  background: linear-gradient(180deg, #1fa57a 0%, #165340 100%);
  position: relative;
  cursor: pointer;
  transition: all 0.25s ease;
}

.bar-fill:hover {
  background: linear-gradient(180deg, #2dd49d 0%, #1fa57a 100%);
}

.bar-current {
  background: linear-gradient(180deg, #10b981 0%, #047857 100%);
  box-shadow: 0 0 10px rgba(16, 185, 129, 0.4);
}

.bar-peak::after {
  content: '★';
  position: absolute;
  top: -16px;
  left: 50%;
  transform: translateX(-50%);
  font-size: 10px;
  color: #f59e0b;
}

.bar-tooltip-pop {
  position: absolute;
  bottom: calc(100% + 8px);
  left: 50%;
  transform: translateX(-50%) translateY(4px);
  background: #123328;
  color: #ffffff;
  font-size: 0.68rem;
  font-weight: 700;
  padding: 3px 8px;
  border-radius: 6px;
  white-space: nowrap;
  pointer-events: none;
  opacity: 0;
  transition: all 0.2s ease;
  z-index: 10;
}

.bar-fill:hover .bar-tooltip-pop {
  opacity: 1;
  transform: translateX(-50%) translateY(0);
}

.bar-month-label {
  font-size: 0.72rem;
  font-weight: 700;
  color: #71897e;
}

.bar-month-label.label-highlight {
  color: #165340;
  font-weight: 800;
}

.chart-peak-note {
  font-size: 0.76rem;
  font-weight: 600;
  color: #556c62;
}

.chart-unit-badge {
  font-size: 0.74rem;
  color: #71897e;
}

/* Catalog Hub */
.badge-repo {
  font-size: 0.72rem;
  font-weight: 700;
  color: #1e6b53;
  background: #eaf6f0;
  padding: 4px 10px;
  border-radius: 999px;
  border: 1px solid #cbe6db;
}

.catalog-micro-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 12px;
}

.catalog-micro-btn {
  background: #faf9f5;
  border: 1px solid #e7e2d6;
  border-radius: 14px;
  padding: 14px;
  display: flex;
  align-items: center;
  gap: 12px;
  text-align: left;
  cursor: pointer;
  transition: all 0.2s ease;
}

.catalog-micro-btn:hover {
  background: #ffffff;
  border-color: #1fa57a;
  box-shadow: 0 4px 12px rgba(31, 165, 122, 0.12);
}

.micro-icon {
  width: 36px;
  height: 36px;
  border-radius: 10px;
  display: grid;
  place-items: center;
  font-size: 0.95rem;
  flex-shrink: 0;
}

.micro-icon.icon-green { background: #eaf6f0; color: #1e6b53; }
.micro-icon.icon-blue { background: #eff6ff; color: #2563eb; }
.micro-icon.icon-amber { background: #fef8ee; color: #d97706; }
.micro-icon.icon-purple { background: #f5f3ff; color: #7c3aed; }

.micro-stat {
  display: flex;
  flex-direction: column;
}

.micro-num {
  font-size: 1.35rem;
  font-weight: 800;
  color: #123328;
  line-height: 1.1;
  letter-spacing: -0.02em;
}

.micro-label {
  font-size: 0.72rem;
  font-weight: 700;
  color: #647d72;
}

.quick-bar-text {
  font-size: 0.78rem;
  font-weight: 600;
  color: #556c62;
}

.btn-quick-add {
  padding: 7px 16px;
  border-radius: 999px;
  background: #1e6b53;
  color: #ffffff;
  border: none;
  font-size: 0.78rem;
  font-weight: 700;
  cursor: pointer;
  transition: all 0.2s ease;
  box-shadow: 0 2px 8px rgba(30, 107, 83, 0.25);
}

.btn-quick-add:hover {
  background: #165340;
}

/* ── Section 3: Monitoring Table ── */
.table-panel {
  padding: 24px;
}

.filter-pills-bar {
  display: flex;
}

.filter-pill-btn {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 6px 14px;
  border-radius: 999px;
  font-size: 0.78rem;
  font-weight: 700;
  background: #ffffff;
  border: 1px solid #e1dcce;
  color: #556c62;
  cursor: pointer;
  transition: all 0.15s ease;
}

.filter-pill-btn.active {
  background: #1e6b53;
  color: #ffffff;
  border-color: #1e6b53;
  box-shadow: 0 2px 6px rgba(30, 107, 83, 0.25);
}

.pill-count {
  font-size: 0.7rem;
  padding: 1px 7px;
  border-radius: 999px;
  background: #f4f2eb;
  color: #556c62;
}

.filter-pill-btn.active .pill-count {
  background: rgba(255, 255, 255, 0.25);
  color: #ffffff;
}

.pill-count.count-warn {
  color: #dc2626;
  background: #fee2e2;
}

.filter-pill-btn.active .pill-count.count-warn {
  color: #ffffff;
  background: #dc2626;
}

.bento-table-wrap {
  border-radius: 12px;
  overflow: hidden;
  border: 1px solid #e9e5dc;
}

.modern-data-table {
  font-size: 0.85rem;
}

.modern-data-table thead th {
  background: #faf8f3;
  color: #667e73;
  font-weight: 750;
  font-size: 0.72rem;
  letter-spacing: 0.05em;
  padding: 12px 14px;
  border-bottom: 1px solid #ece7dc;
}

.modern-data-table tbody td {
  padding: 14px;
  border-bottom: 1px solid #f1ede3;
  color: #123328;
}

.modern-data-table tbody tr:hover td {
  background: #faf8f4;
}

.row-full-locked td {
  background: rgba(254, 242, 242, 0.45);
}

.row-borrow-locked td {
  background: rgba(254, 248, 238, 0.45);
}

.loan-chip {
  display: inline-block;
  padding: 4px 10px;
  border-radius: 8px;
  background: #f4f2eb;
  color: #1e6b53;
  font-weight: 800;
  font-size: 0.76rem;
  font-family: monospace;
}

.reader-avatar-circle {
  width: 34px;
  height: 34px;
  border-radius: 50%;
  background: #eaf6f0;
  color: #1e6b53;
  display: grid;
  place-items: center;
  font-weight: 800;
  font-size: 0.78rem;
  flex-shrink: 0;
}

.avatar-danger {
  background: #fee2e2;
  color: #dc2626;
}

.avatar-warn {
  background: #fef3c7;
  color: #b45309;
}

.reader-meta {
  display: flex;
  flex-direction: column;
}

.reader-name {
  font-weight: 750;
  color: #123328;
}

.reader-sub {
  font-size: 0.72rem;
  color: #71897e;
}

.text-warning-dark {
  color: #b45309 !important;
}

.book-main-title {
  font-weight: 700;
  color: #123328;
  margin-bottom: 2px;
}

.book-sub-desc {
  font-size: 0.74rem;
  color: #71897e;
}

.sub-danger-note {
  font-size: 0.7rem;
  color: #b91c1c;
}

.sub-warn-note {
  font-size: 0.7rem;
  color: #92400e;
}

.sub-ok-note {
  font-size: 0.7rem;
  color: #647d72;
}

/* Status Badges */
.badge-status-wrap {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.status-badge {
  display: inline-flex;
  align-items: center;
  padding: 4px 10px;
  border-radius: 999px;
  font-size: 0.72rem;
  font-weight: 750;
  width: fit-content;
}

.badge-fully-locked {
  background: #fef2f2;
  color: #b91c1c;
  border: 1px solid #fecaca;
}

.badge-borrow-locked {
  background: #fef8ee;
  color: #b45309;
  border: 1px solid #fde68a;
}

.badge-active {
  background: #eaf6f0;
  color: #166534;
  border: 1px solid #bbf7d0;
}

.badge-sub-note {
  font-size: 0.68rem;
  font-weight: 600;
}

.fine-number {
  font-size: 0.88rem;
}

.fine-sub-calc {
  font-size: 0.68rem;
  color: #888888;
}

/* Action Buttons in Table */
.btn-tbl-action {
  padding: 5px 11px;
  border-radius: 8px;
  font-size: 0.74rem;
  font-weight: 750;
  border: 1px solid #d5cec0;
  background: #ffffff;
  color: #27473a;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  transition: all 0.15s ease;
  white-space: nowrap;
}

.btn-tbl-action:hover {
  background: #1e6b53;
  color: #ffffff;
  border-color: #1e6b53;
}

.btn-lock {
  background: #fff1f2;
  color: #e11d48;
  border-color: #fecdd3;
}

.btn-lock:hover {
  background: #e11d48;
  color: #ffffff;
  border-color: #e11d48;
}

.btn-unlock {
  background: #ecfdf5;
  color: #059669;
  border-color: #a7f3d0;
}

.btn-unlock:hover {
  background: #059669;
  color: #ffffff;
  border-color: #059669;
}

.btn-return {
  background: #1e6b53;
  color: #ffffff;
  border-color: #1e6b53;
}

.btn-return:hover {
  background: #165340;
}

/* ── MODALS STYLING ── */
.modal-backdrop-custom {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(18, 51, 40, 0.45);
  backdrop-filter: blur(4px);
  display: flex;
  justify-content: center;
  align-items: center;
  z-index: 1050;
}

.modal-dialog-custom {
  width: 95%;
  max-width: 600px;
}

.modal-dialog-sm {
  max-width: 480px;
}

.modal-card {
  background: #ffffff;
  border-radius: 20px;
  box-shadow: 0 25px 70px rgba(0,0,0,0.25);
  border: 1px solid rgba(30, 107, 83, 0.2);
  overflow: hidden;
}

.modal-header-custom {
  padding: 18px 24px;
  background: #faf8f4;
  border-bottom: 1px solid #ece7dc;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.modal-title-custom {
  font-size: 1.05rem;
  font-weight: 800;
  color: #123328;
  margin: 0;
  display: flex;
  align-items: center;
}

.btn-close-custom {
  width: 30px;
  height: 30px;
  border-radius: 50%;
  background: #eef1ee;
  border: none;
  cursor: pointer;
  display: grid;
  place-items: center;
  color: #556c62;
  font-size: 0.9rem;
}

.modal-body-custom {
  padding: 22px 24px;
}

.reader-highlight-card {
  background: #f8f6f0;
  border: 1px solid #e7e2d6;
  border-radius: 12px;
  padding: 12px 16px;
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.reader-hl-name {
  font-weight: 800;
  color: #123328;
  font-size: 0.95rem;
}

.reader-hl-sub {
  font-size: 0.78rem;
  color: #556c62;
}

.form-group-block {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.form-block-label {
  font-size: 0.8rem;
  font-weight: 750;
  color: #27473a;
}

.radio-card-group {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.policy-radio-card {
  border: 1.5px solid #e5e0d5;
  border-radius: 12px;
  padding: 12px 14px;
  display: flex;
  align-items: flex-start;
  gap: 12px;
  cursor: pointer;
  background: #ffffff;
  transition: all 0.2s ease;
}

.policy-radio-card input {
  margin-top: 3px;
}

.policy-radio-card.active-warn {
  border-color: #d97706;
  background: #fffdf8;
}

.policy-radio-card.active-danger {
  border-color: #dc2626;
  background: #fffafa;
}

.rc-heading {
  font-size: 0.86rem;
  font-weight: 800;
}

.rc-desc {
  font-size: 0.74rem;
  color: #647d72;
  line-height: 1.35;
  margin-top: 2px;
}

.modern-select, .modern-textarea {
  border: 1px solid #dcd7ca;
  border-radius: 10px;
  font-size: 0.84rem;
}

.modal-footer-custom {
  padding: 16px 24px;
  background: #faf8f4;
  border-top: 1px solid #ece7dc;
  display: flex;
  justify-content: flex-end;
  gap: 10px;
}

.modern-policy-table th, .modern-policy-table td {
  font-size: 0.78rem;
  padding: 8px 10px;
}

.modal-policy-dialog {
  width: min(940px, 96vw);
  max-width: 940px;
}

.modal-policy-card {
  max-height: 90vh;
  display: flex;
  flex-direction: column;
  border-radius: 22px;
  border-color: #e5e0d5;
}

.modal-policy-card .modal-header-custom {
  padding: 20px 28px;
}

.modal-policy-card .modal-body-custom {
  padding: 0;
  overflow: auto;
}

.modal-policy-card .modal-title-custom {
  font-size: 1.12rem;
}

.modern-policy-table {
  width: 100%;
  table-layout: fixed;
  border-collapse: collapse;
  margin: 0;
  color: #263a32;
}

.modern-policy-table th,
.modern-policy-table td {
  padding: 14px 16px;
  border: 1px solid #dce2e5;
  vertical-align: middle;
  line-height: 1.5;
  overflow-wrap: anywhere;
}

.modern-policy-table th {
  background: #f5f7f8;
  color: #50665d;
  font-size: 0.76rem;
  font-weight: 800;
  text-transform: uppercase;
  letter-spacing: 0.025em;
}

.modern-policy-table th:nth-child(1) { width: 21%; }
.modern-policy-table th:nth-child(2) { width: 20%; }
.modern-policy-table th:nth-child(3) { width: 36%; }
.modern-policy-table th:nth-child(4) { width: 23%; }

.modern-policy-table tbody tr:nth-child(even) {
  background: #fcfcfb;
}

.modern-policy-table td:first-child strong {
  color: #183b2e;
}

.policy-status {
  display: inline-flex;
  align-items: center;
  padding: 5px 9px;
  border-radius: 999px;
  font-size: 0.7rem;
  font-weight: 800;
  line-height: 1.25;
}

.policy-status--amber { background: #fff2c2; color: #805b00; }
.policy-status--blue { background: #dff5fa; color: #08647a; }
.policy-status--red { background: #fde2e4; color: #a82632; }
.policy-status--green { background: #e4f4e9; color: #246a3b; }

.btn-policy-close {
  min-width: 112px;
  padding: 10px 22px;
  border: 0;
  border-radius: 999px;
  background: #1e6b53;
  color: #ffffff;
  font-weight: 750;
  transition: background 0.15s ease, transform 0.15s ease;
}

.btn-policy-close:hover {
  background: #165340;
  transform: translateY(-1px);
}

/* ── Responsive rules ── */
@media (max-width: 1199.98px) {
  .kpi-grid {
    grid-template-columns: repeat(2, 1fr);
  }

  .middle-bento-row {
    grid-template-columns: 1fr;
  }
}

@media (max-width: 575.98px) {
  .kpi-grid {
    grid-template-columns: 1fr;
  }

  .catalog-micro-grid {
    grid-template-columns: 1fr;
  }

  .policy-banner {
    flex-direction: column;
    align-items: flex-start;
    gap: 14px;
    padding: 16px 16px 16px 19px;
  }

  .policy-banner-main {
    gap: 11px;
  }

  .policy-icon-badge {
    width: 40px;
    height: 40px;
    border-radius: 12px;
    font-size: 16px;
  }

  .policy-highlight {
    flex: 1 1 145px;
  }

  .btn-policy-link {
    width: 100%;
  }

  .modal-policy-dialog {
    width: calc(100vw - 20px);
  }

  .modal-policy-card .modal-header-custom {
    padding: 16px 18px;
  }

  .modal-policy-card .modal-title-custom {
    font-size: 0.98rem;
  }

  .modal-policy-card .table-responsive {
    overflow-x: auto;
  }

  .modern-policy-table {
    min-width: 720px;
  }

  .modern-policy-table th,
  .modern-policy-table td {
    padding: 10px 12px;
  }
}
</style>
