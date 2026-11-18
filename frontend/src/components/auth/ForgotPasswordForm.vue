<template>
  <div class="forgot-page">
    <LoadingSpinner :show="loading" />

    <!-- Ambient Subtle Glow Orbs -->
    <div class="glow-orb glow-orb--1" aria-hidden="true"></div>
    <div class="glow-orb glow-orb--2" aria-hidden="true"></div>

    <!-- Back to Login Button -->
    <router-link to="/login" class="btn-back-login" aria-label="Quay lại đăng nhập">
      <i class="fas fa-arrow-left me-2" aria-hidden="true"></i>Về đăng nhập
    </router-link>

    <!-- Centered Card -->
    <div class="forgot-card">
      <div class="card-top-accent"></div>

      <div class="card-inner">
        <!-- Brand Badge -->
        <div class="brand-row">
          <span class="brand-icon">
            <i class="fas fa-book-reader" aria-hidden="true"></i>
          </span>
          <span class="brand-title">Thư viện sách Online</span>
        </div>

        <!-- Titles (Key icon removed as requested) -->
        <h1 class="card-title">Quên mật khẩu?</h1>
        <p class="card-desc">
          Đừng lo lắng! Vui lòng nhập địa chỉ email độc giả đã đăng ký, hệ thống sẽ gửi mã xác thực OTP giúp bạn tạo lại mật khẩu mới.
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
        <form @submit.prevent="requestPasswordReset" class="forgot-form" novalidate>
          <div class="form-group">
            <label for="resetEmail" class="form-label">
              Địa chỉ Email độc giả <span class="text-danger" aria-hidden="true">*</span>
            </label>
            <div class="input-wrapper" :class="{ 'has-error': errors.email }">
              <i class="fas fa-envelope input-icon" aria-hidden="true"></i>
              <input
                id="resetEmail"
                type="email"
                class="form-control-custom"
                v-model="email"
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

          <button
            type="submit"
            class="btn-submit-action"
            :disabled="loading"
            aria-label="Xác nhận gửi mã OTP"
          >
            <span v-if="loading" class="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>
            <span v-else><i class="fas fa-paper-plane me-2" aria-hidden="true"></i></span>
            {{ loading ? 'Đang gửi mã...' : 'Gửi mã xác nhận OTP' }}
          </button>

          <div class="form-footer-links">
            <router-link to="/login" class="back-login-link">
              <i class="fas fa-arrow-left me-1" aria-hidden="true"></i> Nhớ lại mật khẩu? Đăng nhập ngay
            </router-link>

            <div class="security-badge">
              <i class="fas fa-shield-alt text-success me-1" aria-hidden="true"></i>
              <span>Mã xác thực OTP có hiệu lực trong 10 phút</span>
            </div>
          </div>
        </form>
      </div>
    </div>
  </div>
</template>

<script>
import { ref } from 'vue';
import { useRouter } from 'vue-router';
import api from '@/services/api';
import LoadingSpinner from '@/components/LoadingSpinner.vue';

export default {
  name: 'ForgotPasswordForm',
  components: { LoadingSpinner },
  setup() {
    const email = ref('');
    const loading = ref(false);
    const errors = ref({});
    const error = ref('');
    const message = ref('');
    const router = useRouter();

    const validateField = (field) => {
      const newErrors = { ...errors.value };

      if (field === 'email') {
        if (!email.value.trim()) {
          newErrors.email = 'Email là bắt buộc';
        } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.value)) {
          newErrors.email = 'Email không hợp lệ';
        } else {
          delete newErrors.email;
        }
      }

      errors.value = newErrors;
    };

    const validateForm = () => {
      const newErrors = {};
      if (!email.value.trim()) {
        newErrors.email = 'Email là bắt buộc';
      } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.value)) {
        newErrors.email = 'Email không hợp lệ';
      }
      errors.value = newErrors;
      return Object.keys(newErrors).length === 0;
    };

    const requestPasswordReset = async () => {
      if (!validateForm()) {
        return;
      }

      loading.value = true;
      try {
        await api.post('/auth/reader/password/request-reset', { email: email.value });
        localStorage.setItem('resetEmail', email.value);
        message.value = 'Email xác nhận đã được gửi. Vui lòng kiểm tra hộp thư.';
        errors.value = {};
        setTimeout(() => router.push('/auth/reader/password/reset'), 2000);
      } catch (err) {
        error.value = err.response?.data?.error || 'Có lỗi xảy ra khi gửi yêu cầu';
        if (err.response?.data?.errors) {
          errors.value = err.response.data.errors;
        }
        console.error('Lỗi yêu cầu đặt lại mật khẩu:', err.response?.data || err.message);
      } finally {
        loading.value = false;
      }
    };

    const clearError = () => { error.value = ''; };
    const clearMessage = () => { message.value = ''; };

    return {
      email,
      loading,
      errors,
      error,
      message,
      requestPasswordReset,
      clearError,
      clearMessage,
      validateField
    };
  }
};
</script>

<style scoped>
@import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap');

/* ── Container & Atmosphere ──────────────────────────────── */
.forgot-page {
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
.forgot-card {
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
  font-size: 1.85rem;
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
.forgot-form {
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
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
  align-items: center;
}

.back-login-link {
  font-size: 0.88rem;
  color: var(--c-primary);
  font-weight: 700;
  text-decoration: none;
  display: inline-flex;
  align-items: center;
  transition: color var(--trans);
}
.back-login-link:hover {
  color: var(--c-primary-dark);
  text-decoration: underline;
}

.security-badge {
  padding: 0.45rem 0.85rem;
  background: #f4faf7;
  border: 1px solid rgba(30, 107, 83, 0.12);
  border-radius: 8px;
  font-size: 0.78rem;
  color: var(--c-text-muted);
  display: inline-flex;
  align-items: center;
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
  .forgot-card {
    border-radius: 20px;
  }
  .card-inner {
    padding: 1.8rem 1.4rem;
  }
  .card-title {
    font-size: 1.6rem;
  }
  .btn-back-login {
    top: 1rem;
    left: 1rem;
  }
}
</style>
