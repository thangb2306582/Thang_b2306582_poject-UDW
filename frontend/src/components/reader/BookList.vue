<template>
  <div class="book-list-page">
    <LoadingSpinner :show="loading" />

    <!-- Toast Notification -->
    <transition name="toast-slide">
      <div v-if="toastMsg.show" class="app-toast" :class="toastMsg.type === 'success' ? 'app-toast--success' : 'app-toast--error'">
        <i class="fas me-2" :class="toastMsg.type === 'success' ? 'fa-check-circle' : 'fa-exclamation-circle'"></i>
        {{ toastMsg.text }}
      </div>
    </transition>

    <!-- Borrow Cart Drawer / Modal -->
    <transition name="modal-fade">
      <div v-if="showConfirmModal" class="modal-overlay" @click.self="closeConfirmModal">
        <div class="borrow-drawer" role="dialog" aria-modal="true" aria-labelledby="cart-drawer-heading">
          <div class="borrow-drawer__header">
            <h5 class="borrow-drawer__title" id="cart-drawer-heading">
              <i class="fas fa-shopping-basket me-2" aria-hidden="true"></i>Giỏ mượn sách
            </h5>
            <button class="borrow-drawer__close" @click="closeConfirmModal" aria-label="Đóng giỏ mượn sách">
              <i class="fas fa-times" aria-hidden="true"></i>
            </button>
          </div>

          <div class="borrow-drawer__body">
            <p class="borrow-drawer__note">
              <i class="fas fa-info-circle me-1" aria-hidden="true"></i>
              Sau khi gửi, yêu cầu sẽ ở trạng thái <strong>Chờ duyệt</strong> và cần chờ quản lý xác nhận.
            </p>

            <!-- Hạn mức mượn 5 quyển -->
            <div class="cart-limit-box" :class="{ 'cart-limit-box--warning': isOverLimit }">
              <div class="d-flex align-items-center justify-content-between mb-1">
                <span class="limit-label">
                  <i class="fas" :class="isOverLimit ? 'fa-exclamation-triangle text-danger' : 'fa-clipboard-check'" aria-hidden="true"></i>
                  Hạn mức mượn sách
                </span>
                <span class="limit-badge" :class="isOverLimit ? 'limit-badge--danger' : 'limit-badge--normal'">
                  Giỏ: {{ totalCartQty }} / Còn lại: {{ remainingBorrowLimit }} quyển
                </span>
              </div>
              <div class="limit-detail">
                Đang mượn / chờ duyệt: <strong>{{ outstandingCopies }}</strong>/5 quyển. Còn có thể mượn tối đa: <strong>{{ remainingBorrowLimit }}</strong> quyển.
              </div>
              <div v-if="isOverLimit" class="limit-alert-msg" role="alert">
                <i class="fas fa-circle-exclamation me-1" aria-hidden="true"></i>
                Số lượng trong giỏ ({{ totalCartQty }}) vượt quá hạn mức cho phép ({{ remainingBorrowLimit }} quyển). Vui lòng giảm số lượng.
              </div>
            </div>

            <!-- Chọn ngày nhận và ngày hẹn trả sách -->
            <div class="cart-dates-box" v-if="borrowCart.length">
              <div class="cart-dates-header">
                <i class="fas fa-calendar-alt me-2" aria-hidden="true"></i>
                <span class="cart-dates-title">Lịch trình nhận & trả sách</span>
              </div>

              <div class="cart-dates-grid">
                <div class="date-field">
                  <label class="date-label" for="borrow-date-input">
                    <i class="fas fa-calendar-check me-1"></i>Ngày nhận sách
                  </label>
                  <input
                    type="date"
                    id="borrow-date-input"
                    class="date-input"
                    v-model="borrowDate"
                    :min="minBorrowDate"
                    @change="onBorrowDateChange"
                    required
                  />
                </div>
                <div class="date-field">
                  <label class="date-label" for="return-date-input">
                    <i class="fas fa-calendar-day me-1"></i>Ngày hẹn trả
                  </label>
                  <input
                    type="date"
                    id="return-date-input"
                    class="date-input"
                    v-model="returnDate"
                    :min="borrowDate || minBorrowDate"
                    @change="onReturnDateChange"
                    required
                  />
                </div>
              </div>

              <div v-if="dateError" class="date-error" role="alert">
                <i class="fas fa-circle-exclamation me-1"></i>{{ dateError }}
              </div>
              <div v-else class="date-hint">
                <span>Thời hạn mượn: <strong>{{ loanDurationDays }} ngày</strong></span>
                <span class="text-muted">(Mặc định 14 ngày)</span>
              </div>
            </div>

            <ul class="cart-list" aria-label="Danh sách sách trong giỏ mượn">
              <li
                v-for="item in borrowCart"
                :key="`${item.maSach}:${item.maTacGia}:${item.maTheLoai}`"
                class="cart-item"
              >
                <div class="cart-item__cover">
                  <img
                    :src="getImageUrl(item.imagePath)"
                    :alt="item.tenSach"
                    class="cart-item__img"
                    @error="onImgError"
                  />
                </div>
                <div class="cart-item__info">
                  <p class="cart-item__name" :title="item.tenSach">{{ item.tenSach }}</p>
                  <p class="cart-item__stock">Còn lại trong kho: {{ item.soLuongHienCo }} quyển</p>
                </div>
                <div class="cart-item__qty">
                  <label class="qty-label" :for="`qty-cart-${item.maSach}-${item.maTacGia}-${item.maTheLoai}`">Số lượng</label>
                  <div class="qty-control">
                    <button
                      class="qty-btn"
                      @click="changeQty(item, -1)"
                      :disabled="item.soLuongSachMuon <= 1"
                      :aria-label="`Giảm số lượng của ${item.tenSach}`"
                    >−</button>
                    <input
                      type="number"
                      :id="`qty-cart-${item.maSach}-${item.maTacGia}-${item.maTheLoai}`"
                      class="qty-input"
                      v-model.number="item.soLuongSachMuon"
                      :min="1"
                      :max="item.soLuongHienCo"
                      :aria-label="`Số lượng mượn sách ${item.tenSach}`"
                      @change="validateQuantity(item)"
                    />
                    <button
                      class="qty-btn"
                      @click="changeQty(item, 1)"
                      :disabled="item.soLuongSachMuon >= item.soLuongHienCo"
                      :aria-label="`Tăng số lượng của ${item.tenSach}`"
                    >+</button>
                  </div>
                  <p v-if="!isItemValid(item)" class="qty-error" role="alert">
                    <i class="fas fa-circle-exclamation me-1" aria-hidden="true"></i>Số lượng không hợp lệ
                  </p>
                </div>
                <button
                  class="cart-item__remove"
                  @click="removeFromCart(item)"
                  :aria-label="`Xóa ${item.tenSach} khỏi giỏ mượn`"
                  title="Xóa khỏi giỏ"
                >
                  <i class="fas fa-trash-alt" aria-hidden="true"></i>
                </button>
              </li>
            </ul>

            <div v-if="!borrowCart.length" class="cart-empty">
              <i class="fas fa-shopping-basket fa-2x mb-2 opacity-40" aria-hidden="true"></i>
              <p>Giỏ mượn đang trống</p>
            </div>
          </div>

          <div class="borrow-drawer__footer">
            <button class="btn-outline-custom" @click="closeConfirmModal">Đóng</button>
            <button
              class="btn-emerald-custom"
              @click="handleConfirmBorrow"
              :disabled="loading || !isValidCart || !borrowCart.length || isOverLimit || !!dateError"
            >
              <i v-if="loading" class="fas fa-spinner fa-spin me-2" aria-hidden="true"></i>
              <span v-else><i class="fas fa-paper-plane me-2" aria-hidden="true"></i></span>
              {{ loading ? 'Đang gửi...' : 'Gửi yêu cầu mượn' }}
            </button>
          </div>
        </div>
      </div>
    </transition>

    <!-- Book Detail Modal -->
    <transition name="modal-fade">
      <div v-if="selectedBook" class="modal-overlay modal-overlay--center" @click.self="selectedBook = null">
        <div class="book-detail-modal" role="dialog" aria-modal="true" aria-labelledby="book-detail-heading">
          <button class="modal-close" @click="selectedBook = null" aria-label="Đóng chi tiết sách">
            <i class="fas fa-times" aria-hidden="true"></i>
          </button>
          <div class="book-detail-content">
            <div class="book-detail-cover">
              <img :src="getImageUrl(selectedBook.imagePath)" :alt="selectedBook.tenSach" @error="onImgError" />
            </div>
            <div class="book-detail-info">
              <span class="category-tag mb-2">{{ selectedBook.TheLoai?.tenTheLoai || 'Khác' }}</span>
              <h3 class="book-detail-title" id="book-detail-heading">{{ selectedBook.tenSach }}</h3>
              <p class="book-detail-author"><i class="fas fa-pen-nib me-2" aria-hidden="true"></i>{{ selectedBook.TacGia?.tenTacGia || 'Tác giả không rõ' }}</p>
              
              <div class="detail-grid mt-4">
                <div class="detail-item">
                  <label>Nhà xuất bản</label>
                  <span>{{ selectedBook.NhaXuatBan?.tenNXB || '—' }}</span>
                </div>
                <div class="detail-item">
                  <label>Năm xuất bản</label>
                  <span>{{ selectedBook.namXuatBan || '—' }}</span>
                </div>
                <div class="detail-item">
                  <label>Đơn giá</label>
                  <span>{{ selectedBook.donGia ? selectedBook.donGia.toLocaleString('vi-VN') + ' đ' : '—' }}</span>
                </div>
                <div class="detail-item">
                  <label>Số lượng</label>
                  <span>Còn {{ selectedBook.soLuongHienCo }} quyển</span>
                </div>
                <div class="detail-item detail-item--full">
                  <label>Nguồn gốc</label>
                  <span>{{ selectedBook.nguonGoc || 'Không rõ' }}</span>
                </div>
              </div>

              <div class="book-detail-actions mt-4">
                <button
                  class="btn-emerald-custom w-100"
                  style="padding: 0.85rem; font-size: 0.95rem;"
                  @click="addToBorrowCart(selectedBook); selectedBook = null"
                  :disabled="selectedBook.soLuongHienCo === 0 || loading || isBookInCart(selectedBook)"
                >
                  <i class="fas me-2" :class="isBookInCart(selectedBook) ? 'fa-check' : selectedBook.soLuongHienCo === 0 ? 'fa-ban' : 'fa-plus'" aria-hidden="true"></i>
                  {{ isBookInCart(selectedBook) ? 'Đã có trong giỏ mượn' : selectedBook.soLuongHienCo === 0 ? 'Sách đã hết' : 'Thêm vào giỏ mượn' }}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </transition>

    <!-- Page Header (Concept 1: Modern Header + Floating Gradient Cart Pill) -->
    <div class="book-list-header">
      <div class="book-list-header__left">
        <h1 class="book-list-header__title">Danh sách sách</h1>
        <p class="book-list-header__sub">Khám phá kho sách phong phú, tra cứu theo thể loại và chọn sách vào giỏ mượn</p>
      </div>
      <div class="book-list-header__right">
        <div class="header-count-pill">
          <i class="fas fa-book" aria-hidden="true"></i>
          <span>Tổng số: <strong>{{ allBooks.length }}</strong> đầu sách</span>
        </div>
      </div>
    </div>

    <!-- Error Alert with Retry -->
    <div v-if="error" class="error-alert" role="alert" aria-live="assertive">
      <i class="fas fa-exclamation-triangle me-2" aria-hidden="true"></i>
      <span class="error-alert__text">{{ error }}</span>
      <div class="error-alert__actions">
        <button class="btn-retry" @click="fetchData" aria-label="Thử lại tải danh sách sách">
          <i class="fas fa-sync-alt me-1" aria-hidden="true"></i>Thử lại
        </button>
        <button @click="clearError" class="error-alert__close" aria-label="Đóng thông báo lỗi">×</button>
      </div>
    </div>

    <!-- CONCEPT 1 FILTER CARD: 5-column Toolbar + Quick Category Pills -->
    <div class="filter-card">
      <div class="filter-row-top">
        <!-- 1. Search Box -->
        <div class="search-input-wrap">
          <label for="book-search-input" class="visually-hidden">Tìm kiếm sách</label>
          <i class="fas fa-search" aria-hidden="true"></i>
          <input
            type="text"
            class="search-input-field"
            v-model="searchTerm"
            placeholder="Tìm theo tên sách, tác giả, NXB..."
            id="book-search-input"
            aria-label="Tìm theo tên sách, tác giả, nhà xuất bản"
          />
          <button v-if="searchTerm" class="search-clear-btn" @click="searchTerm = ''" aria-label="Xóa tìm kiếm">
            <i class="fas fa-times" aria-hidden="true"></i>
          </button>
        </div>

        <!-- 2. Category Select -->
        <div class="filter-select-wrap">
          <label for="book-filter-category" class="visually-hidden">Lọc theo thể loại</label>
          <i class="fas fa-tags" aria-hidden="true"></i>
          <select id="book-filter-category" class="filter-select" v-model="selectedCategory" aria-label="Lọc theo thể loại">
            <option value="">Tất cả thể loại</option>
            <option v-for="cat in categories" :key="cat.maTheLoai" :value="cat.maTheLoai">
              {{ cat.tenTheLoai }}
            </option>
          </select>
        </div>

        <!-- 3. Author Select -->
        <div class="filter-select-wrap">
          <label for="book-filter-author" class="visually-hidden">Lọc theo tác giả</label>
          <i class="fas fa-user-edit" aria-hidden="true"></i>
          <select id="book-filter-author" class="filter-select" v-model="selectedAuthor" aria-label="Lọc theo tác giả">
            <option value="">Tất cả tác giả</option>
            <option v-for="author in authors" :key="author.maTacGia" :value="author.maTacGia">
              {{ author.tenTacGia }}
            </option>
          </select>
        </div>

        <!-- 4. Publisher Select -->
        <div class="filter-select-wrap">
          <label for="book-filter-publisher" class="visually-hidden">Lọc theo nhà xuất bản</label>
          <i class="fas fa-building" aria-hidden="true"></i>
          <select id="book-filter-publisher" class="filter-select" v-model="selectedPublisher" aria-label="Lọc theo nhà xuất bản">
            <option value="">Tất cả NXB</option>
            <option v-for="pub in publishers" :key="pub.maNXB" :value="pub.maNXB">
              {{ pub.tenNXB }}
            </option>
          </select>
        </div>

        <!-- 5. Sort Select -->
        <div class="filter-select-wrap">
          <label for="book-filter-sort" class="visually-hidden">Sắp xếp danh sách sách</label>
          <i class="fas fa-sort-amount-down" aria-hidden="true"></i>
          <select id="book-filter-sort" class="filter-select" v-model="sortOption" aria-label="Sắp xếp danh sách sách">
            <option value="name_asc">Tên A-Z</option>
            <option value="name_desc">Tên Z-A</option>
            <option value="newest">Mới nhất</option>
            <option value="price_asc">Giá tăng dần</option>
            <option value="price_desc">Giá giảm dần</option>
          </select>
        </div>
      </div>

      <!-- Quick Category Tag Pills Row -->
      <div class="filter-tags-row">
        <span class="tag-label">Thể loại nhanh:</span>
        <button
          type="button"
          class="pill-tag"
          :class="{ active: !selectedCategory }"
          @click="selectedCategory = ''"
        >
          Tất cả ({{ allBooks.length }})
        </button>
        <button
          type="button"
          v-for="cat in categories"
          :key="cat.maTheLoai"
          class="pill-tag"
          :class="{ active: selectedCategory === cat.maTheLoai }"
          @click="selectCategoryPill(cat.maTheLoai)"
        >
          {{ cat.tenTheLoai }} ({{ getCategoryCount(cat.maTheLoai) }})
        </button>
      </div>
    </div>

    <!-- Empty Search Result -->
    <div v-if="!books.length && !loading" class="empty-state">
      <i class="fas fa-book-open fa-3x mb-3 opacity-30" aria-hidden="true"></i>
      <h5>Không tìm thấy sách phù hợp</h5>
      <p class="text-muted">Thử tìm kiếm với từ khóa khác hoặc xóa bộ lọc.</p>
      <button v-if="searchTerm || selectedCategory || selectedAuthor || selectedPublisher" class="btn-outline-custom mt-2" @click="clearFilters">Xóa bộ lọc</button>
    </div>

    <!-- CONCEPT 1 BOOK GRID: 6-column Responsive Grid & Modern Card System -->
    <div v-else class="books-grid">
      <div
        v-for="book in books"
        :key="`${book.maSach}:${book.maTacGia}:${book.maTheLoai}`"
        class="book-card"
        :class="{ 'book-card--out': book.soLuongHienCo === 0 }"
      >
        <!-- Cover Wrap with Stock Badge & Quick Zoom -->
        <div class="book-cover-wrap" @click="selectedBook = book" title="Nhấn để xem chi tiết">
          <!-- Stock Badge (Concept 1 style) -->
          <span class="stock-badge" :class="book.soLuongHienCo > 0 ? 'stock-badge--ok' : 'stock-badge--out'">
            <i class="fas" :class="book.soLuongHienCo > 0 ? 'fa-check-circle' : 'fa-times-circle'"></i>
            {{ book.soLuongHienCo > 0 ? `${book.soLuongHienCo} quyển` : 'Hết sách' }}
          </span>

          <img
            :src="getImageUrl(book.imagePath)"
            :alt="book.tenSach"
            class="book-cover-img"
            @error="onImgError"
          />

          <div class="book-card__hover-view">
            <span><i class="fas fa-eye me-1"></i>Chi tiết</span>
          </div>
        </div>

        <!-- Body Details -->
        <div class="book-card-body">
          <div class="book-card-content">
            <!-- Category Tag Pill -->
            <span class="category-tag">{{ book.TheLoai?.tenTheLoai || 'Khác' }}</span>

            <!-- Title (2 lines clamp) -->
            <h2 class="book-title" :title="book.tenSach" @click="selectedBook = book">{{ book.tenSach }}</h2>

            <!-- Author -->
            <div class="book-author">
              <i class="fas fa-pen-nib"></i>
              <span>{{ book.TacGia?.tenTacGia || 'Tác giả không rõ' }}</span>
            </div>

            <!-- Metadata Row (Publisher + Year) -->
            <div class="book-meta-row">
              <span class="book-meta-item" :title="book.NhaXuatBan?.tenNXB">
                <i class="fas fa-building"></i>{{ book.NhaXuatBan?.tenNXB || '—' }}
              </span>
              <span class="book-meta-item">
                <i class="fas fa-calendar-alt"></i>Năm {{ book.namXuatBan || '—' }}
              </span>
            </div>
          </div>

          <!-- Action Button: Add to Cart / Added / Out of Stock -->
          <div class="book-card-action">
            <button
              class="btn-add-cart"
              :class="{
                'btn-add-cart--added': isBookInCart(book),
                'btn-add-cart--out': book.soLuongHienCo === 0,
                'btn-add-cart--normal': !isBookInCart(book) && book.soLuongHienCo > 0
              }"
              @click="addToBorrowCart(book)"
              :disabled="book.soLuongHienCo === 0 || loading || isBookInCart(book)"
              :id="`add-cart-${book.maSach}`"
            >
              <i
                class="fas"
                :class="isBookInCart(book) ? 'fa-check' : book.soLuongHienCo === 0 ? 'fa-ban' : 'fa-plus'"
              ></i>
              <span>{{ isBookInCart(book) ? 'Đã thêm' : book.soLuongHienCo === 0 ? 'Hết sách' : 'Thêm vào giỏ' }}</span>
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- CONCEPT 1 PAGINATION BAR: Clean Pill Pagination Strip -->
    <nav v-if="totalPages > 1" class="pagination-bar" aria-label="Phân trang danh sách sách">
      <div class="pagination-info">
        Hiển thị trang <strong>{{ currentPage }}</strong> / <strong>{{ totalPages }}</strong> 
        <span class="pagination-total">(Tổng số {{ filteredAndSortedBooks.length }} cuốn sách)</span>
      </div>
      <div class="page-numbers">
        <button
          class="page-num-btn"
          :disabled="currentPage === 1"
          @click="currentPage--"
          aria-label="Trang trước"
        >
          <i class="fas fa-chevron-left" aria-hidden="true"></i>
        </button>

        <button
          v-for="p in visiblePages"
          :key="p"
          class="page-num-btn"
          :class="{ active: p === currentPage, disabled: p === '...' }"
          @click="typeof p === 'number' && (currentPage = p)"
          :disabled="p === '...'"
        >
          {{ p }}
        </button>

        <button
          class="page-num-btn"
          :disabled="currentPage === totalPages"
          @click="currentPage++"
          aria-label="Trang sau"
        >
          <i class="fas fa-chevron-right" aria-hidden="true"></i>
        </button>
      </div>
    </nav>
  </div>
