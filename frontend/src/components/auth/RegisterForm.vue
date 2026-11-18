<template>
  <div class="register-page">
    <LoadingSpinner :show="loading" />

    <!-- Ambient Subtle Glow Orbs -->
    <div class="glow-orb glow-orb--1" aria-hidden="true"></div>
    <div class="glow-orb glow-orb--2" aria-hidden="true"></div>

    <!-- Back to Home Link -->
    <router-link to="/" class="btn-back-home" aria-label="Quay về trang chủ">
      <i class="fas fa-arrow-left me-2" aria-hidden="true"></i>Về trang chủ
    </router-link>

    <!-- Main Register Card Container -->
    <div class="register-card">
      <!-- Left Panel: Hero Showcase -->
      <div class="auth-showcase">
        <div class="showcase-content">
          <!-- Brand Badge -->
          <div class="brand-badge">
            <div class="brand-icon">
              <i class="fas fa-book-reader" aria-hidden="true"></i>
            </div>
            <div class="brand-info">
              <span class="brand-sub">HỆ THỐNG QUẢN LÝ</span>
              <span class="brand-name">THƯ VIỆN SÁCH ONLINE</span>
            </div>
          </div>

          <!-- Hero Headline -->
          <div class="showcase-hero">
            <h2 class="showcase-title">
              Gia nhập cộng đồng <br />
              <span class="text-gradient">độc giả thông thái</span>
            </h2>
            <p class="showcase-desc">
              Đăng ký tài khoản độc giả hoàn toàn miễn phí để tra cứu, lưu trữ sách yêu thích và mượn sách trực tuyến nhanh chóng.
            </p>
          </div>

          <!-- Feature Highlights -->
          <div class="feature-pills">
            <div class="feature-item">
              <div class="feature-icon"><i class="fas fa-book-open" aria-hidden="true"></i></div>
              <div class="feature-text">
                <strong>Kho sách không giới hạn</strong>
                <span>Tiếp cận 12,000+ giáo trình & sách chọn lọc</span>
              </div>
            </div>

            <div class="feature-item">
              <div class="feature-icon"><i class="fas fa-bolt" aria-hidden="true"></i></div>
              <div class="feature-text">
                <strong>Mượn sách 1 chạm</strong>
                <span>Đặt trước trực tuyến, nhận sách nhanh tại quầy</span>
              </div>
            </div>

            <div class="feature-item">
              <div class="feature-icon"><i class="fas fa-gift" aria-hidden="true"></i></div>
              <div class="feature-text">
                <strong>Hoàn toàn miễn phí</strong>
                <span>Phục vụ học tập, nghiên cứu và đọc giải trí</span>
              </div>
            </div>
          </div>

          <!-- Footer Status Badge -->
          <div class="showcase-footer">
            <div class="footer-badge">
              <span class="status-dot"></span>
              Đăng ký tài khoản độc giả trực tuyến 24/7
            </div>
          </div>
        </div>
      </div>

      <!-- Right Panel: Form Section -->
      <div class="auth-form-panel">
        <div class="form-panel-header">
          <div class="mobile-brand d-lg-none mb-3">
            <i class="fas fa-book-reader me-2 text-primary" aria-hidden="true"></i>
            <strong>THƯ VIỆN SÁCH ONLINE</strong>
          </div>
          <h1 class="form-title">Đăng ký tài khoản độc giả</h1>
          <p class="form-subtitle">Điền thông tin bên dưới để tạo thẻ thư viện điện tử của bạn</p>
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
            <div class="alert-text">{{ error }}</div>
          </div>
          <button type="button" class="alert-close" @click="clearError" aria-label="Đóng thông báo lỗi">×</button>
        </div>

        <!-- Form 2-Column Grid -->
        <form @submit.prevent="handleSubmit" novalidate class="register-grid">
          <!-- Họ và tên (Full Width) -->
          <div class="form-group grid-col-12">
            <label for="fullName" class="form-label">
              Họ và tên <span class="text-danger" aria-hidden="true">*</span>
            </label>
            <div class="input-wrapper" :class="{ 'has-error': errors.fullName }">
              <i class="fas fa-user input-icon" aria-hidden="true"></i>
              <input
                id="fullName"
                type="text"
                class="form-control-custom"
                v-model="formData.fullName"
                placeholder="Nguyễn Văn A"
                required
                aria-required="true"
                :aria-invalid="errors.fullName ? 'true' : 'false'"
                aria-describedby="fullName-error"
                @input="validateField('fullName')"
              />
            </div>
            <div id="fullName-error" class="field-error" v-if="errors.fullName">
              <i class="fas fa-circle-exclamation me-1" aria-hidden="true"></i>{{ errors.fullName }}
            </div>
          </div>

          <!-- Ngày sinh (Half Width) -->
          <div class="form-group grid-col-6">
            <label for="ngaySinh" class="form-label">
              Ngày sinh <span class="text-danger" aria-hidden="true">*</span>
            </label>
            <div class="input-wrapper" :class="{ 'has-error': errors.ngaySinh }">
              <i class="fas fa-calendar-alt input-icon" aria-hidden="true"></i>
              <input
                id="ngaySinh"
                type="date"
                class="form-control-custom"
                v-model="formData.ngaySinh"
                required
                aria-required="true"
                :aria-invalid="errors.ngaySinh ? 'true' : 'false'"
                aria-describedby="ngaySinh-error"
                @input="validateField('ngaySinh')"
              />
            </div>
            <div id="ngaySinh-error" class="field-error" v-if="errors.ngaySinh">
              <i class="fas fa-circle-exclamation me-1" aria-hidden="true"></i>{{ errors.ngaySinh }}
            </div>
          </div>

          <!-- Giới tính (Half Width) -->
          <div class="form-group grid-col-6">
            <label for="phai" class="form-label">
              Giới tính <span class="text-danger" aria-hidden="true">*</span>
            </label>
            <div class="input-wrapper" :class="{ 'has-error': errors.phai }">
              <i class="fas fa-venus-mars input-icon" aria-hidden="true"></i>
              <select
                id="phai"
                class="form-control-custom form-select-custom"
                v-model="formData.phai"
                required
                aria-required="true"
                :aria-invalid="errors.phai ? 'true' : 'false'"
                aria-describedby="phai-error"
                @change="validateField('phai')"
              >
                <option value="Nam">Nam</option>
                <option value="Nữ">Nữ</option>
              </select>
            </div>
            <div id="phai-error" class="field-error" v-if="errors.phai">
              <i class="fas fa-circle-exclamation me-1" aria-hidden="true"></i>{{ errors.phai }}
            </div>
          </div>

          <!-- Số điện thoại (Half Width) -->
          <div class="form-group grid-col-6">
            <label for="dienThoai" class="form-label">
              Số điện thoại <span class="text-danger" aria-hidden="true">*</span>
            </label>
            <div class="input-wrapper" :class="{ 'has-error': errors.dienThoai }">
              <i class="fas fa-phone input-icon" aria-hidden="true"></i>
              <input
                id="dienThoai"
                type="tel"
                class="form-control-custom"
                v-model="formData.dienThoai"
                placeholder="09xxxxxxxx"
                required
                aria-required="true"
                :aria-invalid="errors.dienThoai ? 'true' : 'false'"
                aria-describedby="dienThoai-error"
                @input="validateField('dienThoai')"
              />
            </div>
            <div id="dienThoai-error" class="field-error" v-if="errors.dienThoai">
              <i class="fas fa-circle-exclamation me-1" aria-hidden="true"></i>{{ errors.dienThoai }}
            </div>
          </div>

          <!-- Email (Half Width) -->
          <div class="form-group grid-col-6">
            <label for="email" class="form-label">
              Địa chỉ Email <span class="text-danger" aria-hidden="true">*</span>
            </label>
            <div class="input-wrapper" :class="{ 'has-error': errors.email }">
              <i class="fas fa-envelope input-icon" aria-hidden="true"></i>
              <input
                id="email"
                type="email"
                class="form-control-custom"
                v-model="formData.email"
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

          <!-- Địa chỉ (Full Width) -->
          <div class="form-group grid-col-12">
            <label for="diaChi" class="form-label">
              Địa chỉ cư trú <span class="text-danger" aria-hidden="true">*</span>
            </label>
            <div class="input-wrapper" :class="{ 'has-error': errors.diaChi }">
              <i class="fas fa-map-marker-alt input-icon" aria-hidden="true"></i>
              <input
                id="diaChi"
                type="text"
                class="form-control-custom"
                v-model="formData.diaChi"
                placeholder="Số nhà, đường, phường/xã, quận/huyện"
                required
                aria-required="true"
                :aria-invalid="errors.diaChi ? 'true' : 'false'"
                aria-describedby="diaChi-error"
                @input="validateField('diaChi')"
              />
            </div>
            <div id="diaChi-error" class="field-error" v-if="errors.diaChi">
              <i class="fas fa-circle-exclamation me-1" aria-hidden="true"></i>{{ errors.diaChi }}
            </div>
          </div>

          <!-- Mật khẩu (Half Width) -->
          <div class="form-group grid-col-6">
            <label for="password" class="form-label">
              Mật khẩu <span class="text-danger" aria-hidden="true">*</span>
            </label>
            <div class="input-wrapper" :class="{ 'has-error': errors.password }">
              <i class="fas fa-lock input-icon" aria-hidden="true"></i>
              <input
                id="password"
                :type="showPassword ? 'text' : 'password'"
                class="form-control-custom pe-5"
                v-model="formData.password"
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

          <!-- Xác nhận mật khẩu (Half Width) -->
          <div class="form-group grid-col-6">
            <label for="confirmPassword" class="form-label">
              Xác nhận mật khẩu <span class="text-danger" aria-hidden="true">*</span>
            </label>
            <div class="input-wrapper" :class="{ 'has-error': errors.confirmPassword }">
              <i class="fas fa-shield-alt input-icon" aria-hidden="true"></i>
              <input
                id="confirmPassword"
                :type="showPassword ? 'text' : 'password'"
                class="form-control-custom pe-5"
                v-model="formData.confirmPassword"
                placeholder="••••••••"
                required
                aria-required="true"
                :aria-invalid="errors.confirmPassword ? 'true' : 'false'"
                aria-describedby="confirmPassword-error"
                @input="validateField('confirmPassword')"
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
            <div id="confirmPassword-error" class="field-error" v-if="errors.confirmPassword">
              <i class="fas fa-circle-exclamation me-1" aria-hidden="true"></i>{{ errors.confirmPassword }}
            </div>
          </div>

          <!-- Nút Xác nhận Đăng ký (Full Width) -->
          <div class="grid-col-12 mt-2">
            <button
              type="submit"
              class="btn-submit-register"
              :disabled="loading"
              aria-label="Xác nhận đăng ký"
            >
              <span v-if="loading" class="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>
              <span v-if="!loading"><i class="fas fa-arrow-right me-2" aria-hidden="true"></i></span>
              {{ loading ? 'Đang xử lý...' : 'Đăng ký tài khoản độc giả' }}
            </button>
          </div>

          <!-- Google Auth Divider & Button (Grid Col 12) -->
          <div class="auth-divider grid-col-12">
            <span>hoặc đăng ký nhanh bằng tài khoản</span>
          </div>

          <div class="grid-col-12">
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
              <span>Đăng ký với Google</span>
            </button>
          </div>
        </form>

        <!-- Footer / Login Link -->
        <div class="form-panel-footer">
          <p class="login-hint">
            Đã có tài khoản độc giả?
            <router-link to="/login" class="link-login">
              Đăng nhập ngay <i class="fas fa-arrow-right ms-1" aria-hidden="true"></i>
            </router-link>
          </p>
        </div>
      </div>
    </div>

    <!-- Google OAuth Authorization Modal -->
    <GoogleAuthModal :show="showGoogleModal" initialMode="register" @close="showGoogleModal = false" />
  </div>
