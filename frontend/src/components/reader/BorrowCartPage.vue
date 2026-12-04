<template>
  <div class="borrow-cart-page">
    <LoadingSpinner :show="loading" />

    <!-- Page Header (Concept 2: Full Page Header with Back Action) -->
    <div class="page-header">
      <div class="page-header__left">
        <h1 class="page-title">Giỏ mượn sách</h1>
        <p class="page-sub">Kiểm tra lại các đầu sách đã chọn, thiết lập lịch trình mượn và gửi yêu cầu đến thư viện</p>
      </div>
      <div class="page-header__right">
        <button class="btn-back-shelf" @click="goToShelf" aria-label="Quay lại kho sách">
          <i class="fas fa-arrow-left me-2" aria-hidden="true"></i>
          <span>Tiếp tục chọn sách</span>
        </button>
      </div>
    </div>

    <!-- Empty State -->
    <div v-if="!borrowCart.length" class="cart-empty-card">
      <div class="cart-empty-icon">
        <i class="fas fa-shopping-basket" aria-hidden="true"></i>
      </div>
      <h3 class="cart-empty-title">Giỏ mượn của bạn đang trống</h3>
      <p class="cart-empty-sub">Hãy khám phá kho sách phong phú của thư viện và thêm các tựa sách bạn yêu thích vào giỏ mượn.</p>
      <button class="btn-explore-books" @click="goToShelf">
        <i class="fas fa-book me-2" aria-hidden="true"></i>
        <span>Khám phá kho sách ngay</span>
      </button>
    </div>

    <!-- Active Cart Content (Concept 2: 2-Column Full Page Layout) -->
    <div v-else>
      <!-- Policy Info Notice Banner -->
      <div class="cart-notice-banner" role="status">
        <i class="fas fa-info-circle me-2" aria-hidden="true"></i>
        <span>
          Yêu cầu mượn sau khi gửi sẽ ở trạng thái <strong>Chờ duyệt</strong>. Sau khi thủ thư xác nhận, bạn có thể đến quầy thư viện để nhận sách và theo dõi ngày hẹn trả trên trang Lịch sử mượn.
        </span>
      </div>

      <div class="cart-layout">
        <!-- Left Column: Books Table List (65%) -->
        <div class="cart-table-card">
          <div class="cart-table-card__head">
            <div class="cart-table-card__title">
              <i class="fas fa-books me-2 text-emerald" aria-hidden="true"></i>
              <span>Danh sách sách trong phiếu mượn</span>
            </div>
            <div class="cart-head-actions">
              <span class="cart-table-card__count">{{ borrowCart.length }} đầu sách</span>
              <button
                class="btn-clear-cart"
                @click="clearEntireCart"
                title="Xóa tất cả sách trong giỏ"
                aria-label="Xóa tất cả sách trong giỏ"
              >
                <i class="fas fa-trash-alt me-1" aria-hidden="true"></i>
                <span>Xóa tất cả</span>
              </button>
            </div>
          </div>

          <div class="table-responsive">
            <table class="cart-table" aria-label="Danh sách sách trong giỏ mượn">
              <thead>
                <tr>
                  <th scope="col" style="min-width: 260px;">Sách đã chọn</th>
                  <th scope="col" style="min-width: 130px; text-align: center;">Số lượng</th>
                  <th scope="col" style="min-width: 130px;">Tình trạng kho</th>
                  <th scope="col" style="width: 60px; text-align: center;">Xóa</th>
                </tr>
              </thead>
              <tbody>
                <tr
                  v-for="item in borrowCart"
                  :key="`${item.maSach}:${item.maTacGia}:${item.maTheLoai}`"
                >
                  <!-- Book Info -->
                  <td>
                    <div class="cart-book-col">
                      <div class="cart-page-cover">
                        <img
                          :src="getImageUrl(item.imagePath)"
                          :alt="item.tenSach"
                          class="cart-book-img"
                          @error="onImgError"
                        />
                      </div>
                      <div class="cart-page-info">
                        <span class="cart-page-title" :title="item.tenSach">{{ item.tenSach }}</span>
                        <div class="cart-page-meta">
                          <span class="meta-tag">Mã sách: {{ item.maSach }}</span>
                          <span v-if="item.NhaXuatBan?.tenNXB" class="meta-tag">• {{ item.NhaXuatBan.tenNXB }}</span>
                          <span v-if="item.TacGia?.tenTacGia" class="meta-tag">• {{ item.TacGia.tenTacGia }}</span>
                        </div>
                      </div>
                    </div>
                  </td>

                  <!-- Quantity Stepper -->
                  <td style="text-align: center;">
                    <div class="qty-stepper">
                      <button
                        type="button"
                        class="stepper-btn"
                        @click="changeQty(item, -1)"
                        :disabled="item.soLuongSachMuon <= 1"
                        :aria-label="`Giảm số lượng sách ${item.tenSach}`"
                      >−</button>
                      <input
                        type="number"
                        class="stepper-val"
                        v-model.number="item.soLuongSachMuon"
                        :min="1"
                        :max="item.soLuongHienCo"
                        @change="validateQuantity(item)"
                        :aria-label="`Số lượng ${item.tenSach}`"
                      />
                      <button
                        type="button"
                        class="stepper-btn"
                        @click="changeQty(item, 1)"
                        :disabled="item.soLuongSachMuon >= item.soLuongHienCo || totalCartQty >= remainingBorrowLimit"
                        :aria-label="`Tăng số lượng sách ${item.tenSach}`"
                      >+</button>
                    </div>
                    <div v-if="item.soLuongSachMuon > item.soLuongHienCo" class="qty-warning-text">
                      Tối đa {{ item.soLuongHienCo }}
                    </div>
                  </td>

                  <!-- Stock Status -->
                  <td>
                    <span class="stock-tag">
                      <i class="fas fa-check-circle me-1" aria-hidden="true"></i>
                      Còn {{ item.soLuongHienCo }} quyển
                    </span>
                  </td>

                  <!-- Delete Item Action -->
                  <td style="text-align: center;">
                    <button
                      type="button"
                      class="btn-delete-row"
                      @click="removeFromCart(item)"
                      :title="`Xóa ${item.tenSach} khỏi giỏ`"
                      :aria-label="`Xóa ${item.tenSach} khỏi giỏ`"
                    >
                      <i class="fas fa-trash-alt" aria-hidden="true"></i>
                    </button>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        <!-- Right Column: Sticky Loan Summary Card (35%) -->
        <div class="summary-card">
          <div class="summary-title">
            <i class="fas fa-file-invoice" aria-hidden="true"></i>
            <span>Tóm tắt yêu cầu mượn</span>
          </div>

          <!-- Quota Indicator Box -->
          <div class="summary-quota-box" :class="{ 'summary-quota-box--warning': isOverLimit }">
            <div class="summary-quota-top">
              <span>Hạn mức mượn</span>
              <span class="quota-counter">{{ totalCartQty }} / {{ remainingBorrowLimit }} quyển</span>
            </div>
            <div class="summary-quota-bar">
              <div
                class="summary-quota-fill"
                :class="{ 'summary-quota-fill--danger': isOverLimit }"
                :style="{ width: Math.min(100, (totalCartQty / (remainingBorrowLimit || 1)) * 100) + '%' }"
              ></div>
            </div>
            <div class="summary-quota-hint">
              <span>Đang mượn/chờ duyệt: <strong>{{ outstandingCopies }}</strong>/5 quyển</span>
              <span v-if="!isOverLimit">• Còn mượn được: <strong>{{ remainingBorrowLimit - totalCartQty }}</strong> quyển</span>
            </div>
            <div v-if="isOverLimit" class="quota-error-alert" role="alert">
              <i class="fas fa-exclamation-triangle me-1" aria-hidden="true"></i>
              Vượt quá hạn mức mượn cho phép. Vui lòng giảm bớt sách trong giỏ.
            </div>
          </div>

          <!-- Date Schedule Picker -->
          <div class="summary-date-section">
            <div class="summary-date-title">
              <i class="fas fa-calendar-alt text-emerald" aria-hidden="true"></i>
              <span>Lịch trình nhận &amp; hẹn trả sách</span>
            </div>

            <div class="summary-date-row">
              <div class="summary-date-item">
                <label for="borrow-date-page">
                  <i class="fas fa-calendar-check me-1" aria-hidden="true"></i>Ngày nhận sách
                </label>
                <input
                  type="date"
                  id="borrow-date-page"
                  class="date-picker-input"
                  v-model="borrowDate"
                  :min="minBorrowDate"
                  @change="onBorrowDateChange"
                  required
                />
              </div>

              <div class="summary-date-item">
                <label for="return-date-page">
                  <i class="fas fa-calendar-day me-1" aria-hidden="true"></i>Ngày hẹn trả
                </label>
                <input
                  type="date"
                  id="return-date-page"
                  class="date-picker-input"
                  v-model="returnDate"
                  :min="borrowDate || minBorrowDate"
                  @change="onReturnDateChange"
                  required
                />
              </div>
            </div>

            <div v-if="dateError" class="date-error-msg" role="alert">
              <i class="fas fa-circle-exclamation me-1" aria-hidden="true"></i>{{ dateError }}
            </div>
            <div v-else class="summary-date-dur">
              <span>Thời hạn mượn:</span>
              <strong class="text-emerald">{{ loanDurationDays }} ngày (Mặc định 14 ngày)</strong>
            </div>
          </div>

          <!-- Totals Breakdown -->
          <div class="summary-totals-list">
            <div class="summary-total-item">
              <span>Số đầu sách đã chọn:</span>
              <strong>{{ borrowCart.length }} sách</strong>
            </div>
            <div class="summary-total-item">
              <span>Phí dịch vụ mượn sách:</span>
              <strong class="text-success">0 đ (Miễn phí)</strong>
            </div>
            <div class="summary-total-item summary-total-item--highlight">
              <span>Tổng số lượng mượn:</span>
              <span class="total-qty-number">{{ totalCartQty }} quyển</span>
            </div>
          </div>

          <!-- Confirm Submit Button -->
          <button
            type="button"
            class="btn-submit-cart-page"
            @click="handleConfirmBorrow"
            :disabled="loading || !isValidCart || !borrowCart.length || isOverLimit || !!dateError"
          >
            <i v-if="loading" class="fas fa-spinner fa-spin me-2" aria-hidden="true"></i>
            <i v-else class="fas fa-paper-plane me-2" aria-hidden="true"></i>
            <span>{{ loading ? 'Đang gửi yêu cầu...' : 'Gửi yêu cầu mượn sách' }}</span>
          </button>

          <p class="rules-footer-note">
            Bằng việc gửi yêu cầu mượn, bạn đồng ý với quy định mượn trả của Thư viện và cam kết hoàn trả sách đúng hẹn.
          </p>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import { ref, computed, watch, inject, onMounted } from 'vue';