</template>

<script>
import { ref, onMounted, computed, watch, inject } from 'vue';
import { useStore } from 'vuex';
import LoadingSpinner from '@/components/LoadingSpinner.vue';
import { showError } from '@/utils/notifications';
import { getReaderBorrowCartKey, loadReaderBorrowCart } from '@/utils/readerBorrowCart';

const DEFAULT_BOOK_IMG = '/uploads/default-book.jpg';

export default {
  name: 'BookList',
  components: { LoadingSpinner },
  setup() {
    const store = useStore();
    const navigateToTab = inject('navigateToTab', null);
    const error = ref(null);
    const loading = ref(false);
    
    // Filters
    const initialSearch = localStorage.getItem('readerBookSearch') || '';
    const searchTerm = ref(initialSearch);
    if (initialSearch) {
      localStorage.removeItem('readerBookSearch');
    }
    const selectedCategory = ref('');
    const selectedAuthor = ref('');
    const selectedPublisher = ref('');
    const sortOption = ref('name_asc');

    // Pagination
    const currentPage = ref(1);
    const itemsPerPage = ref(12);

    // Cart & Modal state
    const currentUser = store.getters['auth/currentUser'];
    const borrowCartKey = getReaderBorrowCartKey(currentUser);
    const borrowCart = ref(loadReaderBorrowCart(currentUser));
    watch(borrowCart, (val) => {
      localStorage.setItem(borrowCartKey, JSON.stringify(val));
      window.dispatchEvent(new Event('storage'));
    }, { deep: true });
    const showConfirmModal = ref(false);
    const selectedBook = ref(null);

    // Date helpers for YYYY-MM-DD
    const getTodayStr = () => {
      const now = new Date();
      return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
    };

    const addDays = (baseStr, days) => {
      if (!baseStr) return '';
      const [y, m, d] = baseStr.split('-').map(Number);
      const date = new Date(y, m - 1, d + days);
      return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
    };

    const minBorrowDate = ref(getTodayStr());
    const borrowDate = ref(getTodayStr());
    const returnDate = ref(addDays(getTodayStr(), 14));

    const onBorrowDateChange = () => {
      if (borrowDate.value && (!returnDate.value || returnDate.value <= borrowDate.value)) {
        returnDate.value = addDays(borrowDate.value, 14);
      }
    };

    const onReturnDateChange = () => {};

    const loanDurationDays = computed(() => {
      if (!borrowDate.value || !returnDate.value) return 0;
      const [y1, m1, d1] = borrowDate.value.split('-').map(Number);
      const [y2, m2, d2] = returnDate.value.split('-').map(Number);
      const t1 = new Date(y1, m1 - 1, d1).getTime();
      const t2 = new Date(y2, m2 - 1, d2).getTime();
      return Math.max(0, Math.round((t2 - t1) / (1000 * 60 * 60 * 24)));
    });

    const dateError = computed(() => {
      if (!borrowDate.value) return 'Vui lòng chọn ngày nhận sách';
      if (!returnDate.value) return 'Vui lòng chọn ngày hẹn trả';
      if (borrowDate.value < minBorrowDate.value) return 'Ngày nhận sách không thể ở quá khứ';
      if (returnDate.value < borrowDate.value) return 'Ngày hẹn trả phải sau hoặc cùng ngày nhận sách';
      if (loanDurationDays.value > 30) return 'Thời gian mượn tối đa không quá 30 ngày';
      return null;
    });

    const API_URL = import.meta.env.VITE_API_IMAGE_URL || '';

    const toastMsg = ref({ show: false, text: '', type: 'success' });

    const showToast = (text, type = 'success') => {
      toastMsg.value = { show: true, text, type };
      setTimeout(() => { toastMsg.value.show = false; }, 4500);
    };

    const getImageUrl = (imagePath) => {
      if (!imagePath) return `${API_URL}/${DEFAULT_BOOK_IMG.replace(/^\//, '')}`;
      if (imagePath.startsWith('http')) return imagePath;
      return `${API_URL}/${imagePath.replace(/^\//, '')}`;
    };

    const onImgError = (e) => {
      e.target.src = `${API_URL}/${DEFAULT_BOOK_IMG.replace(/^\//, '')}`;
    };

    const categories = computed(() => store.getters['category/allCategories'] || []);
    const authors = computed(() => store.getters['author/allAuthors'] || []);
    const publishers = computed(() => store.getters['publisher/allPublishers'] || []);
    const allBooks = computed(() => store.getters['book/allBooks'] || []);
    const borrowHistory = computed(() => store.getters['borrow/borrowHistory'] || []);
    
    // Quick category counts
    const getCategoryCount = (maTheLoai) => {
      return allBooks.value.filter(b => b.maTheLoai === maTheLoai).length;
    };

    const selectCategoryPill = (catId) => {
      if (selectedCategory.value === catId) {
        selectedCategory.value = '';
      } else {
        selectedCategory.value = catId;
      }
    };

    // 5-book maximum limit calculation
    const outstandingCopies = computed(() => {
      return borrowHistory.value
        .filter(request => ['Chờ duyệt', 'Đang mượn'].includes(request.trangThai))
        .reduce((total, request) => total + (request.ChiTietPhieuMuons || []).reduce(
          (quantity, detail) => quantity + Number(detail.soLuongSachMuon || 0),
          0
        ), 0);
    });
    const remainingBorrowLimit = computed(() => Math.max(0, 5 - outstandingCopies.value));
    const totalCartQty = computed(() => borrowCart.value.reduce(
      (sum, item) => sum + (Number(item.soLuongSachMuon) || 0), 0
    ));
    const isOverLimit = computed(() => totalCartQty.value > remainingBorrowLimit.value);

    const filteredAndSortedBooks = computed(() => {
      let result = [...allBooks.value];

      if (selectedCategory.value) {
        result = result.filter(b => b.maTheLoai === selectedCategory.value);
      }
      if (selectedAuthor.value) {
        result = result.filter(b => b.maTacGia === selectedAuthor.value);
      }
      if (selectedPublisher.value) {
        result = result.filter(b => b.maNXB === selectedPublisher.value);
      }

      if (searchTerm.value) {
        const s = searchTerm.value.toLowerCase().trim();
        result = result.filter(b =>
          String(b.maSach).toLowerCase().includes(s) ||
          b.tenSach.toLowerCase().includes(s) ||
          (b.NhaXuatBan?.tenNXB?.toLowerCase().includes(s) ?? false) ||
          (b.TacGia?.tenTacGia?.toLowerCase().includes(s) ?? false) ||
          b.nguonGoc?.toLowerCase().includes(s)
        );
      }

      switch (sortOption.value) {
        case 'name_asc':
          result.sort((a, b) => a.tenSach.localeCompare(b.tenSach));
          break;
        case 'name_desc':
          result.sort((a, b) => b.tenSach.localeCompare(a.tenSach));
          break;
        case 'newest':
          result.sort((a, b) => (b.namXuatBan || 0) - (a.namXuatBan || 0));
          break;
        case 'price_asc':
          result.sort((a, b) => (a.donGia || 0) - (b.donGia || 0));
          break;
        case 'price_desc':
          result.sort((a, b) => (b.donGia || 0) - (a.donGia || 0));
          break;
      }

      return result;
    });

    const totalPages = computed(() => Math.ceil(filteredAndSortedBooks.value.length / itemsPerPage.value) || 1);
    
    const books = computed(() => {
      const start = (currentPage.value - 1) * itemsPerPage.value;
      return filteredAndSortedBooks.value.slice(start, start + itemsPerPage.value);
    });

    // Pagination visible pages helper
    const visiblePages = computed(() => {
      const total = totalPages.value;
      const current = currentPage.value;
      if (total <= 7) {
        const res = [];
        for (let i = 1; i <= total; i++) res.push(i);
        return res;
      }
      const res = [];
      res.push(1);
      if (current > 3) res.push('...');
      const start = Math.max(2, current - 1);
      const end = Math.min(total - 1, current + 1);
      for (let i = start; i <= end; i++) res.push(i);
      if (current < total - 2) res.push('...');
      res.push(total);
      return res;
    });

    // Reset pagination when filters change
    watch([searchTerm, selectedCategory, selectedAuthor, selectedPublisher, sortOption], () => {
      currentPage.value = 1;
    });

    const clearFilters = () => {
      searchTerm.value = '';
      selectedCategory.value = '';
      selectedAuthor.value = '';
      selectedPublisher.value = '';
      sortOption.value = 'name_asc';
      currentPage.value = 1;
    };

    // --- Cart validation ---
    const isItemValid = (item) =>
      Number.isInteger(item.soLuongSachMuon) &&
      item.soLuongSachMuon >= 1 &&
      item.soLuongSachMuon <= item.soLuongHienCo;

    const isValidCart = computed(() =>
      borrowCart.value.length > 0 &&
      borrowCart.value.every(isItemValid) &&
      !isOverLimit.value &&
      !dateError.value
    );

    const isBookInCart = (book) =>
      borrowCart.value.some(
        i => i.maSach === book.maSach && i.maTacGia === book.maTacGia && i.maTheLoai === book.maTheLoai
      );

    const addToBorrowCart = (book) => {
      if (isBookInCart(book)) return;
      if (totalCartQty.value >= remainingBorrowLimit.value) {
        showToast(`Bạn chỉ còn có thể mượn tối đa ${remainingBorrowLimit.value} quyển nữa (hạn mức 5 quyển).`, 'error');
        return;
      }
      borrowCart.value.push({ ...book, soLuongSachMuon: 1 });
      showToast(`Đã thêm "${book.tenSach}" vào giỏ mượn`, 'success');
    };

    const removeFromCart = (item) => {
      borrowCart.value = borrowCart.value.filter(
        i => !(i.maSach === item.maSach && i.maTacGia === item.maTacGia && i.maTheLoai === item.maTheLoai)
      );
    };

    const changeQty = (item, delta) => {
      const next = item.soLuongSachMuon + delta;
      item.soLuongSachMuon = Math.max(1, Math.min(item.soLuongHienCo, next));
    };

    const validateQuantity = (item) => {
      let v = parseInt(item.soLuongSachMuon, 10);
      if (isNaN(v) || v < 1) v = 1;
      if (v > item.soLuongHienCo) v = item.soLuongHienCo;
      item.soLuongSachMuon = v;
    };

    const fetchData = async () => {
      try {
        loading.value = true;
        error.value = null;
        await Promise.all([
          store.dispatch('book/fetchBooks'),
          store.dispatch('publisher/fetchPublishers'),
          store.dispatch('author/fetchAuthors'),
          store.dispatch('category/fetchCategories'),
          store.dispatch('borrow/fetchBorrowHistory').catch(() => {}),
        ]);
      } catch (err) {
        error.value = err.response?.data?.message || err.message || 'Lỗi khi tải dữ liệu';
        showError(error.value);
      } finally {
        loading.value = false;
      }
    };

    const openCartPage = () => {
      if (navigateToTab) {
        navigateToTab('BorrowCartPage');
      } else {
        showBorrowCart();
      }
    };

    const showBorrowCart = () => {
      minBorrowDate.value = getTodayStr();
      if (!borrowDate.value || borrowDate.value < minBorrowDate.value) {
        borrowDate.value = minBorrowDate.value;
      }
      if (!returnDate.value || returnDate.value <= borrowDate.value) {
        returnDate.value = addDays(borrowDate.value, 14);
      }
      showConfirmModal.value = true;
    };

    const closeConfirmModal = () => {
      showConfirmModal.value = false;
    };

    const handleConfirmBorrow = async () => {
      if (!isValidCart.value || !!dateError.value) return;
      try {
        loading.value = true;
        const chiTiet = borrowCart.value.map(item => ({
          maSach: item.maSach,
          maTacGia: item.maTacGia,
          maTheLoai: item.maTheLoai,
          soLuongSachMuon: item.soLuongSachMuon,
        }));
        await store.dispatch('borrow/createBorrowRequest', {
          chiTiet,
          ngayMuon: borrowDate.value,
          ngayTra: returnDate.value
        });
        closeConfirmModal();
        borrowCart.value = [];
        showToast('Yêu cầu mượn đã được gửi thành công. Trạng thái: Chờ duyệt — vui lòng chờ quản lý xác nhận.', 'success');
        await fetchData();
      } catch (err) {
        showToast(err.response?.data?.message || 'Có lỗi xảy ra khi gửi yêu cầu', 'error');
      } finally {
        loading.value = false;
      }
    };

    const clearError = () => {
      error.value = null;
      store.commit('book/SET_ERROR', null);
    };

    onMounted(fetchData);

    return {
      books, categories, authors, publishers, allBooks, loading, error, searchTerm, selectedCategory, selectedAuthor, selectedPublisher, sortOption, clearFilters,
      getCategoryCount, selectCategoryPill,
      currentPage, totalPages, itemsPerPage, visiblePages, filteredAndSortedBooks,
      borrowCart, showConfirmModal, selectedBook,
      toastMsg, showToast,
      getImageUrl, onImgError,
      isValidCart, isItemValid, isBookInCart,
      totalCartQty, outstandingCopies, remainingBorrowLimit, isOverLimit,
      borrowDate, returnDate, minBorrowDate, onBorrowDateChange, onReturnDateChange, loanDurationDays, dateError,
      addToBorrowCart, removeFromCart, changeQty, validateQuantity,
      showBorrowCart, openCartPage, closeConfirmModal, handleConfirmBorrow, clearError, fetchData,
      API_URL,
    };
  },
};
</script>

