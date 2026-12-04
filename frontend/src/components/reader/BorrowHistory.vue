<template>
  <div class="borrow-history-page">
    <LoadingSpinner :show="loading" />

    <!-- Page Header (Concept 1: Modern Header with Emerald Bar Accent) -->
    <div class="page-header">
      <div class="page-header__left">
        <h1 class="page-title">Lịch sử mượn sách</h1>
        <p class="page-sub">Theo dõi tiến độ duyệt, lịch trình trả sách và tải biên lai phiếu mượn điện tử</p>
      </div>
      <div class="page-header__badge">
        <span class="quota-pill">
          <i class="fas fa-book-open me-1 text-emerald" aria-hidden="true"></i>
          Hạn mức: <strong>{{ outstandingCopies }}/5</strong> quyển
        </span>
      </div>
    </div>

    <!-- Error Alert with Retry -->
    <div v-if="error" class="error-alert" role="alert" aria-live="assertive">
      <div class="error-alert__content">
        <i class="fas fa-exclamation-triangle me-2" aria-hidden="true"></i>
        <span class="error-alert__text">{{ error }}</span>
      </div>
      <div class="error-alert__actions">
        <button class="btn-retry" @click="fetchHistory" aria-label="Thử lại tải lịch sử mượn">
          <i class="fas fa-sync-alt me-1" aria-hidden="true"></i>Thử lại
        </button>
        <button @click="clearError" class="error-alert__close" aria-label="Đóng thông báo lỗi">×</button>
      </div>
    </div>

    <!-- Success Message Alert -->
    <div v-if="successMessage" class="success-alert" role="status">
      <div class="success-alert__content">
        <i class="fas fa-check-circle me-2" aria-hidden="true"></i>
        <span>{{ successMessage }}</span>
      </div>
      <button @click="successMessage = ''" class="success-alert__close" aria-label="Đóng">×</button>
    </div>

    <section v-if="quantityAdjustmentNotifications.length" class="quantity-notification" role="status" aria-live="polite">
      <h2><i class="fas fa-circle-info" aria-hidden="true"></i> Thông báo từ thư viện</h2>
      <div v-for="request in quantityAdjustmentNotifications" :key="request.maPhieuMuon" class="quantity-notification__request">
        <strong>Phiếu #PM{{ request.maPhieuMuon }} được duyệt theo tồn kho hiện có:</strong>
        <ul>
          <li v-for="adjustment in request.dieuChinhSoLuong" :key="adjustment.maSach">
            {{ adjustment.tenSach }}: yêu cầu {{ adjustment.requested }}, được mượn {{ adjustment.approved }} quyển.
          </li>
        </ul>
      </div>
    </section>

    <!-- 3 STATS CARDS (Concept 1: Quota & Fine Glassmorphism Overview) -->
    <div class="stats-row">
      <!-- Card 1: Outstanding Books -->
      <div class="stat-card">
        <div class="stat-icon stat-icon--emerald">
          <i class="fas fa-book-reader" aria-hidden="true"></i>
        </div>
        <div class="stat-info">
          <div class="stat-label">Đang mượn &amp; Chờ duyệt</div>
          <div class="stat-value">
            {{ outstandingCopies }} / 5 <span class="stat-unit">quyển</span>
          </div>
          <div class="stat-sub">
            <span>Đang chiếm hạn mức mượn</span>
          </div>
          <div class="progress-track" role="progressbar" :aria-valuenow="quotaPercent" aria-valuemin="0" aria-valuemax="100">
            <div class="progress-bar progress-bar--emerald" :style="{ width: quotaPercent + '%' }"></div>
          </div>
        </div>
      </div>

      <!-- Card 2: Remaining Quota -->
      <div class="stat-card">
        <div class="stat-icon stat-icon--blue">
          <i class="fas fa-clipboard-check" aria-hidden="true"></i>
        </div>
        <div class="stat-info">
          <div class="stat-label">Hạn mức còn lại</div>
          <div class="stat-value">
            {{ remainingCopies }} <span class="stat-unit">quyển</span>
          </div>
          <div class="stat-sub">
            <i class="fas fa-check-circle text-success me-1" aria-hidden="true" v-if="remainingCopies > 0"></i>
            <i class="fas fa-exclamation-circle text-warning me-1" aria-hidden="true" v-else></i>
            <span>{{ remainingCopies > 0 ? 'Đủ điều kiện gửi yêu cầu mượn thêm' : 'Đã đạt hạn mức mượn tối đa' }}</span>
          </div>
          <div class="progress-track" role="progressbar" :aria-valuenow="remainingPercent" aria-valuemin="0" aria-valuemax="100">
            <div class="progress-bar progress-bar--blue" :style="{ width: remainingPercent + '%' }"></div>
          </div>
        </div>
      </div>

      <!-- Card 3: Fine Status -->
      <div class="stat-card">
        <div class="stat-icon stat-icon--amber">
          <i class="fas fa-shield-alt" aria-hidden="true"></i>
        </div>
        <div class="stat-info">
          <div class="stat-label">Tình trạng phí phạt</div>
          <div class="stat-value">
            {{ formatCurrency(totalFines) }}
          </div>
          <div class="stat-sub">
            <i class="fas fa-check-circle text-success me-1" aria-hidden="true" v-if="totalFines === 0"></i>
            <i class="fas fa-exclamation-triangle text-danger me-1" aria-hidden="true" v-else></i>
            <span>{{ totalFines === 0 ? 'Không có phí phạt quá hạn tồn đọng' : 'Cần thanh toán phí phạt khi trả' }}</span>
          </div>
          <div class="progress-track">
            <div
              class="progress-bar"
              :class="totalFines > 0 ? 'progress-bar--danger' : 'progress-bar--emerald'"
              style="width: 100%;"
            ></div>
          </div>
        </div>
      </div>
    </div>

    <!-- TOOLBAR: Search & Pill Filter Tabs -->
    <div class="toolbar-card">
      <div class="search-input-wrap">
        <i class="fas fa-search" aria-hidden="true"></i>
        <input
          type="text"
          id="history-search-input"
          class="search-input-field"
          v-model="searchTerm"
          placeholder="Tìm theo tên sách, mã phiếu..."
          aria-label="Tìm theo tên sách hoặc mã phiếu mượn"
        />
        <button
          v-if="searchTerm"
          class="search-clear-btn"
          @click="searchTerm = ''"
          aria-label="Xóa từ khóa tìm kiếm"
        >
          <i class="fas fa-times" aria-hidden="true"></i>
        </button>
      </div>

      <!-- Filter Pill Tabs -->
      <div class="tab-pills-wrap" role="tablist" aria-label="Lọc theo trạng thái mượn">
        <button
          class="tab-pill"
          role="tab"
          :aria-selected="currentTab === 'all'"
          :class="{ active: currentTab === 'all' }"
          @click="currentTab = 'all'"
        >
          <span>Tất cả</span>
          <span class="tab-badge">{{ countAll }}</span>
        </button>
        <button
          class="tab-pill"
          role="tab"
          :aria-selected="currentTab === 'active'"
          :class="{ active: currentTab === 'active' }"
          @click="currentTab = 'active'"
        >
          <span>Đang mượn</span>
          <span class="tab-badge">{{ countActive }}</span>
        </button>
        <button
          class="tab-pill"
          role="tab"
          :aria-selected="currentTab === 'pending'"
          :class="{ active: currentTab === 'pending' }"
          @click="currentTab = 'pending'"
        >
          <span>Chờ duyệt</span>
          <span class="tab-badge">{{ countPending }}</span>
        </button>
        <button
          class="tab-pill"
          role="tab"
          :aria-selected="currentTab === 'returnRequested'"
          :class="{ active: currentTab === 'returnRequested' }"
          @click="currentTab = 'returnRequested'"
        >
          <span>Chờ xác nhận trả</span>
          <span class="tab-badge">{{ countReturnRequested }}</span>
        </button>
        <button
          class="tab-pill"
          role="tab"
          :aria-selected="currentTab === 'returned'"
          :class="{ active: currentTab === 'returned' }"
          @click="currentTab = 'returned'"
        >
          <span>Đã trả</span>
          <span class="tab-badge">{{ countReturned }}</span>
        </button>
        <button
          class="tab-pill"
          role="tab"
          :aria-selected="currentTab === 'rejected'"
          :class="{ active: currentTab === 'rejected' }"
          @click="currentTab = 'rejected'"
        >
          <span>Bị từ chối</span>
          <span class="tab-badge">{{ countRejected }}</span>
        </button>
      </div>
    </div>

    <!-- MODERN DATA TABLE (Concept 1: Clean Card Table) -->
    <div class="table-card">
      <div class="table-scroll-hint d-md-none" aria-hidden="true">
        <i class="fas fa-arrows-left-right me-1"></i>Cuộn ngang để xem đầy đủ thông tin
      </div>

      <div class="table-responsive">
        <table class="custom-table" aria-label="Bảng lịch sử mượn sách của bạn">
          <thead>
            <tr>
              <th scope="col" style="min-width: 280px;">Thông tin sách mượn</th>
              <th scope="col" style="min-width: 140px;">Ngày nhận</th>
              <th scope="col" style="min-width: 170px;">Hạn trả dự kiến</th>
              <th scope="col" style="min-width: 150px;">Trạng thái</th>
              <th scope="col" style="min-width: 130px; text-align: center;">Thao tác</th>
            </tr>
          </thead>
          <tbody>
            <tr
              v-for="request in filteredRequests"
              :key="`${request.maPhieuMuon}:${request.maDocGia || request.DocGia?.maDocGia || 'docgia'}`"
            >
              <!-- Book info with mini cover and meta tags -->
              <td>
                <div
                  class="book-cell"
                  v-for="ct in request.ChiTietPhieuMuons"
                  :key="`${ct.maChiTietPM}:${ct.maPhieuMuon}:${ct.maSach}`"
                >
                  <div class="book-mini-cover">
                    <img
                      :src="getImageUrl(ct.Sach?.imagePath)"
                      :alt="ct.Sach?.tenSach || 'Bìa sách'"
                      @error="onImgError"
                    />
                  </div>
                  <div class="book-cell-info">
                    <div class="book-cell-title" :title="ct.Sach?.tenSach || 'N/A'">
                      {{ ct.Sach?.tenSach || 'N/A' }}
                    </div>
                    <div class="book-cell-meta">
                      <span class="code-pill">Mã: {{ ct.Sach?.maSach || 'N/A' }}</span>
                      <span class="qty-pill">SL: {{ ct.soLuongSachMuon || 1 }} quyển</span>
                      <span class="phieu-pill">Phiếu: #PM{{ String(request.maPhieuMuon).padStart(2, '0') }}</span>
                    </div>
                  </div>
                </div>
              </td>

              <!-- Loan Date -->
              <td>
                <div class="date-box">
                  <span class="date-main">{{ formatDate(request.ngayMuon) }}</span>
                  <span class="date-sub">{{ getDayOfWeek(request.ngayMuon) }}</span>
                </div>
              </td>

              <!-- Due Date & Countdown Tag -->
              <td>
                <div class="date-box">
                  <span class="date-main">{{ request.ngayTra ? formatDate(request.ngayTra) : '—' }}</span>
                  <div v-if="['Đang mượn', 'Chờ xác nhận trả', 'Đã duyệt'].includes(request.trangThai)">
                    <span v-if="getRemainingDays(request.ngayTra) > 0" class="due-pill due-pill--ok">
                      <i class="fas fa-clock" aria-hidden="true"></i>
                      Còn {{ getRemainingDays(request.ngayTra) }} ngày
                    </span>
                    <span v-else-if="getRemainingDays(request.ngayTra) === 0" class="due-pill due-pill--warning">
                      <i class="fas fa-exclamation-triangle" aria-hidden="true"></i>
                      Hạn trả hôm nay
                    </span>
                    <span v-else class="due-pill due-pill--danger">
                      <i class="fas fa-exclamation-circle" aria-hidden="true"></i>
                      Trả trễ {{ Math.abs(getRemainingDays(request.ngayTra)) }} ngày
                    </span>
                  </div>
                  <div v-else-if="request.trangThai === 'Đã trả'">
                    <span class="due-pill due-pill--returned">
                      <i class="fas fa-check" aria-hidden="true"></i>
                      Đã hoàn tất trả
                    </span>
                  </div>
                </div>
              </td>

              <!-- Status Badge -->
              <td>
                <div class="status-cell">
                  <span class="status-badge" :class="getStatusBadgeClass(request.trangThaiHienThi || request.trangThai)">
                    <i :class="getStatusIconClass(request.trangThaiHienThi || request.trangThai)" aria-hidden="true"></i>
                    <span>{{ request.trangThaiHienThi || request.trangThai }}</span>
                  </span>
                  <span
                    v-if="getDisplayedFine(request) > 0"
                    class="fine-tag-badge"
                    :title="`Tiền phạt tạm tính: ${formatCurrency(getDisplayedFine(request))}`"
                  >
                    Tiền phạt: {{ formatCurrency(getDisplayedFine(request)) }}
                  </span>
                </div>
              </td>

              <!-- Action Buttons -->
              <td>
                <div class="action-group">
                  <!-- Return Request Button -->
                  <button
                    v-if="request.trangThai === 'Đang mượn' && !request.yeuCauTraAt"
                    class="btn-act btn-act--return"
                    title="Gửi yêu cầu trả sách đến thư viện"
                    aria-label="Gửi yêu cầu trả sách"
                    :disabled="returnRequestLoading"
                    @click="requestReturn(request)"
                  >
                    <i class="fas fa-undo" aria-hidden="true"></i>
                  </button>

                  <!-- Download Borrow Slip PDF -->
                  <button
                    v-if="['Đang mượn', 'Đã trả'].includes(request.trangThai)"
                    class="btn-act btn-act--pdf"
                    title="Tải phiếu mượn PDF"
                    aria-label="Tải phiếu mượn PDF"
                    @click="downloadBorrowSlip(request.maPhieuMuon, request.maDocGia || request.DocGia?.maDocGia)"
                  >
                    <i class="fas fa-file-download" aria-hidden="true"></i>
                  </button>

                  <!-- Download Return Slip PDF -->
                  <button
                    v-if="request.trangThai === 'Đã trả' && hasReturns(request)"
                    class="btn-act btn-act--invoice"
                    title="Tải phiếu trả PDF"
                    aria-label="Tải phiếu trả PDF"
                    @click="downloadReturnSlip(firstReturn(request)?.returnRow.maPhieuTra, firstReturn(request)?.detail.maChiTietPM)"
                  >
                    <i class="fas fa-file-invoice" aria-hidden="true"></i>
                  </button>

                  <!-- Download Penalty Form PDF -->
                  <button
                    v-if="request.trangThai === 'Đã trả' && firstPenalizedReturn(request) !== null"
                    class="btn-act btn-act--penalty"
                    title="Tải biên lai phạt PDF"
                    aria-label="Tải biên lai phạt PDF"
                    @click="downloadPenaltyForm(firstPenalizedReturn(request)?.returnRow.maPhieuTra, firstPenalizedReturn(request)?.detail.maChiTietPM)"
                  >
                    <i class="fas fa-exclamation-triangle" aria-hidden="true"></i>
                  </button>
                </div>
              </td>
            </tr>

            <!-- Empty State -->
            <tr v-if="filteredRequests.length === 0">
              <td colspan="5">
                <div class="empty-state">
                  <div class="empty-state__icon">
                    <i class="fas fa-inbox" aria-hidden="true"></i>
                  </div>
                  <h5 class="empty-state__title">Không tìm thấy phiếu mượn</h5>
                  <p class="empty-state__sub">Chưa có lịch sử mượn sách nào phù hợp với bộ lọc hiện tại.</p>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  </div>
