<template>
  <div class="list-page">
    <LoadingSpinner :show="loading" />

    <!-- Page Header -->
    <div class="page-header">
      <div class="page-header__left">
        <h1 class="page-title">Danh sách nhà xuất bản</h1>
        <p class="page-sub">Các đối tác và tổ chức xuất bản sách đồng hành cùng thư viện</p>
      </div>
      <div class="page-header__right">
        <div class="header-count-pill">
          <i class="fas fa-building" aria-hidden="true"></i>
          <span>Tổng số: <strong>{{ publishers.length }}</strong> NXB</span>
        </div>
      </div>
    </div>

    <!-- Error Alert -->
    <div v-if="error" class="error-alert" role="alert" aria-live="assertive">
      <div class="error-alert__content">
        <i class="fas fa-exclamation-triangle me-2" aria-hidden="true"></i>{{ error }}
      </div>
      <div class="error-alert__actions">
        <button @click="fetchData" class="btn-retry" type="button" aria-label="Thử tải lại danh sách nhà xuất bản">
          <i class="fas fa-redo-alt me-1" aria-hidden="true"></i>Thử lại
        </button>
        <button @click="clearError" class="error-alert__close" type="button" aria-label="Đóng thông báo lỗi">×</button>
      </div>
    </div>

    <!-- Search Toolbar Card -->
    <div class="filter-card">
      <div class="search-input-wrap">
        <label for="publisher-search-input" class="visually-hidden">Tìm kiếm nhà xuất bản</label>
        <i class="fas fa-search" aria-hidden="true"></i>
        <input
          id="publisher-search-input"
          type="text"
          class="search-input-field"
          v-model="searchTerm"
          placeholder="Tìm kiếm nhà xuất bản theo tên hoặc mã..."
          aria-label="Tìm kiếm nhà xuất bản theo tên hoặc mã"
        />
        <button
          v-if="searchTerm"
          class="search-clear-btn"
          @click="searchTerm = ''"
          type="button"
          aria-label="Xóa từ khóa tìm kiếm"
        >
          <i class="fas fa-times" aria-hidden="true"></i>
        </button>
      </div>
    </div>

    <!-- Empty State -->
    <div v-if="!publishers.length && !loading" class="empty-state">
      <i class="fas fa-building fa-3x mb-3 opacity-30" aria-hidden="true"></i>
      <h5>Không tìm thấy nhà xuất bản</h5>
      <p class="text-muted">Thử tìm kiếm với từ khóa khác hoặc xóa bộ lọc.</p>
      <button v-if="searchTerm" class="btn-outline-custom mt-2" @click="searchTerm = ''">Xóa tìm kiếm</button>
    </div>

    <!-- Publisher Card Grid -->
    <div v-else class="card-grid">
      <div v-for="publisher in publishers" :key="publisher.maNXB" class="info-card">
        <div class="info-card__top">
          <div class="card-icon-box publisher-mark" role="img" :aria-label="`Ký hiệu ${publisher.tenNXB}`">
            <span>{{ publisherMonogram(publisher.tenNXB) }}</span>
          </div>
          <span class="badge-code">Mã: {{ publisher.maNXB }}</span>
        </div>

        <div class="info-card__body">
          <h3 class="info-card__title" :title="publisher.tenNXB">{{ publisher.tenNXB }}</h3>
          
          <div class="info-card__meta">
            <div class="meta-row">
              <i class="fas fa-map-marker-alt" aria-hidden="true"></i>
              <span class="meta-text" :title="publisher.diaChi">{{ publisher.diaChi || 'Chưa cập nhật địa chỉ' }}</span>
            </div>
            <div class="meta-row">
              <i class="fas fa-book-open" aria-hidden="true"></i>
              <span>Đã xuất bản: <strong class="text-emerald">{{ getPublisherBookCount(publisher.maNXB) }}</strong> đầu sách</span>
            </div>
          </div>
        </div>

        <div class="info-card__footer">
          <button
            class="btn-card-action"
            @click="showPublisherBooks(publisher)"
            type="button"
            :aria-label="`Xem danh sách sách của ${publisher.tenNXB}`"
          >
            <span>Xem danh sách sách</span>
            <i class="fas fa-arrow-right ms-2" aria-hidden="true"></i>
          </button>
        </div>
      </div>
    </div>

    <!-- Book Detail Modal -->
    <transition name="modal-fade">
      <div
        v-if="showBooksModal"
        class="modal-overlay"
        @click.self="closeBooksModal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="publisher-modal-title"
      >
        <div class="detail-modal">
          <div class="detail-modal__header">
            <div class="d-flex align-items-center gap-2">
              <div class="modal-header-icon">
                <i class="fas fa-building" aria-hidden="true"></i>
              </div>
              <div>
                <h5 id="publisher-modal-title" class="detail-modal__title">Sách của {{ selectedPublisher?.tenNXB }}</h5>
                <span class="detail-modal__sub">Mã NXB: {{ selectedPublisher?.maNXB }}</span>
              </div>
            </div>
            <button
              class="modal-close"
              @click="closeBooksModal"
              type="button"
              aria-label="Đóng cửa sổ danh sách sách"
            >
              <i class="fas fa-times" aria-hidden="true"></i>
            </button>
          </div>

          <div class="detail-modal__body">
            <div class="table-responsive" v-if="publisherBooks.length">
              <table class="custom-table">
                <thead>
                  <tr>
                    <th>Mã sách</th>
                    <th>Tên sách</th>
                    <th>Năm XB</th>
                    <th>Số quyển</th>
                    <th>Đơn giá</th>
                  </tr>
                </thead>
                <tbody>
                  <tr v-for="book in publisherBooks" :key="`${book.maSach}:${book.maTacGia}:${book.maTheLoai}`">
                    <td><span class="badge-code">{{ book.maSach }}</span></td>
                    <td class="fw-bold book-name-cell">{{ book.tenSach }}</td>
                    <td>{{ book.namXuatBan || '—' }}</td>
                    <td><span class="stock-pill">{{ book.soQuyen }} quyển</span></td>
                    <td class="text-emerald fw-semibold">{{ formatCurrency(book.donGia) }}</td>
                  </tr>
                </tbody>
              </table>
            </div>
            <div v-else class="empty-state py-4">
              <i class="fas fa-book-open fa-2x mb-2 opacity-30" aria-hidden="true"></i>
              <p>Chưa có sách nào của nhà xuất bản này trong kho thư viện.</p>
            </div>
          </div>

          <div class="detail-modal__footer">
            <button class="btn-outline-custom" @click="closeBooksModal" type="button">Đóng</button>
          </div>
        </div>
      </div>
    </transition>
  </div>
