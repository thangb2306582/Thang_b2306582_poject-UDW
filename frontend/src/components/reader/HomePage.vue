<template>
  <div class="home-page">
    <LoadingSpinner :show="loading" />

    <div class="container-xl py-4 py-md-5">
      <!-- Error Alert with Retry -->
      <div v-if="error" class="error-alert mb-4" role="alert" aria-live="assertive">
        <i class="fas fa-exclamation-triangle me-2" aria-hidden="true"></i>
        <span class="error-alert__text">{{ error }}</span>
        <div class="error-alert__actions">
          <button class="btn-retry" @click="loadData" aria-label="Thử lại tải dữ liệu trang chủ">
            <i class="fas fa-sync-alt me-1" aria-hidden="true"></i>Thử lại
          </button>
          <button @click="error = null" class="error-alert__close" aria-label="Đóng thông báo lỗi">×</button>
        </div>
      </div>

      <!-- ── HERO WITH LIVE SMART SEARCH & 3D FLOATING COVERS (CONCEPT 1) ── -->
      <div class="hero-discovery mb-4 mb-md-5">
        <div class="hero-left">
          <!-- Personalized Greeting Badge -->
          <div class="greeting-badge">
            <i class="fas fa-sparkles" style="color: #5eead4;" aria-hidden="true"></i>
            <span>Xin chào, <strong>{{ currentUserName }}</strong> </span>
          </div>

          <!-- Hero Main Title -->
          <h1 class="hero-title-main">
            Hôm nay bạn muốn <br>
            <span>khám phá cuốn sách nào?</span>
          </h1>

          <p class="hero-desc-main">
            Kho tri thức mở với hàng trăm giáo trình, sách công nghệ, kỹ năng sống và nghiên cứu khoa học sẵn sàng mượn trực tuyến.
          </p>

          <!-- Embedded Smart Search Bar -->
          <form class="smart-search-bar" @submit.prevent="handleSearch">
            <i class="fas fa-search" aria-hidden="true"></i>
            <input
              type="text"
              class="smart-search-input"
              v-model="searchQuery"
              placeholder="Tìm nhanh tên sách, tác giả (ví dụ: Clean Code, Dale Carnegie...)"
              aria-label="Tìm kiếm sách hoặc tác giả"
            />
            <button type="submit" class="btn-search-go" aria-label="Tra cứu sách">
              <span>Tra cứu ngay</span>
              <i class="fas fa-arrow-right" aria-hidden="true"></i>
            </button>
          </form>
        </div>

        <!-- 3D Floating Book Stack Visual -->
        <div class="hero-right-books" role="region" aria-label="Sách đề xuất tiêu biểu">
          <div class="hero-book-card" @click="quickBorrow('Clean Code')" role="button" tabindex="0" title="Xem Clean Code: Mã Sạch">
            <div class="book-spine-line" aria-hidden="true"></div>
            <img :src="cleanCodeImg" alt="Clean Code: Mã Sạch" />
          </div>
          <div class="hero-book-card hero-book-card--center" @click="quickBorrow('Đắc Nhân Tâm')" role="button" tabindex="0" title="Xem Đắc Nhân Tâm">
            <div class="book-spine-line" aria-hidden="true"></div>
            <img :src="dacNhanTamImg" alt="Đắc Nhân Tâm" />
          </div>
          <div class="hero-book-card hero-book-card--right" @click="quickBorrow('Nghĩ Giàu & Làm Giàu')" role="button" tabindex="0" title="Xem Nghĩ Giàu & Làm Giàu">
            <div class="book-spine-line" aria-hidden="true"></div>
            <img :src="nghiGiauImg" alt="Nghĩ Giàu & Làm Giàu" />
          </div>
        </div>
      </div>

      <!-- ── COMPACT PILL STATS STRIP ── -->
      <div class="stats-pill-strip mb-4 mb-md-5" role="region" aria-label="Thống kê tổng quan thư viện">
        <div class="pill-stat-card" @click="goTo('BookList')" role="button" tabindex="0" @keyup.enter="goTo('BookList')">
          <div class="pill-stat-left">
            <div class="pill-icon pill-icon--green" aria-hidden="true"><i class="fas fa-book"></i></div>
            <div>
              <div class="pill-stat-title">Đầu sách trong kho</div>
              <div class="pill-stat-val">{{ totalBooks }}</div>
            </div>
          </div>
          <i class="fas fa-arrow-right pill-arrow" aria-hidden="true"></i>
        </div>

        <div class="pill-stat-card" @click="goTo('PublisherList')" role="button" tabindex="0" @keyup.enter="goTo('PublisherList')">
          <div class="pill-stat-left">
            <div class="pill-icon pill-icon--amber" aria-hidden="true"><i class="fas fa-building"></i></div>
            <div>
              <div class="pill-stat-title">Nhà xuất bản</div>
              <div class="pill-stat-val">{{ totalPublishers }}</div>
            </div>
          </div>
          <i class="fas fa-arrow-right pill-arrow" aria-hidden="true"></i>
        </div>

        <div class="pill-stat-card" @click="goTo('AuthorList')" role="button" tabindex="0" @keyup.enter="goTo('AuthorList')">
          <div class="pill-stat-left">
            <div class="pill-icon pill-icon--teal" aria-hidden="true"><i class="fas fa-pen-nib"></i></div>
            <div>
              <div class="pill-stat-title">Tác giả tiêu biểu</div>
              <div class="pill-stat-val">{{ totalAuthors }}</div>
            </div>
          </div>
          <i class="fas fa-arrow-right pill-arrow" aria-hidden="true"></i>
        </div>

        <div class="pill-stat-card" @click="goTo('BorrowHistory')" role="button" tabindex="0" @keyup.enter="goTo('BorrowHistory')">
          <div class="pill-stat-left">
            <div class="pill-icon pill-icon--rose" aria-hidden="true"><i class="fas fa-book-reader"></i></div>
            <div>
              <div class="pill-stat-title">Sách đang mượn</div>
              <div class="pill-stat-val" :style="{ color: approvedBooks > 0 ? '#1e6b53' : '#e11d48' }">
                {{ approvedBooks }}
              </div>
            </div>
          </div>
          <i class="fas fa-arrow-right pill-arrow" aria-hidden="true"></i>
        </div>
      </div>

      <!-- ── FEATURED BOOKS DISCOVERY ROW ── -->
      <div class="discovery-section mb-4 mb-md-5">
        <div class="section-bar">
          <h2 class="section-title-bold">
            <i class="fas fa-fire" style="color: #f97316;" aria-hidden="true"></i>
            <span>Đầu sách nổi bật độc giả quan tâm nhất</span>
          </h2>
          <a href="#" class="section-link" @click.prevent="goTo('BookList')">
            <span>Xem tất cả kho sách</span>
            <i class="fas fa-arrow-right ms-1" aria-hidden="true"></i>
          </a>
        </div>

        <div class="books-slider-grid">
          <!-- Book 1 -->
          <div class="featured-book-item">
            <div class="featured-cover">
              <img :src="cleanCodeImg" alt="Clean Code: Mã Sạch" />
            </div>
            <div class="featured-details">
              <div>
                <span class="book-cat-tag">Công nghệ</span>
                <h3 class="book-title-item">Clean Code: Mã Sạch</h3>
                <p class="book-author-item">Robert C. Martin</p>
              </div>
              <div class="book-action-row">
                <span class="book-stock-tag">🟢 Sẵn sàng mượn</span>
                <button class="btn-quick-borrow" @click="quickBorrow('Clean Code')">
                  <i class="fas fa-plus me-1" aria-hidden="true"></i>Mượn ngay
                </button>
              </div>
            </div>
          </div>

          <!-- Book 2 -->
          <div class="featured-book-item">
            <div class="featured-cover">
              <img :src="dacNhanTamImg" alt="Đắc Nhân Tâm" />
            </div>
            <div class="featured-details">
              <div>
                <span class="book-cat-tag" style="color: #d97706; background: rgba(217,119,6,0.1);">Kỹ năng</span>
                <h3 class="book-title-item">Đắc Nhân Tâm</h3>
                <p class="book-author-item">Dale Carnegie</p>
              </div>
              <div class="book-action-row">
                <span class="book-stock-tag">🟢 Sẵn sàng mượn</span>
                <button class="btn-quick-borrow" @click="quickBorrow('Đắc Nhân Tâm')">
                  <i class="fas fa-plus me-1" aria-hidden="true"></i>Mượn ngay
                </button>
              </div>
            </div>
          </div>

          <!-- Book 3 -->
          <div class="featured-book-item">
            <div class="featured-cover">
              <img :src="nghiGiauImg" alt="Nghĩ Giàu & Làm Giàu" />
            </div>
            <div class="featured-details">
              <div>
                <span class="book-cat-tag" style="color: #0e7490; background: rgba(14,116,144,0.1);">Kinh tế</span>
                <h3 class="book-title-item">Nghĩ Giàu & Làm Giàu</h3>
                <p class="book-author-item">Napoleon Hill</p>
              </div>
              <div class="book-action-row">
                <span class="book-stock-tag">🟢 Sẵn sàng mượn</span>
                <button class="btn-quick-borrow" @click="quickBorrow('Nghĩ Giàu & Làm Giàu')">
                  <i class="fas fa-plus me-1" aria-hidden="true"></i>Mượn ngay
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- ── QUICK GUIDES ROW ── -->
      <div class="guides-section mb-4">
        <div class="section-header mb-3">
          <h2 class="section-title">Hướng dẫn nhanh cho độc giả</h2>
        </div>

        <div class="mini-guides-grid">
        <div class="mini-guide-card" @click="goTo('BookList')" role="button" tabindex="0">
          <div class="mini-guide-text">
            <div class="mini-guide-num">1</div>
            <div>
              <div class="mini-guide-h">Tìm & Thêm sách vào giỏ mượn</div>
              <div class="mini-guide-sub">Tra cứu theo tác giả, NXB và chọn tối đa 5 quyển cùng lúc</div>
            </div>
          </div>
          <i class="fas fa-arrow-right pill-arrow" aria-hidden="true"></i>
        </div>

        <div class="mini-guide-card" @click="goTo('BorrowHistory')" role="button" tabindex="0">
          <div class="mini-guide-text">
            <div class="mini-guide-num">2</div>
            <div>
              <div class="mini-guide-h">Nhận sách tại quầy & Theo dõi hạn trả</div>
              <div class="mini-guide-sub">Quản trị viên duyệt trực tuyến, nhận sách nhanh chóng trong 14 ngày</div>
            </div>
          </div>
          <i class="fas fa-arrow-right pill-arrow" aria-hidden="true"></i>
        </div>
      </div>
      </div>

    </div>
  </div>
