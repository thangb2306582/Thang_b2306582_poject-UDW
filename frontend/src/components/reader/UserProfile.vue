<template>
  <div class="user-profile-page">
    <!-- Page Header (Concept 1: Modern Header with Emerald Bar Accent) -->
    <div class="page-header">
      <div class="page-header__left">
        <h1 class="page-title">Thông tin cá nhân</h1>
        <p class="page-sub">Quản lý và cập nhật hồ sơ độc giả, thông tin liên hệ và bảo mật tài khoản</p>
      </div>
      <div class="page-header__badge">
        <span class="reader-status-pill">
          <i class="fas fa-shield-check me-1 text-emerald" aria-hidden="true"></i>
          Độc giả chính thức
        </span>
      </div>
    </div>

    <!-- Loading Spinner (Initial) -->
    <div v-if="loading && !userProfile.fullName" class="profile-loading-wrap" role="status">
      <div class="spinner-border text-emerald" role="status">
        <span class="visually-hidden">Đang tải thông tin...</span>
      </div>
      <p class="mt-3 text-muted">Đang tải hồ sơ độc giả...</p>
    </div>

    <!-- Error Alert with Retry -->
    <div v-else-if="error" class="error-alert" role="alert" aria-live="assertive">
      <div class="error-alert__content">
        <i class="fas fa-exclamation-triangle me-2" aria-hidden="true"></i>
        <span class="error-alert__text">{{ error }}</span>
      </div>
      <div class="error-alert__actions">
        <button @click="fetchProfile" class="btn-retry" type="button" aria-label="Thử tải lại thông tin">
          <i class="fas fa-redo-alt me-1" aria-hidden="true"></i>Thử lại
        </button>
        <button type="button" class="error-alert__close" @click="clearError" aria-label="Đóng thông báo lỗi">×</button>
      </div>
    </div>

    <!-- Main 2-Column Split Dashboard (Concept 1) -->
    <div v-else class="profile-layout">
      <!-- Left Column: Hero Identity Card -->
      <div class="hero-card">
        <div class="hero-card__banner"></div>
        <div class="hero-card__body">
          <div class="hero-avatar-wrap">
            <div class="hero-avatar">{{ userInitial }}</div>
            <div class="hero-avatar-badge" title="Tài khoản đang hoạt động">
              <i class="fas fa-check" aria-hidden="true"></i>
            </div>
          </div>

          <h2 class="hero-name">{{ userProfile.fullName || 'Độc giả' }}</h2>
          <p class="hero-email">{{ userProfile.email || 'Chưa cập nhật email' }}</p>

          <div class="hero-badges">
            <span class="pill-badge pill-badge--emerald">
              <i class="fas fa-id-badge" aria-hidden="true"></i> Độc giả chính thức
            </span>
            <span v-if="isGoogleAccount" class="pill-badge pill-badge--google">
              <i class="fab fa-google" aria-hidden="true"></i> Google Verified
            </span>
            <span v-else class="pill-badge pill-badge--verified">
              <i class="fas fa-check-circle" aria-hidden="true"></i> Đã xác thực
            </span>
          </div>

          <!-- Quick Navigation Shortcuts -->
          <div class="hero-menu">
            <a href="#" class="hero-menu-item" @click.prevent="navigate('BorrowHistory')">
              <i class="fas fa-history" aria-hidden="true"></i>
              <span>Xem lịch sử mượn trả</span>
              <i class="fas fa-chevron-right ms-auto arrow-icon" aria-hidden="true"></i>
            </a>
            <a href="#" class="hero-menu-item" @click.prevent="navigate('BookList')">
              <i class="fas fa-book" aria-hidden="true"></i>
              <span>Khám phá kho sách</span>
              <i class="fas fa-chevron-right ms-auto arrow-icon" aria-hidden="true"></i>
            </a>
            <a href="#" class="hero-menu-item" @click.prevent="openCartShortcut">
              <i class="fas fa-shopping-bag" aria-hidden="true"></i>
              <span>Giỏ mượn sách hiện tại</span>
              <i class="fas fa-chevron-right ms-auto arrow-icon" aria-hidden="true"></i>
            </a>
          </div>
        </div>
      </div>

      <!-- Right Column: Modern 2-Column Edit Form -->
      <div class="form-card">
        <div class="form-card__header">
          <div class="form-card__title">
            <i class="fas fa-user-edit" aria-hidden="true"></i>
            <span>Cập nhật hồ sơ độc giả</span>
          </div>
          <span class="form-card__tag">
            Mã ĐG: #{{ userProfile.maDocGia || currentUser?.maDocGia || '2306582' }}
          </span>
        </div>

        <!-- Success Message Alert -->
        <div v-if="message" class="success-alert" role="status" aria-live="polite">
          <div class="success-alert__content">
            <i class="fas fa-check-circle me-2" aria-hidden="true"></i>
            <span>{{ message }}</span>
          </div>
          <button type="button" class="success-alert__close" @click="clearMessage" aria-label="Đóng thông báo">×</button>
        </div>

        <form @submit.prevent="handleUpdateProfile" class="needs-validation" novalidate>
          <div class="form-grid">
            <!-- Họ và tên -->
            <div class="form-group">
              <label for="fullName" class="form-label">
                Họ và tên <span class="req" aria-hidden="true">*</span>
              </label>
              <div class="input-wrap">
                <i class="fas fa-user input-icon" aria-hidden="true"></i>
                <input
                  type="text"
                  class="input-field"
                  id="fullName"
                  v-model="userProfile.fullName"
                  :class="{ 'is-invalid': errors.fullName }"
                  required
                  aria-required="true"
                  :aria-invalid="errors.fullName ? 'true' : 'false'"
                  aria-describedby="fullName-error"
                  placeholder="Nhập họ và tên"
                  @input="validateField('fullName')"
                />
              </div>
              <div id="fullName-error" class="invalid-feedback" v-if="errors.fullName">
                {{ errors.fullName }}
              </div>
            </div>

            <!-- Giới tính -->
            <div class="form-group">
              <label for="phai" class="form-label">Giới tính</label>
              <div class="input-wrap">
                <i class="fas fa-venus-mars input-icon" aria-hidden="true"></i>
                <select
                  class="select-field"
                  id="phai"
                  v-model="userProfile.phai"
                  :class="{ 'is-invalid': errors.phai }"
                  :aria-invalid="errors.phai ? 'true' : 'false'"
                  aria-describedby="phai-error"
                  @change="validateField('phai')"
                >
                  <option value="Nam">Nam</option>
                  <option value="Nữ">Nữ</option>
                  <option value="Khác">Khác</option>
                </select>
              </div>
              <div id="phai-error" class="invalid-feedback" v-if="errors.phai">
                {{ errors.phai }}
              </div>
            </div>

            <!-- Ngày sinh -->
            <div class="form-group">
              <label for="ngaySinh" class="form-label">Ngày sinh</label>
              <div class="input-wrap">
                <i class="fas fa-calendar-alt input-icon" aria-hidden="true"></i>
                <input
                  type="date"
                  class="input-field"
                  id="ngaySinh"
                  v-model="userProfile.ngaySinh"
                  :class="{ 'is-invalid': errors.ngaySinh }"
                  :aria-invalid="errors.ngaySinh ? 'true' : 'false'"
                  aria-describedby="ngaySinh-error"
                  @input="validateField('ngaySinh')"
                />
              </div>
              <div id="ngaySinh-error" class="invalid-feedback" v-if="errors.ngaySinh">
                {{ errors.ngaySinh }}
              </div>
            </div>

            <!-- Số điện thoại -->
            <div class="form-group">
              <label for="dienThoai" class="form-label">Số điện thoại</label>
              <div class="input-wrap">
                <i class="fas fa-phone input-icon" aria-hidden="true"></i>
                <input
                  type="tel"
                  class="input-field"
                  id="dienThoai"
                  v-model="userProfile.dienThoai"
                  :class="{ 'is-invalid': errors.dienThoai }"
                  :aria-invalid="errors.dienThoai ? 'true' : 'false'"
                  aria-describedby="dienThoai-error"
                  placeholder="Ví dụ: 0900000000"
                  @input="validateField('dienThoai')"
                />
              </div>
              <div id="dienThoai-error" class="invalid-feedback" v-if="errors.dienThoai">
                {{ errors.dienThoai }}
              </div>
            </div>

            <!-- Email (Full width) -->
            <div class="form-group form-grid--full">
              <label for="email" class="form-label">Địa chỉ Email</label>
              <div class="input-wrap">
                <i class="fas fa-envelope input-icon" aria-hidden="true"></i>
                <input
                  type="email"
                  class="input-field"
                  id="email"
                  v-model="userProfile.email"
                  :class="{ 'is-invalid': errors.email }"
                  :aria-invalid="errors.email ? 'true' : 'false'"
                  aria-describedby="email-error"
                  placeholder="name@example.com"
                  @input="validateField('email')"
                />
              </div>
              <div id="email-error" class="invalid-feedback" v-if="errors.email">
                {{ errors.email }}
              </div>
            </div>

            <!-- Địa chỉ (Full width) -->
            <div class="form-group form-grid--full">
              <label for="diaChi" class="form-label">Địa chỉ liên hệ</label>
              <div class="input-wrap">
                <i class="fas fa-map-marker-alt input-icon" aria-hidden="true"></i>
                <input
                  type="text"
                  class="input-field"
                  id="diaChi"
                  v-model="userProfile.diaChi"
                  :class="{ 'is-invalid': errors.diaChi }"
                  :aria-invalid="errors.diaChi ? 'true' : 'false'"
                  aria-describedby="diaChi-error"
                  placeholder="Nhập địa chỉ của bạn"
                  @input="validateField('diaChi')"
                />
              </div>
              <div id="diaChi-error" class="invalid-feedback" v-if="errors.diaChi">
                {{ errors.diaChi }}
              </div>
            </div>
          </div>

          <!-- Password / Security Notice Box -->
          <div class="security-notice-box">
            <div class="security-notice-left">
              <div class="sec-icon-circle">
                <i class="fas fa-key" aria-hidden="true"></i>
              </div>
              <div>
                <div class="sec-text-title">Bảo mật mật khẩu tài khoản</div>
                <div class="sec-text-sub">Bạn có thể đặt lại mật khẩu hoặc đổi mã bảo mật bất kỳ lúc nào</div>
              </div>
            </div>
            <router-link to="/forgot-password" class="btn-reset-link">
              <i class="fas fa-external-link-alt me-1" aria-hidden="true"></i> Đặt lại mật khẩu
            </router-link>
          </div>

          <!-- Form Actions -->
          <div class="form-actions">
            <button
              type="button"
              class="btn-cancel"
              @click="cancelUpdate"
              :disabled="loading"
            >
              Hủy
            </button>
            <button
              type="submit"
              class="btn-save"
              :disabled="loading || Object.keys(errors).length > 0"
            >
              <i
                class="fas"
                :class="loading ? 'fa-spinner fa-spin' : 'fa-save'"
                aria-hidden="true"
              ></i>
              <span>{{ loading ? 'Đang lưu...' : 'Cập nhật thông tin' }}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  </div>