</template>

<script>
import { ref, computed, onMounted } from 'vue';
import { useStore } from 'vuex';
import LoadingSpinner from '@/components/LoadingSpinner.vue';
import { showError } from '@/utils/notifications';

export default {
  name: 'PublisherList',
  components: { LoadingSpinner },
  setup() {
    const store = useStore();
    const searchTerm = ref('');
    const showBooksModal = ref(false);
    const selectedPublisher = ref(null);

    const loading = computed(() => store.getters['publisher/isLoading']);
    const error = computed(() => store.getters['publisher/error']);
    const allPublishers = computed(() => store.getters['publisher/allPublishers'] || []);
    const allBooks = computed(() => store.getters['book/allBooks'] || []);

    const publishers = computed(() => {
      if (!searchTerm.value) return allPublishers.value;
      const search = searchTerm.value.toLowerCase().trim();
      return allPublishers.value.filter(pub => 
        (pub.tenNXB && pub.tenNXB.toLowerCase().includes(search)) ||
        (pub.maNXB && String(pub.maNXB).toLowerCase().includes(search)) ||
        (pub.diaChi && pub.diaChi.toLowerCase().includes(search))
      );
    });

    const publisherBooks = computed(() => {
      if (!selectedPublisher.value) return [];
      return allBooks.value.filter(book => 
        book.maNXB === selectedPublisher.value.maNXB
      );
    });

    const getPublisherBookCount = (publisherId) => {
      return allBooks.value.filter(book => book.maNXB === publisherId).length;
    };

    const publisherMonogram = (publisherName = '') => {
      const name = publisherName.replace(/^nhà xuất bản\s*|^nxb\s*/i, '').trim();
      const lowerName = name.toLocaleLowerCase('vi');
      if (lowerName.includes('trẻ')) return 'TRẺ';
      if (lowerName.includes('kim đồng')) return 'KĐ';
      if (lowerName.includes('giáo dục')) return 'GD';
      if (lowerName.includes('tổng hợp')) return 'TH';
      return name.split(/\s+/).filter(Boolean).slice(0, 2).map(word => word[0]).join('').toLocaleUpperCase('vi') || 'NXB';
    };

    const formatCurrency = (value) => {
      if (value === undefined || value === null) return '—';
      return new Intl.NumberFormat('vi-VN', {
        style: 'currency',
        currency: 'VND'
      }).format(value);
    };

    const showPublisherBooks = (publisher) => {
      selectedPublisher.value = publisher;
      showBooksModal.value = true;
    };

    const closeBooksModal = () => {
      showBooksModal.value = false;
      selectedPublisher.value = null;
    };

    const clearError = () => {
      store.commit('publisher/SET_ERROR', null);
    };

    const fetchData = async () => {
      try {
        await Promise.all([
          store.dispatch('publisher/fetchPublishers'),
          store.dispatch('book/fetchBooks')
        ]);
      } catch (err) {
        showError(err.response?.data?.message || err.message || 'Không thể tải danh sách nhà xuất bản');
      }
    };

    onMounted(fetchData);

    return {
      publishers,
      loading,
      error,
      searchTerm,
      showBooksModal,
      selectedPublisher,
      publisherBooks,
      clearError,
      fetchData,
      showPublisherBooks,
      closeBooksModal,
      getPublisherBookCount,
      publisherMonogram,
      formatCurrency
    };
  }
};
</script>

