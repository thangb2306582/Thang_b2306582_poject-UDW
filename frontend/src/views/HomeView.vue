<template>
  <main class="home">
    <div class="home-shell">
      <!-- HEADER / NAVIGATION -->
      <header class="site-header">
        <router-link to="/" class="brand" aria-label="Thư viện sách Online - Trang chủ">
          <span class="brand-mark">
            <i class="fas fa-book-open" aria-hidden="true"></i>
          </span>
          <span class="brand-name">THƯ VIỆN SÁCH <strong>ONLINE</strong></span>
        </router-link>

        <nav class="header-nav" aria-label="Điều hướng chính">
          <router-link to="/" class="nav-link active">Trang chủ</router-link>
          <router-link to="/login" class="nav-link">Tra cứu sách</router-link>
          <router-link to="/login" class="nav-link">Tác giả</router-link>
          <router-link to="/login" class="nav-link">Thể loại</router-link>
          <a href="#" class="nav-link" @click.prevent="openGuideModal">Hướng dẫn mượn</a>
        </nav>

        <div class="header-actions">
          <span class="portal-badge">
            <i class="fas fa-user-check me-1"></i> Cổng Độc giả
          </span>
          <router-link to="/register" class="btn-action btn-register">
            Đăng ký ngay
          </router-link>
          <router-link to="/login" class="btn-action btn-login">
            Đăng nhập
          </router-link>
        </div>
      </header>

      <!-- HERO SECTION -->
      <section class="hero" aria-labelledby="hero-title">
        <!-- Hero Left: Content & Actions -->
        <div class="hero-copy">
          <div class="eyebrow">
            <span class="sparkle-icon"></span>  <i class="fas fa-star text-warning me-1"></i> KHÔNG GIAN TRI THỨC VÀ CẢM HỨNG
          </div>

          <h1 id="hero-title">
            Mỗi cuốn sách,<br>
            một <em>thế giới</em> mới.
          </h1>

          <p class="hero-description">
            Khám phá hàng ngàn đầu sách học thuật, văn học và công nghệ.
            Gửi yêu cầu mượn sách trực tuyến nhanh chóng, thuận tiện.
          </p>

          <!-- Interactive Search Box -->
          <form class="hero-search-box" @submit.prevent="handleSearch">
            <span class="search-icon">
              <i class="fas fa-search" aria-hidden="true"></i>
            </span>
            <input 
              v-model="searchQuery"
              type="text" 
              class="search-input" 
              placeholder="Nhập tên sách, tác giả, thể loại..." 
              aria-label="Tìm kiếm sách"
            />
            <button type="submit" class="search-button">
              Tìm sách
            </button>
          </form>

          <!-- Hero Buttons -->
          <div class="hero-actions">
            <router-link to="/register" class="btn-hero-primary">
              Khám phá ngay <i class="fas fa-arrow-right ms-2" aria-hidden="true"></i>
            </router-link>
            <router-link to="/login" class="btn-hero-secondary">
              <i class="fas fa-user me-2" aria-hidden="true"></i> Đăng nhập độc giả
            </router-link>
          </div>

          <!-- Social Proof / Stats -->
          <div class="hero-stats">
            <span class="stat-item"><i class="fas fa-star text-warning"></i> <strong>12,000+</strong> Đầu sách</span>
            <span class="stat-divider">•</span>
            <span class="stat-item"><i class="fas fa-user-graduate text-success"></i> <strong>5,000+</strong> Sinh viên</span>
            <span class="stat-divider">•</span>
            <span class="stat-item"><i class="fas fa-bolt text-primary"></i> Mượn trực tuyến <strong>24/7</strong></span>
          </div>
        </div>

        <!-- Hero Right: 3D Showcase with 3 Real Books -->
        <div class="hero-art" aria-label="Khu trưng bày sách nổi bật">
          <!-- Glassmorphism Emerald Pedestal -->
          <div class="pedestal-platform">
            <div class="pedestal-top"></div>
            <div class="pedestal-glow"></div>
            <div class="pedestal-base"></div>
          </div>

          <!-- 3D Books Fanned Out with Real Book Covers -->
          <div class="books-showcase-container">
            <!-- Book 1: Clean Code (Left, angled back) -->
            <div class="showcase-book book-clean-code" title="Clean Code - Robert C. Martin">
              <div class="book-cover">
                <img :src="cleanCodeImg" alt="Clean Code - Robert C. Martin" class="book-cover-img" />
              </div>
              <div class="book-pages"></div>
            </div>

            <!-- Book 2: Đắc Nhân Tâm (Center, prominent front) -->
            <div class="showcase-book book-dac-nhan-tam" title="Đắc Nhân Tâm - Dale Carnegie">
              <div class="book-cover">
                <img :src="dacNhanTamImg" alt="Đắc Nhân Tâm - Dale Carnegie" class="book-cover-img" />
              </div>
              <div class="book-pages"></div>
            </div>

            <!-- Book 3: Nghĩ Giàu Làm Giàu (Right, angled back) -->
            <div class="showcase-book book-nghi-giau" title="Nghĩ Giàu & Làm Giàu - Napoleon Hill">
              <div class="book-cover">
                <img :src="nghiGiauImg" alt="Nghĩ Giàu & Làm Giàu - Napoleon Hill" class="book-cover-img" />
              </div>
              <div class="book-pages"></div>
            </div>
          </div>

          <!-- Floating Badges -->
          <div class="floating-badge badge-stock">
            <span class="badge-dot"></span>Top 3 cuốn sách được đánh giá cao nhất.
          </div>

          <div class="floating-badge badge-rating">
            <i class="fas fa-star text-warning me-1"></i> Lựa chọn ngay. 
          </div>
        </div>
      </section>

      <!-- THREE BENEFITS / FEATURES RIBBON -->
      <section class="benefits-ribbon" aria-label="Tiện ích nổi bật">
        <div class="benefit-card">
          <div class="benefit-icon-wrapper icon-search">
            <i class="fas fa-search" aria-hidden="true"></i>
          </div>
          <div class="benefit-text">
            <h3>Tra cứu thông minh</h3>
            <p>Tìm kiếm đa tiêu chí theo tác giả, thể loại, nhà xuất bản</p>
          </div>
        </div>

        <div class="benefit-card">
          <div class="benefit-icon-wrapper icon-borrow">
            <i class="fas fa-book-reader" aria-hidden="true"></i>
          </div>
          <div class="benefit-text">
            <h3>Mượn sách 2 bước</h3>
            <p>Chọn sách vào giỏ mượn và gửi yêu cầu tức thì</p>
          </div>
        </div>

        <div class="benefit-card">
          <div class="benefit-icon-wrapper icon-time">
            <i class="fas fa-calendar-check" aria-hidden="true"></i>
          </div>
          <div class="benefit-text">
            <h3>Theo dõi thời hạn</h3>
            <p>Theo dõi lịch hẹn trả sách, không lo phát sinh quá hạn</p>
          </div>
        </div>
      </section>

      <!-- FOOTER -->
      <footer class="site-footer">
        <div class="footer-left">
          <span class="footer-brand">THƯ VIỆN SÁCH ONLINE</span>
          <span class="footer-quote">Một trang sách hay, một ngày thật đẹp.</span>
        </div>
        <div class="footer-right">
          <a href="http://localhost:5181" class="admin-portal-link" title="Mở Cổng Quản trị nội bộ tại cổng 5181">
            <i class="fas fa-user-shield me-1"></i> Cổng Quản trị viên (Port 5181)
          </a>
        </div>
      </footer>
    </div>

    <!-- Modal Hướng Dẫn Mượn Sách -->
    <div v-if="showGuideModal" class="guide-modal-overlay" @click.self="showGuideModal = false">
      <div class="guide-modal-content">
        <div class="modal-header-custom">
          <h2><i class="fas fa-info-circle text-success me-2"></i> Quy Trình Mượn Sách</h2>
          <button class="btn-close-modal" @click="showGuideModal = false">×</button>
        </div>
        <div class="modal-body-custom">
          <div class="step-item">
            <span class="step-num">1</span>
            <div>
              <strong>Đăng nhập tài khoản Độc giả:</strong>
              <p>Sử dụng tài khoản email sinh viên đã được cấp để đăng nhập vào Cổng Độc giả.</p>
            </div>
          </div>
          <div class="step-item">
            <span class="step-num">2</span>
            <div>
              <strong>Tra cứu và chọn sách:</strong>
              <p>Tìm kiếm tựa sách mong muốn, chọn số lượng và bấm "Thêm vào giỏ mượn" (tối đa 5 cuốn/phiếu).</p>
            </div>
          </div>
          <div class="step-item">
            <span class="step-num">3</span>
            <div>
              <strong>Gửi phiếu và nhận sách:</strong>
              <p>Gửi yêu cầu mượn trực tuyến. Thủ thư sẽ phê duyệt và bạn đến nhận sách tại quầy thư viện.</p>
            </div>
          </div>
        </div>
        <div class="modal-footer-custom">
          <button class="btn btn-primary px-4" @click="showGuideModal = false">Đã hiểu</button>
        </div>
      </div>
    </div>
  </main>