</template>

<script>
import { ref, computed, onMounted, onBeforeUnmount } from 'vue';
import { useStore } from 'vuex';
import LoadingSpinner from '@/components/LoadingSpinner.vue';
import { showError } from '@/utils/notifications';
import api from '@/services/api';

const IMAGE_BASE_URL = (
  import.meta.env.VITE_API_IMAGE_URL
  || (import.meta.env.VITE_API_URL || 'http://localhost:5050').replace(/\/api\/?$/, '')
).replace(/\/+$/, '');
const DEFAULT_BOOK_IMG = 'uploads/default-book.jpg';

export default {
  name: 'BorrowHistory',
  components: { LoadingSpinner },
  setup() {
    const store = useStore();
    const currentTab = ref('all');
    const loading = ref(false);
    const returnRequestLoading = ref(false);
    const error = ref(null);
    const successMessage = ref('');
    const searchTerm = ref('');
    let historyInitialized = false;

    const borrowHistory = computed(() => store.getters['borrow/borrowHistory'] || []);
    const quantityAdjustmentNotifications = computed(() => borrowHistory.value
      .filter(request => request.dieuChinhSoLuong?.length)
      .slice(0, 3));

    const outstandingCopies = computed(() => borrowHistory.value
      .filter(request => ['Chờ duyệt', 'Đang mượn'].includes(request.trangThai))
      .reduce((total, request) => total + (request.ChiTietPhieuMuons || []).reduce(
        (quantity, detail) => quantity + Number(detail.soLuongSachMuon || 0),
        0
      ), 0));

    const remainingCopies = computed(() => Math.max(0, 5 - outstandingCopies.value));
    const quotaPercent = computed(() => Math.min(100, Math.round((outstandingCopies.value / 5) * 100)));
    const remainingPercent = computed(() => Math.min(100, Math.round((remainingCopies.value / 5) * 100)));

    const getReturns = (request) => (request.ChiTietPhieuMuons || []).flatMap(detail =>
      (detail.PhieuTra || []).map(returnRow => ({ detail, returnRow }))
    );
    const hasReturns = (request) => getReturns(request).length > 0;
    const firstReturn = (request) => getReturns(request)[0] || null;
    const firstPenalizedReturn = (request) => getReturns(request).find(
      ({ returnRow }) => Number(returnRow.tienPhat) > 0
    ) || null;
    const getTotalFine = (request) => getReturns(request).reduce(
      (total, { returnRow }) => total + Number(returnRow.tienPhat || 0), 0
    );
    const isEstimatedFine = (request) => request.trangThai === 'Đang mượn'
      && getRemainingDays(request.ngayTra) < 0;
    const getDisplayedFine = (request) => {
      if (!isEstimatedFine(request)) return 0;
      const overdueDays = Math.abs(getRemainingDays(request.ngayTra));
      const borrowedCopies = (request.ChiTietPhieuMuons || []).reduce(
        (total, detail) => total + Number(detail.soLuongSachMuon || 1), 0
      );
      return overdueDays * borrowedCopies * 2000;
    };

    const totalFines = computed(() => {
      return borrowHistory.value.reduce(
        (total, req) => total + getTotalFine(req) + getDisplayedFine(req),
        0
      );
    });

    const countAll = computed(() => borrowHistory.value.length);
    const countActive = computed(() => borrowHistory.value.filter(r => r.trangThai === 'Đang mượn' && !r.yeuCauTraAt).length);
    const countPending = computed(() => borrowHistory.value.filter(r => r.trangThai === 'Chờ duyệt').length);
    const countReturnRequested = computed(() => borrowHistory.value.filter(r => r.trangThai === 'Đang mượn' && !!r.yeuCauTraAt).length);
    const countRejected = computed(() => borrowHistory.value.filter(r => r.trangThai === 'Từ chối').length);
    const countReturned = computed(() => borrowHistory.value.filter(r => r.trangThai === 'Đã trả').length);

    const filteredRequests = computed(() => {
      let results = borrowHistory.value;

      const filters = {
        pending: request => request.trangThai === 'Chờ duyệt',
        active: request => request.trangThai === 'Đang mượn' && !request.yeuCauTraAt,
        returnRequested: request => request.trangThai === 'Đang mượn' && !!request.yeuCauTraAt,
        rejected: request => request.trangThai === 'Từ chối',
        returned: request => request.trangThai === 'Đã trả'
      };
      if (filters[currentTab.value]) results = results.filter(filters[currentTab.value]);

      if (searchTerm.value.trim()) {
        const search = searchTerm.value.toLowerCase().trim();
        results = results.filter(request => {
          const matchPhieu = String(request.maPhieuMuon).toLowerCase().includes(search) ||
                             `#pm${request.maPhieuMuon}`.includes(search);
          const matchBook = (request.ChiTietPhieuMuons || []).some(ct =>
            ct.Sach?.tenSach?.toLowerCase().includes(search) ||
            ct.Sach?.maSach?.toString().includes(search)
          );
          return matchPhieu || matchBook;
        });
      }

      return results;
    });

    const formatCurrency = (value) => {
      return new Intl.NumberFormat('vi-VN', {
        style: 'currency',
        currency: 'VND'
      }).format(value || 0);
    };

    const formatDate = (date) => {
      return date ? new Date(date).toLocaleDateString('vi-VN') : '—';
    };

    const getDayOfWeek = (date) => {
      if (!date) return '';
      const days = ['Chủ Nhật', 'Thứ Hai', 'Thứ Ba', 'Thứ Tư', 'Thứ Năm', 'Thứ Sáu', 'Thứ Bảy'];
      return days[new Date(date).getDay()] || '';
    };

    const getRemainingDays = (ngayTra) => {
      if (!ngayTra) return null;
      const now = new Date();
      now.setHours(0, 0, 0, 0);
      const due = new Date(ngayTra);
      due.setHours(0, 0, 0, 0);
      const diffTime = due.getTime() - now.getTime();
      return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    };

    const getImageUrl = (imagePath) => {
      if (!imagePath) return `${IMAGE_BASE_URL}/${DEFAULT_BOOK_IMG}`;
      if (imagePath.startsWith('http')) return imagePath;
      return `${IMAGE_BASE_URL}/${imagePath.replace(/^\/+/, '')}`;
    };

    const onImgError = (e) => {
      const fallbackUrl = `${IMAGE_BASE_URL}/${DEFAULT_BOOK_IMG}`;
      if (e.target.src !== fallbackUrl) e.target.src = fallbackUrl;
    };

    const getStatusBadgeClass = (status) => {
      const classes = {
        'Chờ duyệt': 'status-badge--pending',
        'Đã duyệt': 'status-badge--active',
        'Đang mượn': 'status-badge--active',
        'Chờ xác nhận trả': 'status-badge--requested',
        'Từ chối': 'status-badge--rejected',
        'Đã trả': 'status-badge--returned'
      };
      return classes[status] || 'status-badge--returned';
    };

    const getStatusIconClass = (status) => {
      const icons = {
        'Chờ duyệt': 'fas fa-clock',
        'Đã duyệt': 'fas fa-check-circle',
        'Đang mượn': 'fas fa-book-reader',
        'Chờ xác nhận trả': 'fas fa-hourglass-half',
        'Từ chối': 'fas fa-times-circle',
        'Đã trả': 'fas fa-check-double'
      };
      return icons[status] || 'fas fa-info-circle';
    };

    const fetchHistory = async () => {
      loading.value = true;
      error.value = null;
      try {
        await store.dispatch('borrow/fetchBorrowHistory');
        historyInitialized = true;
        return true;
      } catch (err) {
        error.value = err.response?.data?.message || err.message || 'Có lỗi khi tải lịch sử mượn sách';
        showError(error.value);
        return false;
      } finally {
        loading.value = false;
      }
    };

    const requestReturn = async (request) => {
      if (!window.confirm('Bạn đã mang sách đến thư viện và muốn gửi yêu cầu trả sách?')) return;
      returnRequestLoading.value = true;
      error.value = '';
      successMessage.value = '';
      try {
        await store.dispatch('borrow/requestBorrowReturn', request.maPhieuMuon);
        if (!(await fetchHistory())) return;
        successMessage.value = 'Đã gửi yêu cầu trả sách. Vui lòng chờ quản trị viên xác nhận đã nhận sách.';
      } catch (err) {
        error.value = err.response?.data?.message || 'Không thể gửi yêu cầu trả sách';
      } finally {
        returnRequestLoading.value = false;
      }
    };

    const downloadBorrowSlip = async (maPhieuMuon, maDocGia) => {
      try {
        loading.value = true;
        const path = [maPhieuMuon, maDocGia].map(encodeURIComponent).join('/');
        const response = await api.get(`/muonsach/export/borrow/${path}`, { responseType: 'blob' });
        const url = window.URL.createObjectURL(new Blob([response.data]));
        const link = document.createElement('a');
        link.href = url;
        link.setAttribute('download', `phieu_muon_${maPhieuMuon}.pdf`);
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        window.URL.revokeObjectURL(url);
      } catch (err) {
        showError(err.response?.data?.message || 'Không thể tải phiếu mượn');
      } finally {
        loading.value = false;
      }
    };

    const downloadReturnSlip = async (maPhieuTra, maChiTietPM) => {
      try {
        loading.value = true;
        const path = [maPhieuTra, maChiTietPM].map(encodeURIComponent).join('/');
        const response = await api.get(`/muonsach/export/return/${path}`, { responseType: 'blob' });
        const url = window.URL.createObjectURL(new Blob([response.data]));
        const link = document.createElement('a');
        link.href = url;
        link.setAttribute('download', `phieu_tra_${maPhieuTra}.pdf`);
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        window.URL.revokeObjectURL(url);
      } catch (err) {
        showError(err.response?.data?.message || 'Không thể tải phiếu trả');
      } finally {
        loading.value = false;
      }
    };

    const downloadPenaltyForm = async (maPhieuTra, maChiTietPM) => {
      try {
        loading.value = true;
        const path = [maPhieuTra, maChiTietPM].map(encodeURIComponent).join('/');
        const response = await api.get(`/muonsach/export/penalty/${path}`, { responseType: 'blob' });
        const url = window.URL.createObjectURL(new Blob([response.data]));
        const link = document.createElement('a');
        link.href = url;
        link.setAttribute('download', `form_phat_${maPhieuTra}.pdf`);
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        window.URL.revokeObjectURL(url);
      } catch (err) {
        showError(err.response?.data?.message || 'Không thể tải phiếu phạt');
      } finally {
        loading.value = false;
      }
    };

    const clearError = () => {
      error.value = null;
      store.commit('borrow/CLEAR_ERROR');
    };

    let historyRefreshTimer;
    onMounted(() => {
      fetchHistory();
      historyRefreshTimer = window.setInterval(async () => {
        if (document.hidden || !historyInitialized) return;
        const pendingIds = new Set(borrowHistory.value
          .filter(request => request.trangThai === 'Chờ duyệt')
          .map(request => String(request.maPhieuMuon)));
        try {
          await store.dispatch('borrow/fetchBorrowHistory');
          const newlyAdjusted = borrowHistory.value.find(request =>
            pendingIds.has(String(request.maPhieuMuon)) &&
            request.trangThai === 'Đang mượn' &&
            request.dieuChinhSoLuong?.length
          );
          if (newlyAdjusted) {
            const summary = newlyAdjusted.dieuChinhSoLuong
              .map(item => `${item.tenSach}: ${item.approved}/${item.requested} quyển`)
              .join(', ');
            successMessage.value = `Thư viện đã duyệt phiếu #PM${newlyAdjusted.maPhieuMuon} theo tồn kho hiện có. ${summary}.`;
          }
        } catch (_) {
          // Keep the current history visible if a background refresh fails.
        }
      }, 15000);
    });
    onBeforeUnmount(() => window.clearInterval(historyRefreshTimer));

    return {
      currentTab,
      filteredRequests,
      loading,
      returnRequestLoading,
      error,
      successMessage,
      searchTerm,
      quantityAdjustmentNotifications,
      outstandingCopies,
      remainingCopies,
      quotaPercent,
      remainingPercent,
      totalFines,
      countAll,
      countActive,
      countPending,
      countReturnRequested,
      countRejected,
      countReturned,
      formatDate,
      getDayOfWeek,
      getRemainingDays,
      formatCurrency,
      hasReturns,
      firstReturn,
      firstPenalizedReturn,
      getTotalFine,
      getDisplayedFine,
      isEstimatedFine,
      getStatusBadgeClass,
      getStatusIconClass,
      getImageUrl,
      onImgError,
      clearError,
      downloadBorrowSlip,
      downloadReturnSlip,
      downloadPenaltyForm,
      requestReturn,
      fetchHistory
    };
  }
};
</script>

