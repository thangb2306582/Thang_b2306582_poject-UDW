<template>
  <div class="publisher-management">
    <LoadingSpinner :show="loading" />

    <!-- Header section -->
    <header class="publisher-page-heading">
      <div>
        <p class="publisher-eyebrow">Không gian quản trị</p>
        <h2>Quản lý nhà xuất bản</h2>
        <p class="publisher-heading-subtitle">Quản lý thông tin liên hệ và danh mục sách theo từng đơn vị xuất bản.</p>
      </div>
      <button type="button" class="btn btn-primary publisher-add-button" @click="openAddModal">
        <i class="fas fa-plus" aria-hidden="true"></i>
        <span>Thêm nhà xuất bản mới</span>
      </button>
    </header>

    <!-- Error Alert -->
    <div v-if="error" class="alert alert-danger alert-dismissible fade show" role="alert">
      {{ error }}
      <button type="button" class="btn-close" @click="clearError"></button>
    </div>

    <!-- Publisher Search -->
    <section class="publisher-search-panel" aria-label="Tìm nhà xuất bản">
      <div class="publisher-search-control">
        <i class="fas fa-search publisher-search-icon" aria-hidden="true"></i>
        <input
          type="text"
          class="form-control publisher-search-input"
          v-model="searchTerm"
          placeholder="Tìm theo mã nhà xuất bản hoặc tên nhà xuất bản..."
          aria-label="Tìm theo mã nhà xuất bản hoặc tên nhà xuất bản"
        >
      </div>
    </section>

    <!-- Publisher List -->
    <section class="publisher-list-section" aria-label="Danh sách nhà xuất bản">
      <div class="publisher-list-heading">
        <div>
          <h3>Đơn vị xuất bản</h3>
          <p>Thông tin liên hệ và số đầu sách</p>
        </div>
        <span class="publisher-result-count">{{ filteredPublishers.length }} nhà xuất bản</span>
      </div>

      <div v-if="filteredPublishers.length" class="publisher-list">
        <article v-for="publisher in filteredPublishers" :key="publisher.maNXB" class="publisher-row">
          <div class="publisher-avatar" aria-hidden="true">
            <span>{{ publisher.tenNXB?.slice(0, 1).toUpperCase() || 'N' }}</span>
            <i class="fas fa-building"></i>
          </div>

          <div class="publisher-main-info">
            <span class="publisher-id-chip">Mã NXB · {{ publisher.maNXB }}</span>
            <h4>{{ publisher.tenNXB }}</h4>
            <p><i class="fas fa-location-dot" aria-hidden="true"></i>{{ publisher.diaChi || 'Chưa cập nhật địa chỉ' }}</p>
          </div>

          <div class="publisher-book-count">
            <span>Sách đã xuất bản</span>
            <strong>{{ getPublisherBookCount(publisher.maNXB) }}</strong>
            <small>{{ getPublisherBookCount(publisher.maNXB) > 0 ? 'Có sách liên kết' : 'Chưa có sách liên kết' }}</small>
          </div>

          <div class="publisher-actions">
            <button
              type="button"
              class="publisher-action-button publisher-action-edit"
              :aria-label="`Sửa ${publisher.tenNXB}`"
              title="Sửa thông tin nhà xuất bản"
              @click="editPublisher(publisher)"
            >
              <i class="fas fa-pen-to-square" aria-hidden="true"></i>
              <span>Sửa</span>
            </button>
            <button
              type="button"
              class="publisher-action-button publisher-action-delete"
              :aria-label="`Xóa ${publisher.tenNXB}`"
              title="Xóa nhà xuất bản"
              @click="confirmDelete(publisher)"
            >
              <i class="fas fa-trash" aria-hidden="true"></i>
              <span>Xóa</span>
            </button>
          </div>
        </article>
      </div>

      <div v-else class="publisher-empty-state">
        <div class="publisher-empty-icon"><i class="fas fa-building" aria-hidden="true"></i></div>
        <h4>{{ searchTerm ? 'Không tìm thấy nhà xuất bản' : 'Chưa có nhà xuất bản nào' }}</h4>
        <p>{{ searchTerm ? 'Thử tìm bằng mã hoặc tên nhà xuất bản khác.' : 'Thêm nhà xuất bản để bắt đầu quản lý danh mục sách.' }}</p>
        <button v-if="!searchTerm" type="button" class="btn btn-primary" @click="openAddModal">
          <i class="fas fa-plus me-1" aria-hidden="true"></i> Thêm nhà xuất bản
        </button>
      </div>
    </section>
    <!-- Modal thêm/sửa nhà xuất bản -->
    <div class="modal" tabindex="-1" :class="{ 'd-block': showAddModal }">
      <div class="modal-dialog">
        <div class="modal-content">
          <div class="modal-header">
            <h5 class="modal-title">
              {{ editingPublisher ? 'Sửa thông tin nhà xuất bản' : 'Thêm nhà xuất bản mới' }}
            </h5>
            <button type="button" class="btn-close" @click="closeModal"></button>
          </div>
          <div class="modal-body">
            <form @submit.prevent="handleSubmit" novalidate>
              <div class="mb-3" v-if="editingPublisher">
                <label class="form-label">Mã NXB <span class="text-danger">*</span></label>
                <input
                  type="text"
                  class="form-control"
                  :class="{ 'is-invalid': errors.maNXB }"
                  v-model="publisherForm.maNXB"
                  readonly
                >
                <div class="invalid-feedback" v-if="errors.maNXB">
                  {{ errors.maNXB }}
                </div>
              </div>

              <div class="mb-3">
                <label class="form-label">Tên NXB <span class="text-danger">*</span></label>
                <input
                  type="text"
                  class="form-control"
                  :class="{ 'is-invalid': errors.tenNXB }"
                  v-model="publisherForm.tenNXB"
                  required
                  @input="validateField('tenNXB')"
                >
                <div class="invalid-feedback" v-if="errors.tenNXB">
                  {{ errors.tenNXB }}
                </div>
              </div>

              <div class="mb-3">
                <label class="form-label">Địa chỉ <span class="text-danger">*</span></label>
                <input
                  type="text"
                  class="form-control"
                  :class="{ 'is-invalid': errors.diaChi }"
                  v-model="publisherForm.diaChi"
                  required
                  @input="validateField('diaChi')"
                >
                <div class="invalid-feedback" v-if="errors.diaChi">
                  {{ errors.diaChi }}
                </div>
              </div>

              <div class="text-end">
                <button type="button" class="btn btn-secondary me-2" @click="closeModal">Hủy</button>
                <button
                  type="submit"
                  class="btn btn-primary"
                  :disabled="loading"
                >
                  {{ loading ? 'Đang xử lý...' : (editingPublisher ? 'Cập nhật' : 'Thêm mới') }}
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>

    <!-- Modal Xác nhận xóa -->
    <div class="modal" tabindex="-1" :class="{ 'd-block': showDeleteModal }">
      <div class="modal-dialog">
        <div class="modal-content">
          <div class="modal-header">
            <h5 class="modal-title">Xác nhận xóa</h5>
            <button type="button" class="btn-close" @click="closeDeleteModal"></button>
          </div>
          <div class="modal-body">
            <p>Bạn có chắc chắn muốn xóa nhà xuất bản "<strong>{{ selectedPublisher?.tenNXB }}</strong>" không?</p>
            <div v-if="selectedPublisherBooks.length" class="alert alert-warning mb-0">
              <p class="mb-2">
                Nhà xuất bản này đang có {{ selectedPublisherBooks.length }} sách liên kết. Không thể xóa cho đến khi chuyển các sách sang nhà xuất bản khác:
              </p>
              <ul class="mb-0">
                <li v-for="book in selectedPublisherBooks" :key="`${book.maSach}:${book.maTacGia}:${book.maTheLoai}`">
                  {{ book.tenSach }} (mã {{ book.maSach }})
                </li>
              </ul>
            </div>
          </div>
          <div class="modal-footer">
            <button type="button" class="btn btn-secondary" @click="closeDeleteModal">Hủy</button>
            <button
              type="button"
              class="btn btn-danger"
              @click="handleDelete"
              :disabled="loading || selectedPublisherBooks.length > 0"
            >
              {{ loading ? 'Đang xử lý...' : (selectedPublisherBooks.length ? 'Không thể xóa' : 'Xóa') }}
            </button>
          </div>
        </div>
      </div>
    </div>
    <div class="modal-backdrop fade show" v-if="showAddModal || showDeleteModal"></div>
  </div>