</template>

<script>
import { ref } from 'vue';
import { useRouter } from 'vue-router';
import cleanCodeImg from '@/assets/books/clean-code.jpg';
import dacNhanTamImg from '@/assets/books/dac-nhan-tam.jpg';
import nghiGiauImg from '@/assets/books/nghi-giau-lam-giau.jpg';

export default {
  name: 'HomeView',
  setup() {
    const router = useRouter();
    const searchQuery = ref('');
    const showGuideModal = ref(false);

    const handleSearch = () => {
      const q = searchQuery.value.trim();
      if (q) {
        // Điều hướng sang đăng nhập / reader kèm từ khóa tìm kiếm
        router.push({ path: '/login', query: { q } });
      } else {
        router.push('/login');
      }
    };

    const openGuideModal = () => {
      showGuideModal.value = true;
    };

    return {
      searchQuery,
      showGuideModal,
      handleSearch,
      openGuideModal,
      cleanCodeImg,
      dacNhanTamImg,
      nghiGiauImg
    };
  }
};
</script>

<style scoped>
/* ==========================================================================
   THEME PALETTE & BASE LAYOUT
   ========================================================================== */
.home {
  --ink: #1a2e26;
  --muted: #5e7268;
  --emerald: #1e6b53;
  --emerald-dark: #144939;
  --emerald-light: #2a8a6c;
  --emerald-glow: rgba(30, 107, 83, 0.18);
  --ivory-bg: #fcfbf7;
  --card-bg: rgba(255, 255, 255, 0.92);
  --border-light: rgba(30, 107, 83, 0.12);

  position: relative;
  min-height: 100vh;
  color: var(--ink);
  background-color: var(--ivory-bg);
  background-image: 
    radial-gradient(circle at 85% 15%, rgba(30, 107, 83, 0.08) 0%, transparent 45%),
    radial-gradient(circle at 12% 80%, rgba(213, 142, 86, 0.06) 0%, transparent 40%),
    linear-gradient(180deg, #fdfdfb 0%, #f7f6ef 100%);
  font-family: 'Plus Jakarta Sans', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;
  overflow-x: hidden;
}

.home-shell {
  width: min(1280px, 100% - 48px);
  min-height: 100vh;
  margin: 0 auto;
  display: flex;
  flex-direction: column;
}

/* ==========================================================================
   SITE HEADER / NAVBAR
   ========================================================================== */
.site-header {
  min-height: 84px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  border-bottom: 1px solid var(--border-light);
  gap: 20px;
}

.brand {
  display: inline-flex;
  align-items: center;
  gap: 12px;
  color: var(--ink);
  text-decoration: none;
  font-weight: 700;
  transition: transform 0.2s ease;
}

.brand:hover {
  transform: translateY(-1px);
}

.brand-mark {
  width: 44px;
  height: 44px;
  display: grid;
  place-items: center;
  border-radius: 12px;
  color: #ffffff;
  background: linear-gradient(135deg, var(--emerald) 0%, var(--emerald-dark) 100%);
  font-size: 19px;
  box-shadow: 0 4px 12px rgba(20, 73, 57, 0.25);
}

.brand-name {
  font-size: 18px;
  font-weight: 800;
  letter-spacing: 0.3px;
  color: #123328;
}

.brand-name strong {
  color: var(--emerald);
  font-weight: 800;
}

.header-nav {
  display: flex;
  align-items: center;
  gap: 24px;
}

.nav-link {
  color: #3b5046;
  text-decoration: none;
  font-size: 14.5px;
  font-weight: 500;
  padding: 6px 4px;
  position: relative;
  transition: color 0.2s ease;
}

.nav-link:hover,
.nav-link.active {
  color: var(--emerald);
  font-weight: 600;
}

.nav-link.active::after {
  content: '';
  position: absolute;
  bottom: 0;
  left: 0;
  right: 0;
  height: 2px;
  background-color: var(--emerald);
  border-radius: 2px;
}

.header-actions {
  display: flex;
  align-items: center;
  gap: 12px;
}

.portal-badge {
  font-size: 13px;
  font-weight: 600;
  padding: 6px 14px;
  background-color: rgba(30, 107, 83, 0.08);
  color: var(--emerald-dark);
  border-radius: 20px;
  border: 1px solid rgba(30, 107, 83, 0.15);
}

.btn-action {
  font-size: 13.5px;
  font-weight: 600;
  padding: 8px 18px;
  border-radius: 22px;
  text-decoration: none;
  transition: all 0.2s ease;
}

.btn-register {
  background-color: var(--emerald-dark);
  color: #ffffff;
  box-shadow: 0 2px 8px rgba(20, 73, 57, 0.2);
}

.btn-register:hover {
  background-color: var(--emerald);
  color: #ffffff;
  transform: translateY(-1px);
}

.btn-login {
  background-color: transparent;
  color: #1e3a2f;
  border: 1px solid rgba(30, 58, 47, 0.2);
}

.btn-login:hover {
  background-color: rgba(30, 107, 83, 0.06);
  border-color: var(--emerald);
  color: var(--emerald);
}

/* ==========================================================================
   HERO SECTION
   ========================================================================== */
.hero {
  display: grid;
  grid-template-columns: 1.08fr 0.92fr;
  align-items: center;
  gap: 40px;
  padding: 56px 0 48px;
  min-height: calc(100vh - 84px - 140px);
}

.hero-copy {
  max-width: 620px;
}

.eyebrow {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 6px 14px;
  background: rgba(30, 107, 83, 0.08);
  color: var(--emerald-dark);
  font-size: 11.5px;
  font-weight: 700;
  letter-spacing: 0.8px;
  border-radius: 20px;
  margin-bottom: 22px;
}

.hero h1 {
  margin: 0;
  font-size: clamp(38px, 4.4vw, 56px);
  font-weight: 800;
  line-height: 1.18;
  letter-spacing: -0.5px;
  color: #132a21;
}

.hero h1 em {
  font-style: normal;
  color: var(--emerald);
  position: relative;
}

.hero-description {
  margin: 18px 0 0;
  font-size: 16px;
  line-height: 1.7;
  color: #4a6358;
  max-width: 520px;
}

/* Hero Search Box */
.hero-search-box {
  margin-top: 28px;
  display: flex;
  align-items: center;
  background: #ffffff;
  border: 1.5px solid rgba(30, 107, 83, 0.22);
  border-radius: 36px;
  padding: 6px 8px 6px 18px;
  box-shadow: 0 8px 24px -4px rgba(20, 73, 57, 0.1);
  max-width: 520px;
  transition: border-color 0.2s, box-shadow 0.2s;
}

.hero-search-box:focus-within {
  border-color: var(--emerald);
  box-shadow: 0 10px 28px -4px rgba(30, 107, 83, 0.22);
}

.search-icon {
  color: #7b9489;
  font-size: 16px;
  margin-right: 12px;
}

.search-input {
  flex: 1;
  border: none;
  outline: none;
  font-size: 15px;
  color: var(--ink);
  background: transparent;
}

.search-input::placeholder {
  color: #92a39b;
}

.search-button {
  background: linear-gradient(135deg, var(--emerald) 0%, var(--emerald-dark) 100%);
  color: #ffffff;
  border: none;
  font-size: 14px;
  font-weight: 600;
  padding: 10px 22px;
  border-radius: 28px;
  cursor: pointer;
  transition: opacity 0.2s, transform 0.2s;
}

.search-button:hover {
  opacity: 0.95;
  transform: scale(1.02);
}

/* Hero Action Buttons */
.hero-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 14px;
  margin-top: 26px;
}

