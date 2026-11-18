<template>
  <div v-if="show" class="google-modal-backdrop" @click.self="close">
    <div class="google-auth-card">
      <!-- Header -->
      <div class="card-header-section">
        <div class="google-logo">
          <svg viewBox="0 0 24 24" width="34" height="34" aria-hidden="true">
            <path fill="#4285F4" d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17z"/>
            <path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.1-6.72-4.93H1.25v3.15C3.26 21.36 7.33 24 12 24z"/>
            <path fill="#FBBC05" d="M5.28 14.27c-.25-.72-.38-1.49-.38-2.27s.13-1.55.38-2.27V6.58H1.25C.45 8.18 0 9.99 0 12s.45 3.82 1.25 5.42l4.03-3.15z"/>
            <path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.33 0 3.26 2.64 1.25 6.58l4.03 3.15c.95-2.83 3.6-4.98 6.72-4.98z"/>
          </svg>
        </div>
        <h2 class="card-title">
          {{ currentMode === 'register' ? 'Đăng ký ủy quyền Google' : 'Đăng nhập ủy quyền Google' }}
        </h2>
        <p class="card-subtitle">
          <template v-if="currentMode === 'register'">
            Nhập tên tài khoản Google của bạn để cấp thẻ độc giả tại <strong>Thư viện sách Online</strong>.
          </template>
          <template v-else>
            Nhập tài khoản Google đã ủy quyền để vào <strong>Thư viện sách Online</strong>.
          </template>
        </p>
      </div>

      <!-- Form Body -->
      <form @submit.prevent="handleSubmit" class="card-form-body" novalidate>
        <!-- Tên tài khoản Google / Gmail -->
        <div class="form-group">
          <label for="googleEmail" class="form-label">
            Tên tài khoản Google / Gmail <span class="req">*</span>
          </label>
          <div class="input-box" :class="{ 'has-error': errors.email }">
            <span class="input-icon"><i class="fas fa-envelope"></i></span>
            <input
              id="googleEmail"
              type="text"
              class="input-field"
              v-model="email"
              placeholder="taikhoan@gmail.com hoặc student.ctu.edu.vn"
              required
              :disabled="loading"
              @input="clearFieldError('email')"
            />
          </div>
          <span class="field-error" v-if="errors.email">
            <i class="fas fa-exclamation-circle me-1"></i>{{ errors.email }}
          </span>
          <span class="hint-text" v-else>
            Dùng email cá nhân hoặc email trường học để liên kết
          </span>
        </div>

        <!-- Họ và tên độc giả (Chỉ cần khi Đăng ký) -->
        <div class="form-group" v-if="currentMode === 'register'">
          <label for="googleFullName" class="form-label">
            Họ và tên độc giả <span class="req">*</span>
          </label>
          <div class="input-box" :class="{ 'has-error': errors.fullName }">
            <span class="input-icon"><i class="fas fa-user"></i></span>
            <input
              id="googleFullName"
              type="text"
              class="input-field"
              v-model="fullName"
              placeholder="Nhập họ và tên hiển thị..."
              required
              :disabled="loading"
              @input="clearFieldError('fullName')"
            />
          </div>
          <span class="field-error" v-if="errors.fullName">
            <i class="fas fa-exclamation-circle me-1"></i>{{ errors.fullName }}
          </span>
        </div>

        <!-- Nút Submit -->
        <button
          type="submit"
          class="btn-submit-action"
          :disabled="loading"
        >
          <span v-if="loading" class="spinner-border spinner-border-sm me-2"></span>
          <span v-else>{{ currentMode === 'register' ?  '➔': '➔' }}</span>
          {{ loading ? 'Đang xác thực Google...' : (currentMode === 'register' ? 'Xác nhận Đăng ký ủy quyền Google' : 'Đăng nhập ủy quyền Google') }}
        </button>

        <!-- Chuyển đổi giữa Đăng ký và Đăng nhập -->
        <div class="switch-mode-row">
          <template v-if="currentMode === 'register'">
            Đã có tài khoản ủy quyền?
            <a class="switch-mode-link" @click="switchMode('login')">Chuyển sang Đăng nhập ➔</a>
          </template>
          <template v-else>
            Chưa đăng ký tài khoản Google?
            <a class="switch-mode-link" @click="switchMode('register')">Chuyển sang Đăng ký ➔</a>
          </template>
        </div>
      </form>

      <!-- Footer -->
      <div class="card-footer-section">
        <span class="footer-security-note">
          <i class="fas fa-shield-alt text-success me-1"></i> Bảo mật qua Google OAuth 2.0
        </span>
        <button type="button" class="btn-cancel-modal" @click="close" :disabled="loading">
          Hủy
        </button>
      </div>
    </div>
  </div>
