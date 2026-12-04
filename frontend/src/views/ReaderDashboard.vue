<template>
  <div class="reader-shell">
    <!-- ── Navbar ── -->
    <nav class="rd-navbar" aria-label="Thanh điều hướng chính của độc giả">
      <div class="rd-navbar__inner">
        <!-- Brand -->
        <a
          class="rd-navbar__brand"
          href="#"
          @click.prevent="currentComponent = 'HomePage'"
          id="nav-brand"
          aria-label="Về trang chủ Thư viện sách Online"
        >
          <div class="brand-icon-box me-2" aria-hidden="true">
            <i class="fas fa-book-reader"></i>
          </div>
          <span class="brand-name">Thư viện sách Online</span>
        </a>

        <!-- Desktop Nav Links -->
        <ul class="rd-navbar__links" role="menubar">
          <li v-for="item in navItems" :key="item.component" role="none">
            <a
              class="rd-navbar__link"
              :class="{ 'rd-navbar__link--active': currentComponent === item.component }"
              href="#"
              role="menuitem"
              :aria-current="currentComponent === item.component ? 'page' : undefined"
              @click.prevent="currentComponent = item.component"
              :id="`nav-${item.component.toLowerCase()}`"
            >
              <i :class="item.icon + ' me-1'" aria-hidden="true"></i>{{ item.label }}
            </a>
          </li>
        </ul>

        <!-- User Area -->
        <div class="rd-navbar__user">
          <button
            v-if="isAdmin"
            class="rd-navbar__admin-return"
            type="button"
            @click="returnToAdmin"
            aria-label="Quay lại giao diện quản trị"
          >
            <i class="fas fa-arrow-left me-2" aria-hidden="true"></i>
            Về quản trị
          </button>

          <!-- User Area & Dropdown -->
          <div class="user-dropdown-wrap" ref="dropdownRef">
            <button
              class="rd-navbar__user-btn"
              :class="{ 'rd-navbar__user-btn--open': isDropdownOpen }"
              @click.stop="toggleUserDropdown"
              id="nav-profile"
              aria-haspopup="true"
              :aria-expanded="isDropdownOpen ? 'true' : 'false'"
              :aria-label="`Menu tài khoản của ${currentUserName}`"
            >
              <span class="user-avatar" aria-hidden="true">
                {{ userInitial }}
              </span>
              <span class="user-name">{{ currentUserName }}</span>
              <i class="fas fa-chevron-down ms-1 dropdown-arrow" :class="{ 'dropdown-arrow--open': isDropdownOpen }" aria-hidden="true"></i>
            </button>

            <!-- Dropdown Popover Menu -->
            <transition name="dropdown-pop">
              <div v-if="isDropdownOpen" class="user-dropdown-menu" role="menu">
                <!-- User Brief Summary -->
                <div class="dropdown-user-header">
                  <div class="dropdown-user-avatar" aria-hidden="true">
                    {{ userInitial }}
                  </div>
                  <div class="dropdown-user-info">
                    <div class="dropdown-user-name" :title="currentUserName">{{ currentUserName }}</div>
                    <div class="dropdown-user-role">
                      <span class="role-badge">{{ isAdmin ? 'Quản trị viên' : 'Độc giả thư viện' }}</span>
                    </div>
                    <div class="dropdown-user-email" v-if="currentUser?.email" :title="currentUser.email">
                      {{ currentUser.email }}
                    </div>
                  </div>
                </div>

                <div class="dropdown-divider"></div>

                <!-- Dropdown Actions List -->
                <ul class="dropdown-list" role="none">
                  <!-- 1. Thông tin cá nhân -->
                  <li role="none">
                    <button class="dropdown-item" @click="handleDropdownAction('UserProfile')" role="menuitem">
                      <div class="dropdown-item-icon">
                        <i class="fas fa-user-circle"></i>
                      </div>
                      <div class="dropdown-item-content">
                        <span class="dropdown-item-title">Thông tin tài khoản</span>
                        <span class="dropdown-item-desc">Hồ sơ cá nhân &amp; mật khẩu</span>
                      </div>
                      <i class="fas fa-chevron-right item-arrow"></i>
                    </button>
                  </li>

                  <!-- 2. Giỏ hàng / Giỏ mượn sách -->
                  <li role="none">
                    <button class="dropdown-item" @click="handleDropdownAction('BookListCart')" role="menuitem">
                      <div class="dropdown-item-icon dropdown-item-icon--cart">
                        <i class="fas fa-shopping-basket"></i>
                      </div>
                      <div class="dropdown-item-content">
                        <span class="dropdown-item-title">Giỏ mượn sách</span>
                        <span class="dropdown-item-desc">Xem các sách đã chọn</span>
                      </div>
                      <span v-if="cartCount > 0" class="cart-pill-badge">{{ cartCount }}</span>
                      <i v-else class="fas fa-chevron-right item-arrow"></i>
                    </button>
                  </li>

                  <!-- 3. Lịch sử mượn -->
                  <li role="none">
                    <button class="dropdown-item" @click="handleDropdownAction('BorrowHistory')" role="menuitem">
                      <div class="dropdown-item-icon dropdown-item-icon--history">
                        <i class="fas fa-history"></i>
                      </div>
                      <div class="dropdown-item-content">
                        <span class="dropdown-item-title">Lịch sử mượn sách</span>
                        <span class="dropdown-item-desc">Phiếu mượn &amp; hạn trả sách</span>
                      </div>
                      <i class="fas fa-chevron-right item-arrow"></i>
                    </button>
                  </li>

                  <!-- 4. Về quản trị (nếu là Admin) -->
                  <li v-if="isAdmin" role="none">
                    <button class="dropdown-item dropdown-item--admin" @click="returnToAdmin" role="menuitem">
                      <div class="dropdown-item-icon dropdown-item-icon--admin">
                        <i class="fas fa-shield-alt"></i>
                      </div>
                      <div class="dropdown-item-content">
                        <span class="dropdown-item-title">Trang quản trị</span>
                        <span class="dropdown-item-desc">Chuyển sang quyền Quản lý</span>
                      </div>
                      <i class="fas fa-arrow-right item-arrow"></i>
                    </button>
                  </li>
                </ul>

                <div class="dropdown-divider"></div>

                <!-- 5. Đăng xuất -->
                <div class="dropdown-footer">
                  <button class="dropdown-item dropdown-item--logout" @click="handleLogout" role="menuitem">
                    <div class="dropdown-item-icon dropdown-item-icon--logout">
                      <i class="fas fa-sign-out-alt"></i>
                    </div>
                    <div class="dropdown-item-content">
                      <span class="dropdown-item-title">Đăng xuất</span>
                    </div>
                  </button>
                </div>
              </div>
            </transition>
          </div>

          <button class="rd-navbar__logout" @click="handleLogout" id="nav-logout" aria-label="Đăng xuất khỏi hệ thống" title="Đăng xuất">
            <i class="fas fa-sign-out-alt" aria-hidden="true"></i>
          </button>
        </div>

        <!-- Mobile Hamburger -->
        <button
          class="rd-navbar__toggle"
          @click="mobileOpen = !mobileOpen"
          :aria-expanded="mobileOpen ? 'true' : 'false'"
          aria-controls="mobile-nav-menu"
          aria-label="Mở hoặc đóng menu điều hướng"
        >
          <i :class="mobileOpen ? 'fas fa-times' : 'fas fa-bars'" aria-hidden="true"></i>
        </button>
      </div>

      <!-- Mobile Dropdown -->
      <transition name="mobile-drop">
        <div v-if="mobileOpen" class="rd-navbar__mobile" id="mobile-nav-menu">
          <!-- Mobile User Summary -->
          <div class="rd-navbar__mobile-user">
            <span class="user-avatar user-avatar--mobile" aria-hidden="true">{{ userInitial }}</span>
            <div class="rd-navbar__mobile-user-info">
              <span class="rd-navbar__mobile-user-name">{{ currentUserName }}</span>
              <span class="rd-navbar__mobile-user-role">{{ isAdmin ? 'Quản trị viên' : 'Độc giả' }}</span>
            </div>
          </div>
          <hr class="rd-navbar__mobile-sep" />

          <a
            v-for="item in navItems"
            :key="item.component + '-m'"
            class="rd-navbar__mobile-link"
            :class="{ 'rd-navbar__mobile-link--active': currentComponent === item.component }"
            href="#"
            :aria-current="currentComponent === item.component ? 'page' : undefined"
            @click.prevent="currentComponent = item.component; mobileOpen = false"
          >
            <i :class="item.icon + ' me-2'" aria-hidden="true"></i>{{ item.label }}
          </a>
          <hr class="rd-navbar__mobile-sep" />
          <a
            v-if="isAdmin"
            class="rd-navbar__mobile-link rd-navbar__mobile-link--admin"
            href="#"
            @click.prevent="returnToAdmin"
          >
            <i class="fas fa-arrow-left me-2" aria-hidden="true"></i>Về quản trị
          </a>
          <a
            class="rd-navbar__mobile-link"
            href="#"
            @click.prevent="currentComponent = 'UserProfile'; mobileOpen = false"
          >
            <i class="fas fa-user me-2" aria-hidden="true"></i>Hồ sơ cá nhân
          </a>
          <a
            class="rd-navbar__mobile-link"
            href="#"
            @click.prevent="currentComponent = 'BorrowCartPage'; mobileOpen = false"
          >
            <i class="fas fa-shopping-basket me-2" aria-hidden="true"></i>Giỏ mượn sách ({{ cartCount }})
          </a>
          <a class="rd-navbar__mobile-link rd-navbar__mobile-link--danger" href="#" @click.prevent="handleLogout">
            <i class="fas fa-sign-out-alt me-2" aria-hidden="true"></i>Đăng xuất
          </a>
        </div>
      </transition>
    </nav>

    <!-- ── Main Content ── -->
    <main class="rd-main">
      <component :is="currentComponent" />
    </main>

    <!-- ── Footer ── -->
    <footer class="rd-footer">
      <div class="rd-footer__inner">
        <div class="rd-footer__col">
          <p class="rd-footer__brand"><i class="fas fa-book-reader me-2"></i>Thư viện sách Online</p>
          <p class="rd-footer__desc">Hệ thống quản lý thư viện trực tuyến hiện đại — nơi kết nối tri thức và mở ra tương lai.</p>
        </div>
        <div class="rd-footer__col">
          <p class="rd-footer__heading">Liên kết nhanh</p>
          <ul class="rd-footer__links">
            <li v-for="item in navItems" :key="item.component + '-f'">
              <a href="#" @click.prevent="currentComponent = item.component">{{ item.label }}</a>
            </li>
          </ul>
        </div>
        <div class="rd-footer__col">
          <p class="rd-footer__heading">Thông tin hỗ trợ</p>
          <ul class="rd-footer__contact">
            <li><i class="fas fa-map-marker-alt me-2"></i>Khu II, Đường 3/2, Ninh Kiều, Cần Thơ</li>
            <li><i class="fas fa-envelope me-2"></i>thuvienonline@ctu.edu.vn</li>
            <li><i class="fas fa-shield-alt me-2"></i>Hệ thống quản lý sách số hóa v2.0</li>
          </ul>
        </div>
      </div>
      <div class="rd-footer__bar">
        © {{ currentYear }} Hệ thống Quản lý Thư viện sách Online — Không gian tri thức mở &amp; số hóa
      </div>
    </footer>
  </div>