<style scoped>
/* ── Google Fonts ── */
@import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap');

/* ── Page Scope & Warm Ivory Design System ── */
.book-list-page {
  --c-primary:        #1e6b53;
  --c-primary-dk:     #165340;
  --c-primary-lt:     #1fa57a;
  --c-primary-subtle: rgba(30, 107, 83, 0.08);
  --c-primary-border: rgba(30, 107, 83, 0.16);
  --c-success:        #16a34a;
  --c-danger:         #dc2626;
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

/* ── App Toast ── */
.app-toast {
  position: fixed;
  top: 1.5rem;
  right: 1.5rem;
  z-index: 2100;
  padding: 0.9rem 1.4rem;
  border-radius: 14px;
  font-size: 0.92rem;
  font-weight: 600;
  max-width: 420px;
  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.15);
  backdrop-filter: blur(10px);
}
.app-toast--success {
  background: #f0fdf4;
  border: 1px solid #86efac;
  color: #166534;
}
.app-toast--error {
  background: #fef2f2;
  border: 1px solid #fca5a5;
  color: #991b1b;
}
.toast-slide-enter-active,
.toast-slide-leave-active { transition: all 0.35s ease; }
.toast-slide-enter-from,
.toast-slide-leave-to   { opacity: 0; transform: translateY(-14px); }

