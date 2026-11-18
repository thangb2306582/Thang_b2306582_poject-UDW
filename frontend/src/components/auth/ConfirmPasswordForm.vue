<template>
  <div class="confirm-page">
    <LoadingSpinner :show="loading" />

    <!-- Ambient Subtle Glow Orbs -->
    <div class="glow-orb glow-orb--1" aria-hidden="true"></div>
    <div class="glow-orb glow-orb--2" aria-hidden="true"></div>

    <!-- Back to Login Button -->
    <router-link to="/login" class="btn-back-login" aria-label="Quay lại đăng nhập">
      <i class="fas fa-arrow-left me-2" aria-hidden="true"></i>Về đăng nhập
    </router-link>

    <!-- Centered Card -->
    <div class="confirm-card">
      <div class="card-top-accent"></div>

      <div class="card-inner">
        <!-- Brand Badge -->
        <div class="brand-row">
          <span class="brand-icon">
            <i class="fas fa-book-reader" aria-hidden="true"></i>
          </span>
          <span class="brand-title">Thư viện sách Online</span>
        </div>

        <h1 class="card-title">Xác Nhận Đổi Mật Khẩu</h1>
        <p class="card-desc">
          Nhập mã xác nhận OTP gồm 6 chữ số đã gửi đến email của bạn và thiết lập mật khẩu mới.
        </p>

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
          <button type="button" class="alert-close" @click="clearError" aria-label="Đóng thông báo">×</button>
        </div>

        <!-- Success Message Alert -->
        <div
          v-if="message"
          class="auth-alert auth-alert--success"
          role="alert"
          aria-live="polite"
        >
          <div class="alert-content">
            <i class="fas fa-check-circle alert-icon text-success" aria-hidden="true"></i>
            <div class="alert-text">{{ message }}</div>
          </div>
          <button type="button" class="alert-close text-success" @click="clearMessage" aria-label="Đóng thông báo">×</button>
        </div>

        <!-- Form -->
        <form @submit.prevent="confirmPasswordReset" class="confirm-form" novalidate>
          <!-- Email (Read-only) -->
          <div class="form-group">
            <label class="form-label">Email độc giả</label>
            <div class="input-wrapper disabled-wrapper">
              <i class="fas fa-envelope input-icon" aria-hidden="true"></i>
              <input
                type="email"
                class="form-control-custom"
                v-model="email"
                disabled
              />
            </div>
          </div>

          <!-- OTP Input -->
          <div class="form-group">
            <label for="otpCode" class="form-label">
              Mã xác nhận (OTP) <span class="text-danger" aria-hidden="true">*</span>
            </label>
            <div class="input-wrapper" :class="{ 'has-error': errors.otp }">
              <i class="fas fa-key input-icon" aria-hidden="true"></i>
              <input
                id="otpCode"
                type="text"
                class="form-control-custom"
                v-model="otp"
                placeholder="Nhập mã OTP 6 chữ số"
                required
                aria-required="true"
                @input="validateField('otp')"
              />
            </div>
            <div class="field-error" v-if="errors.otp">
              <i class="fas fa-circle-exclamation me-1" aria-hidden="true"></i>{{ errors.otp }}
            </div>
          </div>

          <!-- New Password Input -->
          <div class="form-group">
            <label for="newPassword" class="form-label">
              Mật khẩu mới <span class="text-danger" aria-hidden="true">*</span>
            </label>
            <div class="input-wrapper" :class="{ 'has-error': errors.newPassword }">
              <i class="fas fa-lock input-icon" aria-hidden="true"></i>
              <input
                id="newPassword"
                :type="showPassword ? 'text' : 'password'"
                class="form-control-custom pe-5"
                v-model="newPassword"
                placeholder="Ít nhất 5 ký tự (chữ & số)"
                required
                aria-required="true"
                @input="validateField('newPassword')"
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
            <div class="field-error" v-if="errors.newPassword">
              <i class="fas fa-circle-exclamation me-1" aria-hidden="true"></i>{{ errors.newPassword }}
            </div>
          </div>

          <!-- Confirm Password Input -->
          <div class="form-group">
            <label for="confirmPassword" class="form-label">
              Xác nhận mật khẩu mới <span class="text-danger" aria-hidden="true">*</span>
            </label>
            <div class="input-wrapper" :class="{ 'has-error': errors.confirmPassword }">
              <i class="fas fa-shield-alt input-icon" aria-hidden="true"></i>
              <input
                id="confirmPassword"
                :type="showPassword ? 'text' : 'password'"
                class="form-control-custom pe-5"
                v-model="confirmPassword"
                placeholder="Nhập lại mật khẩu mới"
                required
                aria-required="true"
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
            <div class="field-error" v-if="errors.confirmPassword">
              <i class="fas fa-circle-exclamation me-1" aria-hidden="true"></i>{{ errors.confirmPassword }}
            </div>
          </div>

          <!-- Submit Button -->
          <button
            type="submit"
            class="btn-submit-action"
            :disabled="loading"
            aria-label="Xác nhận đổi mật khẩu"
          >
            <span v-if="loading" class="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>
            <span v-else><i class="fas fa-check-circle me-2" aria-hidden="true"></i></span>
            {{ loading ? 'Đang xử lý...' : 'Xác nhận Đổi Mật Khẩu' }}
          </button>

          <div class="form-footer-links">
            <router-link to="/forgot-password" class="back-link">
              <i class="fas fa-arrow-left me-1" aria-hidden="true"></i> Chưa nhận được mã? Gửi lại OTP
            </router-link>
          </div>
        </form>
      </div>
    </div>
  </div>