</template>

<script>
import { ref, computed, watch, provide, onMounted, onBeforeUnmount } from 'vue';
import { useStore } from 'vuex';
import { useRouter } from 'vue-router';
import { loadReaderBorrowCart } from '@/utils/readerBorrowCart';
import HomePage     from '@/components/reader/HomePage.vue';
import BookList     from '@/components/reader/BookList.vue';
import PublisherList from '@/components/reader/PublisherList.vue';
import AuthorList   from '@/components/reader/AuthorList.vue';
import BorrowHistory from '@/components/reader/BorrowHistory.vue';
import UserProfile  from '@/components/reader/UserProfile.vue';
import CategoryList from '@/components/reader/CategoryList.vue';
import BorrowCartPage from '@/components/reader/BorrowCartPage.vue';
import BorrowRules from '@/components/reader/BorrowRules.vue';

const NAV_ITEMS = [
  { component: 'HomePage',      label: 'Khám phá',          icon: 'fas fa-compass' },
  { component: 'BookList',      label: 'Kho Sách',          icon: 'fas fa-book' },
  { component: 'PublisherList', label: 'Nhà xuất bản',      icon: 'fas fa-building' },
  { component: 'AuthorList',    label: 'Tác giả',           icon: 'fas fa-pen-nib' },
  { component: 'CategoryList',  label: 'Thể loại',          icon: 'fas fa-tags' },
  { component: 'BorrowRules',   label: 'Quy định mượn trả',  icon: 'fas fa-balance-scale' },
];