.btn-hero-primary {
  display: inline-flex;
  align-items: center;
  padding: 13px 28px;
  background: linear-gradient(135deg, #1fa57a 0%, var(--emerald) 100%);
  color: #ffffff;
  font-size: 15px;
  font-weight: 700;
  border-radius: 30px;
  text-decoration: none;
  box-shadow: 0 6px 18px rgba(31, 165, 122, 0.35);
  transition: all 0.2s ease;
}

.btn-hero-primary:hover {
  background: linear-gradient(135deg, var(--emerald) 0%, var(--emerald-dark) 100%);
  color: #ffffff;
  transform: translateY(-2px);
  box-shadow: 0 8px 22px rgba(20, 73, 57, 0.4);
}

.btn-hero-secondary {
  display: inline-flex;
  align-items: center;
  padding: 13px 24px;
  background: #ffffff;
  color: #1e3a2f;
  font-size: 15px;
  font-weight: 600;
  border: 1.5px solid rgba(30, 58, 47, 0.2);
  border-radius: 30px;
  text-decoration: none;
  transition: all 0.2s ease;
}

.btn-hero-secondary:hover {
  border-color: var(--emerald);
  color: var(--emerald);
  background: rgba(30, 107, 83, 0.04);
}

/* Hero Stats Row */
.hero-stats {
  margin-top: 32px;
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 12px;
  font-size: 13.5px;
  color: #556c62;
}

.stat-item strong {
  color: #16362a;
}

.stat-divider {
  color: #b0c2b9;
}

/* ==========================================================================
   HERO ART: 3D PEDESTAL & 3 BOOKS SHOWCASE
   ========================================================================== */
.hero-art {
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 480px;
  perspective: 1200px;
}

/* Translucent Emerald Glass Pedestal */
.pedestal-platform {
  position: absolute;
  width: 440px;
  height: 280px;
  bottom: 30px;
  border-radius: 36px;
  background: linear-gradient(135deg, rgba(30, 107, 83, 0.45) 0%, rgba(17, 65, 51, 0.8) 100%);
  box-shadow: 
    0 30px 60px -12px rgba(18, 64, 50, 0.4),
    inset 0 1px 2px rgba(255, 255, 255, 0.6),
    inset 0 -1px 2px rgba(0, 0, 0, 0.2);
  backdrop-filter: blur(14px);
  transform: rotateX(24deg) rotateZ(-3deg);
  z-index: 1;
}

.pedestal-top {
  position: absolute;
  top: 0; left: 0; right: 0; bottom: 0;
  border-radius: 36px;
  border: 1.5px solid rgba(255, 255, 255, 0.4);
  pointer-events: none;
}

.pedestal-glow {
  position: absolute;
  width: 260px;
  height: 260px;
  border-radius: 50%;
  background: radial-gradient(circle, rgba(62, 212, 164, 0.35) 0%, transparent 70%);
  top: 10%;
  left: 20%;
  filter: blur(28px);
  z-index: 1;
  pointer-events: none;
}

/* Books Showcase Container */
.books-showcase-container {
  position: relative;
  width: 420px;
  height: 380px;
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 2;
  transform-style: preserve-3d;
}

/* Base Book 3D Styling */
.showcase-book {
  position: absolute;
  width: 172px;
  height: 248px;
  border-radius: 6px 14px 14px 6px;
  box-shadow: 
    -10px 18px 30px rgba(0, 0, 0, 0.35),
    -2px 4px 8px rgba(0, 0, 0, 0.2);
  transform-style: preserve-3d;
  transition: transform 0.3s cubic-bezier(0.2, 0.8, 0.2, 1);
  cursor: pointer;
}

.showcase-book:hover {
  transform: scale(1.05) translateY(-8px) !important;
}

.book-cover {
  width: 100%;
  height: 100%;
  border-radius: 6px 14px 14px 6px;
  overflow: hidden;
  position: relative;
  background: #ffffff;
  box-shadow: inset 0 0 1px rgba(0, 0, 0, 0.2);
}

.book-cover-img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
  border-radius: 6px 14px 14px 6px;
}