</template>

<script>
import { ref, computed, inject, onMounted } from 'vue';
import { useStore } from 'vuex';
import { showError, showSuccess } from '@/utils/notifications';

export default {
  name: 'UserProfile',
  setup() {
    const store = useStore();
    const navigateToTab = inject('navigateToTab', null);

    const userProfile = ref({
      maDocGia: '',
      fullName: '',
      ngaySinh: '',
      phai: 'Nam',
      diaChi: '',
      dienThoai: '',
      email: ''
    });

    const errors = ref({});
    const loading = ref(false);
    const error = ref(null);
    const message = ref('');

    const isReader = computed(() => store.getters['auth/isReader']);
    const currentUser = computed(() => store.getters['auth/currentUser']);

    const userInitial = computed(() => {
      const name = userProfile.value.fullName || currentUser.value?.fullName || 'T';
      const parts = name.trim().split(/\s+/);
      return parts.length ? parts[parts.length - 1].charAt(0).toUpperCase() : 'T';
    });

    const isGoogleAccount = computed(() => {
      return (userProfile.value.diaChi && userProfile.value.diaChi.toLowerCase().includes('google')) ||
             (currentUser.value?.authProvider === 'google');
    });

    const formatDate = (dateStr) => {
      if (!dateStr) return '';
      return dateStr.split('T')[0];
    };

    const validateField = (field) => {
      const newErrors = { ...errors.value };
      const currentDate = new Date();
      const inputDate = new Date(userProfile.value.ngaySinh);

      if (field === 'fullName') {
        if (!userProfile.value.fullName?.trim()) newErrors.fullName = 'Họ và tên là bắt buộc';
        else delete newErrors.fullName;
      }
      if (field === 'ngaySinh' && userProfile.value.ngaySinh) {
        if (isNaN(inputDate) || inputDate > currentDate) {
          newErrors.ngaySinh = 'Ngày sinh không hợp lệ hoặc không được trong tương lai';
        } else {
          delete newErrors.ngaySinh;
        }
      }
      if (field === 'phai') {
        if (!['Nam', 'Nữ', 'Khác'].includes(userProfile.value.phai)) {
          newErrors.phai = 'Giới tính không hợp lệ';
        } else {
          delete newErrors.phai;
        }
      }
      if (field === 'dienThoai' && userProfile.value.dienThoai) {
        if (!/^\d{10}$/.test(userProfile.value.dienThoai)) {
          newErrors.dienThoai = 'Số điện thoại phải gồm 10 chữ số';
        } else {
          delete newErrors.dienThoai;
        }
      }
      if (field === 'email' && userProfile.value.email) {
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(userProfile.value.email)) {
          newErrors.email = 'Email không hợp lệ';
        } else {
          delete newErrors.email;
        }
      }

      errors.value = newErrors;
    };

    const validateForm = () => {
      const newErrors = {};
      const currentDate = new Date();
      const inputDate = new Date(userProfile.value.ngaySinh);

      if (!userProfile.value.fullName?.trim()) newErrors.fullName = 'Họ và tên là bắt buộc';
      if (userProfile.value.ngaySinh && (isNaN(inputDate) || inputDate > currentDate)) {
        newErrors.ngaySinh = 'Ngày sinh không hợp lệ hoặc không được trong tương lai';
      }
      if (userProfile.value.phai && !['Nam', 'Nữ', 'Khác'].includes(userProfile.value.phai)) {
        newErrors.phai = 'Giới tính không hợp lệ';
      }
      if (userProfile.value.dienThoai && !/^\d{10}$/.test(userProfile.value.dienThoai)) {
        newErrors.dienThoai = 'Số điện thoại phải gồm 10 chữ số';
      }
      if (userProfile.value.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(userProfile.value.email)) {
        newErrors.email = 'Email không hợp lệ';
      }

      errors.value = newErrors;
      return Object.keys(newErrors).length === 0;
    };

    const fetchProfile = async () => {
      if (!isReader.value) {
        error.value = 'Trang này chỉ dành cho độc giả';
        return;
      }
      try {
        loading.value = true;
        error.value = null;
        const response = await store.dispatch('auth/getProfile');
        userProfile.value = {
          ...response.data,
          ngaySinh: formatDate(response.data.ngaySinh)
        };
      } catch (err) {
        error.value = err.response?.data?.error || 'Không thể tải thông tin cá nhân';
        showError(error.value);
      } finally {
        loading.value = false;
      }
    };

    const handleUpdateProfile = async () => {
      if (!isReader.value) {
        error.value = 'Trang này chỉ dành cho độc giả';
        return;
      }
      if (!validateForm()) return;
      try {
        loading.value = true;
        error.value = null;
        const allowedFields = ['fullName', 'ngaySinh', 'phai', 'diaChi', 'dienThoai', 'email'];
        const updateData = Object.fromEntries(
          Object.entries(userProfile.value).filter(([key]) => allowedFields.includes(key))
        );
        await store.dispatch('auth/updateProfile', updateData);
        message.value = 'Cập nhật thông tin thành công';
        showSuccess(message.value);
      } catch (err) {
        error.value = err.response?.data?.error || 'Cập nhật thông tin thất bại';
        if (err.response?.data?.errors) {
          errors.value = err.response.data.errors;
          error.value = Object.values(err.response.data.errors)[0] || error.value;
        }
        showError(error.value);
      } finally {
        loading.value = false;
      }
    };

    const clearError = () => {
      error.value = null;
      errors.value = {};
      store.commit('auth/SET_ERROR', null);
    };

    const clearMessage = () => {
      message.value = '';
    };

    const cancelUpdate = () => {
      fetchProfile();
      clearError();
      clearMessage();
    };

    const navigate = (tabName) => {
      if (navigateToTab) {
        navigateToTab(tabName);
      } else {
        localStorage.setItem('readerCurrentComponent', tabName);
        window.location.reload();
      }
    };

    const openCartShortcut = () => {
      navigate('BookList');
      setTimeout(() => {
        const btn = document.getElementById('open-cart-btn');
        if (btn && !btn.disabled) btn.click();
      }, 150);
    };

    onMounted(fetchProfile);

    return {
      userProfile,
      errors,
      loading,
      error,
      message,
      isReader,
      currentUser,
      userInitial,
      isGoogleAccount,
      validateField,
      fetchProfile,
      handleUpdateProfile,
      cancelUpdate,
      clearError,
      clearMessage,
      navigate,
      openCartShortcut
    };
  }
};
</script>

