<template>
  <div class="admin-dashboard">
    <nav class="navbar navbar-expand-xl admin-navbar" aria-label="Điều hướng quản trị">
      <div class="container-fluid px-3 px-xl-4">
        <!-- Brand -->
        <a class="navbar-brand brand-wrap" href="#" @click.prevent="currentComponent = 'AdminHomePage'">
          <span class="brand-icon">
            <i class="fas fa-book-reader" aria-hidden="true"></i>
          </span>
          <span class="brand-texts">
            <span class="brand-name">Quản lý thư viện</span>
            <span class="brand-sub">Hệ thống Quản trị 2.0</span>
          </span>
        </a>

        <!-- Mobile Toggler -->
        <button
          class="navbar-toggler"
          type="button"
          data-bs-toggle="collapse"
          data-bs-target="#adminNavbarNav"
          aria-controls="adminNavbarNav"
          aria-expanded="false"
          aria-label="Mở menu quản trị"
        >
          <span class="navbar-toggler-icon"></span>
        </button>

        <!-- Navbar Menu -->
        <div class="collapse navbar-collapse" id="adminNavbarNav">
          <!-- Main Pill Navigation -->
          <ul class="navbar-nav me-auto admin-nav-links">
            <li class="nav-item">
              <a
                class="nav-link admin-nav-item"
                :class="{ active: currentComponent === 'AdminHomePage' }"
                :aria-current="currentComponent === 'AdminHomePage' ? 'page' : null"
                @click.prevent="currentComponent = 'AdminHomePage'"
              >
                <i class="fas fa-chart-pie me-1" aria-hidden="true"></i>
                <span>Tổng quan</span>
              </a>
            </li>
            <li class="nav-item">
              <a
                class="nav-link admin-nav-item"
                :class="{ active: currentComponent === 'BookManagement' }"
                :aria-current="currentComponent === 'BookManagement' ? 'page' : null"
                @click.prevent="currentComponent = 'BookManagement'"
              >
                <i class="fas fa-book me-1" aria-hidden="true"></i>
                <span>Kho Sách</span>
              </a>
            </li>
            <li class="nav-item">
              <a
                class="nav-link admin-nav-item"
                :class="{ active: currentComponent === 'PublisherManagement' }"
                :aria-current="currentComponent === 'PublisherManagement' ? 'page' : null"
                @click.prevent="currentComponent = 'PublisherManagement'"
              >
                <i class="fas fa-building me-1" aria-hidden="true"></i>
                <span>Nhà xuất bản</span>
              </a>
            </li>
            <li class="nav-item">
              <a
                class="nav-link admin-nav-item"
                :class="{ active: currentComponent === 'AuthorManagement' }"
                :aria-current="currentComponent === 'AuthorManagement' ? 'page' : null"
                @click.prevent="currentComponent = 'AuthorManagement'"
              >
                <i class="fas fa-feather-pointed me-1" aria-hidden="true"></i>
                <span>Tác giả</span>
              </a>
            </li>
            <li class="nav-item">
              <a
                class="nav-link admin-nav-item"
                :class="{ active: currentComponent === 'CategoryManagement' }"
                :aria-current="currentComponent === 'CategoryManagement' ? 'page' : null"
                @click.prevent="currentComponent = 'CategoryManagement'"
              >
                <i class="fas fa-tags me-1" aria-hidden="true"></i>
                <span>Thể loại</span>
              </a>
            </li>
            <li class="nav-item">
              <a
                class="nav-link admin-nav-item"
                :class="{ active: currentComponent === 'StaffManagement' }"
                :aria-current="currentComponent === 'StaffManagement' ? 'page' : null"
                @click.prevent="currentComponent = 'StaffManagement'"
              >
                <i class="fas fa-user-shield me-1" aria-hidden="true"></i>
                <span>Nhân viên</span>
              </a>
            </li>
            <li class="nav-item">
              <a
                class="nav-link admin-nav-item"
                :class="{ active: currentComponent === 'ReaderManagement' }"
                :aria-current="currentComponent === 'ReaderManagement' ? 'page' : null"
                @click.prevent="currentComponent = 'ReaderManagement'"
              >
                <i class="fas fa-users me-1" aria-hidden="true"></i>
                <span>Độc giả</span>
              </a>
            </li>
            <li class="nav-item">
              <a
                class="nav-link admin-nav-item"
                :class="{ active: currentComponent === 'BorrowManagement' }"
                :aria-current="currentComponent === 'BorrowManagement' ? 'page' : null"
                @click.prevent="currentComponent = 'BorrowManagement'"
              >
                <i class="fas fa-handshake me-1" aria-hidden="true"></i>
                <span>Mượn trả</span>
              </a>
            </li>
          </ul>

          <!-- Right Header Items -->
          <div class="admin-notification-actions" ref="notificationRoot">
            <button class="admin-notification-button" type="button" @click="toggleNotificationMenu" :aria-label="notificationSummary" :aria-expanded="notificationMenuOpen" aria-haspopup="true" title="Thông báo mượn trả">
              <i class="fas fa-bell" aria-hidden="true"></i>
              <span v-if="notificationTotal > 0" class="notification-count">{{ notificationTotal > 99 ? '99+' : notificationTotal }}</span>
            </button>
            <div v-if="notificationMenuOpen" class="notification-dropdown" role="menu">
              <div class="notification-dropdown-title">Thông báo mượn trả</div>
              <button class="notification-dropdown-item" type="button" role="menuitem" @click="openBorrowTab('pending')">
                <span class="notification-item-icon"><i class="fas fa-book" aria-hidden="true"></i></span>
                <span class="notification-item-copy"><strong>Đơn mượn cần duyệt</strong><small>{{ pendingBorrowCount }} đơn đang chờ</small></span>
                <span class="notification-item-count">{{ pendingBorrowCount }}</span>
              </button>
              <button class="notification-dropdown-item" type="button" role="menuitem" @click="openBorrowTab('returnRequested')">
                <span class="notification-item-icon return"><i class="fas fa-rotate-left" aria-hidden="true"></i></span>
                <span class="notification-item-copy"><strong>Đơn trả cần xác nhận</strong><small>{{ pendingReturnCount }} yêu cầu trả</small></span>
                <span class="notification-item-count">{{ pendingReturnCount }}</span>
              </button>
              <div v-if="notificationTotal === 0" class="notification-empty">Hiện không có yêu cầu cần xử lý.</div>
            </div>
          </div>
          <div class="admin-right-actions d-flex align-items-center gap-2">
            <!-- Reader Portal Link -->
            <a
              v-if="isPort5181"
              class="btn-reader-portal"
              :href="readerPortalUrl"
              target="_blank"
              rel="noopener"
              title="Xem giao diện độc giả"
            >
              <i class="fas fa-arrow-up-right-from-square me-1" aria-hidden="true"></i>
              <span>Cổng độc giả</span>
            </a>
            <router-link
              v-else
              class="btn-reader-portal"
              to="/reader"
              title="Xem giao diện độc giả"
            >
              <i class="fas fa-arrow-up-right-from-square me-1" aria-hidden="true"></i>
              <span>Cổng độc giả</span>
            </router-link>

            <!-- Admin Profile Pill -->
            <div class="admin-profile-pill" :title="`Tài khoản: ${currentUser?.hoTenNV || 'Admin'}`">
              <span class="admin-avatar">{{ userInitial }}</span>
              <span class="admin-name">{{ currentUser?.hoTenNV || 'Admin' }}</span>
            </div>

            <!-- Logout Button -->
            <button
              class="btn-logout"
              type="button"
              @click="handleLogout"
              title="Đăng xuất khỏi hệ thống"
            >
              <i class="fas fa-right-from-bracket" aria-hidden="true"></i>
            </button>
          </div>
        </div>
      </div>
    </nav>

    <!-- Main Container -->
    <main class="admin-content-container container-fluid px-3 px-xl-4 py-4">
      <component :is="currentComponent" @navigate="currentComponent = $event"></component>
    </main>
  </div>