export default {
  name: 'ReaderDashboard',
  components: { HomePage, BookList, PublisherList, AuthorList, BorrowHistory, CategoryList, UserProfile, BorrowCartPage, BorrowRules },
  setup() {
    const store  = useStore();
    const router = useRouter();

    const currentComponent = ref(localStorage.getItem('readerCurrentComponent') || 'HomePage');
    const mobileOpen = ref(false);
    const currentYear = computed(() => new Date().getFullYear());

    // User Profile Dropdown State
    const isDropdownOpen = ref(false);
    const dropdownRef = ref(null);
    const cartCount = ref(0);

    const updateCartCount = () => {
      try {
        const cart = loadReaderBorrowCart(currentUser.value);
        cartCount.value = cart.reduce((sum, item) => sum + (Number(item.soLuongSachMuon) || 0), 0);
      } catch (e) {
        cartCount.value = 0;
      }
    };

    const toggleUserDropdown = () => {
      updateCartCount();
      isDropdownOpen.value = !isDropdownOpen.value;
    };

    const handleDropdownAction = (action) => {
      isDropdownOpen.value = false;
      mobileOpen.value = false;
      if (action === 'BookListCart') {
        currentComponent.value = 'BorrowCartPage';
      } else {
        currentComponent.value = action;
      }
    };

    const closeDropdown = (e) => {
      if (dropdownRef.value && !dropdownRef.value.contains(e.target)) {
        isDropdownOpen.value = false;
      }
    };

    onMounted(() => {
      updateCartCount();
      document.addEventListener('click', closeDropdown);
      window.addEventListener('storage', updateCartCount);
    });

    onBeforeUnmount(() => {
      document.removeEventListener('click', closeDropdown);
      window.removeEventListener('storage', updateCartCount);
    });

    watch(currentComponent, (v) => {
      localStorage.setItem('readerCurrentComponent', v);
      mobileOpen.value = false;
      isDropdownOpen.value = false;
    });

    const currentUser = computed(() => store.getters['auth/currentUser']);
    const isAdmin = computed(() => store.getters['auth/isAdmin']);
    const currentUserName = computed(() => (
      currentUser.value?.fullName || currentUser.value?.hoTenNV || 'Độc giả'
    ));
    const userInitial = computed(() => {
      const name = currentUserName.value || 'D';
      return name.trim().split(' ').pop()?.[0]?.toUpperCase() ?? 'D';
    });

    const returnToAdmin = () => {
      isDropdownOpen.value = false;
      router.push('/admin');
    };

    const handleLogout = async () => {
      isDropdownOpen.value = false;
      await store.dispatch('auth/logout');
      localStorage.removeItem('readerCurrentComponent');
      router.push('/login');
    };

    const navigateTo = (c) => { currentComponent.value = c; };
    provide('navigateToTab', navigateTo);

    return {
      currentComponent, mobileOpen, currentYear,
      currentUser, currentUserName, userInitial, isAdmin, returnToAdmin,
      navItems: NAV_ITEMS,
      handleLogout, navigateTo,
      isDropdownOpen, dropdownRef, cartCount, toggleUserDropdown, handleDropdownAction,
    };
  },
};
</script>