<style scoped>
@import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap');

/* ── Container ───────────────────────────────────────────── */
.user-profile-page {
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
  margin-bottom: 2rem;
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
.reader-status-pill {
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

/* ── Loading Wrapper ─────────────────────────────────────── */
.profile-loading-wrap {
  text-align: center;
  padding: 4rem 1rem;
}

/* ── Alerts ──────────────────────────────────────────────── */
.error-alert, .success-alert {
  padding: 0.85rem 1.25rem;
  border-radius: 14px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
  margin-bottom: 1.75rem;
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
.btn-retry:hover { background: #fee2e2; }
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

/* ── CONCEPT 1: 2-COLUMN SPLIT DASHBOARD ─────────────────── */
.profile-layout {
  display: grid;
  grid-template-columns: 340px 1fr;
  gap: 24px;
  align-items: start;
}
@media (max-width: 991px) {
  .profile-layout {
    grid-template-columns: 1fr;
  }
}

/* ── Left Column: Hero Profile Card ──────────────────────── */
.hero-card {
  background: #ffffff;
  border: 1px solid rgba(30, 107, 83, 0.14);
  border-radius: 20px;
  overflow: hidden;
  box-shadow: 0 6px 20px rgba(18, 50, 38, 0.04);
}
.hero-card__banner {
  height: 90px;
  background: linear-gradient(135deg, #1e6b53, #165340, #133e31);
}
.hero-card__body {
  padding: 0 22px 24px;
  text-align: center;
}
.hero-avatar-wrap {
  margin-top: -45px;
  margin-bottom: 12px;
  display: inline-block;
  position: relative;
}
.hero-avatar {
  width: 86px;
  height: 86px;
  border-radius: 50%;
  background: linear-gradient(135deg, #1fa57a, #165340);
  color: #ffffff;
  font-size: 32px;
  font-weight: 800;
  display: grid;
  place-items: center;
  border: 4px solid #ffffff;
  box-shadow: 0 6px 16px rgba(18, 50, 38, 0.15);
}
.hero-avatar-badge {
  position: absolute;
  bottom: 2px;
  right: 2px;
  width: 24px;
  height: 24px;
  border-radius: 50%;
  background: #10b981;
  color: #ffffff;
  border: 2.5px solid #ffffff;
  font-size: 10px;
  display: grid;
  place-items: center;
}

.hero-name {
  font-size: 18px;
  font-weight: 800;
  color: #123328;
  margin-bottom: 3px;
  line-height: 1.3;
}
.hero-email {
  font-size: 12.5px;
  color: #647b71;
  margin-bottom: 12px;
  word-break: break-all;
}
.hero-badges {
  display: flex;
  justify-content: center;
  gap: 8px;
  margin-bottom: 20px;
  flex-wrap: wrap;
}
.pill-badge {
  font-size: 11px;
  font-weight: 700;
  padding: 4px 10px;
  border-radius: 999px;
  display: inline-flex;
  align-items: center;
  gap: 5px;
}
.pill-badge--emerald {
  background: rgba(30, 107, 83, 0.1);
  color: #1e6b53;
  border: 1px solid rgba(30, 107, 83, 0.2);
}
.pill-badge--google {
  background: #eff6ff;
  color: #1d4ed8;
  border: 1px solid #bfdbfe;
}
.pill-badge--verified {
  background: #f0fdf4;
  color: #15803d;
  border: 1px solid #bbf7d0;
}

/* Hero Shortcuts Menu */
.hero-menu {
  display: flex;
  flex-direction: column;
  gap: 8px;
  text-align: left;
}
.hero-menu-item {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 10px 14px;
  border-radius: 12px;
  font-size: 12.5px;
  font-weight: 600;
  color: #3f584e;
  background: #f8faf8;
  border: 1px solid #e7efe9;
  text-decoration: none;
  transition: all 0.2s;
}
.hero-menu-item:hover {
  background: #eef5f1;
  color: #1e6b53;
  border-color: #d1e5db;
  transform: translateX(2px);
}
.hero-menu-item i:first-child {
  font-size: 14px;
  color: #1e6b53;
  width: 18px;
  text-align: center;
}
.arrow-icon {
  font-size: 10px;
  color: #8da49a;
}

/* ── Right Column: Edit Form Card ────────────────────────── */
.form-card {
  background: #ffffff;
  border: 1px solid rgba(30, 107, 83, 0.14);
  border-radius: 20px;
  padding: 28px 32px 32px;
  box-shadow: 0 6px 20px rgba(18, 50, 38, 0.04);
}
@media (max-width: 640px) {
  .form-card { padding: 20px 18px; }
}

.form-card__header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  border-bottom: 1px solid #f0ebe1;
  padding-bottom: 16px;
  margin-bottom: 24px;
  gap: 12px;
  flex-wrap: wrap;
}
.form-card__title {
  font-size: 16px;
  font-weight: 800;
  color: #123328;
  display: flex;
  align-items: center;
  gap: 8px;
}
.form-card__title i { color: #1e6b53; }
.form-card__tag {
  font-size: 11.5px;
  font-weight: 700;
  color: #1e6b53;
  background: #f1f6f3;
  border: 1px solid rgba(30, 107, 83, 0.15);
  padding: 4px 12px;
  border-radius: 999px;
}

/* Form Grid */
.form-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 18px 22px;
}
@media (max-width: 640px) {
  .form-grid {
    grid-template-columns: 1fr;
  }
}
.form-grid--full {
  grid-column: 1 / -1;
}

.form-group {
  display: flex;
  flex-direction: column;
  gap: 6px;
}
.form-label {
  font-size: 12.5px;
  font-weight: 700;
  color: #384e44;
  display: flex;
  align-items: center;
  gap: 4px;
}
.form-label .req { color: #dc2626; }

.input-wrap {
  position: relative;
  display: flex;
  align-items: center;
}
.input-wrap i.input-icon {
  position: absolute;
  left: 14px;
  color: #7d968b;
  font-size: 13.5px;
  pointer-events: none;
  transition: color 0.2s;
}
.input-field, .select-field {
  width: 100%;
  height: 44px;
  padding: 0 14px 0 40px;
  border: 1.5px solid #dce4e0;
  border-radius: 12px;
  font-family: inherit;
  font-size: 13px;
  color: #123328;
  background: #fbfcfb;
  outline: none;
  transition: all 0.2s;
}
.input-field:focus, .select-field:focus {
  border-color: #1e6b53;
  background: #ffffff;
  box-shadow: 0 0 0 3px rgba(30, 107, 83, 0.12);
}
.input-field:focus + i.input-icon,
.select-field:focus + i.input-icon {
  color: #1e6b53;
}

.input-field.is-invalid, .select-field.is-invalid {
  border-color: #ef4444;
  background-color: #fffaf9;
}
.invalid-feedback {
  display: block;
  font-size: 11px;
  color: #dc2626;
  margin-top: 2px;
  font-weight: 600;
}

/* Password / Security Notice Box */
.security-notice-box {
  margin-top: 24px;
  padding: 14px 18px;
  border-radius: 14px;
  background: #f0f7f3;
  border: 1px solid #d8ebd4;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  flex-wrap: wrap;
}
.security-notice-left {
  display: flex;
  align-items: center;
  gap: 12px;
}
.sec-icon-circle {
  width: 36px;
  height: 36px;
  border-radius: 10px;
  background: rgba(30, 107, 83, 0.12);
  color: #1e6b53;
  display: grid;
  place-items: center;
  font-size: 15px;
  flex-shrink: 0;
}
.sec-text-title { font-size: 13px; font-weight: 700; color: #123328; }
.sec-text-sub { font-size: 11.5px; color: #5a7569; margin-top: 1px; }

.btn-reset-link {
  font-size: 12px;
  font-weight: 700;
  color: #1e6b53;
  text-decoration: none;
  padding: 8px 16px;
  border-radius: 9px;
  background: #ffffff;
  border: 1px solid rgba(30, 107, 83, 0.25);
  white-space: nowrap;
  transition: all 0.2s;
  display: inline-flex;
  align-items: center;
}
.btn-reset-link:hover {
  background: #1e6b53;
  color: #ffffff;
  box-shadow: 0 3px 8px rgba(30, 107, 83, 0.2);
}

/* Form Actions */
.form-actions {
  display: flex;
  justify-content: flex-end;
  align-items: center;
  gap: 12px;
  margin-top: 26px;
  padding-top: 20px;
  border-top: 1px solid #f0ebe1;
}
.btn-cancel {
  padding: 11px 22px;
  border-radius: 12px;
  font-family: inherit;
  font-size: 13px;
  font-weight: 600;
  color: #556c62;
  background: #f1f5f2;
  border: 1px solid #dbe3df;
  cursor: pointer;
  transition: all 0.2s;
}
.btn-cancel:hover:not(:disabled) {
  background: #e5ece7;
  color: #123328;
}

.btn-save {
  padding: 11px 26px;
  border-radius: 12px;
  font-family: inherit;
  font-size: 13px;
  font-weight: 700;
  color: #ffffff;
  background: linear-gradient(135deg, #1fa57a, #165340);
  border: none;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  gap: 8px;
  box-shadow: 0 4px 14px rgba(30, 107, 83, 0.28);
  transition: all 0.2s;
}
.btn-save:hover:not(:disabled) {
  transform: translateY(-1px);
  box-shadow: 0 6px 18px rgba(30, 107, 83, 0.35);
}
.btn-save:disabled, .btn-cancel:disabled {
  opacity: 0.6;
  cursor: not-allowed;
  transform: none;
}
</style>