</template>

<script>
import { ref, computed, watch, onMounted, onBeforeUnmount } from 'vue';
import { useStore } from 'vuex';
import { useRouter } from 'vue-router';
import BookManagement from '@/components/admin/BookManagement.vue';
import PublisherManagement from '@/components/admin/PublisherManagement.vue';
import StaffManagement from '@/components/admin/StaffManagement.vue';
import ReaderManagement from '@/components/admin/ReaderManagement.vue';
import BorrowManagement from '@/components/admin/BorrowManagement.vue';
import AuthorManagement from '@/components/admin/AuthorManagement.vue';
import CategoryManagement from '@/components/admin/CategoryManagement.vue';
import AdminHomePage from '@/components/admin/AdminHomePage.vue';
import api from '@/services/api';

export default {
  name: 'AdminDashboard',
  components: {
    BookManagement,
    PublisherManagement,
    StaffManagement,
    ReaderManagement,
    BorrowManagement,
    AuthorManagement,
    CategoryManagement,
    AdminHomePage
  },
  setup() {
    const store = useStore();
    const router = useRouter();

    const currentComponent = ref(localStorage.getItem('adminCurrentComponent') || 'AdminHomePage');

    watch(currentComponent, (newValue) => {
      localStorage.setItem('adminCurrentComponent', newValue);
    });

    const currentUser = computed(() => store.getters['auth/currentUser']);
    const isPort5181 = typeof window !== 'undefined' && window.location.port === '5181';
    const readerPortalUrl = computed(() => (isPort5181 ? 'http://localhost:5180/' : '/reader'));
    const pendingBorrowCount = ref(0);
    const pendingReturnCount = ref(0);
    const notificationMenuOpen = ref(false);
    const notificationRoot = ref(null);
    const notificationTotal = computed(() => pendingBorrowCount.value + pendingReturnCount.value);
    const notificationSummary = computed(() => `Có ${pendingBorrowCount.value} đơn cần duyệt, có ${pendingReturnCount.value} đơn trả sách cần xác nhận`);
    let pendingRefreshTimer;
    const refreshPendingBorrowCount = async () => {
      try {
        const { data } = await api.get('/muonsach/admin/requests');
        const requests = Array.isArray(data) ? data : [];
        pendingBorrowCount.value = requests.filter(item => item.trangThai === 'Chờ duyệt').length;
        pendingReturnCount.value = requests.filter(item => item.trangThai === 'Đang mượn' && !!item.yeuCauTraAt).length;
      } catch (error) {
        console.warn('Không thể tải số phiếu chờ duyệt:', error);
      }
    };
    const openBorrowTab = tab => {
      currentComponent.value = 'BorrowManagement';
      notificationMenuOpen.value = false;
      window.dispatchEvent(new CustomEvent('admin-borrow-tab', { detail: { tab } }));
    };
    const toggleNotificationMenu = () => { notificationMenuOpen.value = !notificationMenuOpen.value; };
    const closeNotificationOnOutsideClick = event => {
      if (notificationRoot.value && !notificationRoot.value.contains(event.target)) notificationMenuOpen.value = false;
    };

    const userInitial = computed(() => {
      const name = currentUser.value?.hoTenNV;
      if (!name) return 'A';
      const parts = name.trim().split(/\s+/);
      return parts[parts.length - 1].charAt(0).toUpperCase();
    });

    const handleLogout = async () => {
      await store.dispatch('auth/logout');
      localStorage.removeItem('adminCurrentComponent');
      router.push(isPort5181 ? '/admin/login' : '/login');
    };

    onMounted(() => {
      refreshPendingBorrowCount();
      pendingRefreshTimer = window.setInterval(refreshPendingBorrowCount, 20000);
      document.addEventListener('pointerdown', closeNotificationOnOutsideClick);
    });
    onBeforeUnmount(() => {
      window.clearInterval(pendingRefreshTimer);
      document.removeEventListener('pointerdown', closeNotificationOnOutsideClick);
    });

    return {
      currentComponent,
      currentUser,
      userInitial,
      isPort5181,
      readerPortalUrl,
      pendingBorrowCount,
      pendingReturnCount,
      notificationTotal,
      notificationSummary,
      notificationMenuOpen,
      notificationRoot,
      toggleNotificationMenu,
      openBorrowTab,
      handleLogout
    };
  }
};
</script>