/* Book spine lighting / crease effect */
.book-cover::after {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  bottom: 0;
  width: 18px;
  background: linear-gradient(
    to right,
    rgba(0, 0, 0, 0.35) 0%,
    rgba(255, 255, 255, 0.25) 30%,
    rgba(0, 0, 0, 0.08) 70%,
    transparent 100%
  );
  pointer-events: none;
}

/* Realistic 3D Book Pages Thickness */
.book-pages {
  position: absolute;
  right: -5px;
  top: 6px;
  bottom: 6px;
  width: 10px;
  background: repeating-linear-gradient(
    to bottom,
    #ffffff,
    #ffffff 2px,
    #e2ded6 2px,
    #e2ded6 3px
  );
  border-radius: 0 4px 4px 0;
  box-shadow: 
    1px 0 3px rgba(0, 0, 0, 0.25),
    inset -1px 0 1px rgba(0, 0, 0, 0.15);
  transform: translateZ(-3px);
}

/* Left Book: Clean Code */
.book-clean-code {
  left: 15px;
  top: 75px;
  width: 176px;
  height: 254px;
  transform: rotateY(18deg) rotateZ(-8deg) rotateX(8deg);
  z-index: 2;
}

/* Center Book: Đắc Nhân Tâm */
.book-dac-nhan-tam {
  left: 118px;
  top: 35px;
  width: 188px;
  height: 272px;
  transform: rotateY(-6deg) rotateX(6deg) translateZ(40px);
  z-index: 4;
}