<style scoped>
@import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap');

/* ── Variables ───────────────────────────────────────────── */
.reader-shell {
  --c-primary:    #1e6b53;
  --c-primary-dk: #165340;
  --c-bg:         #fcfbf7;
  --c-surface:    #ffffff;
  --c-border:     rgba(30, 107, 83, 0.12);
  --c-text:       #123328;
  --c-muted:      #5a7569;
  --c-danger:     #dc2626;
  --font-body:    'Plus Jakarta Sans', system-ui, sans-serif;
  --nav-h:        70px;

  display: flex;
  flex-direction: column;
  min-height: 100vh;
  font-family: var(--font-body);
  background: var(--c-bg);
  color: var(--c-text);
}

/* ── Navbar ──────────────────────────────────────────────── */
.rd-navbar {
  position: sticky;
  top: 0;
  z-index: 900;
  background: var(--c-surface);
  border-bottom: 1px solid var(--c-border);
  box-shadow: 0 2px 12px rgba(18, 50, 38, 0.04);
}
.rd-navbar__inner {
  max-width: 1340px;
  margin: 0 auto;
  height: var(--nav-h);
  display: flex;
  align-items: center;
  gap: 1.25rem;
  padding: 0 1.5rem;
}

/* Brand */
.rd-navbar__brand {
  display: flex;
  align-items: center;
  text-decoration: none;
  color: var(--c-text);
  font-size: 1.15rem;
  font-weight: 800;
  letter-spacing: -0.3px;
  white-space: nowrap;
  transition: opacity 0.2s;
}
.rd-navbar__brand:hover { opacity: 0.9; }

