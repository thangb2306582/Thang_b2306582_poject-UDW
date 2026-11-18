<template>
  <div class="login-page">
    <LoadingSpinner :show="loading" />

    <!-- Ambient Subtle Glow Orbs (Emerald & Warm Ivory Tone) -->
    <div class="glow-orb glow-orb--1" aria-hidden="true"></div>
    <div class="glow-orb glow-orb--2" aria-hidden="true"></div>

    <!-- Back to Home Button -->
    <a v-if="isPort5181" href="http://localhost:5180" class="btn-back-home" aria-label="Quay về Cổng Độc giả">
      <i class="fas fa-arrow-left me-2" aria-hidden="true"></i>Cổng Độc giả
    </a>
    <router-link v-else to="/" class="btn-back-home" aria-label="Quay về trang chủ">
      <i class="fas fa-arrow-left me-2" aria-hidden="true"></i>Về trang chủ
    </router-link>

    <!-- Main Auth Card Container -->
    <div class="auth-card">
      <!-- Left Panel: Hero Showcase -->
      <div class="auth-showcase">
        <div class="showcase-content">
          <!-- Brand Badge -->
          <div class="brand-badge">
            <div class="brand-icon">
              <i :class="isStaff ? 'fas fa-user-shield' : 'fas fa-book-reader'" aria-hidden="true"></i>
            </div>
            <div class="brand-info">
              <span class="brand-sub">{{ isStaff ? 'HỆ THỐNG QUẢN TRỊ NỘI BỘ' : 'HỆ THỐNG QUẢN LÝ' }}</span>
              <span class="brand-name">{{ isStaff ? 'CÁN BỘ THƯ VIỆN' : 'THƯ VIỆN SÁCH ONLINE' }}</span>
            </div>
          </div>

          <!-- Hero Titles -->
          <div class="showcase-hero">
            <h2 class="showcase-title" v-if="!isStaff">
              Khám phá kho tàng <br />
              <span class="text-gradient">tri thức học thuật</span>
            </h2>
            <h2 class="showcase-title" v-else>
              Không gian vận hành <br />
              <span class="text-gradient">quản trị thư viện</span>
            </h2>
            <p class="showcase-desc" v-if="!isStaff">
              Truy cập nhanh chóng hàng chục ngàn tài liệu giáo trình, sách nghiên cứu và quản lý lịch trình mượn trả trực tuyến 24/7.
            </p>
            <p class="showcase-desc" v-else>
              Giám sát chỉ số KPI, quản trị danh mục sách, tác giả và kiểm soát giao dịch duyệt mượn trả an toàn với CSDL MongoDB.
            </p>
          </div>

          <!-- Feature Pills for Reader -->
          <div class="feature-pills" v-if="!isStaff">
            <div class="feature-item">
              <div class="feature-icon"><i class="fas fa-book-open" aria-hidden="true"></i></div>
              <div class="feature-text">
                <strong>12,000+ Đầu sách</strong>
                <span>Cập nhật liên tục từ các NXB uy tín</span>
              </div>
            </div>

            <div class="feature-item">
              <div class="feature-icon"><i class="fas fa-bolt" aria-hidden="true"></i></div>
              <div class="feature-text">
                <strong>Mượn sách tức thì</strong>
                <span>Thao tác chọn & giữ sách chỉ với 1 click</span>
              </div>
            </div>

            <div class="feature-item">
              <div class="feature-icon"><i class="fas fa-shield-alt" aria-hidden="true"></i></div>
              <div class="feature-text">
                <strong>An toàn & Minh bạch</strong>
                <span>Quản lý hạn trả, thông báo quá hạn tự động</span>
              </div>
            </div>
          </div>

          <!-- Feature Pills for Staff -->
          <div class="feature-pills" v-else>
            <div class="feature-item">
              <div class="feature-icon"><i class="fas fa-chart-line" aria-hidden="true"></i></div>
              <div class="feature-text">
                <strong>Dashboard & KPI</strong>
                <span>Giám sát lưu lượng mượn sách thời gian thực</span>
              </div>
            </div>

            <div class="feature-item">
              <div class="feature-icon"><i class="fas fa-tasks" aria-hidden="true"></i></div>
              <div class="feature-text">
                <strong>Duyệt mượn & Trả sách</strong>
                <span>Quy trình xử lý phiếu mượn chuẩn hóa</span>
              </div>
            </div>

            <div class="feature-item">
              <div class="feature-icon"><i class="fas fa-database" aria-hidden="true"></i></div>
              <div class="feature-text">
                <strong>Toàn vẹn CSDL MongoDB</strong>
                <span>Liên kết chặt chẽ danh mục, tác giả & NXB</span>
              </div>
            </div>
          </div>

          <!-- Showcase Footer Badge -->
          <div class="showcase-footer">
            <div class="footer-badge">
              <span class="status-dot"></span>
              {{ isStaff ? 'Cổng quản trị nội bộ chính thức' : 'Cổng dịch vụ sinh viên trực tuyến 24/7' }}
            </div>
          </div>
        </div>
      </div>

      <!-- Right Panel: Form Section -->
      <div class="auth-form-panel">
        <div class="form-panel-header">
          <div class="mobile-brand d-lg-none mb-3">
            <i :class="isStaff ? 'fas fa-user-shield me-2 text-primary' : 'fas fa-book-reader me-2 text-primary'" aria-hidden="true"></i>
            <strong>{{ isStaff ? 'CÁN BỘ THƯ VIỆN' : 'THƯ VIỆN SÁCH ONLINE' }}</strong>
          </div>
          <h1 class="form-title">{{ isStaff ? 'Đăng nhập Quản trị' : 'Đăng nhập Độc giả' }}</h1>
          <p class="form-subtitle">
            {{ isStaff ? 'Cổng đăng nhập dành riêng cho Cán bộ thư viện & Quản trị hệ thống.' : 'Chào mừng bạn trở lại! Vui lòng đăng nhập để tiếp tục.' }}
          </p>
        </div>

        <!-- Error Alert -->
        <div
          v-if="error"
          class="auth-alert auth-alert--danger"
          role="alert"
          aria-live="assertive"
        >
          <div class="alert-content">
            <i class="fas fa-exclamation-triangle alert-icon" aria-hidden="true"></i>
            <div class="alert-text">
              {{ error }}
              <div v-if="loginAttempts >= 5" class="mt-1">
                <router-link to="/forgot-password" class="text-danger fw-bold text-decoration-underline">
                  Quên mật khẩu? Nhấn vào đây để đặt lại mật khẩu.
                </router-link>
              </div>
            </div>
          </div>
          <button type="button" class="alert-close" @click="clearError" aria-label="Đóng thông báo lỗi">×</button>
        </div>

        <!-- Form -->
        <form @submit.prevent="handleSubmit" novalidate class="auth-form">
          <!-- Staff Field: hoTenNV -->
          <div class="form-group mb-3" v-if="userType === 'staff'">
            <label for="hoTenNV" class="form-label">
              Tên nhân viên <span class="text-danger" aria-hidden="true">*</span>
            </label>
            <div class="input-wrapper" :class="{ 'has-error': errors.hoTenNV }">
              <i class="fas fa-id-badge input-icon" aria-hidden="true"></i>
              <input
                id="hoTenNV"
                type="text"
                class="form-control-custom"
                v-model="credentials.hoTenNV"
                placeholder="Nhập tên tài khoản nhân viên (VD: Admin)"
                required
                aria-required="true"
                :aria-invalid="errors.hoTenNV ? 'true' : 'false'"
                aria-describedby="hoTenNV-error"
                @input="validateField('hoTenNV')"
              />
            </div>
            <div id="hoTenNV-error" class="field-error" v-if="errors.hoTenNV">
              <i class="fas fa-circle-exclamation me-1" aria-hidden="true"></i>{{ errors.hoTenNV }}
            </div>
          </div>

          <!-- Reader Field: email -->
          <div class="form-group mb-3" v-if="userType === 'reader'">
            <label for="email" class="form-label">
              Địa chỉ Email <span class="text-danger" aria-hidden="true">*</span>
            </label>
            <div class="input-wrapper" :class="{ 'has-error': errors.email }">
              <i class="fas fa-envelope input-icon" aria-hidden="true"></i>
              <input
                id="email"
                type="email"
                class="form-control-custom"
                v-model="credentials.email"
                placeholder="example@ctu.edu.vn"
                required
                aria-required="true"
                :aria-invalid="errors.email ? 'true' : 'false'"
                aria-describedby="email-error"
                @input="validateField('email')"
              />
            </div>
            <div id="email-error" class="field-error" v-if="errors.email">
              <i class="fas fa-circle-exclamation me-1" aria-hidden="true"></i>{{ errors.email }}
            </div>
          </div>

          <!-- Password Field -->
          <div class="form-group mb-4">
            <div class="d-flex justify-content-between align-items-center mb-1">
              <label for="password" class="form-label mb-0">
                Mật khẩu <span class="text-danger" aria-hidden="true">*</span>
              </label>
              <router-link to="/forgot-password" class="link-forgot-pw" tabindex="0">
                Quên mật khẩu?
              </router-link>
            </div>
            <div class="input-wrapper" :class="{ 'has-error': errors.password }">
              <i class="fas fa-lock input-icon" aria-hidden="true"></i>
              <input
                id="password"
                :type="showPassword ? 'text' : 'password'"
                class="form-control-custom pe-5"
                v-model="credentials.password"
                placeholder="••••••••"
                required
                aria-required="true"
                :aria-invalid="errors.password ? 'true' : 'false'"
                aria-describedby="password-error"
                @input="validateField('password')"
              />
              <button
                type="button"
                class="btn-toggle-pw"
                @click="togglePasswordVisibility"
                :aria-label="showPassword ? 'Ẩn mật khẩu' : 'Hiển thị mật khẩu'"
                tabindex="0"
              >
                <i :class="showPassword ? 'fas fa-eye-slash' : 'fas fa-eye'" aria-hidden="true"></i>
              </button>
            </div>
            <div id="password-error" class="field-error" v-if="errors.password">
              <i class="fas fa-circle-exclamation me-1" aria-hidden="true"></i>{{ errors.password }}
            </div>
          </div>

          <!-- Submit Button -->
          <button
            type="submit"
            class="btn-submit-login"
            :disabled="loading"
            aria-label="Xác nhận đăng nhập"
          >
            <span v-if="loading" class="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>
            <span v-if="!loading"><i class="fas fa-arrow-right me-2" aria-hidden="true"></i></span>
            {{ loading ? 'Đang xác thực...' : (isStaff ? 'Đăng nhập Quản trị viên' : 'Đăng nhập Độc giả') }}
          </button>

          <!-- Google Auth Divider & Button (Only for Reader Portal) -->
          <template v-if="!isStaff">
            <div class="auth-divider">
              <span>hoặc đăng nhập nhanh bằng</span>
            </div>

            <button
              type="button"
              class="btn-google-auth"
              @click="showGoogleModal = true"
              :disabled="loading"
            >
              <svg class="google-svg-icon" viewBox="0 0 24 24" width="18" height="18">
                <path fill="#4285F4" d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17z"/>
                <path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.1-6.72-4.93H1.25v3.15C3.26 21.36 7.33 24 12 24z"/>
                <path fill="#FBBC05" d="M5.28 14.27c-.25-.72-.38-1.49-.38-2.27s.13-1.55.38-2.27V6.58H1.25C.45 8.18 0 9.99 0 12s.45 3.82 1.25 5.42l4.03-3.15z"/>
                <path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.33 0 3.26 2.64 1.25 6.58l4.03 3.15c.95-2.83 3.6-4.98 6.72-4.98z"/>
              </svg>
              <span>Đăng nhập với Google</span>
            </button>
          </template>
        </form>

        <!-- Footer / Register Link (User requested to remove Cổng quản trị viên line) -->
        <div class="form-panel-footer">
          <template v-if="!isStaff">
            <p class="register-hint">
              Chưa có tài khoản độc giả?
              <router-link to="/register" class="link-register">
                Đăng ký ngay <i class="fas fa-arrow-right ms-1" aria-hidden="true"></i>
              </router-link>
            </p>
          </template>
          <template v-else>
            <p class="register-hint text-muted small">
              Khu vực đăng nhập nội bộ dành riêng cho Cán bộ & Quản trị viên hệ thống
            </p>
          </template>
        </div>
      </div>
    </div>

    <!-- Google OAuth Authorization Modal -->
    <GoogleAuthModal :show="showGoogleModal" initialMode="login" @close="showGoogleModal = false" />
  </div>
