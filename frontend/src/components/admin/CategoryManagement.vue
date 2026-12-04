<template>
  <div class="category-management">
    <LoadingSpinner :show="loading" />

    <header class="category-page-heading directory-page-heading">
      <div><p class="directory-eyebrow">Không gian quản trị</p><h2>Quản lý thể loại</h2><p class="directory-subtitle">Sắp xếp đầu sách theo từng nhóm nội dung.</p></div>
      <button type="button" class="btn btn-primary directory-add-button" @click="openAddModal"><i class="fas fa-plus" aria-hidden="true"></i><span>Thêm thể loại mới</span></button>
    </header>
    <div v-if="error" class="alert alert-danger alert-dismissible fade show" role="alert">{{ error }}<button type="button" class="btn-close" @click="clearError"></button></div>
    <section class="directory-search-panel" aria-label="Tìm thể loại"><i class="fas fa-search directory-search-icon" aria-hidden="true"></i><input v-model="searchTerm" class="form-control directory-search-input" type="text" placeholder="Tìm kiếm theo mã hoặc tên thể loại" aria-label="Tìm kiếm theo mã hoặc tên thể loại"></section>
    <section aria-label="Danh sách thể loại">
      <div class="directory-list-heading"><div><h3>Danh mục thể loại</h3><p>Số lượng đầu sách thuộc từng nhóm</p></div><span>{{ filteredCategories.length }} thể loại</span></div>
      <div v-if="filteredCategories.length" class="directory-list">
        <article v-for="category in filteredCategories" :key="category.maTheLoai" class="directory-row category-row">
          <div class="directory-avatar category-avatar"><i :class="['fas', categoryIconClass(category.tenTheLoai)]" aria-hidden="true"></i></div>
          <div class="directory-main"><span class="directory-id">Mã thể loại · {{ category.maTheLoai }}</span><h4>{{ category.tenTheLoai }}</h4><p><i class="fas fa-layer-group"></i>Nhóm phân loại sách</p></div>
          <div class="directory-count"><span>Số sách</span><strong>{{ category.soLuongSach || 0 }}</strong><small>đầu sách</small></div>
          <div class="directory-actions"><button type="button" class="directory-action directory-edit" :aria-label="`Sửa ${category.tenTheLoai}`" title="Sửa thể loại" @click="editCategory(category)"><i class="fas fa-pen-to-square"></i><span>Sửa</span></button><button type="button" class="directory-action directory-delete" :aria-label="`Xóa ${category.tenTheLoai}`" title="Xóa thể loại" @click="confirmDelete(category)"><i class="fas fa-trash"></i><span>Xóa</span></button></div>
        </article>
      </div>
      <div v-else class="directory-empty"><div class="directory-empty-icon"><i class="fas fa-tags"></i></div><h4>{{ searchTerm ? 'Không tìm thấy thể loại' : 'Chưa có thể loại nào' }}</h4><p>{{ searchTerm ? 'Thử tìm theo mã hoặc tên thể loại khác.' : 'Thêm thể loại để bắt đầu phân loại đầu sách.' }}</p><button v-if="!searchTerm" type="button" class="btn btn-primary" @click="openAddModal"><i class="fas fa-plus me-1"></i> Thêm thể loại</button></div>
    </section>
    <!-- Modal thêm/sửa thể loại -->
    <div class="modal" tabindex="-1" :class="{ 'd-block': showAddModal }">
      <div class="modal-dialog">
        <div class="modal-content">
          <div class="modal-header">
            <h5 class="modal-title">
              {{ editingCategory ? 'Sửa thông tin thể loại' : 'Thêm thể loại mới' }}
            </h5>
            <button type="button" class="btn-close" @click="closeModal"></button>
          </div>
          <div class="modal-body">
            <form @submit.prevent="handleSubmit" novalidate>
              <div class="mb-3" v-if="editingCategory">
                <label class="form-label">Mã thể loại <span class="text-danger">*</span></label>
                <input
                  type="text"
                  class="form-control"
                  :class="{ 'is-invalid': errors.maTheLoai }"
                  v-model="categoryForm.maTheLoai"
                  readonly
                >
                <div class="invalid-feedback" v-if="errors.maTheLoai">
                  {{ errors.maTheLoai }}
                </div>
              </div>

              <div class="mb-3">
                <label class="form-label">Tên thể loại <span class="text-danger">*</span></label>
                <input
                  type="text"
                  class="form-control"
                  :class="{ 'is-invalid': errors.tenTheLoai }"
                  v-model="categoryForm.tenTheLoai"
                  required
                  @input="validateField('tenTheLoai')"
                >
                <div class="invalid-feedback" v-if="errors.tenTheLoai">
                  {{ errors.tenTheLoai }}
                </div>
              </div>

              <div class="text-end">
                <button type="button" class="btn btn-secondary me-2" @click="closeModal">Hủy</button>
                <button
                  type="submit"
                  class="btn btn-primary"
                  :disabled="loading"
                >
                  {{ loading ? 'Đang xử lý...' : (editingCategory ? 'Cập nhật' : 'Thêm mới') }}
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
            <p>Bạn có chắc chắn muốn xóa thể loại "<strong>{{ selectedCategory?.tenTheLoai }}</strong>" không?</p>
            <div v-if="selectedCategoryBooks.length" class="alert alert-warning mb-0">
              <p class="mb-2">
                Thể loại này đang có {{ selectedCategoryBooks.length }} sách liên kết. Không thể xóa cho đến khi chuyển các sách sang thể loại khác:
              </p>
              <ul class="mb-0">
                <li v-for="book in selectedCategoryBooks" :key="`${book.maSach}:${book.maTacGia}:${book.maTheLoai}`">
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
              :disabled="loading || selectedCategoryBooks.length > 0"
            >
              {{ loading ? 'Đang xử lý...' : (selectedCategoryBooks.length ? 'Không thể xóa' : 'Xóa') }}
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
  name: 'CategoryManagement',
  components: { LoadingSpinner },
  setup() {
    const store = useStore();
    const showAddModal = ref(false);
    const editingCategory = ref(null);
    const searchTerm = ref('');
    const showDeleteModal = ref(false);
    const selectedCategory = ref(null);
    const categoryForm = ref({
      maTheLoai: '',
      tenTheLoai: '',
    });
    const errors = ref({});

    const categories = computed(() => store.getters['category/allCategories'] || []);
    const loading = computed(() => store.getters['category/isLoading'] || false);
    const error = computed(() => store.getters['category/error']);
    const allBooks = computed(() => store.getters['book/allBooks'] || []);
    const selectedCategoryBooks = computed(() => {
      const categoryId = Number(selectedCategory.value?.maTheLoai);
      if (!categoryId) return [];
      return allBooks.value.filter((book) => Number(book.maTheLoai) === categoryId);
    });

    const filteredCategories = computed(() => {
      const cats = categories.value || [];
      if (!searchTerm.value.trim()) return cats;
      const search = searchTerm.value.toLowerCase().trim();
      return cats.filter(cat =>
        String(cat.maTheLoai).toLowerCase().includes(search) ||
        cat.tenTheLoai.toLowerCase().includes(search)
      );
    });

    const categoryIconClass = (categoryName = '') => {
      const name = categoryName.toLocaleLowerCase('vi');
      if (name.includes('xã hội')) return 'fa-users';
      if (name.includes('khoa học')) return 'fa-flask';
      if (name.includes('công nghệ') || name.includes('thông tin')) return 'fa-laptop-code';
      if (name.includes('tâm lý') || name.includes('kỹ năng')) return 'fa-brain';
      if (name.includes('kinh tế') || name.includes('đầu tư')) return 'fa-chart-line';
      if (name.includes('văn học')) return 'fa-book-open';
      return 'fa-layer-group';
    };

    const validateField = (field) => {
      const newErrors = { ...errors.value };
      if (field === 'tenTheLoai') {
        if (!categoryForm.value.tenTheLoai?.trim()) {
          newErrors.tenTheLoai = 'Tên thể loại là bắt buộc';
        } else {
          delete newErrors.tenTheLoai;
        }
      }
      errors.value = newErrors;
    };

    const validateForm = () => {
      errors.value = {};
      validateField('tenTheLoai');
      return Object.keys(errors.value).length === 0;
    };

    const fetchData = async () => {
      try {
        console.log('Fetching categories...');
        await Promise.all([
          store.dispatch('category/fetchCategories'),
          store.dispatch('book/fetchBooks')
        ]);
        console.log('Categories and books fetched successfully');
      } catch (err) {
        console.error('Error fetching categories:', {
          message: err.message,
          stack: err.stack,
          response: err.response?.data
        });
        showError('Lỗi khi tải dữ liệu: ' + (err.response?.data?.message || err.message));
      }
    };

    const closeModal = () => {
      showAddModal.value = false;
      editingCategory.value = null;
      categoryForm.value = {
        maTheLoai: '',
        tenTheLoai: '',
      };
      errors.value = {};
    };

    const openAddModal = () => {
      closeModal();
      showAddModal.value = true;
    };

    const closeDeleteModal = () => {
      showDeleteModal.value = false;
      selectedCategory.value = null;
    };

    const editCategory = (category) => {
      if (!category.maTheLoai) {
        console.error('Category maTheLoai is undefined');
        showError('Không tìm thấy mã thể loại');
        return;
      }
      editingCategory.value = category;
      categoryForm.value = { ...category };
      errors.value = {};
      showAddModal.value = true;
    };

    const confirmDelete = (category) => {
      if (!category.maTheLoai) {
        console.error('Category maTheLoai is undefined');
        showError('Không tìm thấy mã thể loại');
        return;
      }
      selectedCategory.value = category;
      showDeleteModal.value = true;
    };

    const handleDelete = async () => {
      try {
        if (!selectedCategory.value?.maTheLoai) {
          console.error('Category maTheLoai is undefined for deletion');
          showError('Không tìm thấy mã thể loại');
          return;
        }
        console.log('Deleting category:', selectedCategory.value.maTheLoai);
        await store.dispatch('category/deleteCategory', selectedCategory.value.maTheLoai);
        await fetchData();
        closeDeleteModal();
        showSuccess('Xóa thể loại thành công');
        console.log('Category deleted successfully');
      } catch (err) {
        console.error('Delete category error:', {
          message: err.message,
          stack: err.stack,
          response: err.response?.data
        });
        showError('Lỗi khi xóa thể loại: ' + (err.response?.data?.message || err.message));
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

        const categoryData = {
          tenTheLoai: categoryForm.value.tenTheLoai.trim(),
        };
        if (!editingCategory.value) {
          delete categoryData.maTheLoai; // Không gửi maTheLoai khi thêm mới
        }
        console.log('Submitting category data:', categoryData);

        if (editingCategory.value) {
          if (!editingCategory.value.maTheLoai) {
            console.error('maTheLoai is undefined for editing category');
            showError('Không tìm thấy mã thể loại');
            return;
          }
          await store.dispatch('category/updateCategory', {
            maTheLoai: editingCategory.value.maTheLoai,
            categoryData
          });
          showSuccess('Cập nhật thể loại thành công');
          console.log('Category updated successfully');
        } else {
          const response = await store.dispatch('category/createCategory', categoryData);
          console.log('Create category response:', response);
          showSuccess('Thêm thể loại thành công');
        }
        await fetchData();
        closeModal();
      } catch (err) {
        console.error('Error saving category:', {
          message: err.message,
          stack: err.stack,
          response: err.response?.data
        });
        if (err.response?.data?.errors) {
          errors.value = { ...errors.value, ...err.response.data.errors };
        }
        showError(err.response?.data?.message || err.message || 'Lỗi khi lưu thể loại');
      }
    };

    const clearError = () => {
      store.commit('category/SET_ERROR', null);
    };

    onMounted(fetchData);

    return {
      showAddModal,
      openAddModal,
      editingCategory,
      categoryForm,
      errors,
      loading,
      error,
      filteredCategories,
      categoryIconClass,
      searchTerm,
      closeModal,
      editCategory,
      handleSubmit,
      clearError,
      showDeleteModal,
      selectedCategory,
      selectedCategoryBooks,
      confirmDelete,
      closeDeleteModal,
      handleDelete
    };
  }
};
</script>