</template>

<script>
import { ref, onMounted, computed, inject } from 'vue';
import { useStore } from 'vuex';
import LoadingSpinner from '@/components/LoadingSpinner.vue';
import cleanCodeImg from '@/assets/books/clean-code.jpg';
import dacNhanTamImg from '@/assets/books/dac-nhan-tam.jpg';
import nghiGiauImg from '@/assets/books/nghi-giau-lam-giau.jpg';

export default {
  name: 'HomePage',
  components: {
    LoadingSpinner
  },
  setup() {
    const store = useStore();
    const loading = ref(false);
    const error = ref(null);
    const searchQuery = ref('');
    const navigateToTab = inject('navigateToTab', null);

    const currentUser = computed(() => store.getters['auth/currentUser']);
    const currentUserName = computed(() => (
      currentUser.value?.fullName || currentUser.value?.hoTenNV || 'Độc giả'
    ));

    const totalBooks = computed(() => (store.getters['book/allBooks'] || []).length);
    const totalPublishers = computed(() => (store.getters['publisher/allPublishers'] || []).length);
    const totalAuthors = computed(() => (store.getters['author/allAuthors'] || []).length);

    const approvedBooks = computed(() => {
      const history = store.getters['borrow/borrowHistory'] || [];
      return history.filter(item => item.trangThai === 'Đang mượn').length;
    });

    const availableQuota = computed(() => Math.max(0, 5 - approvedBooks.value));

    const loadData = async () => {
      loading.value = true;
      error.value = null;
      try {
        await Promise.all([
          store.dispatch('book/fetchBooks'),
          store.dispatch('publisher/fetchPublishers'),
          store.dispatch('borrow/fetchBorrowHistory'),
          store.dispatch('author/fetchAuthors')
        ]);
      } catch (err) {
        error.value = err.response?.data?.message || err.message || 'Lỗi khi tải dữ liệu trang chủ';
      } finally {
        loading.value = false;
      }
    };

    const goTo = (tabName) => {
      if (typeof navigateToTab === 'function') {
        navigateToTab(tabName);
      } else {
        localStorage.setItem('readerCurrentComponent', tabName);
        window.location.reload();
      }
    };

    const handleSearch = () => {
      if (searchQuery.value.trim()) {
        localStorage.setItem('readerBookSearch', searchQuery.value.trim());
      }
      goTo('BookList');
    };

    const quickBorrow = (bookTitle) => {
      if (bookTitle) {
        localStorage.setItem('readerBookSearch', bookTitle);
      }
      goTo('BookList');
    };

    onMounted(loadData);

    return {
      loading,
      error,
      searchQuery,
      currentUser,
      currentUserName,
      availableQuota,
      totalBooks,
      totalPublishers,
      approvedBooks,
      totalAuthors,
      cleanCodeImg,
      dacNhanTamImg,
      nghiGiauImg,
      loadData,
      goTo,
      handleSearch,
      quickBorrow
    };
  }
};
</script>