</template>

<script>
import { ref, computed } from 'vue';
import { useStore } from 'vuex';
import { useRouter, useRoute } from 'vue-router';
import LoadingSpinner from '@/components/LoadingSpinner.vue';
import GoogleAuthModal from '@/components/auth/GoogleAuthModal.vue';
import { showError } from '@/utils/notifications';

export default {
  name: 'LoginForm',
  components: { LoadingSpinner, GoogleAuthModal },
  props: {
    portalType: {
      type: String,
      default: 'reader'
    }
  },
  setup(props) {
    const store = useStore();
    const router = useRouter();
    const route = useRoute();
    const showGoogleModal = ref(false);

    const isPort5181 = typeof window !== 'undefined' && window.location.port === '5181';

    const isStaff = computed(() => {
      return isPort5181 || props.portalType === 'staff' || route.path.startsWith('/admin') || route.query.role === 'staff';
    });

    const userType = computed(() => (isStaff.value ? 'staff' : 'reader'));
    const credentials = ref({
      hoTenNV: '',
      email: '',
      password: ''
    });
    const errors = ref({});
    const loginAttempts = ref(0);
    const showPassword = ref(false);

    const loading = computed(() => store.state.auth.loading);
    const error = computed(() => store.state.auth.error);

    const switchUserType = () => {
      errors.value = {};
      clearError();
    };

    const validateField = (field) => {
      const newErrors = { ...errors.value };

      if (field === 'hoTenNV' && userType.value === 'staff') {
        if (!credentials.value.hoTenNV?.trim()) {
          newErrors.hoTenNV = 'Tên nhân viên là bắt buộc';
        } else {
          delete newErrors.hoTenNV;
        }
      }

      if (field === 'email' && userType.value === 'reader') {
        if (!credentials.value.email?.trim()) {
          newErrors.email = 'Email là bắt buộc';
        } else if (!/^[^\s@]+@[^\s@]+$/.test(credentials.value.email)) {
          newErrors.email = 'Email không đúng định dạng';
        } else {
          delete newErrors.email;
        }
      }

      if (field === 'password') {
        if (!credentials.value.password) {
          newErrors.password = 'Mật khẩu là bắt buộc';
        } else if (credentials.value.password.length < 5) {
          newErrors.password = 'Mật khẩu phải có ít nhất 5 ký tự';
        } else if (!/(?=.*[A-Za-z])(?=.*\d).+/.test(credentials.value.password)) {
          newErrors.password = 'Mật khẩu phải chứa cả chữ và số';
        } else {
          delete newErrors.password;
        }
      }

      errors.value = newErrors;
    };

    const validateForm = () => {
      const newErrors = {};
      if (userType.value === 'staff' && !credentials.value.hoTenNV?.trim()) {
        newErrors.hoTenNV = 'Tên nhân viên là bắt buộc';
      }
      if (userType.value === 'reader') {
        if (!credentials.value.email?.trim()) {
          newErrors.email = 'Email là bắt buộc';
        } else if (!/^[^\s@]+@[^\s@]+$/.test(credentials.value.email)) {
          newErrors.email = 'Email không đúng định dạng';
        }
      }
      if (!credentials.value.password) {
        newErrors.password = 'Mật khẩu là bắt buộc';
      } else if (credentials.value.password.length < 5) {
        newErrors.password = 'Mật khẩu phải có ít nhất 5 ký tự';
      } else if (!/(?=.*[A-Za-z])(?=.*\d).+/.test(credentials.value.password)) {
        newErrors.password = 'Mật khẩu phải chứa cả chữ và số';
      }
      errors.value = newErrors;
      return Object.keys(newErrors).length === 0;
    };

    const handleSubmit = async () => {
      if (!validateForm()) {
        return;
      }

      try {
        loginAttempts.value += 1;
        if (userType.value === 'staff') {
          await store.dispatch('auth/loginStaff', {
            hoTenNV: credentials.value.hoTenNV.trim(),
            password: credentials.value.password
          });
          router.push('/admin');
        } else {
          await store.dispatch('auth/loginReader', {
            email: credentials.value.email.trim(),
            password: credentials.value.password
          });
          router.push('/reader');
        }
        loginAttempts.value = 0;
        errors.value = {};
      } catch (err) {
        showError(err);
      }
    };

    const clearError = () => {
      store.commit('auth/SET_ERROR', null);
    };

    const togglePasswordVisibility = () => {
      showPassword.value = !showPassword.value;
    };

    return {
      isPort5181,
      isStaff,
      userType,
      credentials,
      loading,
      error,
      errors,
      loginAttempts,
      showPassword,
      showGoogleModal,
      switchUserType,
      togglePasswordVisibility,
      handleSubmit,
      clearError,
      validateField
    };
  }
};
</script>