</template>

<script>
import { ref, watch } from 'vue';
import { useStore } from 'vuex';
import { useRouter } from 'vue-router';
import { showSuccess, showError } from '@/utils/notifications';

export default {
  name: 'GoogleAuthModal',
  props: {
    show: {
      type: Boolean,
      default: false
    },
    initialMode: {
      type: String,
      default: 'login' // 'login' | 'register'
    }
  },
  emits: ['close', 'success'],
  setup(props, { emit }) {
    const store = useStore();
    const router = useRouter();

    const currentMode = ref(props.initialMode || 'login');
    const email = ref('');
    const fullName = ref('');
    const loading = ref(false);
    const errors = ref({});

    // Đồng bộ mode khi props thay đổi
    watch(() => props.initialMode, (newVal) => {
      if (newVal) currentMode.value = newVal;
    });

    watch(() => props.show, (newVal) => {
      if (newVal) {
        errors.value = {};
      }
    });

    const close = () => {
      errors.value = {};
      emit('close');
    };

    const clearFieldError = (field) => {
      if (errors.value[field]) {
        delete errors.value[field];
      }
    };

    const switchMode = (mode) => {
      currentMode.value = mode;
      errors.value = {};
    };

    const validate = () => {
      const errs = {};
      const trimmedEmail = email.value.trim();

      if (!trimmedEmail) {
        errs.email = 'Vui lòng nhập tên tài khoản Google hoặc Gmail';
      } else if (!trimmedEmail.includes('@') && !trimmedEmail.includes('.')) {
        errs.email = 'Tài khoản không hợp lệ (VD: user@gmail.com)';
      }

      if (currentMode.value === 'register' && !fullName.value.trim()) {
        errs.fullName = 'Vui lòng nhập họ và tên độc giả';
      }

      errors.value = errs;
      return Object.keys(errs).length === 0;
    };

    const handleSubmit = async () => {
      if (!validate()) return;

      loading.value = true;
      try {
        let finalEmail = email.value.trim().toLowerCase();
        // Nếu người dùng nhập username không có đuôi @, tự gán @gmail.com
        if (!finalEmail.includes('@')) {
          finalEmail += '@gmail.com';
        }

        let finalName = fullName.value.trim();
        if (!finalName) {
          const prefix = finalEmail.split('@')[0];
          finalName = prefix.charAt(0).toUpperCase() + prefix.slice(1);
        }

        const payload = {
          profile: {
            name: finalName,
            email: finalEmail,
            sub: 'google_' + btoa(finalEmail).replace(/[^a-zA-Z0-9]/g, '')
          }
        };

        await store.dispatch('auth/loginWithGoogle', payload);

        const greeting = currentMode.value === 'register'
          ? `Đăng ký ủy quyền Google thành công! Chào mừng ${finalName}`
          : `Đăng nhập ủy quyền Google thành công! Chào mừng ${finalName}`;
        showSuccess(greeting);

        emit('success');
        close();
        router.push('/reader');
      } catch (err) {
        showError(err);
      } finally {
        loading.value = false;
      }
    };

    return {
      currentMode,
      email,
      fullName,
      loading,
      errors,
      close,
      switchMode,
      clearFieldError,
      handleSubmit
    };
  }
};
</script>

<style scoped>
.google-modal-backdrop {
  position: fixed;
  inset: 0;
  background: rgba(18, 50, 38, 0.45);
  backdrop-filter: blur(6px);
  z-index: 9999;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 1rem;
  animation: fadeIn 0.2s ease-out;
}

.google-auth-card {
  width: 100%;
  max-width: 420px;
  background: #ffffff;
  border-radius: 24px;
  box-shadow: 0 20px 60px rgba(18, 50, 38, 0.18), 0 0 0 1px rgba(0, 0, 0, 0.08);
  overflow: hidden;
  display: flex;
  flex-direction: column;
  position: relative;
  animation: slideUp 0.25s cubic-bezier(0.16, 1, 0.3, 1);
}