</template>

<script>
import { ref, onMounted } from 'vue';
import { useRouter } from 'vue-router';
import api from '@/services/api';
import LoadingSpinner from '@/components/LoadingSpinner.vue';
import { useStore } from 'vuex';

export default {
  name: 'ConfirmPasswordForm',
  components: { LoadingSpinner },
  setup() {
    const email = ref('');
    const otp = ref('');
    const newPassword = ref('');
    const confirmPassword = ref('');
    const loading = ref(false);
    const errors = ref({});
    const error = ref('');
    const message = ref('');
    const router = useRouter();
    const store = useStore();
    const showPassword = ref(false);

    onMounted(() => {
      const savedEmail = localStorage.getItem('resetEmail');
      if (savedEmail) {
        email.value = savedEmail;
      } else {
        error.value = 'Không tìm thấy email. Vui lòng thử lại từ trang quên mật khẩu.';
      }
    });

    const validateField = (field) => {
      const newErrors = { ...errors.value };

      if (field === 'otp') {
        if (!otp.value.trim()) {
          newErrors.otp = 'Mã xác nhận là bắt buộc';
        } else {
          delete newErrors.otp;
        }
      }

      if (field === 'newPassword') {
        if (!newPassword.value.trim()) {
          newErrors.newPassword = 'Mật khẩu mới là bắt buộc';
        } else if (newPassword.value.length < 5) {
          newErrors.newPassword = 'Mật khẩu phải có ít nhất 5 ký tự';
        } else if (!/(?=.*[A-Za-z])(?=.*\d).+/.test(newPassword.value)) {
          newErrors.newPassword = 'Mật khẩu phải chứa cả chữ và số';
        } else {
          delete newErrors.newPassword;
        }
        if (confirmPassword.value && confirmPassword.value !== newPassword.value) {
          newErrors.confirmPassword = 'Mật khẩu mới và xác nhận mật khẩu phải giống nhau';
        } else if (confirmPassword.value) {
          delete newErrors.confirmPassword;
        }
      }

      if (field === 'confirmPassword') {
        if (!confirmPassword.value) {
          newErrors.confirmPassword = 'Xác nhận mật khẩu là bắt buộc';
        } else if (confirmPassword.value !== newPassword.value) {
          newErrors.confirmPassword = 'Mật khẩu mới và xác nhận mật khẩu phải giống nhau';
        } else {
          delete newErrors.confirmPassword;
        }
      }

      errors.value = newErrors;
    };

    const validateForm = () => {
      const newErrors = {};
      if (!otp.value.trim()) {
        newErrors.otp = 'Mã xác nhận là bắt buộc';
      }
      if (!newPassword.value.trim()) {
        newErrors.newPassword = 'Mật khẩu mới là bắt buộc';
      } else if (newPassword.value.length < 5) {
        newErrors.newPassword = 'Mật khẩu phải có ít nhất 5 ký tự';
      } else if (!/(?=.*[A-Za-z])(?=.*\d).+/.test(newPassword.value)) {
        newErrors.newPassword = 'Mật khẩu phải chứa cả chữ và số';
      }
      if (!confirmPassword.value) {
        newErrors.confirmPassword = 'Xác nhận mật khẩu là bắt buộc';
      } else if (confirmPassword.value !== newPassword.value) {
        newErrors.confirmPassword = 'Mật khẩu mới và xác nhận mật khẩu phải giống nhau';
      }
      errors.value = newErrors;
      return Object.keys(newErrors).length === 0;
    };

    const confirmPasswordReset = async () => {
      if (!validateForm()) {
        return;
      }

      loading.value = true;
      try {
        await api.post('/auth/reader/password/reset', {
          email: email.value,
          otp: otp.value,
          newPassword: newPassword.value,
        });
        message.value = 'Đổi mật khẩu thành công. Đang chuyển đến trang đăng nhập...';
        localStorage.removeItem('resetEmail');
        errors.value = {};
        if (store.getters['auth/isAuthenticated']) {
          await store.dispatch('auth/logout');
        }
        setTimeout(() => router.push('/login'), 2000);
      } catch (err) {
        error.value = err.response?.data?.error || 'Có lỗi xảy ra khi xác nhận mã OTP';
      } finally {
        loading.value = false;
      }
    };

    const clearError = () => { error.value = ''; };
    const clearMessage = () => { message.value = ''; };
    const togglePasswordVisibility = () => {
      showPassword.value = !showPassword.value;
    };

    return {
      email,
      otp,
      newPassword,
      confirmPassword,
      loading,
      errors,
      error,
      message,
      confirmPasswordReset,
      clearError,
      clearMessage,
      showPassword,
      togglePasswordVisibility,
      validateField,
    };
  },
};
</script>