</template>

<script>
import '@/assets/admin-management.css';
import { ref, onMounted, computed } from 'vue';
import { useStore } from 'vuex';
import LoadingSpinner from '@/components/LoadingSpinner.vue';
import { showError, showSuccess } from '@/utils/notifications';

export default {
  name: 'PublisherManagement',
  components: { LoadingSpinner },
  setup() {
    const store = useStore();
    const showAddModal = ref(false);
    const editingPublisher = ref(null);
    const searchTerm = ref('');
    const showDeleteModal = ref(false);
    const selectedPublisher = ref(null);
    const publisherForm = ref({
      maNXB: '',
      tenNXB: '',
      diaChi: ''
    });
    const errors = ref({});

    const publishers = computed(() => store.getters['publisher/allPublishers']);
    const loading = computed(() => store.getters['publisher/isLoading']);
    const error = computed(() => store.getters['publisher/error']);
    const allBooks = computed(() => store.getters['book/allBooks']);
    const selectedPublisherBooks = computed(() => {
      const publisherId = Number(selectedPublisher.value?.maNXB);
      if (!publisherId) return [];
      return allBooks.value.filter((book) => Number(book.maNXB) === publisherId);
    });

    const filteredPublishers = computed(() => {
      if (!searchTerm.value.trim()) return publishers.value;
      const search = searchTerm.value.toLowerCase().trim();
      return publishers.value.filter(pub =>
        String(pub.maNXB).toLowerCase().includes(search) ||
        pub.tenNXB.toLowerCase().includes(search)
      );
    });

    const getPublisherBookCount = (publisherId) => {
      return allBooks.value.filter(book => Number(book.maNXB) === Number(publisherId)).length;
    };

    const validateField = (field) => {
      const newErrors = { ...errors.value };
      if (field === 'tenNXB') {
        if (!publisherForm.value.tenNXB?.trim()) {
          newErrors.tenNXB = 'Tên nhà xuất bản là bắt buộc';
        } else {
          delete newErrors.tenNXB;
        }
      }
      if (field === 'diaChi') {
        if (!publisherForm.value.diaChi?.trim()) {
          newErrors.diaChi = 'Địa chỉ là bắt buộc';
        } else if (publisherForm.value.diaChi.trim().length < 5) {
          newErrors.diaChi = 'Địa chỉ phải có ít nhất 5 ký tự';
        } else {
          delete newErrors.diaChi;
        }
      }
      errors.value = newErrors;
    };

    const validateForm = () => {
      errors.value = {};
      validateField('tenNXB');
      validateField('diaChi');
      return Object.keys(errors.value).length === 0;
    };

    const fetchData = async () => {
      try {
        console.log('Fetching publishers and books...');
        await Promise.all([
          store.dispatch('publisher/fetchPublishers'),
          store.dispatch('book/fetchBooks')
        ]);
        console.log('Data fetched successfully');
      } catch (err) {
        console.error('Error fetching data:', {
          message: err.message,
          stack: err.stack,
          response: err.response?.data
        });
        showError('Lỗi khi tải dữ liệu: ' + (err.response?.data?.message || err.message));
      }
    };

    const closeModal = () => {
      showAddModal.value = false;
      editingPublisher.value = null;
      publisherForm.value = {
        maNXB: '',
        tenNXB: '',
        diaChi: ''
      };
      errors.value = {};
    };

    const openAddModal = () => {
      closeModal();
      showAddModal.value = true;
    };

    const closeDeleteModal = () => {
      showDeleteModal.value = false;
      selectedPublisher.value = null;
    };

    const editPublisher = (publisher) => {
      if (!publisher.maNXB) {
        console.error('Publisher maNXB is undefined');
        showError('Không tìm thấy mã nhà xuất bản');
        return;
      }
      editingPublisher.value = publisher;
      publisherForm.value = { ...publisher };
      errors.value = {};
      showAddModal.value = true;
    };

    const confirmDelete = (publisher) => {
      if (!publisher.maNXB) {
        console.error('Publisher maNXB is undefined');
        showError('Không tìm thấy mã nhà xuất bản');
        return;
      }
      selectedPublisher.value = publisher;
      showDeleteModal.value = true;
    };

    const handleDelete = async () => {
      try {
        if (!selectedPublisher.value?.maNXB) {
          console.error('Publisher maNXB is undefined for deletion');
          showError('Không tìm thấy mã nhà xuất bản');
          return;
        }
        console.log('Deleting publisher:', selectedPublisher.value.maNXB);
        await store.dispatch('publisher/deletePublisher', selectedPublisher.value.maNXB);
        await fetchData();
        closeDeleteModal();
        showSuccess('Xóa nhà xuất bản thành công');
        console.log('Publisher deleted successfully');
      } catch (err) {
        console.error('Delete publisher error:', {
          message: err.message,
          stack: err.stack,
          response: err.response?.data
        });
        showError('Lỗi khi xóa nhà xuất bản: ' + (err.response?.data?.message || err.message));
      }
    };

    const handleSubmit = async () => {
      console.log('handleSubmit triggered');
      try {
        const isValid = validateForm();
        console.log('Validation result:', { isValid, errors: errors.value });
        if (!isValid) {
          console.warn('Validation failed:', errors.value);
          showError('Vui lòng kiểm tra lại các trường thông tin');
          return;
        }

        const publisherData = {
          tenNXB: publisherForm.value.tenNXB.trim(),
          diaChi: publisherForm.value.diaChi.trim(),
        };
        if (!editingPublisher.value) {
          delete publisherData.maNXB; // Không gửi maNXB khi thêm mới
        }
        console.log('Submitting publisher data:', publisherData);

        if (editingPublisher.value) {
          if (!editingPublisher.value.maNXB) {
            console.error('maNXB is undefined for editing publisher');
            showError('Không tìm thấy mã nhà xuất bản');
            return;
          }
          await store.dispatch('publisher/updatePublisher', {
            id: editingPublisher.value.maNXB,
            publisherData
          });
          showSuccess('Cập nhật nhà xuất bản thành công');
          console.log('Publisher updated successfully');
        } else {
          const response = await store.dispatch('publisher/createPublisher', publisherData);
          console.log('Create publisher response:', response);
          showSuccess('Thêm nhà xuất bản thành công');
        }
        await fetchData();
        closeModal();
      } catch (err) {
        console.error('Error saving publisher:', {
          message: err.message,
          stack: err.stack,
          response: err.response?.data
        });
        if (err.response?.data?.errors) {
          errors.value = { ...errors.value, ...err.response.data.errors };
        }
        showError(err.response?.data?.message || err.message || 'Lỗi khi lưu nhà xuất bản');
      }
    };

    const clearError = () => {
      store.commit('publisher/SET_ERROR', null);
    };

    onMounted(fetchData);

    return {
      showAddModal,
      openAddModal,
      editingPublisher,
      publisherForm,
      errors,
      loading,
      error,
      filteredPublishers, // Changed from publishers: filteredPublishers
      searchTerm,
      closeModal,
      editPublisher,
      handleSubmit,
      clearError,
      getPublisherBookCount,
      showDeleteModal,
      selectedPublisher,
      selectedPublisherBooks,
      confirmDelete,
      closeDeleteModal,
      handleDelete
    };
  }
};
</script>