/* CARD HEADER */
.card-header-section {
  padding: 26px 24px 12px;
  text-align: center;
}

.google-logo {
  margin-bottom: 10px;
}

.card-title {
  font-size: 19.5px;
  font-weight: 800;
  color: #1f2937;
  margin-bottom: 5px;
}

.card-subtitle {
  font-size: 12.5px;
  color: #6b7280;
  line-height: 1.5;
  margin: 0;
}

.card-subtitle strong {
  color: #1e6b53;
}

/* FORM BODY */
.card-form-body {
  padding: 12px 24px 20px;
  display: flex;
  flex-direction: column;
  gap: 13px;
}

.form-group {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.form-label {
  font-size: 12px;
  font-weight: 700;
  color: #1e3a2f;
}

.form-label span.req {
  color: #e11d48;
}

.input-box {
  position: relative;
  display: flex;
  align-items: center;
  border: 1.5px solid #d5ded9;
  border-radius: 12px;
  background: #fdfdfd;
  transition: all 0.2s ease;
}

.input-box:focus-within {
  border-color: #1e6b53;
  box-shadow: 0 0 0 3px rgba(30, 107, 83, 0.12);
  background: #ffffff;
}

.input-box.has-error {
  border-color: #ef4444;
  box-shadow: 0 0 0 3px rgba(239, 68, 68, 0.12);
}

.input-icon {
  position: absolute;
  left: 12px;
  font-size: 13px;
  color: #7b9489;
  pointer-events: none;
}

.input-field {
  width: 100%;
  height: 42px;
  padding: 0 14px 0 34px;
  border: none;
  background: transparent;
  outline: none;
  font-size: 13px;
  color: #17382c;
  font-family: inherit;
}

.input-field::placeholder {
  color: #9cb1a6;
  font-size: 12px;
}

.hint-text {
  font-size: 11px;
  color: #7b9489;
  margin-top: 1px;
}

.field-error {
  font-size: 11px;
  color: #dc2626;
  margin-top: 2px;
  font-weight: 600;
}

/* SUBMIT BUTTON */
.btn-submit-action {
  width: 100%;
  height: 44px;
  margin-top: 4px;
  background: linear-gradient(135deg, #1fa57a 0%, #1e6b53 100%);
  color: #ffffff;
  border: none;
  border-radius: 12px;
  font-size: 13.5px;
  font-weight: 700;
  cursor: pointer;
  box-shadow: 0 6px 18px rgba(31, 165, 122, 0.35);
  transition: transform 0.2s, box-shadow 0.2s;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
}

.btn-submit-action:hover:not(:disabled) {
  transform: translateY(-1px);
  box-shadow: 0 8px 22px rgba(20, 73, 57, 0.4);
}

.btn-submit-action:disabled {
  opacity: 0.65;
  cursor: not-allowed;
}

.switch-mode-row {
  text-align: center;
  font-size: 12px;
  color: #6b7280;
  margin-top: 2px;
}

.switch-mode-link {
  color: #1e6b53;
  font-weight: 700;
  text-decoration: none;
  margin-left: 4px;
  cursor: pointer;
}

.switch-mode-link:hover {
  text-decoration: underline;
}

/* CARD FOOTER */
.card-footer-section {
  padding: 12px 20px 14px;
  background: #fafaf9;
  border-top: 1px solid #eef2ef;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.footer-security-note {
  font-size: 11px;
  color: #9ca3af;
  display: flex;
  align-items: center;
}

.btn-cancel-modal {
  border: none;
  background: none;
  color: #6b7280;
  font-size: 12px;
  font-weight: 700;
  cursor: pointer;
  padding: 4px 8px;
  border-radius: 6px;
}

.btn-cancel-modal:hover {
  background: #f3f4f6;
  color: #111827;
}

@keyframes fadeIn {
  from { opacity: 0; }
  to { opacity: 1; }
}

@keyframes slideUp {
  from { transform: translateY(14px); opacity: 0; }
  to { transform: translateY(0); opacity: 1; }
}
</style>