<style scoped>
@import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap');

.home-page {
  font-family: 'Plus Jakarta Sans', system-ui, sans-serif;
  color: #123328;
  background: #fcfbf7;
  min-height: 85vh;
}

/* ── Error Alert ─────────────────────────────────────────── */
.error-alert {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  background: #fef2f2;
  border: 1px solid #fecaca;
  color: #b91c1c;
  padding: 0.85rem 1.25rem;
  border-radius: 14px;
  font-size: 0.9rem;
}
.error-alert__text { flex: 1; font-weight: 500; }
.error-alert__actions { display: flex; align-items: center; gap: 0.5rem; }
.btn-retry {
  background: #b91c1c;
  color: #fff;
  border: none;
  border-radius: 8px;
  padding: 0.35rem 0.75rem;
  font-size: 0.8rem;
  font-weight: 600;
  cursor: pointer;
  transition: opacity 0.2s;
}
.btn-retry:hover { opacity: 0.9; }
.error-alert__close {
  background: none;
  border: none;
  font-size: 1.2rem;
  color: #b91c1c;
  cursor: pointer;
  line-height: 1;
}

/* ── HERO DISCOVERY (CONCEPT 1) ─────────────────────────── */
.hero-discovery {
  background: linear-gradient(135deg, #124032 0%, #165340 50%, #1c6650 100%);
  border-radius: 24px;
  padding: 40px 46px;
  color: #ffffff;
  box-shadow: 0 16px 40px rgba(18, 64, 50, 0.2);
  display: flex;
  justify-content: space-between;
  align-items: center;
  position: relative;
  overflow: hidden;
}

.hero-discovery::after {
  content: '';
  position: absolute;
  top: -100px;
  right: -80px;
  width: 340px;
  height: 340px;
  background: radial-gradient(circle, rgba(94, 234, 212, 0.2) 0%, transparent 70%);
  border-radius: 50%;
  pointer-events: none;
}

.hero-left {
  max-width: 640px;
  z-index: 2;
}

.greeting-badge {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  background: rgba(255, 255, 255, 0.14);
  backdrop-filter: blur(8px);
  padding: 6px 16px;
  border-radius: 999px;
  font-size: 0.85rem;
  font-weight: 600;
  margin-bottom: 16px;
  border: 1px solid rgba(255, 255, 255, 0.2);
  color: #ffffff;
}

.hero-title-main {
  font-size: clamp(1.85rem, 3.2vw, 2.35rem);
  font-weight: 800;
  letter-spacing: -0.5px;
  line-height: 1.25;
  margin-bottom: 12px;
}

.hero-title-main span {
  color: #5eead4;
}

.hero-desc-main {
  font-size: 0.95rem;
  color: #d1e7de;
  margin-bottom: 24px;
  line-height: 1.6;
}

/* Embedded Smart Search Bar */
.smart-search-bar {
  display: flex;
  align-items: center;
  background: #ffffff;
  border-radius: 14px;
  padding: 6px 8px 6px 18px;
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.16);
  gap: 12px;
}