<style scoped>
@import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap');

/* Accessibility */
.visually-hidden {
  position: absolute;
  width: 1px;
  height: 1px;
  padding: 0;
  margin: -1px;
  overflow: hidden;
  clip: rect(0, 0, 0, 0);
  white-space: nowrap;
  border: 0;
}

/* ── Warm Ivory & Emerald Green System ── */
.list-page {
  --c-primary:        #1e6b53;
  --c-primary-dk:     #165340;
  --c-primary-lt:     #1fa57a;
  --c-primary-subtle: rgba(30, 107, 83, 0.08);
  --c-primary-border: rgba(30, 107, 83, 0.16);
  --c-bg:             #fcfbf7;
  --c-surface:        #ffffff;
  --c-border:         #e5e1d8;
  --c-border-light:   #f0ece3;
  --c-text:           #123328;
  --c-muted:          #5a7367;
  --c-muted-lt:       #7b9489;
  --c-overlay:        rgba(18, 50, 38, 0.55);
  --radius-card:      18px;
  --radius-btn:       999px;
  --shadow-card:      0 4px 18px rgba(18, 50, 38, 0.04);
  --shadow-card-h:    0 12px 28px rgba(18, 50, 38, 0.1);
  --trans:            0.22s ease;

  font-family: 'Plus Jakarta Sans', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
  color: var(--c-text);
  min-height: 100vh;
  padding: 2.2rem 2.5rem 4.5rem;
  background: var(--c-bg);
}

/* ── Page Header ── */
.page-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  flex-wrap: wrap;
  gap: 1.25rem;
  margin-bottom: 1.8rem;
}
.page-title {
  font-size: 1.75rem;
  font-weight: 800;
  color: var(--c-text);
  margin: 0 0 0.3rem;
  letter-spacing: -0.4px;
  display: flex;
  align-items: center;
  gap: 10px;
}
.page-title::before {
  content: '';
  display: inline-block;
  width: 5px;
  height: 24px;
  background: var(--c-primary);
  border-radius: 4px;
}
.page-sub {
  color: var(--c-muted);
  margin: 0 0 0 15px;
  font-size: 0.92rem;
}

.header-count-pill {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 8px 18px;
  background: rgba(30, 107, 83, 0.1);
  border: 1px solid rgba(30, 107, 83, 0.2);
  border-radius: var(--radius-btn);
  color: var(--c-primary);
  font-size: 0.88rem;
  font-weight: 600;
}
.header-count-pill strong { color: var(--c-primary-dk); }

/* ── Error Alert ── */
.error-alert {
  background: #fef2f2;
  border: 1px solid #fca5a5;
  color: #991b1b;
  padding: 0.85rem 1.25rem;
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 1.5rem;
  gap: 1rem;
}
.error-alert__content { display: flex; align-items: center; font-weight: 600; font-size: 0.9rem; }
.error-alert__actions { display: flex; align-items: center; gap: 0.6rem; }
.btn-retry {
  background: #fff;
  border: 1px solid #f87171;
  color: #b91c1c;
  padding: 0.35rem 0.85rem;
  border-radius: 8px;
  font-size: 0.82rem;
  font-weight: 700;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
}
.error-alert__close {
  background: none;
  border: none;
  font-size: 1.25rem;
  color: #991b1b;
  cursor: pointer;
}

