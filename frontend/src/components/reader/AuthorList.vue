<template>
  <div class="list-page">
    <LoadingSpinner :show="loading" />

    <!-- Page Header -->
    <div class="page-header">
      <div class="page-header__left">
        <h1 class="page-title">Danh sách tác giả</h1>
        <p class="page-sub">Những người sáng tạo nên các tác phẩm kinh điển và hiện đại tại thư viện</p>
      </div>
      <div class="page-header__right">
        <div class="header-count-pill">
          <i class="fas fa-pen-nib" aria-hidden="true"></i>
          <span>Tổng số: <strong>{{ authors.length }}</strong> tác giả</span>
        </div>
      </div>
    </div>

    <!-- Error Alert with Retry -->
    <div v-if="error" class="error-alert" role="alert" aria-live="assertive">
      <div class="error-alert__content">
        <i class="fas fa-exclamation-triangle me-2" aria-hidden="true"></i>
        <span class="error-alert__text">{{ error }}</span>
      </div>
      <div class="error-alert__actions">
        <button class="btn-retry" @click="fetchData" aria-label="Thử lại tải danh sách tác giả">
          <i class="fas fa-redo-alt me-1" aria-hidden="true"></i>Thử lại
        </button>
        <button @click="clearError" class="error-alert__close" aria-label="Đóng thông báo lỗi">×</button>
      </div>
    </div>

    <!-- Search Toolbar Card -->
    <div class="filter-card">
      <div class="search-input-wrap">
        <label for="author-search-input" class="visually-hidden">Tìm kiếm tác giả</label>
        <i class="fas fa-search" aria-hidden="true"></i>
        <input
          type="text"
          id="author-search-input"
          class="search-input-field"
          v-model="searchTerm"
          placeholder="Tìm kiếm tác giả theo tên hoặc mã..."
          aria-label="Tìm kiếm tác giả theo tên hoặc mã"
        />
        <button v-if="searchTerm" class="search-clear-btn" @click="searchTerm = ''" aria-label="Xóa từ khóa tìm kiếm">
          <i class="fas fa-times" aria-hidden="true"></i>
        </button>
      </div>
    </div>

    <!-- Empty State -->
    <div v-if="!authors.length && !loading" class="empty-state">
      <i class="fas fa-pen-nib fa-3x mb-3 opacity-30" aria-hidden="true"></i>
      <h5>Không tìm thấy tác giả</h5>
      <p class="text-muted">Thử tìm kiếm với từ khóa khác hoặc xóa bộ lọc.</p>
      <button v-if="searchTerm" class="btn-outline-custom mt-2" @click="searchTerm = ''">Xóa tìm kiếm</button>
    </div>

    <!-- Author Card Grid -->
    <div v-else class="card-grid">
      <div v-for="author in authors" :key="author.maTacGia" class="info-card">
        <div class="info-card__top">
          <div class="card-icon-box author-monogram" role="img" :aria-label="`Ký hiệu tên tác giả ${author.tenTacGia}`">
            <span>{{ authorInitials(author.tenTacGia) }}</span>
          </div>
          <span class="badge-code">Mã: {{ author.maTacGia }}</span>
        </div>

        <div class="info-card__body">
          <h3 class="info-card__title" :title="author.tenTacGia">{{ author.tenTacGia }}</h3>
          
          <div class="info-card__meta">
            <div class="meta-row">
              <i class="fas fa-book-open" aria-hidden="true"></i>
              <span>Tác phẩm lưu trữ: <strong class="text-emerald">{{ getAuthorBookCount(author.maTacGia) }}</strong> đầu sách</span>
            </div>
            <div class="meta-row" v-if="author.queQuan">
              <i class="fas fa-map-marker-alt" aria-hidden="true"></i>
              <span class="meta-text">{{ author.queQuan }}</span>
            </div>
          </div>
        </div>

        <div class="info-card__footer">
          <button
            class="btn-card-action"
            @click="showAuthorBooks(author)"
            :aria-label="`Xem danh sách sách của ${author.tenTacGia}`"
          >
            <span>Xem danh sách sách</span>
            <i class="fas fa-arrow-right ms-2" aria-hidden="true"></i>
          </button>
        </div>
      </div>
    </div>

    <!-- Book Detail Modal -->
    <transition name="modal-fade">
      <div v-if="showBooksModal" class="modal-overlay" @click.self="closeBooksModal">
        <div class="detail-modal" role="dialog" aria-modal="true" aria-labelledby="author-modal-heading">
          <div class="detail-modal__header">
            <div class="d-flex align-items-center gap-2">
              <div class="modal-header-icon">
                <i class="fas fa-pen-nib" aria-hidden="true"></i>
              </div>
              <div>
                <h5 class="detail-modal__title" id="author-modal-heading">Tác phẩm của {{ selectedAuthor?.tenTacGia }}</h5>
                <span class="detail-modal__sub">Mã tác giả: {{ selectedAuthor?.maTacGia }}</span>
              </div>
            </div>
            <button class="modal-close" @click="closeBooksModal" aria-label="Đóng cửa sổ sách tác giả">
              <i class="fas fa-times" aria-hidden="true"></i>
            </button>
          </div>

          <div class="detail-modal__body">
            <div class="table-responsive" v-if="authorBooks.length">
              <table class="custom-table" aria-label="Bảng sách của tác giả">
                <thead>
                  <tr>
                    <th scope="col">Mã sách</th>
                    <th scope="col">Tên sách</th>
                    <th scope="col">Nhà xuất bản</th>
                    <th scope="col">Năm XB</th>
                    <th scope="col">Số quyển</th>
                    <th scope="col">Đơn giá</th>
                  </tr>
                </thead>
                <tbody>
                  <tr v-for="book in authorBooks" :key="`${book.maSach}:${book.maTacGia}:${book.maTheLoai}`">
                    <td><span class="badge-code">{{ book.maSach }}</span></td>
                    <td class="fw-bold book-name-cell">{{ book.tenSach }}</td>
                    <td>{{ book.maNXB?.tenNXB || book.NhaXuatBan?.tenNXB || '—' }}</td>
                    <td>{{ book.namXuatBan || '—' }}</td>
                    <td><span class="stock-pill">{{ book.soQuyen }} quyển</span></td>
                    <td class="text-emerald fw-semibold">{{ formatCurrency(book.donGia) }}</td>
                  </tr>
                </tbody>
              </table>
            </div>
            <div v-else class="empty-state py-4">
              <i class="fas fa-book-open fa-2x mb-2 opacity-30" aria-hidden="true"></i>
              <p>Chưa có tác phẩm nào của tác giả này trong kho thư viện.</p>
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
  name: 'AuthorList',
  components: { LoadingSpinner },
  setup() {
    const store = useStore();
    const searchTerm = ref('');
    const showBooksModal = ref(false);
    const selectedAuthor = ref(null);

    const loading = computed(() => store.getters['author/isLoading']);
    const error = computed(() => store.getters['author/error']);
    const allAuthors = computed(() => store.getters['author/allAuthors'] || []);
    const allBooks = computed(() => store.getters['book/allBooks'] || []);

    const authors = computed(() => {
      const search = searchTerm.value.trim().toLowerCase();
      if (!search) return allAuthors.value;

      return allAuthors.value.filter(author => {
        const tenTacGia = String(author?.tenTacGia ?? '').toLowerCase();
        const maTacGia = String(author?.maTacGia ?? '').toLowerCase();
        return tenTacGia.includes(search) || maTacGia.includes(search);
      });
    });

    const authorBooks = computed(() => {
      if (!selectedAuthor.value) return [];
      return allBooks.value.filter(book => 
        book.maTacGia === selectedAuthor.value.maTacGia
      );
    });

    const getAuthorBookCount = (authorId) => {
      return allBooks.value.filter(book => book.maTacGia === authorId).length;
    };

    const authorInitials = (authorName = '') => {
      const words = authorName.trim().split(/\s+/).filter(Boolean);
      if (!words.length) return 'TG';
      return (words.length > 1 ? `${words[0][0]}${words[words.length - 1][0]}` : words[0].slice(0, 2))
        .toLocaleUpperCase('vi');
    };

    const formatCurrency = (value) => {
      if (!value) return '—';
      return new Intl.NumberFormat('vi-VN', {
        style: 'currency',
        currency: 'VND'
      }).format(value);
    };
    
    const showAuthorBooks = (author) => {
      selectedAuthor.value = author;
      showBooksModal.value = true;
    };

    const closeBooksModal = () => {
      showBooksModal.value = false;
      selectedAuthor.value = null;
    };

    const clearError = () => {
      store.commit('author/SET_ERROR', null);
    };

    const fetchData = async () => {
      try {
        await Promise.all([
          store.dispatch('author/fetchAuthors'),
          store.dispatch('book/fetchBooks')
        ]);
      } catch (err) {
        showError(err.message || 'Lỗi khi tải dữ liệu tác giả');
      }
    };

    onMounted(fetchData);

    return {
      authors,
      loading,
      error,
      searchTerm,
      showBooksModal,
      selectedAuthor,
      authorBooks,
      showAuthorBooks,
      closeBooksModal,
      getAuthorBookCount,
      authorInitials,
      formatCurrency,
      clearError,
      fetchData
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
.author-monogram { border-radius:50%; background:#e9f1ec; color:#285b47; border:1px solid #d4e3d8; box-shadow:none; }
.author-monogram span { font-family:Georgia,serif; font-size:.86rem; font-weight:700; letter-spacing:.02em; }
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