.smart-search-bar i {
  color: #1e6b53;
  font-size: 1.05rem;
}

.smart-search-input {
  flex: 1;
  border: none;
  outline: none;
  font-family: inherit;
  font-size: 0.9rem;
  color: #123328;
  background: transparent;
}

.smart-search-input::placeholder {
  color: #8c9e94;
}

.btn-search-go {
  background: linear-gradient(135deg, #1fa57a, #165340);
  color: #ffffff;
  border: none;
  border-radius: 10px;
  padding: 10px 20px;
  font-weight: 700;
  font-size: 0.88rem;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  gap: 6px;
  transition: all 0.2s;
  white-space: nowrap;
}

.btn-search-go:hover {
  transform: translateY(-1px);
  box-shadow: 0 4px 12px rgba(30, 107, 83, 0.3);
}

/* Hero Right: 3D Books Floating Stack */
.hero-right-books {
  display: flex;
  align-items: center;
  gap: 14px;
  z-index: 2;
  margin-left: 20px;
}

.hero-book-card {
  width: 105px;
  height: 155px;
  border-radius: 10px;
  box-shadow: -8px 12px 24px rgba(0, 0, 0, 0.35);
  position: relative;
  overflow: hidden;
  transform: perspective(600px) rotateY(-12deg) rotateX(4deg);
  transition: all 0.3s ease;
  border: 1px solid rgba(255, 255, 255, 0.2);
  cursor: pointer;
  background: #112d23;
}

.hero-book-card--center {
  transform: perspective(600px) rotateY(-8deg) translateY(-10px);
}

.hero-book-card--right {
  transform: perspective(600px) rotateY(-4deg);
}

.hero-book-card:hover {
  transform: perspective(600px) rotateY(0deg) translateY(-12px) scale(1.05);
  box-shadow: 0 16px 32px rgba(0, 0, 0, 0.45);
}

.hero-book-card img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
}