/* ── Page Header (Concept 1) ── */
.book-list-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  flex-wrap: wrap;
  gap: 1.25rem;
  margin-bottom: 1.8rem;
}
.book-list-header__title {
  font-size: 1.75rem;
  font-weight: 800;
  color: var(--c-text);
  margin: 0 0 0.3rem;
  letter-spacing: -0.4px;
  display: flex;
  align-items: center;
  gap: 10px;
}
.book-list-header__title::before {
  content: '';
  display: inline-block;
  width: 5px;
  height: 24px;
  background: var(--c-primary);
  border-radius: 4px;
}
.book-list-header__sub {
  color: var(--c-muted);
  margin: 0 0 0 15px;
  font-size: 0.92rem;
}

/* ── Header Total Count Pill ── */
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
.header-count-pill strong {
  color: var(--c-primary-dk);
}

/* ── Error Alert ── */
.error-alert {
  background: #fef2f2;
  border: 1px solid #fca5a5;
  color: #991b1b;
  padding: 0.85rem 1.25rem;
  border-radius: 12px;
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 0.75rem;
  margin-bottom: 1.5rem;
}
.error-alert__text { flex: 1; font-weight: 600; font-size: 0.9rem; }
.error-alert__actions { display: flex; align-items: center; gap: 0.6rem; margin-left: auto; }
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