</template>

<script>
import { ref, computed } from 'vue';
import { useStore } from 'vuex';
import { useRouter } from 'vue-router';
import LoadingSpinner from '@/components/LoadingSpinner.vue';
import GoogleAuthModal from '@/components/auth/GoogleAuthModal.vue';
import { showError, showSuccess } from '@/utils/notifications';

export default {
  name: 'RegisterForm',
  components: { LoadingSpinner, GoogleAuthModal },
  setup() {
    const store = useStore();
    const router = useRouter();
    const showGoogleModal = ref(false);
    const formData = ref({
      fullName: '',
      ngaySinh: '',
      phai: 'Nam',
      diaChi: '',
      dienThoai: '',
      email: '',
      password: '',
      confirmPassword: ''
    });
    const errors = ref({});
    const loading = computed(() => store.state.auth.loading);
    const error = computed(() => store.state.auth.error);
    const showPassword = ref(false);

    const validateField = (field) => {
      const newErrors = { ...errors.value };

      if (field === 'fullName') {
        if (!formData.value.fullName.trim()) newErrors.fullName = 'Họ và tên là bắt buộc';
        else delete newErrors.fullName;
      }

      if (field === 'ngaySinh') {
        if (!formData.value.ngaySinh) {
          newErrors.ngaySinh = 'Ngày sinh là bắt buộc';
        } else {
          delete newErrors.ngaySinh;
        }
      }

      if (field === 'phai') {
        if (!formData.value.phai) {
          newErrors.phai = 'Giới tính là bắt buộc';
        } else {
          delete newErrors.phai;
        }
      }

      if (field === 'diaChi') {
        if (!formData.value.diaChi) {
          newErrors.diaChi = 'Địa chỉ là bắt buộc';
        } else {
          delete newErrors.diaChi;
        }
      }

      if (field === 'dienThoai') {
        if (!formData.value.dienThoai) {
          newErrors.dienThoai = 'Số điện thoại là bắt buộc';
        } else if (!/^[0][0-9]{9}$/.test(formData.value.dienThoai)) {
          newErrors.dienThoai = 'Số điện thoại phải bắt đầu bằng 0 và có đúng 10 chữ số';
        } else {
          delete newErrors.dienThoai;
        }
      }

      if (field === 'email') {
        if (!formData.value.email) {
          newErrors.email = 'Email là bắt buộc';
        } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.value.email)) {
          newErrors.email = 'Email không hợp lệ';
        } else {
          delete newErrors.email;
        }
      }

      if (field === 'password') {
        if (!formData.value.password) {
          newErrors.password = 'Mật khẩu là bắt buộc';
        } else if (formData.value.password.length < 5) {
          newErrors.password = 'Mật khẩu phải có ít nhất 5 ký tự';
        } else if (!/(?=.*[A-Za-z])(?=.*\d).+/.test(formData.value.password)) {
          newErrors.password = 'Mật khẩu phải chứa cả chữ và số';
        } else {
          delete newErrors.password;
        }

        if (formData.value.confirmPassword && formData.value.confirmPassword !== formData.value.password) {
          newErrors.confirmPassword = 'Mật khẩu và xác nhận mật khẩu phải khớp';
        } else if (formData.value.confirmPassword) {
          delete newErrors.confirmPassword;
        }
      }

      if (field === 'confirmPassword') {
        if (!formData.value.confirmPassword) {
          newErrors.confirmPassword = 'Xác nhận mật khẩu là bắt buộc';
        } else if (formData.value.confirmPassword !== formData.value.password) {
          newErrors.confirmPassword = 'Mật khẩu và xác nhận mật khẩu phải khớp';
        } else {
          delete newErrors.confirmPassword;
        }
      }

      errors.value = newErrors;
    };

    const validateForm = () => {
      const newErrors = {};
      if (!formData.value.fullName.trim()) newErrors.fullName = 'Họ và tên là bắt buộc';
      if (!formData.value.ngaySinh) {
        newErrors.ngaySinh = 'Ngày sinh là bắt buộc';
      }
      if (!formData.value.phai) {
        newErrors.phai = 'Giới tính là bắt buộc';
      }
      if (!formData.value.diaChi) {
        newErrors.diaChi = 'Địa chỉ là bắt buộc';
      }
      if (!formData.value.dienThoai) {
        newErrors.dienThoai = 'Số điện thoại là bắt buộc';
      } else if (!/^[0][0-9]{9}$/.test(formData.value.dienThoai)) {
        newErrors.dienThoai = 'Số điện thoại phải bắt đầu bằng 0 và có đúng 10 chữ số';
      }
      if (!formData.value.email) {
        newErrors.email = 'Email là bắt buộc';
      } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.value.email)) {
        newErrors.email = 'Email không hợp lệ';
      }
      if (!formData.value.password) {
        newErrors.password = 'Mật khẩu là bắt buộc';
      } else if (formData.value.password.length < 5) {
        newErrors.password = 'Mật khẩu phải có ít nhất 5 ký tự';
      } else if (!/(?=.*[A-Za-z])(?=.*\d).+/.test(formData.value.password)) {
        newErrors.password = 'Mật khẩu phải chứa cả chữ và số';
      }
      if (!formData.value.confirmPassword) {
        newErrors.confirmPassword = 'Xác nhận mật khẩu là bắt buộc';
      } else if (formData.value.confirmPassword !== formData.value.password) {
        newErrors.confirmPassword = 'Mật khẩu và xác nhận mật khẩu phải khớp';
      }
      errors.value = newErrors;
      return Object.keys(newErrors).length === 0;
    };

    const handleSubmit = async () => {
      if (!validateForm()) {
        return;
      }

      const payload = {
        fullName: formData.value.fullName.trim(),
        ngaySinh: formData.value.ngaySinh,
        phai: formData.value.phai,
        diaChi: formData.value.diaChi,
        dienThoai: formData.value.dienThoai,
        email: formData.value.email,
        password: formData.value.password
      };

      try {
        await store.dispatch('auth/registerReader', payload);
        showSuccess('Đăng ký thành công');
        errors.value = {};
        router.push('/reader');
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
      formData,
      loading,
      error,
      errors,
      showPassword,
      showGoogleModal,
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
.register-page {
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

/* ── Main Register Card ──────────────────────────────────── */
.register-card {
  position: relative;
  z-index: 10;
  display: flex;
  width: 100%;
  max-width: 1060px;
  min-height: 640px;
  background: var(--c-surface);
  border-radius: 24px;
  box-shadow: 0 20px 50px -10px rgba(18, 64, 50, 0.16), 0 0 0 1px rgba(30, 107, 83, 0.08);
  overflow: hidden;
}

/* ── Left Panel: Hero Showcase ───────────────────────────── */
.auth-showcase {
  flex: 0.95;
  background: linear-gradient(145deg, #134e3f 0%, #0d352b 100%);
  color: #ffffff;
  padding: 3rem 2.25rem;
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
  margin: 1.5rem 0;
}
.showcase-title {
  font-size: 1.85rem;
  font-weight: 800;
  line-height: 1.3;
  color: #ffffff;
  margin-bottom: 0.75rem;
}
.text-gradient {
  color: #5eead4;
}
.showcase-desc {
  color: #c0ded3;
  font-size: 0.9rem;
  line-height: 1.6;
  margin: 0;
}

.feature-pills {
  display: flex;
  flex-direction: column;
  gap: 0.8rem;
  margin-bottom: 1.5rem;
}
.feature-item {
  display: flex;
  align-items: center;
  gap: 0.85rem;
  padding: 0.7rem 0.95rem;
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
  font-size: 0.86rem;
  color: #ffffff;
  font-weight: 700;
}
.feature-text span {
  font-size: 0.75rem;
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
  flex: 1.35;
  background: var(--c-surface);
  padding: 2.4rem 2.6rem;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
}

.form-panel-header {
  margin-bottom: 1.25rem;
}
.form-title {
  font-size: 1.75rem;
  font-weight: 800;
  color: var(--c-text-main);
  margin: 0 0 0.3rem;
}
.form-subtitle {
  color: var(--c-text-muted);
  font-size: 0.9rem;
  margin: 0;
}

/* ── 2-Column Register Grid ──────────────────────────────── */
.register-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 0.75rem 0.95rem;
}

.grid-col-12 {
  grid-column: span 2;
}

.grid-col-6 {
  grid-column: span 1;
}

.form-group {
  display: flex;
  flex-direction: column;
}

.form-label {
  font-size: 0.84rem;
  font-weight: 700;
  color: #1e3a2f;
  margin-bottom: 0.3rem;
}

.input-wrapper {
  position: relative;
  display: flex;
  align-items: center;
  border: 1.5px solid var(--c-border);
  border-radius: 11px;
  background: #fdfdfd;
  transition: all var(--trans);
}
.input-wrapper:hover {
  border-color: #b5c7be;
}
.input-wrapper:focus-within {
  border-color: var(--c-primary);
  box-shadow: 0 0 0 3px rgba(30, 107, 83, 0.12);
  background: #ffffff;
}
.input-wrapper.has-error {
  border-color: #ef4444;
  box-shadow: 0 0 0 3px rgba(239, 68, 68, 0.12);
}

.input-icon {
  position: absolute;
  left: 1rem;
  color: #7b9489;
  font-size: 0.9rem;
  pointer-events: none;
  transition: color var(--trans);
}
.input-wrapper:focus-within .input-icon {
  color: var(--c-primary);
}

.form-control-custom {
  width: 100%;
  padding: 0.68rem 1rem 0.68rem 2.6rem;
  border: none;
  background: transparent;
  outline: none;
  font-family: var(--font-body);
  font-size: 0.92rem;
  color: var(--c-text-main);
}
.form-control-custom::placeholder {
  color: #9cb1a6;
  font-size: 0.88rem;
}

.form-select-custom {
  cursor: pointer;
}

.btn-toggle-pw {
  position: absolute;
  right: 0.8rem;
  background: none;
  border: none;
  color: #7b9489;
  cursor: pointer;
  padding: 0.35rem;
  font-size: 0.9rem;
  transition: color var(--trans);
}
.btn-toggle-pw:hover {
  color: var(--c-primary);
}

.field-error {
  font-size: 0.78rem;
  color: #dc2626;
  margin-top: 0.25rem;
  display: flex;
  align-items: center;
}

/* ── Error Alert ─────────────────────────────────────────── */
.auth-alert {
  padding: 0.75rem 1rem;
  border-radius: 11px;
  margin-bottom: 1rem;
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
  font-size: 0.85rem;
  line-height: 1.4;
}
.alert-close {
  background: none;
  border: none;
  color: #991b1b;
  font-size: 1.25rem;
  line-height: 1;
  cursor: pointer;
}

/* ── Submit Button ───────────────────────────────────────── */
.btn-submit-register {
  width: 100%;
  padding: 0.82rem;
  border-radius: 11px;
  border: none;
  background: linear-gradient(135deg, #1fa57a 0%, #1e6b53 100%);
  color: #ffffff;
  font-family: var(--font-body);
  font-size: 0.96rem;
  font-weight: 700;
  cursor: pointer;
  box-shadow: 0 6px 18px rgba(31, 165, 122, 0.35);
  transition: all var(--trans);
  display: flex;
  align-items: center;
  justify-content: center;
}
.btn-submit-register:hover:not(:disabled) {
  transform: translateY(-2px);
  box-shadow: 0 8px 22px rgba(20, 73, 57, 0.4);
}
.btn-submit-register:active:not(:disabled) {
  transform: translateY(0);
}
.btn-submit-register:disabled {
  opacity: 0.7;
  cursor: not-allowed;
}

/* ── Panel Footer ────────────────────────────────────────── */
.form-panel-footer {
  margin-top: 1.25rem;
  text-align: center;
  padding-top: 1rem;
  border-top: 1px solid #eef2ef;
}
.login-hint {
  font-size: 0.9rem;
  color: var(--c-text-muted);
  margin: 0;
}
.link-login {
  color: var(--c-primary);
  font-weight: 700;
  text-decoration: none;
  display: inline-flex;
  align-items: center;
  margin-left: 0.25rem;
  transition: all var(--trans);
}
.link-login:hover {
  color: var(--c-primary-dark);
  text-decoration: underline;
  transform: translateX(2px);
}

/* ── Google Auth Divider & Button ────────────────────────── */
.auth-divider {
  display: flex;
  align-items: center;
  text-align: center;
  margin: 0.9rem 0 0.4rem;
}
.auth-divider::before,
.auth-divider::after {
  content: '';
  flex: 1;
  border-bottom: 1px solid #eef2ef;
}
.auth-divider span {
  padding: 0 0.8rem;
  font-size: 0.76rem;
  color: var(--c-text-muted);
  letter-spacing: 0.04em;
  font-weight: 600;
}

.btn-google-auth {
  width: 100%;
  padding: 0.7rem 1rem;
  border-radius: 11px;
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
select:focus-visible,
a:focus-visible {
  outline: 2px solid var(--c-primary);
  outline-offset: 2px;
}

/* ── Responsive Queries ──────────────────────────────────── */
@media (max-width: 960px) {
  .register-card {
    flex-direction: column;
    max-width: 540px;
    border-radius: 20px;
  }
  .auth-showcase {
    display: none;
  }
  .auth-form-panel {
    padding: 2.2rem 1.6rem;
  }
  .btn-back-home {
    top: 1rem;
    left: 1rem;
  }
}

@media (max-width: 580px) {
  .register-grid {
    grid-template-columns: 1fr;
  }
  .grid-col-6 {
    grid-column: span 1;
  }
  .grid-col-12 {
    grid-column: span 1;
  }
  .register-page {
    padding: 1rem 0.5rem;
  }
  .auth-form-panel {
    padding: 1.8rem 1.1rem;
  }
  .form-title {
    font-size: 1.5rem;
  }
}
</style>