<style scoped>
.directory-page-heading { display:flex; align-items:flex-end; justify-content:space-between; gap:24px; margin-bottom:25px; padding:4px 0 22px; border-bottom:1px solid #e3e9e4; }
.directory-eyebrow { margin:0 0 7px; color:#198264; font-size:.68rem; font-weight:800; letter-spacing:.14em; text-transform:uppercase; }
.directory-page-heading h2 { margin:0; color:#17382d; font-size:clamp(1.55rem,2.5vw,2.05rem); font-weight:800; letter-spacing:-.045em; }
.directory-subtitle { margin:7px 0 0; color:#71847a; font-size:.88rem; }
.directory-add-button { display:inline-flex; align-items:center; gap:9px; min-height:46px; padding:0 19px; border-radius:13px; white-space:nowrap; }
.directory-search-panel { display:flex; align-items:center; gap:12px; width:min(100%,710px); min-height:54px; margin-bottom:27px; padding:0 14px; border:1px solid #dce5df; border-radius:13px; background:#fff; box-shadow:0 5px 17px rgba(23,56,45,.035); }
.directory-search-icon { color:#82968c; }
.directory-search-input.form-control { min-width:0; min-height:46px; padding:0; border:0; background:transparent; box-shadow:none; font-size:.86rem; }
.directory-search-input:focus { outline:0; }
.directory-search-button { display:grid; width:37px; height:37px; flex:0 0 auto; place-items:center; border:0; border-radius:10px; background:#eaf5ef; color:#247558; }
.directory-search-button:hover { background:#d9eee3; }
.directory-list-heading { display:flex; align-items:center; justify-content:space-between; gap:16px; margin:0 2px 13px; }
.directory-list-heading h3 { display:inline; margin:0; color:#17382d; font-size:1.02rem; font-weight:800; }
.directory-list-heading p { display:inline; margin:0 0 0 10px; color:#85948d; font-size:.75rem; }
.directory-list-heading > span { color:#778980; font-size:.75rem; white-space:nowrap; }
.directory-list { display:flex; flex-direction:column; gap:11px; }
.directory-row { display:grid; align-items:center; gap:18px; min-height:100px; padding:14px 18px; border:1px solid #e3e9e4; border-radius:16px; background:#fff; box-shadow:0 6px 17px rgba(23,56,45,.04); transition:border-color 160ms ease,box-shadow 160ms ease,transform 160ms ease; }
.directory-row:hover { transform:translateY(-1px); border-color:#c7dfd1; box-shadow:0 10px 24px rgba(23,56,45,.075); }
.author-row { grid-template-columns:58px minmax(220px,1fr) minmax(140px,.65fr) minmax(140px,.55fr) 180px; }
.category-row { grid-template-columns:58px minmax(240px,1fr) minmax(170px,.45fr) 180px; }
.staff-row { grid-template-columns:58px minmax(210px,1fr) minmax(140px,.55fr) minmax(220px,.9fr) 180px; }
.reader-row { grid-template-columns:54px minmax(220px,1.1fr) minmax(155px,.65fr) minmax(160px,.8fr) 145px 240px; }
.directory-avatar { position:relative; display:grid; width:54px; height:54px; place-items:center; border:1px solid #d8ebe0; border-radius:16px; background:linear-gradient(145deg,#eff8f2,#e3f1e8); color:#207657; }
.directory-avatar > span { font-size:1.25rem; font-weight:850; }
.directory-avatar > i { position:absolute; right:-5px; bottom:-4px; padding:4px; border:2px solid #fff; border-radius:8px; background:#1f805f; color:#fff; font-size:.55rem; }
.category-avatar { background:linear-gradient(145deg,#eff8f2,#e3f1e8); color:#207657; border-color:#d8ebe0; font-size:1.2rem; }
.category-avatar > i { position:static; padding:0; border:0; border-radius:0; background:transparent; color:inherit; font-size:1.2rem; }
.staff-avatar { background:linear-gradient(145deg,#edf3ff,#e2eafb); color:#456da8; border-color:#d9e4f5; }
.reader-avatar { background:linear-gradient(145deg,#eff8f2,#e3f1e8); }
.directory-main { min-width:0; }
.directory-id { display:inline-flex; align-items:center; min-height:20px; margin-bottom:5px; padding:1px 8px; border-radius:7px; background:#f1f5f2; color:#72867b; font-size:.65rem; font-weight:800; }
.directory-main h4 { overflow:hidden; margin:0 0 5px; color:#18382d; font-size:.96rem; font-weight:800; text-overflow:ellipsis; white-space:nowrap; }
.directory-main p { display:flex; align-items:flex-start; gap:7px; margin:0; color:#71847a; font-size:.74rem; line-height:1.45; overflow-wrap:anywhere; }
.directory-main p i { margin-top:2px; color:#8b9e94; flex:0 0 auto; }
.directory-fact,.staff-address,.reader-contact,.reader-address,.reader-status { display:flex; min-width:0; flex-direction:column; gap:5px; padding-left:16px; border-left:1px solid #e9eeea; }
.directory-fact > span,.staff-address > span,.reader-contact > span,.reader-address > span,.reader-status > span { color:#87978f; font-size:.64rem; font-weight:800; letter-spacing:.055em; text-transform:uppercase; }
.directory-fact > strong,.staff-address > strong,.reader-contact > strong,.reader-address > strong { color:#385448; font-size:.78rem; font-weight:700; overflow-wrap:anywhere; }
.reader-contact small { color:#87978f; font-size:.69rem; }
.directory-count { display:grid; grid-template-columns:auto auto; align-items:center; justify-content:start; column-gap:8px; padding:5px 15px; border-left:1px solid #e9eeea; }
.directory-count > span { grid-column:1 / -1; color:#87978f; font-size:.64rem; font-weight:800; letter-spacing:.055em; text-transform:uppercase; }
.directory-count > strong { color:#1e7656; font-size:1.3rem; font-weight:850; line-height:1.2; }
.directory-count > small { color:#71847a; font-size:.7rem; }
.directory-actions { display:flex; align-items:center; justify-content:flex-end; gap:7px; min-height:60px; padding-left:14px; border-left:1px solid #e9eeea; }
.directory-action { display:inline-flex; align-items:center; justify-content:center; gap:6px; min-height:37px; padding:0 10px; border:1px solid transparent; border-radius:10px; background:#fff; font-size:.72rem; font-weight:750; white-space:nowrap; transition:background 150ms ease,border-color 150ms ease,transform 150ms ease; }
.directory-action:hover { transform:translateY(-1px); }
.directory-edit { border-color:#b9dfcb; background:#f1faf5; color:#1d7655; }
.directory-edit:hover { border-color:#8ac9a8; background:#e4f5ea; }
.directory-delete { border-color:#f3c4c1; background:#fff4f3; color:#c44f49; }
.directory-delete:hover { border-color:#eaa19c; background:#ffe9e7; }
.reader-status { align-items:flex-start; }
.reader-status-badge { display:inline-flex; align-items:center; padding:5px 9px; border-radius:999px; font-size:.68rem; font-weight:800; white-space:nowrap; }
.reader-status-active { background:#e5f5eb; color:#25774b; }
.reader-status-locked { background:#ffeded; color:#bd3e45; }
.reader-lock-action { border-color:#f3d7a5; background:#fff8e9; color:#9b6a0b; }
.reader-lock-action:hover { background:#fff0d0; }
.reader-unlock-action { border-color:#b9dfcb; background:#f1faf5; color:#1d7655; }
.reader-unlock-action:hover { background:#e4f5ea; }
.directory-empty { display:flex; flex-direction:column; align-items:center; padding:58px 20px; border:1px dashed #d8e3dc; border-radius:18px; background:rgba(255,255,255,.78); text-align:center; }
.directory-empty-icon { display:grid; width:64px; height:64px; margin-bottom:16px; place-items:center; border-radius:21px; background:#eaf5ef; color:#218261; font-size:1.3rem; }
.directory-empty h4 { margin:0 0 7px; color:#19382d; font-size:1rem; font-weight:800; }
.directory-empty p { margin:0 0 16px; color:#778980; font-size:.82rem; }
@media(max-width:1200px) { .author-row { grid-template-columns:54px minmax(200px,1fr) minmax(130px,.65fr) minmax(120px,.5fr) 160px; gap:12px; } .category-row { grid-template-columns:54px minmax(200px,1fr) 150px 160px; } .staff-row { grid-template-columns:54px minmax(180px,1fr) 130px minmax(180px,.8fr) 160px; gap:12px; } .reader-row { grid-template-columns:48px minmax(180px,1.1fr) minmax(130px,.7fr) minmax(130px,.7fr) 130px 205px; gap:10px; } .directory-actions { gap:4px; padding-left:9px; } .directory-action { gap:4px; padding:0 8px; } }
@media(max-width:900px) { .author-row,.staff-row { grid-template-columns:54px minmax(0,1fr) 150px; } .author-row .directory-fact,.staff-row .directory-fact { grid-column:2; grid-row:2; padding:8px 0 0; border-top:1px solid #edf0ed; border-left:0; } .author-row .directory-count,.staff-row .staff-address { grid-column:2; grid-row:3; padding:8px 0 0; border-top:1px solid #edf0ed; border-left:0; } .author-row .directory-count { display:flex; align-items:baseline; gap:8px; } .author-row .directory-count > span { order:0; } .author-row .directory-count > strong { order:1; font-size:1rem; } .author-row .directory-count > small { order:2; } .author-row .directory-actions,.staff-row .directory-actions { grid-column:3; grid-row:1 / span 3; flex-direction:column; align-items:stretch; justify-content:center; padding-left:10px; } .category-row { grid-template-columns:54px minmax(0,1fr) 140px; } .category-row .directory-count { grid-column:2; grid-row:2; display:flex; align-items:baseline; gap:8px; padding:8px 0 0; border-top:1px solid #edf0ed; border-left:0; } .category-row .directory-count > span { order:0; } .category-row .directory-count > strong { order:1; font-size:1rem; } .category-row .directory-count > small { order:2; } .category-row .directory-actions { grid-column:3; grid-row:1 / span 2; flex-direction:column; align-items:stretch; justify-content:center; padding-left:10px; } .reader-row { grid-template-columns:48px minmax(0,1fr) 175px; } .reader-row .reader-contact,.reader-row .reader-address,.reader-row .reader-status { grid-column:2; padding:8px 0 0; border-top:1px solid #edf0ed; border-left:0; } .reader-row .reader-contact { grid-row:2; } .reader-row .reader-address { grid-row:3; } .reader-row .reader-status { grid-row:4; } .reader-row .directory-actions { grid-column:3; grid-row:1 / span 4; flex-direction:column; align-items:stretch; justify-content:center; padding-left:10px; } }
@media(max-width:575.98px) { .directory-page-heading { align-items:flex-start; flex-direction:column; gap:14px; } .directory-add-button { width:100%; justify-content:center; } .directory-search-panel { min-height:48px; padding:0 10px; } .directory-list-heading { align-items:flex-start; } .directory-list-heading p { display:block; margin:4px 0 0; } .directory-row { grid-template-columns:46px minmax(0,1fr); gap:10px 12px; padding:12px; } .directory-avatar { width:44px; height:44px; border-radius:13px; } .directory-main h4 { white-space:normal; } .directory-fact,.staff-address,.reader-contact,.reader-address,.reader-status,.directory-count { grid-column:1 / -1 !important; grid-row:auto !important; display:flex; align-items:baseline; gap:8px; padding:9px 0 0; border-top:1px solid #edf0ed; border-left:0; } .directory-count > span { grid-column:auto; } .directory-count > strong { font-size:1rem; } .directory-actions { grid-column:1 / -1 !important; grid-row:auto !important; flex-direction:row !important; justify-content:flex-end; padding:10px 0 0; border-top:1px solid #edf0ed; border-left:0 !important; } .directory-action { flex:1; } .reader-row .reader-status-badge { margin-left:auto; } }
</style>