/* Right Book: Nghĩ Giàu Làm Giàu */
.book-nghi-giau {
  left: 232px;
  top: 70px;
  width: 176px;
  height: 254px;
  transform: rotateY(-20deg) rotateZ(8deg) rotateX(6deg);
  z-index: 3;
}

/* Floating Badges */
.floating-badge {
  position: absolute;
  padding: 8px 16px;
  border-radius: 20px;
  background: rgba(255, 255, 255, 0.88);
  backdrop-filter: blur(12px);
  border: 1px solid rgba(255, 255, 255, 0.6);
  box-shadow: 0 10px 24px -4px rgba(18, 64, 50, 0.15);
  font-size: 13px;
  color: #1a3328;
  z-index: 5;
  animation: floatBadge 4s ease-in-out infinite;
}

.badge-stock {
  top: 50px;
  right: 10px;
  display: flex;
  align-items: center;
  gap: 8px;
}

.badge-dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background-color: #10b981;
  box-shadow: 0 0 0 3px rgba(16, 185, 129, 0.2);
}

.badge-rating {
  bottom: 60px;
  right: 15px;
  animation-delay: 2s;
}

@keyframes floatBadge {
  0%, 100% { transform: translateY(0); }
  50% { transform: translateY(-6px); }
}

/* ==========================================================================
   BENEFITS / FEATURES RIBBON
   ========================================================================== */