/* ── Filter Card ── */
.filter-card {
  background: var(--c-surface);
  border: 1px solid var(--c-primary-border);
  border-radius: var(--radius-card);
  padding: 16px 20px;
  margin-bottom: 2rem;
  box-shadow: var(--shadow-card);
  max-width: 650px;
}
.search-input-wrap {
  position: relative;
  display: flex;
  align-items: center;
}
.search-input-wrap i.fa-search {
  position: absolute;
  left: 14px;
  color: var(--c-primary);
  font-size: 13.5px;
}
.search-input-field {
  width: 100%;
  height: 42px;
  padding: 0 34px 0 38px;
  border: 1.5px solid #dce4e0;
  border-radius: 11px;
  font-family: inherit;
  font-size: 0.85rem;
  color: var(--c-text);
  background: #fbfcfb;
  outline: none;
  transition: all var(--trans);
}
.search-input-field:focus {
  border-color: var(--c-primary);
  background: #ffffff;
  box-shadow: 0 0 0 3px rgba(30, 107, 83, 0.12);
}
.search-clear-btn {
  position: absolute;
  right: 12px;
  background: none;
  border: none;
  color: var(--c-muted);
  cursor: pointer;
  font-size: 0.85rem;
}

/* ── Empty State ── */
.empty-state {
  text-align: center;
  padding: 4.5rem 2rem;
  color: var(--c-muted);
  background: #ffffff;
  border-radius: var(--radius-card);
  border: 1px solid var(--c-primary-border);
}
.empty-state h5 { color: var(--c-text); font-weight: 700; margin-bottom: 0.4rem; }

/* ── Card Grid ── */
.card-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(310px, 1fr));
  gap: 1.5rem;
}
.info-card {
  background: var(--c-surface);
  border: 1px solid var(--c-primary-border);
  border-radius: var(--radius-card);
  display: flex;
  flex-direction: column;
  padding: 1.5rem;
  box-shadow: var(--shadow-card);
  transition: transform var(--trans), box-shadow var(--trans), border-color var(--trans);
}
.info-card:hover {
  transform: translateY(-4px);
  box-shadow: var(--shadow-card-h);
  border-color: rgba(30, 107, 83, 0.32);
}