.book-spine-line {
  position: absolute;
  left: 0;
  top: 0;
  bottom: 0;
  width: 5px;
  background: linear-gradient(90deg, rgba(255,255,255,0.4), transparent);
  pointer-events: none;
}

/* ── QUICK STATS PILL STRIP ── */
.stats-pill-strip {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
  gap: 16px;
}

.pill-stat-card {
  background: #ffffff;
  border: 1px solid rgba(30, 107, 83, 0.1);
  border-radius: 16px;
  padding: 18px 20px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  box-shadow: 0 4px 14px rgba(18, 50, 38, 0.03);
  cursor: pointer;
  transition: all 0.2s ease;
}

.pill-stat-card:hover {
  transform: translateY(-2px);
  border-color: rgba(30, 107, 83, 0.25);
  box-shadow: 0 8px 22px rgba(18, 50, 38, 0.08);
}

.pill-stat-left {
  display: flex;
  align-items: center;
  gap: 14px;
}

.pill-icon {
  width: 44px;
  height: 44px;
  border-radius: 12px;
  display: grid;
  place-items: center;
  font-size: 1.15rem;
  flex-shrink: 0;
}

.pill-icon--green { background: rgba(30, 107, 83, 0.1); color: #1e6b53; }
.pill-icon--amber { background: rgba(217, 119, 6, 0.1); color: #d97706; }
.pill-icon--teal  { background: rgba(14, 116, 144, 0.1); color: #0e7490; }
.pill-icon--rose  { background: rgba(225, 29, 72, 0.1); color: #e11d48; }

.pill-stat-title {
  font-size: 0.82rem;
  color: #5d756b;
  font-weight: 600;
}

.pill-stat-val {
  font-size: 1.35rem;
  font-weight: 800;
  color: #123328;
  line-height: 1.1;
}

.pill-arrow {
  color: #8fa69c;
  font-size: 0.9rem;
  transition: transform 0.2s;
}

.pill-stat-card:hover .pill-arrow {
  transform: translateX(3px);
  color: #1e6b53;
}

/* ── FEATURED BOOKS DISCOVERY ROW ── */
.discovery-section {
  position: relative;
}

.section-bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 18px;
}

.section-title-bold {
  font-size: 1.25rem;
  font-weight: 800;
  color: #123328;
  display: flex;
  align-items: center;
  gap: 10px;
  margin: 0;
}

.section-link {
  font-size: 0.88rem;
  font-weight: 700;
  color: #1e6b53;
  text-decoration: none;
  display: flex;
  align-items: center;
  gap: 6px;
  transition: all 0.2s;
}

.section-link:hover {
  color: #165340;
  transform: translateX(2px);
}

.books-slider-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
  gap: 20px;
}

.featured-book-item {
  background: #ffffff;
  border: 1px solid rgba(30, 107, 83, 0.1);
  border-radius: 18px;
  padding: 16px;
  display: flex;
  gap: 16px;
  box-shadow: 0 4px 14px rgba(18, 50, 38, 0.03);
  transition: all 0.2s ease;
}

.featured-book-item:hover {
  transform: translateY(-2px);
  box-shadow: 0 10px 24px rgba(18, 50, 38, 0.08);
  border-color: rgba(30, 107, 83, 0.25);
}

.featured-cover {
  width: 82px;
  height: 116px;
  border-radius: 8px;
  overflow: hidden;
  flex-shrink: 0;
  box-shadow: 0 4px 10px rgba(0, 0, 0, 0.15);
  background: #eee;
}

.featured-cover img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
}

.featured-details {
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  flex: 1;
}

.book-cat-tag {
  font-size: 0.72rem;
  font-weight: 700;
  color: #1e6b53;
  background: rgba(30, 107, 83, 0.08);
  padding: 3px 8px;
  border-radius: 6px;
  display: inline-block;
  margin-bottom: 6px;
}

.book-title-item {
  font-size: 1rem;
  font-weight: 700;
  color: #123328;
  line-height: 1.3;
  margin: 0 0 3px;
}

.book-author-item {
  font-size: 0.82rem;
  color: #617b70;
  margin: 0 0 8px;
}

.book-action-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}