<style scoped>
@import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap');

.admin-dashboard {
  min-height: 100vh;
  font-family: 'Plus Jakarta Sans', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
  background-color: #fcfbf7;
  background-image:
    radial-gradient(ellipse at 10% 15%, rgba(31, 165, 122, 0.05), transparent 45rem),
    radial-gradient(ellipse at 90% 40%, rgba(30, 107, 83, 0.04), transparent 50rem),
    linear-gradient(180deg, #fcfbf7 0%, #f6f4ee 100%);
  background-attachment: fixed;
  color: #123328;
}

/* ── Modern Executive Light Navbar ── */
.admin-navbar {
  position: sticky;
  top: 0;
  z-index: 1020;
  min-height: 72px;
  background: #ffffff !important;
  border-bottom: 1px solid rgba(30, 107, 83, 0.12);
  box-shadow: 0 4px 20px rgba(18, 50, 38, 0.04);
}

.brand-wrap {
  display: inline-flex;
  align-items: center;
  gap: 12px;
  text-decoration: none;
  margin-right: 18px;
}

.brand-icon {
  width: 40px;
  height: 40px;
  border-radius: 12px;
  background: linear-gradient(135deg, #1fa57a, #165340);
  color: #ffffff;
  display: grid;
  place-items: center;
  font-size: 1.05rem;
  box-shadow: 0 4px 12px rgba(30, 107, 83, 0.22);
}

.brand-texts {
  display: flex;
  flex-direction: column;
}

.brand-name {
  font-size: 1.05rem;
  font-weight: 800;
  color: #123328;
  line-height: 1.15;
  letter-spacing: -0.02em;
}

.brand-sub {
  font-size: 0.68rem;
  font-weight: 700;
  color: #1e6b53;
  text-transform: uppercase;
  letter-spacing: 0.06em;
}

/* ── Pill Navigation Links ── */
.admin-nav-links {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 4px;
}

@media (min-width: 1200px) {
  .admin-navbar .navbar-collapse {
    display: grid !important;
    grid-template-columns: minmax(0, 1fr) auto minmax(0, 1fr);
    align-items: center;
  }

  .admin-nav-links {
    grid-column: 2;
    margin: 0 !important;
  }

  .admin-right-actions {
    grid-column: 3;
    justify-self: end;
  }

  .admin-notification-actions {
    grid-column: 3;
    justify-self: start;
    margin-left: 0;
  }

  .admin-right-actions {
    grid-column: 4;
  }

  .admin-navbar .navbar-collapse {
    grid-template-columns: minmax(0, 1fr) auto auto auto;
  }
}

.admin-nav-item {
  display: inline-flex;
  align-items: center;
  padding: 7px 13px !important;
  border-radius: 999px !important;
  font-size: 0.84rem;
  font-weight: 600;
  color: #556c62 !important;
  text-decoration: none;
  cursor: pointer;
  transition: all 0.2s ease;
  white-space: nowrap;
}

.admin-nav-item i {
  font-size: 0.82rem;
  opacity: 0.75;
}

.admin-nav-item:hover {
  color: #165340 !important;
  background-color: #f1ede3;
}

.admin-nav-item.active {
  background: #eaf6f0 !important;
  color: #165340 !important;
  font-weight: 750;
  border: 1px solid rgba(31, 165, 122, 0.4);
  box-shadow: 0 2px 8px rgba(31, 165, 122, 0.12);
}

.admin-nav-item.active i {
  color: #1e6b53;
  opacity: 1;
}

/* ── Right Actions ── */
.admin-right-actions {
  flex-shrink: 0;
}

.admin-notification-actions { position: relative; display: flex; align-items: center; margin-left: auto; margin-right: 10px; }

.admin-notification-button { position: relative; display: grid; width: 38px; height: 38px; place-items: center; border: 1px solid #cce5da; border-radius: 50%; background: #f4f8f6; color: #1e6b53; cursor: pointer; transition: background-color .18s ease, transform .18s ease; }
.admin-notification-button:hover { background: #e5f3ed; transform: translateY(-1px); }
.notification-count { position: absolute; top: -5px; right: -6px; min-width: 18px; height: 18px; padding: 0 4px; border: 2px solid #fff; border-radius: 999px; background: #dc3545; color: #fff; font-size: 10px; font-weight: 800; line-height: 14px; text-align: center; }
.notification-dropdown { position: absolute; z-index: 1080; top: calc(100% + 12px); right: -8px; width: 310px; padding: 8px; border: 1px solid #e3e9e3; border-radius: 14px; background: #fff; box-shadow: 0 14px 36px rgb(22 54 40 / 16%); }
.notification-dropdown-title { padding: 9px 10px 11px; color: #254436; font-size: .84rem; font-weight: 800; }
.notification-dropdown-item { display: flex; width: 100%; align-items: center; gap: 10px; padding: 10px; border: 0; border-radius: 10px; background: #fff; text-align: left; transition: background .15s ease; }
.notification-dropdown-item:hover { background: #f2f7f3; }
.notification-item-icon { display: grid; width: 34px; height: 34px; flex: 0 0 auto; place-items: center; border-radius: 10px; background: #eaf4ed; color: #287653; }
.notification-item-icon.return { background: #edf2fa; color: #597ba2; }
.notification-item-copy { display: grid; flex: 1; gap: 3px; }
.notification-item-copy strong { color: #2b4035; font-size: .76rem; }
.notification-item-copy small { color: #79867d; font-size: .69rem; }
.notification-item-count { min-width: 25px; padding: 3px 7px; border-radius: 999px; background: #fae9e8; color: #c13d36; font-size: .72rem; font-weight: 800; text-align: center; }
.notification-empty { padding: 10px; color: #7b887e; font-size: .72rem; text-align: center; }

.btn-reader-portal {
  display: inline-flex;
  align-items: center;
  padding: 7px 14px;
  border-radius: 999px;
  background: #f4f8f6;
  border: 1px solid #cce5da;
  color: #1e6b53;
  font-size: 0.82rem;
  font-weight: 700;
  text-decoration: none;
  transition: all 0.2s ease;
  white-space: nowrap;
}

.btn-reader-portal:hover {
  background: #e5f3ed;
  color: #165340;
  border-color: #1fa57a;
  box-shadow: 0 2px 8px rgba(31, 165, 122, 0.15);
}

.admin-profile-pill {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 5px 12px 5px 6px;
  background: #f6f4ee;
  border-radius: 999px;
  border: 1px solid #e5e0d4;
  white-space: nowrap;
}

.admin-avatar {
  width: 28px;
  height: 28px;
  border-radius: 50%;
  background: linear-gradient(135deg, #1fa57a, #165340);
  color: #ffffff;
  display: grid;
  place-items: center;
  font-size: 0.76rem;
  font-weight: 800;
}

.admin-name {
  max-width: 120px;
  overflow: hidden;
  text-overflow: ellipsis;
  font-size: 0.82rem;
  font-weight: 700;
  color: #123328;
}

.btn-logout {
  width: 36px;
  height: 36px;
  border-radius: 50%;
  background: #fef2f2;
  border: 1px solid #fecaca;
  color: #dc2626;
  display: grid;
  place-items: center;
  cursor: pointer;
  transition: all 0.2s ease;
}

.btn-logout:hover {
  background: #dc2626;
  color: #ffffff;
  border-color: #dc2626;
  transform: scale(1.05);
}

/* ── Main Container ── */
.admin-content-container {
  max-width: 1560px;
  margin: 0 auto;
}

/* ── Responsive Rules ── */
@media (max-width: 1199.98px) {
  .admin-navbar .navbar-collapse {
    background: #ffffff;
    padding: 16px;
    border-radius: 16px;
    margin-top: 10px;
    box-shadow: 0 10px 30px rgba(0, 0, 0, 0.08);
    border: 1px solid #e7e2d6;
  }

  .admin-nav-links {
    flex-direction: column;
    align-items: stretch;
    gap: 6px;
  }

  .admin-nav-item {
    border-radius: 10px !important;
    padding: 10px 14px !important;
  }

  .admin-right-actions {
    flex-direction: row;
    justify-content: space-between;
    padding-top: 14px;
    margin-top: 10px;
    border-top: 1px solid #eeebe2;
  }

  .admin-notification-actions { margin: 8px 0 0; justify-content: flex-start; }
}
</style>