<style scoped>
@import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap');

/* ── Container ───────────────────────────────────────────── */
.borrow-history-page {
  font-family: 'Plus Jakarta Sans', system-ui, -apple-system, sans-serif;
  color: #123328;
  padding: 1.5rem 0.5rem 3.5rem;
  min-height: 80vh;
}

/* ── Page Header ─────────────────────────────────────────── */
.page-header {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 1rem;
  margin-bottom: 1.75rem;
  flex-wrap: wrap;
}
.page-title {
  font-size: 1.65rem;
  font-weight: 800;
  color: #123328;
  letter-spacing: -0.4px;
  display: flex;
  align-items: center;
  gap: 10px;
  margin-bottom: 0.25rem;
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
  font-size: 0.9rem;
  color: #5d756a;
  margin: 0;
  padding-left: 15px;
}
.quota-pill {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  background: #ffffff;
  border: 1px solid rgba(30, 107, 83, 0.2);
  border-radius: 999px;
  padding: 8px 16px;
  font-size: 0.85rem;
  font-weight: 600;
  color: #123328;
  box-shadow: 0 2px 8px rgba(18, 50, 38, 0.04);
}
.text-emerald { color: #1e6b53; }

/* ── Alerts ──────────────────────────────────────────────── */
.error-alert, .success-alert {
  padding: 0.85rem 1.25rem;
  border-radius: 14px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
  margin-bottom: 1.5rem;
  font-size: 0.9rem;
}
.error-alert {
  background: #fef2f2;
  border: 1px solid #fecaca;
  color: #991b1b;
}
.error-alert__content, .success-alert__content {
  display: flex;
  align-items: center;
  flex: 1;
  font-weight: 500;
}
.error-alert__actions {
  display: flex;
  align-items: center;
  gap: 0.5rem;
}
.btn-retry {
  background: #ffffff;
  border: 1px solid #f87171;
  color: #b91c1c;
  padding: 0.35rem 0.85rem;
  border-radius: 8px;
  font-size: 0.82rem;
  font-weight: 600;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  transition: all 0.2s;
}
.btn-retry:hover {
  background: #fee2e2;
}
.error-alert__close, .success-alert__close {
  background: none;
  border: none;
  font-size: 1.25rem;
  line-height: 1;
  color: inherit;
  cursor: pointer;
  padding: 0.2rem 0.4rem;
  border-radius: 4px;
  opacity: 0.7;
}
.error-alert__close:hover, .success-alert__close:hover { opacity: 1; }

.success-alert {
  background: #ecfdf5;
  border: 1px solid #a7f3d0;
  color: #065f46;
}

/* ── 3 STATS CARDS ───────────────────────────────────────── */
.stats-row {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 18px;
  margin-bottom: 24px;
}
@media (max-width: 991px) {
  .stats-row {
    grid-template-columns: 1fr;
  }
}
.stat-card {
  background: #ffffff;
  border: 1px solid rgba(30, 107, 83, 0.14);
  border-radius: 18px;
  padding: 18px 22px;
  display: flex;
  align-items: center;
  gap: 16px;
  box-shadow: 0 4px 16px rgba(18, 50, 38, 0.03);
  transition: transform 0.2s, box-shadow 0.2s;
}
.stat-card:hover {
  transform: translateY(-2px);
  box-shadow: 0 8px 24px rgba(18, 50, 38, 0.06);
}
.stat-icon {
  width: 48px;
  height: 48px;
  border-radius: 14px;
  display: grid;
  place-items: center;
  font-size: 18px;
  flex-shrink: 0;
}
.stat-icon--emerald {
  background: rgba(30, 107, 83, 0.1);
  color: #1e6b53;
}
.stat-icon--amber {
  background: #fef3c7;
  color: #d97706;
}
.stat-icon--blue {
  background: #e0f2fe;
  color: #0284c7;
}
.stat-info { flex: 1; }
.stat-label {
  font-size: 11.5px;
  font-weight: 700;
  color: #647b71;
  text-transform: uppercase;
  letter-spacing: 0.4px;
}
.stat-value {
  font-size: 22px;
  font-weight: 800;
  color: #123328;
  margin: 3px 0;
}
.stat-unit {
  font-size: 13.5px;
  font-weight: 600;
  color: #647b71;
}
.stat-sub {
  font-size: 11.5px;
  color: #5a7569;
  display: flex;
  align-items: center;
  gap: 4px;
}
.progress-track {
  width: 100%;
  height: 6px;
  background: #eef3f0;
  border-radius: 999px;
  overflow: hidden;
  margin-top: 8px;
}
.progress-bar {
  height: 100%;
  border-radius: 999px;
  transition: width 0.3s ease;
}
.progress-bar--emerald {
  background: linear-gradient(90deg, #1fa57a, #165340);
}
.progress-bar--blue {
  background: linear-gradient(90deg, #38bdf8, #0284c7);
}
.progress-bar--danger {
  background: linear-gradient(90deg, #f87171, #dc2626);
}

/* ── TOOLBAR: Search & Pill Tabs ─────────────────────────── */
.toolbar-card {
  background: #ffffff;
  border: 1px solid rgba(30, 107, 83, 0.12);
  border-radius: 18px;
  padding: 14px 18px;
  margin-bottom: 24px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  box-shadow: 0 4px 16px rgba(18, 50, 38, 0.03);
  flex-wrap: wrap;
}
.search-input-wrap {
  position: relative;
  display: flex;
  align-items: center;
  width: 100%;
  max-width: 320px;
}
.search-input-wrap i {
  position: absolute;
  left: 14px;
  color: #1e6b53;
  font-size: 13.5px;
}
.search-input-field {
  width: 100%;
  height: 42px;
  padding: 0 36px 0 38px;
  border: 1.5px solid #dce4e0;
  border-radius: 12px;
  font-family: inherit;
  font-size: 13px;
  color: #123328;
  background: #fbfcfb;
  outline: none;
  transition: border-color 0.2s, box-shadow 0.2s;
}
.search-input-field:focus {
  border-color: #1e6b53;
  background: #ffffff;
  box-shadow: 0 0 0 3px rgba(30, 107, 83, 0.1);
}
.search-clear-btn {
  position: absolute;
  right: 12px;
  background: none;
  border: none;
  color: #8b9e95;
  cursor: pointer;
  padding: 4px;
  font-size: 12px;
}
.search-clear-btn:hover { color: #123328; }

.tab-pills-wrap {
  display: flex;
  align-items: center;
  gap: 6px;
  overflow-x: auto;
  max-width: 100%;
  padding-bottom: 2px;
}
.tab-pills-wrap::-webkit-scrollbar { display: none; }
.tab-pill {
  padding: 8px 16px;
  border-radius: 999px;
  font-family: inherit;
  font-size: 12.5px;
  font-weight: 600;
  color: #536b61;
  background: #f1f5f2;
  border: 1px solid transparent;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  gap: 7px;
  white-space: nowrap;
  transition: all 0.2s;
}
.tab-pill:hover {
  background: #e5ece7;
  color: #1e6b53;
}
.tab-pill.active {
  background: #1e6b53;
  color: #ffffff;
  font-weight: 700;
  box-shadow: 0 4px 12px rgba(30, 107, 83, 0.25);
}
.tab-badge {
  padding: 1px 7px;
  border-radius: 999px;
  font-size: 10.5px;
  font-weight: 800;
}
.tab-pill.active .tab-badge {
  background: rgba(255, 255, 255, 0.25);
  color: #ffffff;
}
.tab-pill:not(.active) .tab-badge {
  background: rgba(30, 107, 83, 0.1);
  color: #1e6b53;
}

/* ── MODERN DATA TABLE ───────────────────────────────────── */
.table-card {
  background: #ffffff;
  border: 1px solid rgba(30, 107, 83, 0.12);
  border-radius: 18px;
  overflow: hidden;
  box-shadow: 0 4px 18px rgba(18, 50, 38, 0.04);
}
.table-scroll-hint {
  padding: 0.5rem 1rem;
  background: #f8faf9;
  color: #647b71;
  font-size: 0.8rem;
  border-bottom: 1px solid #ebe6dc;
  text-align: center;
}
.table-responsive { overflow-x: auto; }
.custom-table {
  width: 100%;
  border-collapse: collapse;
  text-align: left;
}
.custom-table th {
  padding: 14px 20px;
  background: #fafaf7;
  border-bottom: 1px solid #ebe6dc;
  font-size: 11.5px;
  font-weight: 700;
  color: #647b71;
  text-transform: uppercase;
  letter-spacing: 0.5px;
}
.custom-table td {
  padding: 16px 20px;
  border-bottom: 1px solid #f2ede4;
  font-size: 13.5px;
  vertical-align: middle;
  color: #123328;
}
.custom-table tbody tr:hover td {
  background: #fbfcfb;
}

/* Book Cell */
.book-cell {
  display: flex;
  align-items: center;
  gap: 14px;
  margin-bottom: 8px;
}
.book-cell:last-child { margin-bottom: 0; }
.book-mini-cover {
  width: 44px;
  height: 58px;
  border-radius: 8px;
  background: #ebe7de;
  overflow: hidden;
  flex-shrink: 0;
  box-shadow: 0 2px 6px rgba(0,0,0,0.08);
}
.book-mini-cover img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}
.book-cell-info {
  display: flex;
  flex-direction: column;
  gap: 4px;
  min-width: 0;
}
.book-cell-title {
  font-weight: 700;
  font-size: 14px;
  color: #123328;
  line-height: 1.35;
  white-space: normal;
  word-break: break-word;
}
.book-cell-meta {
  font-size: 11.5px;
  color: #6e887d;
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
}
.code-pill {
  background: #f0f4f1;
  padding: 2px 8px;
  border-radius: 6px;
  font-weight: 600;
  color: #2b5042;
}
.qty-pill {
  color: #556c62;
  font-weight: 500;
}
.phieu-pill {
  font-weight: 700;
  color: #1e6b53;
}

/* Date Box */
.date-box {
  display: flex;
  flex-direction: column;
  gap: 3px;
}
.date-main {
  font-size: 13px;
  font-weight: 700;
  color: #123328;
}
.date-sub {
  font-size: 11.5px;
  color: #647b71;
  font-weight: 500;
}
.due-pill {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  font-size: 11px;
  font-weight: 700;
  padding: 3px 8px;
  border-radius: 999px;
  margin-top: 3px;
  width: fit-content;
}
.due-pill--ok {
  background: #f0fdf4;
  color: #15803d;
  border: 1px solid #bbf7d0;
}
.due-pill--warning {
  background: #fefce8;
  color: #a16207;
  border: 1px solid #fef08a;
}
.due-pill--danger {
  background: #fef2f2;
  color: #dc2626;
  border: 1px solid #fecaca;
}
.due-pill--returned {
  background: #f1f5f9;
  color: #475569;
  border: 1px solid #e2e8f0;
}
.fine-tag-badge {
  display: inline-flex;
  align-items: center;
  font-size: 11px;
  font-weight: 700;
  padding: 2px 7px;
  border-radius: 6px;
  background: #fee2e2;
  color: #dc2626;
}
.status-cell {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 6px;
}

/* Status Badges */
.status-badge {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 5px 12px;
  border-radius: 999px;
  font-size: 12px;
  font-weight: 700;
  white-space: nowrap;
}
.status-badge--active {
  background: rgba(30, 107, 83, 0.1);
  color: #1e6b53;
  border: 1px solid rgba(30, 107, 83, 0.25);
}
.status-badge--pending {
  background: #fef3c7;
  color: #b45309;
  border: 1px solid #fde68a;
}
.status-badge--returned {
  background: #f1f5f9;
  color: #475569;
  border: 1px solid #e2e8f0;
}
.status-badge--requested {
  background: #e0f2fe;
  color: #0369a1;
  border: 1px solid #bae6fd;
}
.status-badge--rejected {
  background: #fee2e2;
  color: #b91c1c;
  border: 1px solid #fecaca;
}

/* Action Group */
.action-group {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
}
.btn-act {
  width: 36px;
  height: 36px;
  border-radius: 10px;
  border: none;
  display: grid;
  place-items: center;
  font-size: 13.5px;
  cursor: pointer;
  transition: all 0.2s;
}
.btn-act--return {
  background: rgba(30, 107, 83, 0.1);
  color: #1e6b53;
  border: 1px solid rgba(30, 107, 83, 0.25);
}
.btn-act--return:hover:not(:disabled) {
  background: #1e6b53;
  color: #ffffff;
  box-shadow: 0 4px 10px rgba(30, 107, 83, 0.25);
}
.btn-act--pdf {
  background: #f1f5f2;
  color: #3b5247;
  border: 1px solid #dce4e0;
}
.btn-act--pdf:hover {
  background: #1e6b53;
  color: #ffffff;
  border-color: #1e6b53;
}
.btn-act--invoice {
  background: #f0fdf4;
  color: #15803d;
  border: 1px solid #bbf7d0;
}
.btn-act--invoice:hover {
  background: #15803d;
  color: #ffffff;
}
.btn-act--penalty {
  background: #fef2f2;
  color: #dc2626;
  border: 1px solid #fecaca;
}
.btn-act--penalty:hover {
  background: #dc2626;
  color: #ffffff;
}
.btn-act:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

/* Empty State */
.empty-state {
  text-align: center;
  padding: 3.5rem 1rem;
}
.empty-state__icon {
  width: 60px;
  height: 60px;
  border-radius: 16px;
  background: #f1f5f2;
  color: #647b71;
  display: grid;
  place-items: center;
  font-size: 24px;
  margin: 0 auto 1rem;
}
.empty-state__title {
  font-size: 1.1rem;
  font-weight: 700;
  color: #123328;
  margin-bottom: 0.35rem;
}
.empty-state__sub {
  font-size: 0.88rem;
  color: #647b71;
  margin: 0;
}
.quantity-notification { margin: 0 0 1rem; padding: 14px 16px; border: 1px solid #b8e1cd; border-left: 4px solid #20a477; border-radius: 12px; background: #effaf4; color: #176b4c; }
.quantity-notification h2 { margin: 0 0 8px; font-size: .95rem; font-weight: 800; }
.quantity-notification h2 i { margin-right: 7px; }
.quantity-notification__request + .quantity-notification__request { margin-top: 10px; padding-top: 10px; border-top: 1px solid #d5ebdf; }
.quantity-notification__request strong { font-size: .82rem; }
.quantity-notification__request ul { margin: 5px 0 0; padding-left: 1.2rem; color: #4d6f60; font-size: .78rem; }
</style>