.benefits-ribbon {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 24px;
  margin: 20px 0 40px;
}

.benefit-card {
  display: flex;
  align-items: center;
  gap: 16px;
  background: var(--card-bg);
  border: 1px solid var(--border-light);
  border-radius: 20px;
  padding: 20px 24px;
  box-shadow: 0 4px 16px rgba(20, 73, 57, 0.05);
  transition: transform 0.2s, box-shadow 0.2s;
}

.benefit-card:hover {
  transform: translateY(-3px);
  box-shadow: 0 8px 24px rgba(20, 73, 57, 0.1);
}

.benefit-icon-wrapper {
  width: 48px;
  height: 48px;
  border-radius: 14px;
  display: grid;
  place-items: center;
  font-size: 18px;
  flex-shrink: 0;
}

.icon-search {
  background: rgba(30, 107, 83, 0.12);
  color: var(--emerald);
}

.icon-borrow {
  background: rgba(213, 142, 86, 0.14);
  color: #bf6f33;
}

.icon-time {
  background: rgba(59, 130, 246, 0.12);
  color: #2563eb;
}

.benefit-text h3 {
  margin: 0;
  font-size: 16px;
  font-weight: 700;
  color: #17382c;
}

.benefit-text p {
  margin: 4px 0 0;
  font-size: 13px;
  color: #61776d;
  line-height: 1.4;
}