.brand-icon-box {
  width: 36px;
  height: 36px;
  border-radius: 10px;
  background: linear-gradient(135deg, #1fa57a, #165340);
  color: #ffffff;
  display: grid;
  place-items: center;
  font-size: 16px;
  box-shadow: 0 4px 10px rgba(30, 107, 83, 0.25);
}

.brand-name {
  color: #123328;
  font-weight: 800;
}

/* Nav Links */
.rd-navbar__links {
  display: flex;
  list-style: none;
  margin: 0 0 0 1.5rem;
  padding: 0;
  gap: 0.35rem;
  flex: 1;
}
.rd-navbar__link {
  display: flex;
  align-items: center;
  padding: 0.55rem 0.95rem;
  border-radius: 10px;
  font-size: 0.88rem;
  font-weight: 600;
  color: var(--c-muted);
  text-decoration: none;
  transition: all 0.2s;
  white-space: nowrap;
}
.rd-navbar__link i {
  font-size: 0.95rem;
  color: #6c867a;
  transition: color 0.2s;
}
.rd-navbar__link:hover {
  color: var(--c-primary);
  background: rgba(30, 107, 83, 0.06);
}
.rd-navbar__link:hover i {
  color: var(--c-primary);
}
.rd-navbar__link--active {
  color: var(--c-primary);
  background: rgba(30, 107, 83, 0.1);
  font-weight: 700;
}
.rd-navbar__link--active i {
  color: var(--c-primary);
}

/* User Area */
.rd-navbar__user {
  display: flex;
  align-items: center;
  gap: 0.65rem;
  margin-left: auto;
}
.rd-navbar__admin-return {
  align-items: center;
  background: rgba(30, 107, 83, 0.08);
  border: 1px solid rgba(30, 107, 83, 0.18);
  border-radius: 999px;
  color: var(--c-primary);
  cursor: pointer;
  display: inline-flex;
  font: 600 0.8rem var(--font-body);
  min-height: 36px;
  padding: 0.4rem 0.85rem;
  white-space: nowrap;
  transition: all 0.2s;
}
.rd-navbar__admin-return:hover {
  background: rgba(30, 107, 83, 0.15);
  color: var(--c-primary-dk);
}

.rd-navbar__cart-btn {
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  background: var(--c-surface);
  border: 1px solid var(--c-border);
  border-radius: 999px;
  padding: 0.35rem 0.95rem;
  color: var(--c-text);
  font: 700 0.82rem var(--font-body);
  cursor: pointer;
  transition: all 0.2s;
  min-height: 36px;
}
.rd-navbar__cart-btn:hover {
  background: #f1f6f3;
  border-color: var(--c-primary);
  color: var(--c-primary);
}
.rd-navbar__cart-btn--active {
  background: var(--c-primary);
  border-color: var(--c-primary);
  color: #ffffff !important;
  box-shadow: 0 4px 12px rgba(30, 107, 83, 0.25);
}
.rd-navbar__cart-btn--active:hover {
  background: var(--c-primary-dk);
  border-color: var(--c-primary-dk);
  color: #ffffff;
}
.cart-badge-pill {
  background: var(--c-primary);
  color: #ffffff;
  font-size: 0.72rem;
  font-weight: 800;
  padding: 0.1rem 0.45rem;
  border-radius: 999px;
}
.rd-navbar__cart-btn--active .cart-badge-pill {
  background: #ffffff;
  color: var(--c-primary);
}

.rd-navbar__user-btn {
  display: flex;
  align-items: center;
  gap: 0.55rem;
  background: #f7f9f7;
  border: 1px solid var(--c-border);
  border-radius: 999px;
  padding: 0.35rem 0.9rem 0.35rem 0.35rem;
  cursor: pointer;
  transition: all 0.2s;
  font-family: var(--font-body);
}
.rd-navbar__user-btn:hover,
.rd-navbar__user-btn--open {
  background: #eef4f0;
  border-color: rgba(30, 107, 83, 0.3);
  box-shadow: 0 0 0 3px rgba(30, 107, 83, 0.08);
}

.dropdown-arrow {
  font-size: 10px;
  color: #738a80;
  transition: transform 0.25s cubic-bezier(0.4, 0, 0.2, 1);
}
.dropdown-arrow--open {
  transform: rotate(180deg);
  color: var(--c-primary);
}

/* ── User Dropdown Wrap & Menu ── */
.user-dropdown-wrap {
  position: relative;
  display: flex;
  align-items: center;
}

.user-dropdown-menu {
  position: absolute;
  top: calc(100% + 12px);
  right: 0;
  width: 295px;
  background: #ffffff;
  border: 1px solid rgba(30, 107, 83, 0.16);
  border-radius: 18px;
  box-shadow: 0 16px 40px rgba(18, 50, 38, 0.14), 0 0 0 1px rgba(0, 0, 0, 0.02);
  z-index: 1000;
  overflow: hidden;
  display: flex;
  flex-direction: column;
}

.dropdown-user-header {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 16px 18px;
  background: #fafbf9;
}
.dropdown-user-avatar {
  width: 44px;
  height: 44px;
  border-radius: 50%;
  background: linear-gradient(135deg, #1fa57a, #165340);
  color: #ffffff;
  display: grid;
  place-items: center;
  font-weight: 800;
  font-size: 16px;
  flex-shrink: 0;
  box-shadow: 0 4px 10px rgba(30, 107, 83, 0.25);
}
.dropdown-user-info {
  display: flex;
  flex-direction: column;
  overflow: hidden;
  gap: 2px;
}
.dropdown-user-name {
  font-size: 14px;
  font-weight: 800;
  color: #123328;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.dropdown-user-role {
  display: flex;
  align-items: center;
}
.role-badge {
  font-size: 11px;
  font-weight: 700;
  color: #1e6b53;
  background: rgba(30, 107, 83, 0.1);
  padding: 1px 8px;
  border-radius: 999px;
  display: inline-block;
}
.dropdown-user-email {
  font-size: 11.5px;
  color: #6a8277;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  margin-top: 2px;
}

.dropdown-divider {
  height: 1px;
  background: #edf1ee;
  margin: 4px 0;
}

.dropdown-list {
  list-style: none;
  padding: 6px 8px;
  margin: 0;
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.dropdown-item {
  width: 100%;
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 9px 12px;
  border-radius: 12px;
  border: none;
  background: transparent;
  cursor: pointer;
  text-align: left;
  font-family: var(--font-body);
  transition: all 0.18s ease;
}
.dropdown-item:hover {
  background: rgba(30, 107, 83, 0.08);
}
.dropdown-item-icon {
  width: 36px;
  height: 36px;
  border-radius: 10px;
  background: #f1f6f3;
  color: #1e6b53;
  display: grid;
  place-items: center;
  font-size: 14px;
  flex-shrink: 0;
  transition: all 0.18s ease;
}
.dropdown-item:hover .dropdown-item-icon {
  background: var(--c-primary);
  color: #ffffff;
}
.dropdown-item-icon--cart {
  color: #1fa57a;
}
.dropdown-item-icon--history {
  color: #0d9488;
}
.dropdown-item-icon--admin {
  color: #d97706;
}
.dropdown-item:hover .dropdown-item-icon--admin {
  background: #d97706;
  color: #fff;
}

.dropdown-item-content {
  display: flex;
  flex-direction: column;
  flex: 1;
  overflow: hidden;
}
.dropdown-item-title {
  font-size: 13px;
  font-weight: 700;
  color: #123328;
}
.dropdown-item-desc {
  font-size: 11px;
  color: #6a8277;
}

.item-arrow {
  font-size: 11px;
  color: #a4b8af;
  margin-left: auto;
  transition: transform 0.18s, color 0.18s;
}
.dropdown-item:hover .item-arrow {
  transform: translateX(3px);
  color: var(--c-primary);
}

.cart-pill-badge {
  margin-left: auto;
  background: linear-gradient(135deg, #1fa57a, #165340);
  color: #ffffff;
  font-size: 11px;
  font-weight: 800;
  padding: 2px 8px;
  border-radius: 999px;
  box-shadow: 0 2px 6px rgba(30, 107, 83, 0.25);
}

.dropdown-footer {
  padding: 4px 8px 6px;
}
.dropdown-item--logout:hover {
  background: #fef2f2;
}
.dropdown-item-icon--logout {
  background: #fee2e2;
  color: #dc2626;
}
.dropdown-item--logout:hover .dropdown-item-icon--logout {
  background: #dc2626;
  color: #ffffff;
}
.dropdown-item--logout .dropdown-item-title {
  color: #dc2626;
}

/* Dropdown pop animation */
.dropdown-pop-enter-active,
.dropdown-pop-leave-active {
  transition: all 0.22s cubic-bezier(0.16, 1, 0.3, 1);
  transform-origin: top right;
}
.dropdown-pop-enter-from,
.dropdown-pop-leave-to {
  opacity: 0;
  transform: scale(0.92) translateY(-8px);
}

.user-avatar {
  width: 32px;
  height: 32px;
  border-radius: 50%;
  background: linear-gradient(135deg, #1fa57a, #165340);
  color: #fff;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 0.85rem;
  font-weight: 800;
  flex-shrink: 0;
  box-shadow: 0 2px 6px rgba(30, 107, 83, 0.2);
}
.user-name {
  font-size: 0.85rem;
  font-weight: 700;
  color: var(--c-text);
  max-width: 140px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.rd-navbar__logout {
  background: #ffffff;
  border: 1px solid var(--c-border);
  border-radius: 10px;
  width: 38px;
  height: 38px;
  color: var(--c-muted);
  cursor: pointer;
  transition: all 0.2s;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 0.9rem;
}
.rd-navbar__logout:hover {
  color: var(--c-danger);
  border-color: #fca5a5;
  background: #fef2f2;
}

/* Mobile Toggle */
.rd-navbar__toggle {
  display: none;
  background: none;
  border: 1px solid var(--c-border);
  border-radius: 10px;
  width: 38px;
  height: 38px;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  color: var(--c-text);
  margin-left: auto;
}

/* Mobile Dropdown */
.rd-navbar__mobile {
  display: flex;
  flex-direction: column;
  background: var(--c-surface);
  border-top: 1px solid var(--c-border);
  padding: 0.75rem 1rem 1rem;
}
.rd-navbar__mobile-user {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  padding: 0.5rem 0.75rem;
  background: #f8fafc;
  border-radius: 12px;
  border: 1px solid var(--c-border);
}
.user-avatar--mobile {
  width: 38px;
  height: 38px;
  font-size: 1rem;
}
.rd-navbar__mobile-user-info {
  display: flex;
  flex-direction: column;
  overflow: hidden;
}
.rd-navbar__mobile-user-name {
  font-size: 0.92rem;
  font-weight: 600;
  color: var(--c-text);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.rd-navbar__mobile-user-role {
  font-size: 0.75rem;
  color: var(--c-muted);
}
.rd-navbar__mobile-link {
  display: flex;
  align-items: center;
  padding: 0.75rem 0.75rem;
  min-height: 44px;
  border-radius: 10px;
  color: var(--c-muted);
  text-decoration: none;
  font-size: 0.9rem;
  font-weight: 500;
  transition: all 0.18s;
}
.rd-navbar__mobile-link:hover { color: var(--c-primary); background: rgba(30, 107, 83, 0.06); }
.rd-navbar__mobile-link--active { color: var(--c-primary); font-weight: 700; background: rgba(30, 107, 83, 0.1); }
.rd-navbar__mobile-link--admin { color: var(--c-primary-dk); font-weight: 600; }
.rd-navbar__mobile-link--admin:hover { background: rgba(30, 107, 83, 0.06); }
.rd-navbar__mobile-link--danger { color: var(--c-danger); }
.rd-navbar__mobile-link--danger:hover { background: #fef2f2; }
.rd-navbar__mobile-sep { margin: 0.5rem 0; border-color: var(--c-border); }

.mobile-drop-enter-active,
.mobile-drop-leave-active { transition: all 0.22s ease; }
.mobile-drop-enter-from,
.mobile-drop-leave-to { opacity: 0; transform: translateY(-8px); }

/* Focus Visible */
a:focus-visible,
button:focus-visible {
  outline: 2px solid var(--c-primary);
  outline-offset: 2px;
}

/* Main */
.rd-main {
  flex: 1;
}

/* ── Footer ──────────────────────────────────────────────── */
.rd-footer {
  background: #112d23;
  color: #92ad9f;
  font-size: 0.875rem;
  margin-top: auto;
  border-top: 1px solid rgba(30, 107, 83, 0.25);
}
.rd-footer__inner {
  max-width: 1340px;
  margin: 0 auto;
  padding: 2.75rem 1.5rem 1.75rem;
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
  gap: 2rem;
}
.rd-footer__brand {
  font-size: 1.1rem;
  font-weight: 800;
  color: #ffffff;
  margin: 0 0 0.6rem;
  display: flex;
  align-items: center;
}
.rd-footer__brand i {
  color: #5eead4;
}
.rd-footer__desc { margin: 0; line-height: 1.6; color: #a4beae; }
.rd-footer__heading {
  font-weight: 800;
  color: #ffffff;
  margin: 0 0 0.85rem;
  text-transform: uppercase;
  font-size: 0.78rem;
  letter-spacing: 0.08em;
}
.rd-footer__links, .rd-footer__contact {
  list-style: none;
  padding: 0;
  margin: 0;
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}
.rd-footer__links a {
  color: #a4beae;
  text-decoration: none;
  transition: color 0.18s;
  font-weight: 500;
}
.rd-footer__links a:hover { color: #5eead4; }
.rd-footer__contact li { display: flex; align-items: flex-start; gap: 0.45rem; color: #a4beae; }
.rd-footer__contact li i { color: #5eead4; margin-top: 3px; }

.rd-footer__bar {
  text-align: center;
  padding: 1.1rem 1.5rem;
  border-top: 1px solid rgba(255,255,255,0.08);
  font-size: 0.82rem;
  color: #7a9888;
}

/* Responsive */
@media (max-width: 900px) {
  .rd-navbar__links { display: none; }
  .rd-navbar__user  { display: none; }
  .rd-navbar__toggle { display: flex; }
}
@media (min-width: 901px) {
  .rd-navbar__mobile { display: none !important; }
}
</style>