.info-card__top {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 1.1rem;
}
.card-icon-box {
  width: 42px;
  height: 42px;
  border-radius: 12px;
  background: linear-gradient(135deg, #1fa57a, #165340);
  color: #ffffff;
  display: grid;
  place-items: center;
  font-size: 1.1rem;
  box-shadow: 0 4px 10px rgba(30, 107, 83, 0.22);
}
.publisher-mark { background:#f4f1e8; color:#5a4b32; border:1px solid #e8dfca; box-shadow:none; }
.publisher-mark span { font-family:Georgia,serif; font-size:.72rem; font-weight:800; letter-spacing:-.03em; }
.badge-code {
  font-size: 0.74rem;
  font-weight: 700;
  color: var(--c-muted);
  background: #f1f5f2;
  padding: 3px 10px;
  border-radius: 999px;
  border: 1px solid #e2ece6;
}

.info-card__body {
  flex: 1;
  display: flex;
  flex-direction: column;
}
.info-card__title {
  font-size: 1.15rem;
  font-weight: 700;
  color: var(--c-text);
  margin: 0 0 0.85rem;
  line-height: 1.35;
}
.info-card__meta {
  display: flex;
  flex-direction: column;
  gap: 0.65rem;
  margin-bottom: 1.4rem;
  padding: 0.85rem 1rem;
  background: #fbfdfb;
  border: 1px solid var(--c-border-light);
  border-radius: 12px;
}
.meta-row {
  display: flex;
  align-items: flex-start;
  gap: 0.65rem;
  font-size: 0.84rem;
  color: var(--c-muted);
}
.meta-row i {
  color: var(--c-primary);
  width: 16px;
  margin-top: 3px;
  flex-shrink: 0;
}
.meta-text {
  color: var(--c-text);
  font-weight: 500;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.text-emerald { color: var(--c-primary); font-weight: 700; }

.info-card__footer { margin-top: auto; }
.btn-card-action {
  width: 100%;
  padding: 0.72rem 1rem;
  border-radius: 11px;
  border: 1px solid rgba(30, 107, 83, 0.25);
  background: rgba(30, 107, 83, 0.08);
  color: var(--c-primary);
  font-family: inherit;
  font-size: 0.84rem;
  font-weight: 700;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  transition: all var(--trans);
}
.btn-card-action:hover {
  background: var(--c-primary);
  color: #ffffff;
  box-shadow: 0 4px 12px rgba(30, 107, 83, 0.25);
}

/* ── Modal ── */
.modal-overlay {
  position: fixed;
  inset: 0;
  background: var(--c-overlay);
  display: flex;
  justify-content: center;
  align-items: center;
  z-index: 1500;
  padding: 1rem;
  backdrop-filter: blur(5px);
}
.modal-fade-enter-active,
.modal-fade-leave-active { transition: opacity 0.25s ease; }
.modal-fade-enter-active .detail-modal,
.modal-fade-leave-active .detail-modal { transition: transform 0.3s ease, opacity 0.3s ease; }
.modal-fade-enter-from .detail-modal,
.modal-fade-leave-to .detail-modal { transform: scale(0.95) translateY(10px); opacity: 0; }
.modal-fade-enter-from,
.modal-fade-leave-to { opacity: 0; }

.detail-modal {
  background: var(--c-surface);
  border-radius: 20px;
  width: 100%;
  max-width: 820px;
  max-height: 90vh;
  display: flex;
  flex-direction: column;
  box-shadow: 0 24px 50px rgba(18, 50, 38, 0.2);
  border: 1px solid var(--c-primary-border);
  overflow: hidden;
}
.detail-modal__header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 1.3rem 1.6rem;
  border-bottom: 1px solid var(--c-primary-border);
  background: #fbfdfb;
}
.modal-header-icon {
  width: 38px;
  height: 38px;
  border-radius: 10px;
  background: linear-gradient(135deg, #1fa57a, #165340);
  color: #fff;
  display: grid;
  place-items: center;
  font-size: 1rem;
}
.detail-modal__title {
  font-size: 1.25rem;
  font-weight: 800;
  margin: 0;
  color: var(--c-text);
}
.detail-modal__sub { font-size: 0.78rem; color: var(--c-muted); }
.modal-close {
  background: #f1f5f2;
  border: none;
  width: 32px;
  height: 32px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  color: var(--c-muted);
  transition: all var(--trans);
}
.modal-close:hover { background: #e2e8e5; color: var(--c-text); }
.detail-modal__body { padding: 1.5rem; overflow-y: auto; }
.detail-modal__footer {
  padding: 1rem 1.5rem;
  border-top: 1px solid var(--c-primary-border);
  display: flex;
  justify-content: flex-end;
}

/* ── Table Styling ── */
.table-responsive { overflow-x: auto; -webkit-overflow-scrolling: touch; }
.custom-table { width: 100%; border-collapse: collapse; min-width: 520px; }
.custom-table th, .custom-table td { padding: 0.9rem 1rem; border-bottom: 1px solid #f0ece3; text-align: left; }
.custom-table th {
  color: var(--c-muted);
  font-size: 0.76rem;
  text-transform: uppercase;
  letter-spacing: 0.05em;
  font-weight: 700;
  background: #f8faf9;
}
.custom-table td { font-size: 0.88rem; color: var(--c-text); }
.book-name-cell { color: var(--c-text); font-weight: 700; }
.stock-pill {
  display: inline-block;
  padding: 2px 8px;
  border-radius: 999px;
  font-size: 0.75rem;
  font-weight: 700;
  background: rgba(30, 107, 83, 0.09);
  color: var(--c-primary);
}

.btn-outline-custom {
  padding: 0.65rem 1.3rem;
  border-radius: var(--radius-btn);
  border: 1.5px solid #dce4e0;
  background: transparent;
  color: var(--c-muted);
  font-family: inherit;
  font-weight: 600;
  font-size: 0.88rem;
  cursor: pointer;
  transition: all var(--trans);
}
.btn-outline-custom:hover {
  background: #f1f5f2;
  border-color: var(--c-primary);
  color: var(--c-primary);
}

/* Responsive */
@media (max-width: 768px) {
  .list-page { padding: 1.5rem 1rem 3.5rem; }
  .card-grid { grid-template-columns: 1fr; }
  .filter-card { max-width: 100%; }
}
</style>