/* ==========================================================================
   SITE FOOTER
   ========================================================================== */
.site-footer {
  min-height: 72px;
  border-top: 1px solid var(--border-light);
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 16px 0;
  margin-top: auto;
  font-size: 13.5px;
  color: var(--muted);
}

.footer-left {
  display: flex;
  align-items: center;
  gap: 16px;
}

.footer-brand {
  font-weight: 700;
  color: var(--emerald-dark);
}

.admin-portal-link {
  color: #657e72;
  text-decoration: none;
  font-weight: 500;
  font-size: 13px;
  transition: color 0.2s;
}

.admin-portal-link:hover {
  color: var(--emerald);
  text-decoration: underline;
}

/* ==========================================================================
   MODAL HƯỚNG DẪN MƯỢN SÁCH
   ========================================================================== */
.guide-modal-overlay {
  position: fixed;
  top: 0; left: 0; right: 0; bottom: 0;
  background-color: rgba(10, 30, 24, 0.65);
  backdrop-filter: blur(6px);
  display: grid;
  place-items: center;
  z-index: 9999;
  padding: 20px;
}

.guide-modal-content {
  background: #ffffff;
  width: min(540px, 100%);
  border-radius: 24px;
  padding: 28px;
  box-shadow: 0 20px 50px rgba(0, 0, 0, 0.3);
  animation: modalIn 0.25s cubic-bezier(0.16, 1, 0.3, 1);
}

@keyframes modalIn {
  from { opacity: 0; transform: scale(0.92) translateY(12px); }
  to { opacity: 1; transform: scale(1) translateY(0); }
}

.modal-header-custom {
  display: flex;
  justify-content: space-between;
  align-items: center;
  border-bottom: 1px solid #edf2ef;
  padding-bottom: 16px;
}

.modal-header-custom h2 {
  font-size: 20px;
  font-weight: 700;
  color: #17382c;
  margin: 0;
}

.btn-close-modal {
  background: none;
  border: none;
  font-size: 26px;
  line-height: 1;
  color: #8fa198;
  cursor: pointer;
}

.modal-body-custom {
  padding: 20px 0;
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.step-item {
  display: flex;
  gap: 14px;
  align-items: flex-start;
}

.step-num {
  width: 32px;
  height: 32px;
  border-radius: 50%;
  background: var(--emerald);
  color: #ffffff;
  display: grid;
  place-items: center;
  font-weight: 700;
  font-size: 14px;
  flex-shrink: 0;
}

.step-item strong {
  display: block;
  color: #16362a;
  font-size: 15px;
  margin-bottom: 2px;
}

.step-item p {
  margin: 0;
  font-size: 13.5px;
  color: #5c7367;
  line-height: 1.5;
}

.modal-footer-custom {
  display: flex;
  justify-content: flex-end;
  border-top: 1px solid #edf2ef;
  padding-top: 16px;
}

/* ==========================================================================
   RESPONSIVE
   ========================================================================== */
@media (max-width: 1024px) {
  .hero {
    grid-template-columns: 1fr;
    text-align: center;
    gap: 40px;
  }

  .hero-copy {
    margin: 0 auto;
  }

  .eyebrow,
  .hero-search-box,
  .hero-actions,
  .hero-stats {
    margin-left: auto;
    margin-right: auto;
  }

  .benefits-ribbon {
    grid-template-columns: 1fr;
  }
}

@media (max-width: 768px) {
  .header-nav {
    display: none;
  }

  .books-showcase-container {
    transform: scale(0.85);
  }

  .pedestal-platform {
    width: 360px;
    height: 240px;
  }
}
</style>