import { useStore } from 'vuex';
import LoadingSpinner from '@/components/LoadingSpinner.vue';
import { showSuccess, showError } from '@/utils/notifications';
import { getReaderBorrowCartKey, loadReaderBorrowCart } from '@/utils/readerBorrowCart';

const IMAGE_BASE_URL = (
  import.meta.env.VITE_API_IMAGE_URL
  || (import.meta.env.VITE_API_URL || 'http://localhost:5050').replace(/\/api\/?$/, '')
).replace(/\/+$/, '');
const DEFAULT_BOOK_IMG = 'uploads/default-book.jpg';

export default {
  name: 'BorrowCartPage',
  components: { LoadingSpinner },
  setup() {
    const store = useStore();
    const navigateToTab = inject('navigateToTab', null);

    const showToast = (message, type = 'info') => {
      if (type === 'error') {
        showError(message);
      } else {
        showSuccess(message);
      }
    };

    const loading = ref(false);
    const currentUser = store.getters['auth/currentUser'];
    const borrowCartKey = getReaderBorrowCartKey(currentUser);
    const borrowCart = ref(loadReaderBorrowCart(currentUser));

    watch(borrowCart, (val) => {
      localStorage.setItem(borrowCartKey, JSON.stringify(val));
      window.dispatchEvent(new Event('storage'));
    }, { deep: true });

    // Date computation
    const formatDateToYYYYMMDD = (d) => {
      const year = d.getFullYear();
      const month = String(d.getMonth() + 1).padStart(2, '0');
      const day = String(d.getDate()).padStart(2, '0');
      return `${year}-${month}-${day}`;
    };

    const addDays = (d, days) => {
      const copy = new Date(d);
      copy.setDate(copy.getDate() + days);
      return copy;
    };

    const now = new Date();
    const minBorrowDate = formatDateToYYYYMMDD(now);
    const borrowDate = ref(minBorrowDate);
    const returnDate = ref(formatDateToYYYYMMDD(addDays(now, 14)));

    const loanDurationDays = computed(() => {
      if (!borrowDate.value || !returnDate.value) return 0;
      const b = new Date(borrowDate.value);
      const r = new Date(returnDate.value);
      const diff = r.getTime() - b.getTime();
      return Math.max(0, Math.round(diff / (1000 * 60 * 60 * 24)));
    });

    const dateError = computed(() => {
      if (!borrowDate.value || !returnDate.value) return 'Vui lòng chọn ngày nhận và hẹn trả sách';
      if (new Date(returnDate.value) < new Date(borrowDate.value)) {
        return 'Ngày hẹn trả phải sau hoặc cùng ngày nhận sách';
      }
      return '';
    });

    const onBorrowDateChange = () => {
      if (!borrowDate.value) return;
      const b = new Date(borrowDate.value);
      returnDate.value = formatDateToYYYYMMDD(addDays(b, 14));
    };

    const onReturnDateChange = () => {};

    // Quota and Cart validation
    const borrowHistory = computed(() => store.getters['borrow/borrowHistory'] || []);
    const outstandingCopies = computed(() => borrowHistory.value
      .filter(request => ['Chờ duyệt', 'Đang mượn'].includes(request.trangThai))
      .reduce((total, request) => total + (request.ChiTietPhieuMuons || []).reduce(
        (quantity, detail) => quantity + Number(detail.soLuongSachMuon || 0),
        0
      ), 0));

    const remainingBorrowLimit = computed(() => Math.max(0, 5 - outstandingCopies.value));

    const totalCartQty = computed(() => {
      return borrowCart.value.reduce((sum, item) => sum + (Number(item.soLuongSachMuon) || 0), 0);
    });

    const isOverLimit = computed(() => totalCartQty.value > remainingBorrowLimit.value);

    const isItemValid = (item) => {
      const qty = Number(item.soLuongSachMuon);
      return Number.isInteger(qty) && qty >= 1 && qty <= item.soLuongHienCo;
    };

    const isValidCart = computed(() => {
      return borrowCart.value.length > 0 &&
             borrowCart.value.every(isItemValid) &&
             !isOverLimit.value;
    });

    const changeQty = (item, delta) => {
      const next = (Number(item.soLuongSachMuon) || 1) + delta;
      item.soLuongSachMuon = Math.max(1, Math.min(item.soLuongHienCo, next));
    };

    const validateQuantity = (item) => {
      let qty = parseInt(item.soLuongSachMuon, 10);
      if (isNaN(qty) || qty < 1) qty = 1;
      if (qty > item.soLuongHienCo) qty = item.soLuongHienCo;
      item.soLuongSachMuon = qty;
    };

    const removeFromCart = (item) => {
      borrowCart.value = borrowCart.value.filter(
        i => !(i.maSach === item.maSach && i.maTacGia === item.maTacGia && i.maTheLoai === item.maTheLoai)
      );
      showToast(`Đã xóa "${item.tenSach}" khỏi giỏ`, 'info');
    };

    const clearEntireCart = () => {
      if (!window.confirm('Bạn có chắc chắn muốn xóa toàn bộ sách trong giỏ mượn?')) return;
      borrowCart.value = [];
      showToast('Đã làm trống giỏ mượn sách', 'info');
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

    const goToShelf = () => {
      if (navigateToTab) {
        navigateToTab('BookList');
      } else {
        localStorage.setItem('readerCurrentComponent', 'BookList');
        window.location.reload();
      }
    };

    const handleConfirmBorrow = async () => {
      if (!isValidCart.value || !!dateError.value) return;
      try {
        loading.value = true;
        const chiTiet = borrowCart.value.map(item => ({
          maSach: item.maSach,
          maTacGia: item.maTacGia,
          maTheLoai: item.maTheLoai,
          soLuongSachMuon: item.soLuongSachMuon
        }));

        await store.dispatch('borrow/createBorrowRequest', {
          chiTiet,
          ngayMuon: borrowDate.value,
          ngayTra: returnDate.value
        });

        borrowCart.value = [];
        showToast('Yêu cầu mượn đã được gửi thành công! Trạng thái: Chờ duyệt.', 'success');

        // Navigate to BorrowHistory so user sees the new ticket
        if (navigateToTab) {
          navigateToTab('BorrowHistory');
        } else {
          localStorage.setItem('readerCurrentComponent', 'BorrowHistory');
          window.location.reload();
        }
      } catch (err) {
        const message = err.response?.data?.code === 'ACCOUNT_LOCKED'
          ? 'Tài khoản của bạn bị khóa do vi phạm quy định của thư viện. Vui lòng liên hệ thư viện để trao đổi và nộp phạt trước khi tiếp tục sử dụng thư viện trực tuyến.'
          : err.response?.data?.message || 'Có lỗi xảy ra khi gửi yêu cầu mượn';
        showToast(message, 'error');
      } finally {
        loading.value = false;
      }
    };

    onMounted(async () => {
      try {
        await store.dispatch('borrow/fetchBorrowHistory');
      } catch (_) {}
    });

    return {
      loading,
      borrowCart,
      minBorrowDate,
      borrowDate,
      returnDate,
      loanDurationDays,
      dateError,
      onBorrowDateChange,
      onReturnDateChange,
      outstandingCopies,
      remainingBorrowLimit,
      totalCartQty,
      isOverLimit,
      isValidCart,
      isItemValid,
      changeQty,
      validateQuantity,
      removeFromCart,
      clearEntireCart,
      getImageUrl,
      onImgError,
      goToShelf,
      handleConfirmBorrow
    };
  }
};
</script>

<style scoped>
@import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap');

/* ── Container ───────────────────────────────────────────── */
.borrow-cart-page {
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

.btn-back-shelf {
  display: inline-flex;
  align-items: center;
  padding: 8px 18px;
  border-radius: 12px;
  background: #ffffff;
  border: 1.5px solid #dce4e0;
  color: #2b4c3e;
  font-size: 0.88rem;
  font-weight: 700;
  cursor: pointer;
  transition: all 0.2s;
  box-shadow: 0 2px 6px rgba(18, 50, 38, 0.03);
}
.btn-back-shelf:hover {
  border-color: #1e6b53;
  color: #1e6b53;
  background: #f1f6f3;
  transform: translateX(-2px);
}

/* ── Policy Notice Banner ────────────────────────────────── */
.cart-notice-banner {
  background: #eef7f3;
  border: 1px solid #cce5d9;
  border-radius: 14px;
  padding: 12px 18px;
  margin-bottom: 24px;
  display: flex;
  align-items: center;
  font-size: 0.88rem;
  color: #1c523f;
  line-height: 1.45;
}
.cart-notice-banner i {
  color: #1e6b53;
  font-size: 1.1rem;
  flex-shrink: 0;
}

/* ── Empty State Card ────────────────────────────────────── */
.cart-empty-card {
  background: #ffffff;
  border: 1px solid rgba(30, 107, 83, 0.14);
  border-radius: 20px;
  padding: 4rem 2rem;
  text-align: center;
  max-width: 620px;
  margin: 2rem auto;
  box-shadow: 0 6px 20px rgba(18, 50, 38, 0.04);
}
.cart-empty-icon {
  width: 72px;
  height: 72px;
  border-radius: 20px;
  background: #f1f7f4;
  color: #1e6b53;
  display: grid;
  place-items: center;
  font-size: 32px;
  margin: 0 auto 1.25rem;
}
.cart-empty-title {
  font-size: 1.35rem;
  font-weight: 800;
  color: #123328;
  margin-bottom: 0.4rem;
}
.cart-empty-sub {
  font-size: 0.92rem;
  color: #5d756a;
  margin-bottom: 1.75rem;
  line-height: 1.5;
}
.btn-explore-books {
  display: inline-flex;
  align-items: center;
  padding: 11px 24px;
  border-radius: 12px;
  background: linear-gradient(135deg, #1fa57a, #165340);
  color: #ffffff;
  font-size: 0.92rem;
  font-weight: 700;
  border: none;
  cursor: pointer;
  box-shadow: 0 4px 14px rgba(30, 107, 83, 0.28);
  transition: all 0.2s;
}
.btn-explore-books:hover {
  transform: translateY(-1px);
  box-shadow: 0 6px 18px rgba(30, 107, 83, 0.35);
}

/* ── CONCEPT 2: 2-COLUMN LAYOUT ─────────────────────────── */
.cart-layout {
  display: grid;
  grid-template-columns: 1fr 380px;
  gap: 24px;
  align-items: start;
}
@media (max-width: 991px) {
  .cart-layout {
    grid-template-columns: 1fr;
  }
}

/* ── Left Column: Table Card ─────────────────────────────── */
.cart-table-card {
  background: #ffffff;
  border: 1px solid rgba(30, 107, 83, 0.14);
  border-radius: 20px;
  overflow: hidden;
  box-shadow: 0 4px 18px rgba(18, 50, 38, 0.04);
}
.cart-table-card__head {
  padding: 16px 22px;
  background: #fafaf7;
  border-bottom: 1px solid #ece7dd;
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 12px;
  flex-wrap: wrap;
}
.cart-table-card__title {
  font-size: 15px;
  font-weight: 800;
  color: #123328;
  display: flex;
  align-items: center;
}
.cart-head-actions {
  display: flex;
  align-items: center;
  gap: 10px;
}
.cart-table-card__count {
  font-size: 12px;
  font-weight: 700;
  color: #1e6b53;
  background: rgba(30, 107, 83, 0.1);
  padding: 4px 12px;
  border-radius: 999px;
}
.btn-clear-cart {
  background: none;
  border: 1px solid #fecaca;
  color: #dc2626;
  font-size: 12px;
  font-weight: 600;
  padding: 3px 10px;
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.2s;
}
.btn-clear-cart:hover {
  background: #fee2e2;
}

.table-responsive { overflow-x: auto; }
.cart-table {
  width: 100%;
  border-collapse: collapse;
}
.cart-table th {
  padding: 12px 22px;
  background: #ffffff;
  border-bottom: 1px solid #f0ece3;
  font-size: 11px;
  font-weight: 700;
  color: #728c80;
  text-transform: uppercase;
  letter-spacing: 0.5px;
  text-align: left;
}
.cart-table td {
  padding: 16px 22px;
  border-bottom: 1px solid #f2eee6;
  vertical-align: middle;
  color: #123328;
}
.cart-table tr:last-child td { border-bottom: none; }
.cart-table tr:hover td { background: #fafcfa; }

/* Book Info Column */
.cart-book-col {
  display: flex;
  align-items: center;
  gap: 14px;
}
.cart-page-cover {
  width: 52px;
  height: 68px;
  border-radius: 8px;
  background: #ece7de;
  overflow: hidden;
  flex-shrink: 0;
  box-shadow: 0 2px 6px rgba(0,0,0,0.08);
}
.cart-book-img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}
.cart-page-info {
  display: flex;
  flex-direction: column;
  gap: 3px;
  min-width: 0;
}
.cart-page-title {
  font-size: 14px;
  font-weight: 700;
  color: #123328;
  line-height: 1.35;
}
.cart-page-meta {
  font-size: 11.5px;
  color: #647b71;
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}
.meta-tag {
  white-space: nowrap;
}

/* Stepper (- 1 +) */
.qty-stepper {
  display: inline-flex;
  align-items: center;
  background: #f1f5f2;
  border: 1.5px solid #dbe3de;
  border-radius: 10px;
  height: 32px;
  overflow: hidden;
}
.stepper-btn {
  width: 30px;
  height: 100%;
  border: none;
  background: none;
  font-size: 13.5px;
  font-weight: 700;
  color: #123328;
  cursor: pointer;
  display: grid;
  place-items: center;
  transition: background 0.15s;
}
.stepper-btn:hover:not(:disabled) {
  background: #e0eae4;
  color: #1e6b53;
}
.stepper-btn:disabled {
  opacity: 0.35;
  cursor: not-allowed;
}
.stepper-val {
  width: 36px;
  height: 100%;
  border: none;
  background: none;
  text-align: center;
  font-family: inherit;
  font-size: 12.5px;
  font-weight: 800;
  color: #123328;
  outline: none;
}
.qty-warning-text {
  font-size: 10.5px;
  color: #dc2626;
  font-weight: 600;
  margin-top: 2px;
}

/* Stock Tag */
.stock-tag {
  font-size: 11.5px;
  font-weight: 600;
  color: #15803d;
  background: #f0fdf4;
  border: 1px solid #bbf7d0;
  padding: 3px 9px;
  border-radius: 6px;
  white-space: nowrap;
  display: inline-flex;
  align-items: center;
}

/* Delete Row Button */
.btn-delete-row {
  width: 34px;
  height: 34px;
  border-radius: 10px;
  border: 1px solid #fee2e2;
  background: #fff5f5;
  color: #ef4444;
  display: grid;
  place-items: center;
  cursor: pointer;
  margin: 0 auto;
  transition: all 0.2s;
  font-size: 12.5px;
}
.btn-delete-row:hover {
  background: #ef4444;
  color: #ffffff;
  box-shadow: 0 3px 8px rgba(239, 68, 68, 0.25);
}

/* ── Right Column: Sticky Summary Card (35%) ─────────────── */
.summary-card {
  background: #ffffff;
  border: 1px solid rgba(30, 107, 83, 0.14);
  border-radius: 20px;
  padding: 22px;
  box-shadow: 0 6px 22px rgba(18, 50, 38, 0.05);
  position: sticky;
  top: 24px;
}
.summary-title {
  font-size: 15px;
  font-weight: 800;
  color: #123328;
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 16px;
  padding-bottom: 12px;
  border-bottom: 1px solid #f0ebe1;
}
.summary-title i { color: #1e6b53; }

/* Quota Box */
.summary-quota-box {
  background: #f1f7f4;
  border: 1px solid #cfe2d7;
  border-radius: 14px;
  padding: 12px 14px;
  margin-bottom: 18px;
}
.summary-quota-box--warning {
  background: #fef2f2;
  border-color: #fecaca;
}
.summary-quota-top {
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-size: 12px;
  font-weight: 700;
  color: #1e6b53;
  margin-bottom: 6px;
}
.summary-quota-box--warning .summary-quota-top {
  color: #b91c1c;
}
.quota-counter {
  font-size: 12.5px;
  font-weight: 800;
}
.summary-quota-bar {
  width: 100%;
  height: 6px;
  background: #dce7e1;
  border-radius: 999px;
  overflow: hidden;
}
.summary-quota-fill {
  height: 100%;
  background: linear-gradient(90deg, #1fa57a, #165340);
  border-radius: 999px;
  transition: width 0.3s;
}
.summary-quota-fill--danger {
  background: linear-gradient(90deg, #f87171, #dc2626);
}
.summary-quota-hint {
  font-size: 11px;
  color: #557264;
  margin-top: 6px;
}
.quota-error-alert {
  margin-top: 6px;
  font-size: 11px;
  font-weight: 600;
  color: #dc2626;
}

/* Date Section */
.summary-date-section {
  margin-bottom: 18px;
}
.summary-date-title {
  font-size: 12px;
  font-weight: 700;
  color: #384e44;
  margin-bottom: 8px;
  display: flex;
  align-items: center;
  gap: 6px;
}
.summary-date-row {
  display: flex;
  flex-direction: column;
  gap: 10px;
}
.summary-date-item label {
  font-size: 11px;
  font-weight: 600;
  color: #647b71;
  display: block;
  margin-bottom: 4px;
}
.date-picker-input {
  width: 100%;
  height: 38px;
  border: 1.5px solid #dce4e0;
  border-radius: 10px;
  padding: 0 12px;
  font-family: inherit;
  font-size: 12.5px;
  color: #123328;
  background: #fdfdfd;
  outline: none;
  transition: all 0.2s;
}
.date-picker-input:focus {
  border-color: #1e6b53;
  box-shadow: 0 0 0 3px rgba(30, 107, 83, 0.1);
}
.summary-date-dur {
  margin-top: 6px;
  font-size: 11.5px;
  color: #647b71;
  display: flex;
  justify-content: space-between;
}
.date-error-msg {
  margin-top: 6px;
  font-size: 11px;
  color: #dc2626;
  font-weight: 600;
}

/* Totals List */
.summary-totals-list {
  border-top: 1px solid #f0ece3;
  padding-top: 14px;
  margin-bottom: 18px;
  display: flex;
  flex-direction: column;
  gap: 9px;
  font-size: 12.5px;
}
.summary-total-item {
  display: flex;
  justify-content: space-between;
  color: #5b7569;
}
.summary-total-item--highlight {
  font-size: 14.5px;
  font-weight: 800;
  color: #123328;
  border-top: 1px dashed #e6e0d5;
  padding-top: 10px;
  margin-top: 4px;
}
.total-qty-number {
  color: #1e6b53;
  font-size: 17px;
}

/* Submit Button */
.btn-submit-cart-page {
  width: 100%;
  height: 46px;
  border-radius: 12px;
  background: linear-gradient(135deg, #1fa57a, #165340);
  color: #ffffff;
  font-family: inherit;
  font-size: 13.5px;
  font-weight: 800;
  border: none;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  box-shadow: 0 4px 14px rgba(30, 107, 83, 0.28);
  transition: all 0.2s;
}
.btn-submit-cart-page:hover:not(:disabled) {
  box-shadow: 0 6px 18px rgba(30, 107, 83, 0.35);
  transform: translateY(-1px);
}
.btn-submit-cart-page:disabled {
  opacity: 0.55;
  cursor: not-allowed;
  transform: none;
}
.rules-footer-note {
  text-align: center;
  font-size: 10.5px;
  color: #799487;
  margin-top: 10px;
  line-height: 1.4;
}
.text-emerald { color: #1e6b53; }
</style>