<style scoped>
.publisher-management {
  --publisher-ink: #17382d;
  --publisher-muted: #71847a;
  --publisher-line: #e3e9e4;
  color: var(--publisher-ink);
}
.publisher-page-heading { display:flex; align-items:flex-end; justify-content:space-between; gap:24px; margin-bottom:25px; padding:4px 0 22px; border-bottom:1px solid var(--publisher-line); }
.publisher-eyebrow { margin:0 0 7px; color:#198264; font-size:.68rem; font-weight:800; letter-spacing:.14em; text-transform:uppercase; }
.publisher-page-heading h2 { margin:0; color:var(--publisher-ink); font-size:clamp(1.55rem,2.5vw,2.05rem); font-weight:800; letter-spacing:-.045em; }
.publisher-heading-subtitle { margin:7px 0 0; color:var(--publisher-muted); font-size:.88rem; }
.publisher-add-button { display:inline-flex; align-items:center; gap:9px; min-height:46px; padding:0 19px; border-radius:13px; white-space:nowrap; }
.publisher-search-panel { margin-bottom:27px; padding:14px 17px; border:1px solid var(--publisher-line); border-radius:17px; background:#fff; box-shadow:0 7px 22px rgba(23,56,45,.045); }
.publisher-search-control { display:flex; align-items:center; gap:12px; width:min(100%,690px); min-height:48px; padding:0 14px; border:1px solid #dce5df; border-radius:12px; background:#fbfcfb; }
.publisher-search-icon { color:#82968c; }
.publisher-search-input.form-control { min-width:0; min-height:42px; padding:0; border:0; background:transparent; box-shadow:none; font-size:.86rem; }
.publisher-search-input:focus { outline:0; }
.publisher-list-heading { display:flex; align-items:center; justify-content:space-between; gap:16px; margin:0 2px 13px; }
.publisher-list-heading h3 { display:inline; margin:0; color:var(--publisher-ink); font-size:1.02rem; font-weight:800; }
.publisher-list-heading p { display:inline; margin:0 0 0 10px; color:#85948d; font-size:.75rem; }
.publisher-result-count { color:#778980; font-size:.75rem; white-space:nowrap; }
.publisher-list { display:flex; flex-direction:column; gap:11px; }
.publisher-row { display:grid; grid-template-columns:58px minmax(260px,1fr) minmax(170px,.55fr) 210px; align-items:center; gap:20px; min-height:104px; padding:15px 20px; border:1px solid var(--publisher-line); border-radius:16px; background:#fff; box-shadow:0 6px 17px rgba(23,56,45,.04); transition:border-color 160ms ease,box-shadow 160ms ease,transform 160ms ease; }
.publisher-row:hover { transform:translateY(-1px); border-color:#c7dfd1; box-shadow:0 10px 24px rgba(23,56,45,.075); }
.publisher-avatar { position:relative; display:grid; width:54px; height:54px; place-items:center; border:1px solid #d8ebe0; border-radius:16px; background:linear-gradient(145deg,#eff8f2,#e3f1e8); color:#207657; }
.publisher-avatar span { font-size:1.25rem; font-weight:850; }
.publisher-avatar i { position:absolute; right:-5px; bottom:-4px; padding:4px; border:2px solid #fff; border-radius:8px; background:#1f805f; color:#fff; font-size:.55rem; }
.publisher-main-info { min-width:0; }
.publisher-id-chip { display:inline-flex; align-items:center; min-height:20px; margin-bottom:5px; padding:1px 8px; border-radius:7px; background:#f1f5f2; color:#72867b; font-size:.65rem; font-weight:800; }
.publisher-main-info h4 { overflow:hidden; margin:0 0 5px; color:#18382d; font-size:.98rem; font-weight:800; text-overflow:ellipsis; white-space:nowrap; }
.publisher-main-info p { display:flex; align-items:flex-start; gap:7px; margin:0; color:#71847a; font-size:.75rem; line-height:1.45; }
.publisher-main-info p i { margin-top:2px; color:#8b9e94; }
.publisher-book-count { display:grid; grid-template-columns:auto auto; align-items:center; justify-content:start; column-gap:10px; padding:5px 18px; border-left:1px solid #e9eeea; }
.publisher-book-count > span { grid-column:1 / -1; color:#87978f; font-size:.66rem; font-weight:750; letter-spacing:.06em; text-transform:uppercase; }
.publisher-book-count > strong { color:#1e7656; font-size:1.35rem; font-weight:850; line-height:1.2; }
.publisher-book-count > small { color:#71847a; font-size:.7rem; }
.publisher-actions { display:flex; align-items:center; justify-content:flex-end; gap:8px; min-height:62px; padding-left:16px; border-left:1px solid #e9eeea; }
.publisher-action-button { display:inline-flex; align-items:center; justify-content:center; gap:7px; min-height:38px; padding:0 12px; border:1px solid transparent; border-radius:10px; background:#fff; font-size:.73rem; font-weight:750; transition:background 150ms ease,border-color 150ms ease,transform 150ms ease; }
.publisher-action-button:hover { transform:translateY(-1px); }
.publisher-action-edit { border-color:#b9dfcb; background:#f1faf5; color:#1d7655; }
.publisher-action-edit:hover { border-color:#8ac9a8; background:#e4f5ea; }
.publisher-action-delete { border-color:#f3c4c1; background:#fff4f3; color:#c44f49; }
.publisher-action-delete:hover { border-color:#eaa19c; background:#ffe9e7; }
.publisher-empty-state { display:flex; flex-direction:column; align-items:center; padding:62px 20px; border:1px dashed #d8e3dc; border-radius:18px; background:rgba(255,255,255,.78); text-align:center; }
.publisher-empty-icon { display:grid; width:66px; height:66px; margin-bottom:17px; place-items:center; border-radius:22px; background:#eaf5ef; color:#218261; font-size:1.35rem; }
.publisher-empty-state h4 { margin:0 0 7px; color:#19382d; font-size:1rem; font-weight:800; }
.publisher-empty-state p { margin:0 0 17px; color:#778980; font-size:.83rem; }
@media(max-width:1100px) { .publisher-row { grid-template-columns:54px minmax(200px,1fr) minmax(150px,.6fr) 170px; gap:13px; padding:14px; } .publisher-book-count { padding:5px 12px; } .publisher-actions { gap:5px; padding-left:10px; } .publisher-action-button { gap:5px; padding:0 9px; } }
@media(max-width:800px) { .publisher-row { grid-template-columns:54px minmax(0,1fr) 170px; gap:12px 15px; } .publisher-book-count { grid-column:2; grid-row:2; display:flex; align-items:baseline; gap:8px; padding:9px 0 0; border-top:1px solid #edf0ed; border-left:0; } .publisher-book-count > span { order:0; } .publisher-book-count > strong { order:1; font-size:1rem; } .publisher-book-count > small { order:2; } .publisher-actions { grid-column:3; grid-row:1 / span 2; flex-direction:column; align-items:stretch; justify-content:center; padding-left:12px; border-left:1px solid #e9eeea; } }
@media(max-width:575.98px) { .publisher-page-heading { align-items:flex-start; flex-direction:column; gap:14px; } .publisher-add-button { width:100%; justify-content:center; } .publisher-search-panel { padding:10px; } .publisher-list-heading { align-items:flex-start; } .publisher-list-heading p { display:block; margin:4px 0 0; } .publisher-row { grid-template-columns:48px minmax(0,1fr); gap:10px 12px; padding:12px; } .publisher-avatar { width:46px; height:46px; border-radius:13px; } .publisher-main-info h4 { white-space:normal; } .publisher-book-count { grid-column:1 / -1; grid-row:auto; } .publisher-actions { grid-column:1 / -1; grid-row:auto; flex-direction:row; padding:10px 0 0; border-top:1px solid #edf0ed; border-left:0; } .publisher-action-button { flex:1; } }
</style>