.book-stock-tag {
  font-size: 0.78rem;
  color: #16a34a;
  font-weight: 600;
}

.btn-quick-borrow {
  padding: 6px 14px;
  background: rgba(30, 107, 83, 0.1);
  color: #1e6b53;
  border: 1px solid rgba(30, 107, 83, 0.2);
  border-radius: 8px;
  font-size: 0.8rem;
  font-weight: 700;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  transition: all 0.2s;
  white-space: nowrap;
}

.btn-quick-borrow:hover {
  background: #1e6b53;
  color: #ffffff;
}

/* ── QUICK GUIDES 2 COLUMNS ── */
.section-title {
  font-size: 1.25rem;
  font-weight: 800;
  color: #123328;
  display: flex;
  align-items: center;
  gap: 10px;
  margin: 0;
}

.section-title::before {
  content: '';
  display: inline-block;
  width: 4px;
  height: 20px;
  background: #1e6b53;
  border-radius: 4px;
}

.mini-guides-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
  gap: 18px;
}

.mini-guide-card {
  background: #ffffff;
  border: 1px solid rgba(30, 107, 83, 0.1);
  border-radius: 16px;
  padding: 20px 22px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  box-shadow: 0 4px 14px rgba(18, 50, 38, 0.03);
  cursor: pointer;
  transition: all 0.2s ease;
}

.mini-guide-card:hover {
  transform: translateY(-2px);
  box-shadow: 0 8px 20px rgba(18, 50, 38, 0.07);
  border-color: rgba(30, 107, 83, 0.25);
}

.mini-guide-card:hover .pill-arrow {
  transform: translateX(3px);
  color: #1e6b53;
}

.mini-guide-text {
  display: flex;
  align-items: center;
  gap: 14px;
}

.mini-guide-num {
  width: 32px;
  height: 32px;
  border-radius: 9px;
  background: #1e6b53;
  color: #ffffff;
  font-size: 0.9rem;
  font-weight: 800;
  display: grid;
  place-items: center;
  flex-shrink: 0;
}

.mini-guide-h {
  font-size: 0.95rem;
  font-weight: 700;
  color: #123328;
  margin-bottom: 2px;
}

.mini-guide-sub {
  font-size: 0.8rem;
  color: #5d756b;
}

/* ── Responsive Media Queries ────────────────────────────── */
@media (max-width: 991px) {
  .hero-discovery {
    flex-direction: column;
    padding: 32px 24px;
    text-align: center;
    gap: 28px;
  }
  .hero-left {
    max-width: 100%;
  }
  .hero-right-books {
    margin-left: 0;
    justify-content: center;
  }
  .smart-search-bar {
    max-width: 100%;
  }
}

@media (max-width: 600px) {
  .hero-book-card {
    width: 85px;
    height: 125px;
  }
  .stats-pill-strip {
    grid-template-columns: 1fr;
  }
  .books-slider-grid {
    grid-template-columns: 1fr;
  }
}
</style>