/* ── CONCEPT 1: FILTER & SEARCH CARD ── */
.filter-card {
  background: var(--c-surface);
  border: 1px solid var(--c-primary-border);
  border-radius: var(--radius-card);
  padding: 18px 22px;
  margin-bottom: 2rem;
  box-shadow: var(--shadow-card);
  display: flex;
  flex-direction: column;
  gap: 14px;
}
.filter-row-top {
  display: grid;
  grid-template-columns: 2.2fr 1fr 1fr 1fr 1fr;
  gap: 12px;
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
.filter-select-wrap {
  position: relative;
  display: flex;
  align-items: center;
}
.filter-select-wrap i {
  position: absolute;
  left: 12px;
  color: var(--c-muted);
  font-size: 13px;
  pointer-events: none;
}
.filter-select {
  width: 100%;
  height: 42px;
  padding: 0 28px 0 34px;
  border: 1.5px solid #dce4e0;
  border-radius: 11px;
  font-family: inherit;
  font-size: 0.82rem;
  font-weight: 600;
  color: #244136;
  background: #fbfcfb;
  outline: none;
  cursor: pointer;
  appearance: none;
  background-image: url("data:image/svg+xml;charset=UTF-8,%3csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%231e6b53' stroke-width='2.5' stroke-linecap='round' stroke-linejoin='round'%3e%3cpolyline points='6 9 12 15 18 9'%3e%3c/polyline%3e%3c/svg%3e");
  background-repeat: no-repeat;
  background-position: right 10px center;
  background-size: 11px;
  transition: all var(--trans);
}
.filter-select:focus {
  border-color: var(--c-primary);
  background-color: #ffffff;
  box-shadow: 0 0 0 3px rgba(30, 107, 83, 0.12);
}

/* Quick Tags Row */
.filter-tags-row {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
  padding-top: 6px;
  border-top: 1px dashed var(--c-primary-border);
}
.tag-label {
  font-size: 0.76rem;
  font-weight: 700;
  color: var(--c-muted);
  text-transform: uppercase;
  letter-spacing: 0.4px;
  margin-right: 4px;
}
.pill-tag {
  padding: 5px 13px;
  border-radius: 999px;
  font-family: inherit;
  font-size: 0.78rem;
  font-weight: 600;
  color: #4b6357;
  background: #f1f5f2;
  border: 1px solid transparent;
  cursor: pointer;
  transition: all var(--trans);
}
.pill-tag:hover {
  background: #e5ece7;
  color: var(--c-primary);
}
.pill-tag.active {
  background: rgba(30, 107, 83, 0.12);
  color: var(--c-primary);
  border-color: rgba(30, 107, 83, 0.28);
  font-weight: 700;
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

/* ── CONCEPT 1 BOOK GRID ── */
.books-grid {
  display: grid;
  grid-template-columns: repeat(6, 1fr);
  gap: 18px;
  margin-bottom: 2.5rem;
}
.book-card {
  background: var(--c-surface);
  border: 1px solid var(--c-primary-border);
  border-radius: var(--radius-card);
  overflow: hidden;
  display: flex;
  flex-direction: column;
  box-shadow: var(--shadow-card);
  transition: transform var(--trans), box-shadow var(--trans), border-color var(--trans);
  position: relative;
}
.book-card:hover {
  transform: translateY(-5px);
  box-shadow: var(--shadow-card-h);
  border-color: rgba(30, 107, 83, 0.32);
}
.book-card--out { opacity: 0.75; }

/* Cover Area */
.book-cover-wrap {
  position: relative;
  height: 200px;
  background: linear-gradient(135deg, #f5f3ec 0%, #ebe7de 100%);
  display: flex;
  align-items: center;
  justify-content: center;
  overflow: hidden;
  cursor: pointer;
}
.book-cover-img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  transition: transform 0.4s ease, filter 0.4s ease;
}
.book-card:hover .book-cover-img {
  transform: scale(1.06);
  filter: brightness(0.94);
}
.stock-badge {
  position: absolute;
  top: 10px;
  left: 10px;
  padding: 3px 9px;
  border-radius: 999px;
  font-size: 0.7rem;
  font-weight: 700;
  display: inline-flex;
  align-items: center;
  gap: 4px;
  box-shadow: 0 2px 6px rgba(0, 0, 0, 0.15);
  z-index: 2;
  backdrop-filter: blur(4px);
}
.stock-badge--ok  { background: rgba(22, 101, 52, 0.92); color: #fff; }
.stock-badge--out { background: rgba(220, 38, 38, 0.92); color: #fff; }

.book-card__hover-view {
  position: absolute;
  inset: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  background: rgba(18, 50, 38, 0.35);
  opacity: 0;
  transition: opacity var(--trans);
  z-index: 1;
}
.book-cover-wrap:hover .book-card__hover-view { opacity: 1; }
.book-card__hover-view span {
  background: #ffffff;
  color: var(--c-primary);
  padding: 5px 12px;
  border-radius: 999px;
  font-weight: 700;
  font-size: 0.78rem;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
  transform: translateY(8px);
  transition: transform var(--trans);
}
.book-cover-wrap:hover .book-card__hover-view span { transform: translateY(0); }

/* Card Body */
.book-card-body {
  padding: 14px 14px 14px;
  display: flex;
  flex-direction: column;
  flex: 1;
  justify-content: space-between;
}
.category-tag {
  align-self: flex-start;
  font-size: 0.68rem;
  font-weight: 700;
  color: var(--c-primary);
  background: rgba(30, 107, 83, 0.09);
  padding: 2px 8px;
  border-radius: 5px;
  margin-bottom: 6px;
  display: inline-block;
}
.book-title {
  font-size: 0.92rem;
  font-weight: 700;
  color: var(--c-text);
  line-height: 1.35;
  height: 38px;
  overflow: hidden;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  margin-bottom: 5px;
  cursor: pointer;
  transition: color var(--trans);
}
.book-title:hover { color: var(--c-primary); }

.book-author {
  font-size: 0.78rem;
  color: var(--c-muted);
  display: flex;
  align-items: center;
  gap: 5px;
  margin-bottom: 8px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  font-weight: 500;
}
.book-meta-row {
  font-size: 0.74rem;
  color: var(--c-muted-lt);
  display: flex;
  flex-direction: column;
  gap: 3px;
  padding-top: 6px;
  border-top: 1px solid var(--c-border-light);
  margin-bottom: 12px;
}
.book-meta-item {
  display: flex;
  align-items: center;
  gap: 6px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

/* Card Button: Concept 1 Pill Actions */
.btn-add-cart {
  width: 100%;
  height: 34px;
  border-radius: 9px;
  font-family: inherit;
  font-size: 0.8rem;
  font-weight: 700;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  transition: all var(--trans);
  border: none;
}
.btn-add-cart--normal {
  background: rgba(30, 107, 83, 0.1);
  color: var(--c-primary);
  border: 1px solid rgba(30, 107, 83, 0.25);
}
.btn-add-cart--normal:hover:not(:disabled) {
  background: var(--c-primary);
  color: #ffffff;
  box-shadow: 0 4px 12px rgba(30, 107, 83, 0.25);
}
.btn-add-cart--added {
  background: linear-gradient(135deg, #1fa57a, #165340);
  color: #ffffff;
  box-shadow: 0 3px 10px rgba(30, 107, 83, 0.2);
  cursor: not-allowed;
}
.btn-add-cart--out {
  background: #f1f5f2;
  color: #94a3b8;
  border: 1px solid #e2e8f0;
  cursor: not-allowed;
}

/* ── CONCEPT 1 PAGINATION BAR ── */
.pagination-bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 14px 20px;
  background: var(--c-surface);
  border-radius: 14px;
  border: 1px solid var(--c-primary-border);
  font-size: 0.85rem;
  color: var(--c-muted);
  box-shadow: var(--shadow-card);
}
.pagination-info strong { color: var(--c-text); }
.pagination-total { color: var(--c-muted-lt); margin-left: 6px; }

.page-numbers {
  display: flex;
  align-items: center;
  gap: 6px;
}
.page-num-btn {
  min-width: 34px;
  height: 34px;
  padding: 0 8px;
  border-radius: 8px;
  border: 1.5px solid #dce4e0;
  background: #ffffff;
  color: var(--c-text);
  font-family: inherit;
  font-weight: 700;
  display: grid;
  place-items: center;
  cursor: pointer;
  font-size: 0.82rem;
  transition: all var(--trans);
}
.page-num-btn:hover:not(:disabled):not(.active) {
  background: #f2f7f4;
  border-color: var(--c-primary);
  color: var(--c-primary);
}
.page-num-btn.active {
  background: var(--c-primary);
  border-color: var(--c-primary);
  color: #ffffff;
}
.page-num-btn.disabled,
.page-num-btn:disabled {
  opacity: 0.45;
  cursor: not-allowed;
}

/* ── Borrow Drawer (Synchronized Emerald Theme) ── */
.modal-overlay {
  position: fixed;
  inset: 0;
  background: var(--c-overlay);
  display: flex;
  justify-content: flex-end;
  align-items: stretch;
  z-index: 1500;
  backdrop-filter: blur(5px);
}
.modal-overlay--center {
  justify-content: center;
  align-items: center;
  padding: 1rem;
}
.modal-fade-enter-active,
.modal-fade-leave-active { transition: opacity 0.25s ease; }
.modal-fade-enter-active .borrow-drawer,
.modal-fade-leave-active .borrow-drawer { transition: transform 0.3s ease; }
.modal-fade-enter-from .borrow-drawer,
.modal-fade-leave-to .borrow-drawer { transform: translateX(100%); }
.modal-fade-enter-active .book-detail-modal,
.modal-fade-leave-active .book-detail-modal { transition: transform 0.3s ease, opacity 0.3s ease; }
.modal-fade-enter-from .book-detail-modal,
.modal-fade-leave-to .book-detail-modal { transform: scale(0.95) translateY(10px); opacity: 0; }
.modal-fade-enter-from,
.modal-fade-leave-to { opacity: 0; }

.borrow-drawer {
  width: min(480px, 100vw);
  background: var(--c-surface);
  display: flex;
  flex-direction: column;
  height: 100%;
  box-shadow: -8px 0 40px rgba(18, 50, 38, 0.18);
}
.borrow-drawer__header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 1.25rem 1.5rem;
  border-bottom: 1px solid var(--c-primary-border);
  flex-shrink: 0;
}
.borrow-drawer__title {
  font-size: 1.15rem;
  font-weight: 800;
  margin: 0;
  color: var(--c-text);
  display: flex;
  align-items: center;
}
.borrow-drawer__title i { color: var(--c-primary); }
.borrow-drawer__close {
  background: #f1f5f2;
  border: none;
  width: 2.1rem;
  height: 2.1rem;
  border-radius: 50%;
  cursor: pointer;
  color: var(--c-muted);
  font-size: 0.95rem;
  transition: all var(--trans);
}
.borrow-drawer__close:hover { background: #e2e9e5; color: var(--c-text); }

.borrow-drawer__body {
  flex: 1;
  overflow-y: auto;
  padding: 1.1rem 1.5rem;
}
.borrow-drawer__note {
  background: rgba(30, 107, 83, 0.08);
  border: 1px solid rgba(30, 107, 83, 0.2);
  border-radius: 11px;
  padding: 0.75rem 1rem;
  font-size: 0.85rem;
  color: #165340;
  margin-bottom: 1rem;
}

/* Limit Box */
.cart-limit-box {
  background: #f8faf9;
  border: 1px solid var(--c-primary-border);
  border-radius: 12px;
  padding: 0.85rem 1rem;
  margin-bottom: 1.25rem;
}
.cart-limit-box--warning {
  background: #fff7ed;
  border-color: #fed7aa;
}
.limit-label {
  font-size: 0.85rem;
  font-weight: 700;
  color: var(--c-text);
  display: flex;
  align-items: center;
  gap: 0.35rem;
}
.limit-label i { color: var(--c-primary); }
.limit-badge {
  font-size: 0.78rem;
  font-weight: 700;
  padding: 0.2rem 0.65rem;
  border-radius: 999px;
}
.limit-badge--normal {
  background: rgba(30, 107, 83, 0.1);
  color: var(--c-primary);
  border: 1px solid rgba(30, 107, 83, 0.2);
}
.limit-badge--danger {
  background: #fef2f2;
  color: #b91c1c;
  border: 1px solid #fecaca;
}
.limit-detail { font-size: 0.8rem; color: var(--c-muted); margin-top: 4px; }
.limit-alert-msg {
  font-size: 0.8rem;
  font-weight: 600;
  color: #b91c1c;
  background: #fee2e2;
  border: 1px solid #fca5a5;
  border-radius: 8px;
  padding: 0.45rem 0.75rem;
  margin-top: 6px;
}

/* Dates Box */
.cart-dates-box {
  background: #f8faf9;
  border: 1px solid var(--c-primary-border);
  border-radius: 12px;
  padding: 0.85rem 1rem;
  margin-bottom: 1.25rem;
}
.cart-dates-header {
  display: flex;
  align-items: center;
  font-size: 0.85rem;
  font-weight: 700;
  color: var(--c-text);
  margin-bottom: 0.65rem;
}
.cart-dates-header i { color: var(--c-primary); }
.cart-dates-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 0.75rem;
}
.date-field { display: flex; flex-direction: column; gap: 0.3rem; }
.date-label { font-size: 0.75rem; font-weight: 700; color: #475569; }
.date-input {
  border: 1.5px solid #dce4e0;
  border-radius: 8px;
  padding: 0.45rem 0.65rem;
  font-size: 0.84rem;
  color: var(--c-text);
  background: #ffffff;
  outline: none;
  transition: border-color var(--trans);
}
.date-input:focus {
  border-color: var(--c-primary);
  box-shadow: 0 0 0 3px rgba(30, 107, 83, 0.12);
}
.date-error { color: var(--c-danger); font-size: 0.75rem; margin-top: 0.4rem; }
.date-hint {
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-size: 0.78rem;
  color: var(--c-muted);
  margin-top: 0.45rem;
}

/* Cart Items */
.cart-list { list-style: none; padding: 0; margin: 0; display: flex; flex-direction: column; gap: 0.85rem; }
.cart-item {
  display: grid;
  grid-template-columns: 54px 1fr auto auto;
  gap: 0.75rem;
  align-items: center;
  padding: 0.75rem;
  border: 1px solid var(--c-primary-border);
  border-radius: 12px;
  background: #fbfdfb;
}
.cart-item__cover { width: 54px; height: 70px; border-radius: 8px; overflow: hidden; flex-shrink: 0; background: #eee; }
.cart-item__img { width: 100%; height: 100%; object-fit: cover; }
.cart-item__info { overflow: hidden; }
.cart-item__name { font-weight: 700; font-size: 0.85rem; margin: 0 0 0.2rem; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; color: var(--c-text); }
.cart-item__stock { font-size: 0.74rem; color: var(--c-muted); margin: 0; }
.cart-item__qty { display: flex; flex-direction: column; align-items: center; gap: 0.2rem; }
.qty-label { font-size: 0.7rem; color: var(--c-muted); }
.qty-control { display: flex; align-items: center; border: 1.5px solid #dce4e0; border-radius: 8px; overflow: hidden; }
.qty-btn {
  width: 28px;
  height: 28px;
  border: none;
  background: #f1f5f2;
  color: var(--c-text);
  font-size: 1rem;
  cursor: pointer;
  transition: background var(--trans);
}
.qty-btn:disabled { color: #cbd5e1; cursor: not-allowed; }
.qty-btn:hover:not(:disabled) { background: #e2e8e5; }
.qty-input {
  width: 38px;
  border: none;
  text-align: center;
  font-size: 0.85rem;
  font-weight: 700;
  padding: 0.2rem 0;
  outline: none;
  background: transparent;
  -moz-appearance: textfield;
}
.qty-input::-webkit-inner-spin-button,
.qty-input::-webkit-outer-spin-button { -webkit-appearance: none; }
.cart-item__remove {
  background: none;
  border: none;
  color: #94a3b8;
  cursor: pointer;
  font-size: 0.85rem;
  padding: 0.3rem;
  transition: color var(--trans);
}
.cart-item__remove:hover { color: var(--c-danger); }
.cart-empty { text-align: center; padding: 2.5rem; color: var(--c-muted); }

.borrow-drawer__footer {
  padding: 1.1rem 1.5rem;
  border-top: 1px solid var(--c-primary-border);
  display: flex;
  gap: 0.75rem;
  justify-content: flex-end;
  flex-shrink: 0;
}

/* ── Book Detail Modal ── */
.book-detail-modal {
  background: var(--c-surface);
  border-radius: 20px;
  width: 100%;
  max-width: 800px;
  max-height: 90vh;
  display: flex;
  flex-direction: column;
  position: relative;
  box-shadow: 0 24px 50px rgba(18, 50, 38, 0.2);
  overflow: hidden;
  border: 1px solid var(--c-primary-border);
}
.modal-close {
  position: absolute;
  top: 1rem;
  right: 1rem;
  width: 2.2rem;
  height: 2.2rem;
  border-radius: 50%;
  background: rgba(0, 0, 0, 0.05);
  border: none;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 1.1rem;
  color: var(--c-text);
  z-index: 10;
  transition: background 0.2s;
}
.modal-close:hover { background: rgba(0, 0, 0, 0.1); }
.book-detail-content { display: flex; flex-direction: row; overflow-y: auto; }
.book-detail-cover {
  flex: 0 0 38%;
  background: #f5f4ed;
  display: flex;
  padding: 2rem;
  align-items: center;
  justify-content: center;
}
.book-detail-cover img {
  width: 100%;
  height: auto;
  max-height: 320px;
  object-fit: cover;
  border-radius: 10px;
  box-shadow: 0 10px 25px rgba(0, 0, 0, 0.15);
}
.book-detail-info {
  flex: 1;
  padding: 2.2rem 2rem 2.2rem 1.5rem;
  display: flex;
  flex-direction: column;
}
.book-detail-title {
  font-size: 1.6rem;
  font-weight: 800;
  margin: 0 0 0.4rem 0;
  color: var(--c-text);
  line-height: 1.25;
}
.book-detail-author { font-size: 0.95rem; color: var(--c-muted); font-weight: 600; margin: 0; }
.detail-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 1.1rem;
  background: #f8faf9;
  padding: 1.25rem;
  border-radius: 12px;
  border: 1px solid var(--c-primary-border);
}
.detail-item { display: flex; flex-direction: column; gap: 0.2rem; }
.detail-item--full { grid-column: 1 / -1; }
.detail-item label { font-size: 0.72rem; font-weight: 700; color: var(--c-muted); text-transform: uppercase; letter-spacing: 0.05em; }
.detail-item span { font-size: 0.9rem; font-weight: 600; color: var(--c-text); }

/* ── Buttons ── */
.btn-emerald-custom {
  padding: 0.65rem 1.4rem;
  border-radius: var(--radius-btn);
  border: none;
  background: linear-gradient(135deg, #1fa57a, #165340);
  color: #fff;
  font-family: inherit;
  font-weight: 700;
  font-size: 0.9rem;
  cursor: pointer;
  box-shadow: 0 4px 14px rgba(30, 107, 83, 0.25);
  transition: all var(--trans);
}
.btn-emerald-custom:hover:not(:disabled) {
  transform: translateY(-1px);
  box-shadow: 0 6px 18px rgba(30, 107, 83, 0.35);
}
.btn-emerald-custom:disabled { opacity: 0.5; cursor: not-allowed; box-shadow: none; }

.btn-outline-custom {
  padding: 0.65rem 1.2rem;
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

/* ── Focus States ── */
button:focus-visible,
input:focus-visible,
select:focus-visible {
  outline: 2px solid var(--c-primary);
  outline-offset: 2px;
}

/* ── Responsive Queries ── */
@media (max-width: 1200px) {
  .books-grid { grid-template-columns: repeat(4, 1fr); }
  .filter-row-top { grid-template-columns: 2fr 1fr 1fr 1fr; }
}
@media (max-width: 900px) {
  .books-grid { grid-template-columns: repeat(3, 1fr); }
  .filter-row-top { grid-template-columns: 1fr 1fr; }
}
@media (max-width: 768px) {
  .book-list-page { padding: 1.5rem 1rem 3.5rem; }
  .book-detail-content { flex-direction: column; }
  .book-detail-cover { padding: 1.25rem; }
  .book-detail-info { padding: 1.25rem; }
  .filter-row-top { grid-template-columns: 1fr; }
  .pagination-bar { flex-direction: column; gap: 10px; align-items: center; }
}
@media (max-width: 600px) {
  .books-grid { grid-template-columns: repeat(2, 1fr); gap: 12px; }
  .book-cover-wrap { height: 160px; }
  .borrow-drawer { width: 100vw; }
  .header-count-pill { width: 100%; justify-content: center; }
}
</style>