<style scoped>
@import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap');

/* ── Container & Atmosphere ──────────────────────────────── */
.login-page {
  --c-primary:        #1e6b53;
  --c-primary-light:  #2a8f70;
  --c-primary-dark:   #134e3f;
  --c-accent:         #d58e56;
  --c-bg-light:       #fcfbf7;
  --c-surface:        #ffffff;
  --c-border:         #d5ded9;
  --c-text-main:      #123328;
  --c-text-muted:     #61776d;
  --font-body:        'Plus Jakarta Sans', system-ui, -apple-system, sans-serif;
  --trans:            0.25s cubic-bezier(0.4, 0, 0.2, 1);

  font-family: var(--font-body);
  position: relative;
  min-height: 100vh;
  width: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 2rem 1rem;
  background: 
    radial-gradient(circle at 90% 10%, rgba(30, 107, 83, 0.08) 0%, transparent 45%),
    radial-gradient(circle at 10% 90%, rgba(213, 142, 86, 0.06) 0%, transparent 45%),
    linear-gradient(180deg, #fcfbf7 0%, #f4f2e9 100%);
  overflow-x: hidden;
  box-sizing: border-box;
  z-index: 1;
}

/* Ambient Subtle Glow Orbs */
.glow-orb {
  position: absolute;
  border-radius: 50%;
  filter: blur(100px);
  pointer-events: none;
  z-index: 0;
  opacity: 0.6;
}
.glow-orb--1 {
  width: 480px;
  height: 480px;
  background: radial-gradient(circle, rgba(30, 107, 83, 0.15), transparent 70%);
  top: -100px;
  left: -80px;
  animation: orbFloat 10s ease-in-out infinite alternate;
}
.glow-orb--2 {
  width: 420px;
  height: 420px;
  background: radial-gradient(circle, rgba(213, 142, 86, 0.12), transparent 70%);
  bottom: -60px;
  right: -60px;
  animation: orbFloat 12s ease-in-out infinite alternate-reverse;
}

@keyframes orbFloat {
  0% { transform: translate(0, 0) scale(1); }
  100% { transform: translate(30px, 25px) scale(1.08); }
}

/* Back to Home Button */
.btn-back-home {
  position: absolute;
  top: 1.5rem;
  left: 1.8rem;
  z-index: 20;
  display: inline-flex;
  align-items: center;
  padding: 0.55rem 1.15rem;
  background: #ffffff;
  border: 1px solid rgba(30, 107, 83, 0.22);
  border-radius: 999px;
  color: var(--c-primary);
  font-size: 0.88rem;
  font-weight: 600;
  text-decoration: none;
  box-shadow: 0 4px 14px rgba(20, 73, 57, 0.08);
  transition: all var(--trans);
}
.btn-back-home:hover {
  background: #f0f7f4;
  color: var(--c-primary-dark);
  transform: translateX(-3px);
  border-color: var(--c-primary);
}

/* ── Main Auth Card ──────────────────────────────────────── */
.auth-card {
  position: relative;
  z-index: 10;
  display: flex;
  width: 100%;
  max-width: 1000px;
  min-height: 570px;
  background: var(--c-surface);
  border-radius: 24px;
  box-shadow: 0 20px 50px -10px rgba(18, 64, 50, 0.16), 0 0 0 1px rgba(30, 107, 83, 0.08);
  overflow: hidden;
}

/* ── Left Panel: Hero Showcase ───────────────────────────── */
.auth-showcase {
  flex: 1.05;
  background: linear-gradient(145deg, #134e3f 0%, #0d352b 100%);
  color: #ffffff;
  padding: 3rem 2.5rem;
  position: relative;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  overflow: hidden;
}

.auth-showcase::after {
  content: '';
  position: absolute;
  bottom: -60px;
  right: -60px;
  width: 220px;
  height: 220px;
  border-radius: 50%;
  background: radial-gradient(circle, rgba(94, 234, 212, 0.22) 0%, transparent 70%);
  filter: blur(24px);
  pointer-events: none;
}

.showcase-content {
  position: relative;
  z-index: 2;
  display: flex;
  flex-direction: column;
  height: 100%;
  justify-content: space-between;
}

.brand-badge {
  display: flex;
  align-items: center;
  gap: 12px;
}
.brand-icon {
  width: 44px;
  height: 44px;
  border-radius: 12px;
  background: rgba(255, 255, 255, 0.12);
  border: 1px solid rgba(255, 255, 255, 0.22);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 1.25rem;
  color: #ffffff;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
}
.brand-info {
  display: flex;
  flex-direction: column;
}
.brand-sub {
  font-size: 0.68rem;
  text-transform: uppercase;
  letter-spacing: 0.1em;
  color: #a4cebe;
  font-weight: 700;
}
.brand-name {
  font-size: 1.05rem;
  font-weight: 800;
  letter-spacing: 0.02em;
  color: #ffffff;
}

.showcase-hero {
  margin: 1.8rem 0;
}
.showcase-title {
  font-size: 1.95rem;
  font-weight: 800;
  line-height: 1.3;
  color: #ffffff;
  margin-bottom: 0.8rem;
}
.text-gradient {
  color: #5eead4;
}
.showcase-desc {
  color: #c0ded3;
  font-size: 0.92rem;
  line-height: 1.6;
  margin: 0;
}

.feature-pills {
  display: flex;
  flex-direction: column;
  gap: 0.85rem;
  margin-bottom: 1.5rem;
}
.feature-item {
  display: flex;
  align-items: center;
  gap: 0.85rem;
  padding: 0.75rem 1rem;
  background: rgba(255, 255, 255, 0.08);
  border: 1px solid rgba(255, 255, 255, 0.14);
  border-radius: 12px;
  backdrop-filter: blur(8px);
  transition: all var(--trans);
}
.feature-item:hover {
  background: rgba(255, 255, 255, 0.12);
  transform: translateX(4px);
}
.feature-icon {
  width: 32px;
  height: 32px;
  border-radius: 8px;
  background: rgba(255, 255, 255, 0.15);
  color: #ffffff;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 0.95rem;
  flex-shrink: 0;
}
.feature-text {
  display: flex;
  flex-direction: column;
}
.feature-text strong {
  font-size: 0.88rem;
  color: #ffffff;
  font-weight: 700;
}
.feature-text span {
  font-size: 0.76rem;
  color: #9dc7b7;
}

.showcase-footer {
  margin-top: auto;
}
.footer-badge {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  font-size: 0.82rem;
  color: #a4cebe;
  font-weight: 600;
}
.status-dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: #10b981;
  box-shadow: 0 0 0 3px rgba(16, 185, 129, 0.3);
}

/* ── Right Panel: Form Area ──────────────────────────────── */
.auth-form-panel {
  flex: 1.15;
  background: var(--c-surface);
  padding: 2.8rem 2.8rem;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
}

.form-panel-header {
  margin-bottom: 1.6rem;
}
.form-title {
  font-size: 1.85rem;
  font-weight: 800;
  color: var(--c-text-main);
  margin: 0 0 0.35rem;
}
.form-subtitle {
  color: var(--c-text-muted);
  font-size: 0.92rem;
  margin: 0;
}

/* ── Error Alert ─────────────────────────────────────────── */
.auth-alert {
  padding: 0.85rem 1.15rem;
  border-radius: 12px;
  margin-bottom: 1.35rem;
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 0.75rem;
}
.auth-alert--danger {
  background: #fef2f2;
  border: 1px solid #fecaca;
  color: #991b1b;
}
.alert-content {
  display: flex;
  align-items: flex-start;
  gap: 0.65rem;
}
.alert-icon {
  margin-top: 2px;
  color: #dc2626;
}
.alert-text {
  font-size: 0.88rem;
  line-height: 1.45;
}
.alert-close {
  background: none;
  border: none;
  color: #991b1b;
  font-size: 1.3rem;
  line-height: 1;
  cursor: pointer;
}

/* ── Form Inputs ─────────────────────────────────────────── */
.form-label {
  font-size: 0.86rem;
  font-weight: 700;
  color: #1e3a2f;
  margin-bottom: 0.4rem;
}

.input-wrapper {
  position: relative;
  display: flex;
  align-items: center;
  border: 1.5px solid var(--c-border);
  border-radius: 12px;
  background: #fdfdfd;
  transition: all var(--trans);
}
.input-wrapper:hover {
  border-color: #b5c7be;
}
.input-wrapper:focus-within {
  border-color: var(--c-primary);
  box-shadow: 0 0 0 3.5px rgba(30, 107, 83, 0.12);
}
.input-wrapper.has-error {
  border-color: #ef4444;
  box-shadow: 0 0 0 3.5px rgba(239, 68, 68, 0.12);
}

.input-icon {
  position: absolute;
  left: 1.1rem;
  color: #7b9489;
  font-size: 0.95rem;
  pointer-events: none;
  transition: color var(--trans);
}
.input-wrapper:focus-within .input-icon {
  color: var(--c-primary);
}

.form-control-custom {
  width: 100%;
  padding: 0.78rem 1.1rem 0.78rem 2.85rem;
  border: none;
  background: transparent;
  outline: none;
  font-family: var(--font-body);
  font-size: 0.94rem;
  color: var(--c-text-main);
}
.form-control-custom::placeholder {
  color: #94a3b8;
  font-size: 0.9rem;
}

.btn-toggle-pw {
  position: absolute;
  right: 0.9rem;
  background: none;
  border: none;
  color: #7b9489;
  cursor: pointer;
  padding: 0.4rem;
  font-size: 0.95rem;
  transition: color var(--trans);
}
.btn-toggle-pw:hover {
  color: var(--c-primary);
}

.field-error {
  font-size: 0.8rem;
  color: #dc2626;
  margin-top: 0.35rem;
  display: flex;
  align-items: center;
}

.link-forgot-pw {
  font-size: 0.84rem;
  color: var(--c-primary);
  text-decoration: none;
  font-weight: 600;
  transition: color var(--trans);
}
.link-forgot-pw:hover {
  color: var(--c-primary-dark);
  text-decoration: underline;
}

/* ── Submit Button ───────────────────────────────────────── */
.btn-submit-login {
  width: 100%;
  padding: 0.85rem;
  border-radius: 12px;
  border: none;
  background: linear-gradient(135deg, #1fa57a 0%, #1e6b53 100%);
  color: #ffffff;
  font-family: var(--font-body);
  font-size: 0.98rem;
  font-weight: 700;
  cursor: pointer;
  box-shadow: 0 6px 18px rgba(31, 165, 122, 0.35);
  transition: all var(--trans);
  display: flex;
  align-items: center;
  justify-content: center;
}
.btn-submit-login:hover:not(:disabled) {
  transform: translateY(-2px);
  box-shadow: 0 8px 22px rgba(20, 73, 57, 0.4);
}
.btn-submit-login:active:not(:disabled) {
  transform: translateY(0);
}
.btn-submit-login:disabled {
  opacity: 0.7;
  cursor: not-allowed;
}

/* ── Panel Footer ────────────────────────────────────────── */
.form-panel-footer {
  margin-top: 2rem;
  text-align: center;
  padding-top: 1.25rem;
  border-top: 1px solid #eef2ef;
}
.register-hint {
  font-size: 0.92rem;
  color: var(--c-text-muted);
  margin: 0;
}
.link-register {
  color: var(--c-primary);
  font-weight: 700;
  text-decoration: none;
  display: inline-flex;
  align-items: center;
  margin-left: 0.25rem;
  transition: all var(--trans);
}
.link-register:hover {
  color: var(--c-primary-dark);
  text-decoration: underline;
  transform: translateX(2px);
}

/* ── Google Auth Divider & Button ────────────────────────── */
.auth-divider {
  display: flex;
  align-items: center;
  text-align: center;
  margin: 1.1rem 0 0.85rem;
}
.auth-divider::before,
.auth-divider::after {
  content: '';
  flex: 1;
  border-bottom: 1px solid #eef2ef;
}
.auth-divider span {
  padding: 0 0.8rem;
  font-size: 0.78rem;
  color: var(--c-text-muted);
  letter-spacing: 0.04em;
  font-weight: 600;
}

.btn-google-auth {
  width: 100%;
  padding: 0.72rem 1rem;
  border-radius: 12px;
  border: 1.5px solid var(--c-border);
  background: #ffffff;
  color: var(--c-text-main);
  font-family: var(--font-body);
  font-size: 0.92rem;
  font-weight: 700;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 10px;
  box-shadow: 0 2px 6px rgba(0, 0, 0, 0.03);
  transition: all var(--trans);
}
.btn-google-auth:hover:not(:disabled) {
  background: #f8faf9;
  border-color: var(--c-primary);
  color: var(--c-primary);
  transform: translateY(-1px);
  box-shadow: 0 4px 12px rgba(30, 107, 83, 0.1);
}
.btn-google-auth:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}
.google-svg-icon {
  flex-shrink: 0;
}

/* ── Focus Visible ───────────────────────────────────────── */
button:focus-visible,
input:focus-visible,
a:focus-visible {
  outline: 2px solid var(--c-primary);
  outline-offset: 2px;
}

/* ── Responsive Queries ──────────────────────────────────── */
@media (max-width: 960px) {
  .auth-card {
    flex-direction: column;
    max-width: 500px;
    border-radius: 20px;
  }
  .auth-showcase {
    display: none;
  }
  .auth-form-panel {
    padding: 2.4rem 1.8rem;
  }
  .btn-back-home {
    top: 1rem;
    left: 1rem;
  }
}

@media (max-width: 480px) {
  .login-page {
    padding: 1rem;
  }
  .auth-form-panel {
    padding: 2rem 1.25rem;
  }
  .form-title {
    font-size: 1.6rem;
  }
}
</style>