<style scoped>
@import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap');

/* ── Container & Atmosphere ──────────────────────────────── */
.confirm-page {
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
  width: 440px;
  height: 440px;
  background: radial-gradient(circle, rgba(30, 107, 83, 0.15), transparent 70%);
  top: -80px;
  left: -60px;
}
.glow-orb--2 {
  width: 380px;
  height: 380px;
  background: radial-gradient(circle, rgba(213, 142, 86, 0.12), transparent 70%);
  bottom: -40px;
  right: -40px;
}

/* Back to Login Button */
.btn-back-login {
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
.btn-back-login:hover {
  background: #f0f7f4;
  color: var(--c-primary-dark);
  transform: translateX(-3px);
  border-color: var(--c-primary);
}

/* ── Centered Card ───────────────────────────────────────── */
.confirm-card {
  position: relative;
  z-index: 10;
  width: 100%;
  max-width: 490px;
  background: var(--c-surface);
  border-radius: 24px;
  box-shadow: 0 20px 50px -10px rgba(18, 64, 50, 0.16), 0 0 0 1px rgba(30, 107, 83, 0.08);
  overflow: hidden;
  display: flex;
  flex-direction: column;
}

.card-top-accent {
  height: 6px;
  background: linear-gradient(90deg, #1fa57a 0%, #1e6b53 100%);
}

.card-inner {
  padding: 2.2rem 2.2rem 2rem;
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
}

/* Brand Row */
.brand-row {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 1.25rem;
}
.brand-icon {
  width: 32px;
  height: 32px;
  border-radius: 10px;
  background: var(--c-primary);
  color: #ffffff;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 0.9rem;
  box-shadow: 0 4px 10px rgba(30, 107, 83, 0.25);
}
.brand-title {
  font-size: 0.88rem;
  font-weight: 800;
  letter-spacing: 0.03em;
  color: var(--c-primary);
  text-transform: uppercase;
}

.card-title {
  font-size: 1.8rem;
  font-weight: 800;
  color: var(--c-text-main);
  margin-bottom: 0.4rem;
}
.card-desc {
  font-size: 0.92rem;
  color: var(--c-text-muted);
  line-height: 1.55;
  margin-bottom: 1.5rem;
  max-width: 400px;
}

/* Form */
.confirm-form {
  width: 100%;
  display: flex;
  flex-direction: column;
  gap: 1.1rem;
  text-align: left;
}

.form-group {
  display: flex;
  flex-direction: column;
}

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
  background: #ffffff;
}
.input-wrapper.has-error {
  border-color: #ef4444;
  box-shadow: 0 0 0 3.5px rgba(239, 68, 68, 0.12);
}
.input-wrapper.disabled-wrapper {
  background: #f1f5f3;
  opacity: 0.85;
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
  color: #9cb1a6;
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

/* ── Submit Button ───────────────────────────────────────── */
.btn-submit-action {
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
.btn-submit-action:hover:not(:disabled) {
  transform: translateY(-2px);
  box-shadow: 0 8px 22px rgba(20, 73, 57, 0.4);
}
.btn-submit-action:active:not(:disabled) {
  transform: translateY(0);
}
.btn-submit-action:disabled {
  opacity: 0.7;
  cursor: not-allowed;
}

/* ── Footer Links ────────────────────────────────────────── */
.form-footer-links {
  margin-top: 1.25rem;
  text-align: center;
}

.back-link {
  font-size: 0.88rem;
  color: var(--c-primary);
  font-weight: 700;
  text-decoration: none;
  display: inline-flex;
  align-items: center;
  transition: color var(--trans);
}
.back-link:hover {
  color: var(--c-primary-dark);
  text-decoration: underline;
}

/* ── Alerts ──────────────────────────────────────────────── */
.auth-alert {
  width: 100%;
  padding: 0.8rem 1rem;
  border-radius: 11px;
  margin-bottom: 1.2rem;
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 0.75rem;
  text-align: left;
}
.auth-alert--danger {
  background: #fef2f2;
  border: 1px solid #fecaca;
  color: #991b1b;
}
.auth-alert--success {
  background: #f0fdf4;
  border: 1px solid #bbf7d0;
  color: #166534;
}
.alert-content {
  display: flex;
  align-items: flex-start;
  gap: 0.65rem;
}
.alert-icon {
  margin-top: 2px;
}
.alert-text {
  font-size: 0.86rem;
  line-height: 1.45;
}
.alert-close {
  background: none;
  border: none;
  font-size: 1.25rem;
  line-height: 1;
  cursor: pointer;
  padding: 0;
}

/* ── Responsive Queries ──────────────────────────────────── */
@media (max-width: 540px) {
  .confirm-card {
    border-radius: 20px;
  }
  .card-inner {
    padding: 1.8rem 1.4rem;
  }
  .card-title {
    font-size: 1.55rem;
  }
  .btn-back-login {
    top: 1rem;
    left: 1rem;
  }
}
</style>
