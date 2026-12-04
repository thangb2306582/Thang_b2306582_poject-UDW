<template>
  <div class="book-management">
    <LoadingSpinner :show="loading" />
    
    <!-- Header -->
    <header class="book-page-heading">
      <div class="book-heading-copy">
        <p class="book-eyebrow">Không gian quản trị</p>
        <h2>Quản lý sách</h2>
        <p class="book-heading-subtitle">Quản lý đầu sách, số lượng bản in và thông tin xuất bản trong thư viện.</p>
      </div>
      <button type="button" class="btn btn-primary book-add-button" @click="openAddModal">
        <i class="fas fa-plus" aria-hidden="true"></i>
        <span>Thêm sách mới</span>
      </button>
    </header>

    <!-- Error Alert -->
    <div v-if="error" class="alert alert-danger alert-dismissible fade show" role="alert">
      {{ error }}
      <button type="button" class="btn-close" @click="clearError"></button>
    </div>

    <!-- Search and filters follow the reader catalog controls -->
    <section class="book-search-panel" aria-label="Tìm và lọc sách">
      <div class="book-filter-row">
        <div class="book-search-control">
          <i class="fas fa-search book-search-icon" aria-hidden="true"></i>
          <input
            id="admin-book-search"
            type="text"
            class="form-control book-search-input"
            v-model="searchTerm"
            placeholder="Tìm theo tên sách, mã sách, tác giả, NXB..."
            aria-label="Tìm theo tên hoặc mã sách, tác giả, nhà xuất bản"
          >
          <button v-if="searchTerm" class="book-search-clear" type="button" @click="searchTerm = ''" aria-label="Xóa từ khóa tìm kiếm"><i class="fas fa-times"></i></button>
        </div>
        <label class="book-filter-control">
          <i class="fas fa-tags" aria-hidden="true"></i>
          <span class="visually-hidden">Lọc theo thể loại</span>
          <select v-model="selectedCategory" aria-label="Lọc theo thể loại">
            <option value="">Tất cả thể loại</option>
            <option v-for="category in categories" :key="category.maTheLoai" :value="String(category.maTheLoai)">{{ category.tenTheLoai }}</option>
          </select>
        </label>
        <label class="book-filter-control">
          <i class="fas fa-user-edit" aria-hidden="true"></i>
          <span class="visually-hidden">Lọc theo tác giả</span>
          <select v-model="selectedAuthor" aria-label="Lọc theo tác giả">
            <option value="">Tất cả tác giả</option>
            <option v-for="author in authors" :key="author.maTacGia" :value="String(author.maTacGia)">{{ author.tenTacGia }}</option>
          </select>
        </label>
        <label class="book-filter-control">
          <i class="fas fa-building" aria-hidden="true"></i>
          <span class="visually-hidden">Lọc theo nhà xuất bản</span>
          <select v-model="selectedPublisher" aria-label="Lọc theo nhà xuất bản">
            <option value="">Tất cả NXB</option>
            <option v-for="publisher in publishers" :key="publisher.maNXB" :value="String(publisher.maNXB)">{{ publisher.tenNXB }}</option>
          </select>
        </label>
        <label class="book-filter-control book-sort-control">
          <i class="fas fa-sort-amount-down" aria-hidden="true"></i>
          <span class="visually-hidden">Sắp xếp sách</span>
          <select v-model="sortOption" aria-label="Sắp xếp sách">
            <option value="name_asc">Tên A–Z</option>
            <option value="name_desc">Tên Z–A</option>
            <option value="newest">Năm xuất bản mới</option>
            <option value="price_asc">Giá tăng dần</option>
            <option value="price_desc">Giá giảm dần</option>
          </select>
        </label>
      </div>
      <div class="book-quick-categories">
        <span class="book-quick-label">Thể loại nhanh</span>
        <button type="button" class="book-category-pill" :class="{ active: !selectedCategory }" @click="selectedCategory = ''">Tất cả ({{ books.length }})</button>
        <button v-for="category in categories" :key="category.maTheLoai" type="button" class="book-category-pill" :class="{ active: selectedCategory === String(category.maTheLoai) }" @click="selectedCategory = selectedCategory === String(category.maTheLoai) ? '' : String(category.maTheLoai)">
          {{ category.tenTheLoai }} ({{ getCategoryCount(category.maTheLoai) }})
        </button>
        <button v-if="hasBookFilters" type="button" class="book-clear-filters" @click="clearFilters">Xóa bộ lọc</button>
      </div>
    </section>

    <!-- Books List -->
    <section class="book-list-section" aria-label="Danh mục sách">
      <div class="book-list-heading">
        <div>
          <h3>Danh mục sách</h3>
          <p>Thông tin sách và tình trạng kho</p>
        </div>
        <span class="book-result-count">{{ filteredBooks.length }} đầu sách</span>
      </div>

      <div v-if="filteredBooks.length" class="book-list">
        <article
          v-for="book in filteredBooks"
          :key="`${book.maSach}:${book.maTacGia}:${book.maTheLoai}`"
          class="book-row"
        >
          <div class="book-cover-frame">
            <img
              :src="`${API_URL}/${book.imagePath || 'uploads/default-book.jpg'}`"
              :alt="`Bìa sách ${book.tenSach}`"
              class="book-cover-image"
            >
          </div>

          <div class="book-main-info">
            <span class="book-id-chip">#{{ book.maSach }}</span>
            <h4>{{ book.tenSach }}</h4>
            <p>
              <span>{{ book.TacGia?.tenTacGia || 'Chưa cập nhật tác giả' }}</span>
              <span class="book-meta-separator">·</span>
              <span>{{ book.NhaXuatBan?.tenNXB || 'Chưa cập nhật nhà xuất bản' }}</span>
              <span class="book-meta-separator">·</span>
              <span>{{ book.nguonGoc || 'Chưa cập nhật nguồn gốc' }}</span>
            </p>
          </div>

          <div class="book-facts">
            <div class="book-fact">
              <span>Đơn giá</span>
              <strong>{{ formatCurrency(book.donGia) }}</strong>
            </div>
            <div class="book-fact">
              <span>Năm XB</span>
              <strong>{{ book.namXuatBan || '—' }}</strong>
            </div>
            <div class="book-fact book-stock-fact" :class="{ 'book-stock-empty': book.soLuongHienCo === 0 }">
              <span>Tồn kho</span>
              <strong class="book-stock-badge" :class="getQuantityClass(book.soLuongHienCo)">
                <i class="fas fa-circle" aria-hidden="true"></i>
                {{ book.soLuongHienCo }} quyển
              </strong>
              <small v-if="book.soLuongHienCo <= 3">{{ getQuantityMessage(book.soLuongHienCo) }}</small>
            </div>
          </div>

          <div class="book-actions">
            <button
              type="button"
              class="book-action-button book-action-edit"
              :aria-label="`Sửa ${book.tenSach}`"
              title="Sửa thông tin sách"
              @click="editBook(book)"
            >
              <i class="fas fa-pen-to-square" aria-hidden="true"></i>
              <span>Sửa</span>
            </button>
            <button
              type="button"
              class="book-action-button book-action-delete"
              :aria-label="`Xóa ${book.tenSach}`"
              title="Xóa sách"
              @click="confirmDelete(book)"
            >
              <i class="fas fa-trash" aria-hidden="true"></i>
              <span>Xóa</span>
            </button>
          </div>
        </article>
      </div>

      <div v-else class="book-empty-state">
        <div class="book-empty-icon"><i class="fas fa-book-open" aria-hidden="true"></i></div>
        <h4>{{ hasBookFilters ? 'Không tìm thấy sách phù hợp' : 'Kho sách chưa có đầu sách' }}</h4>
        <p>{{ hasBookFilters ? 'Thử thay đổi từ khóa hoặc bộ lọc để tìm sách.' : 'Thêm sách mới để bắt đầu quản lý danh mục thư viện.' }}</p>
        <button v-if="hasBookFilters" type="button" class="btn btn-outline-secondary" @click="clearFilters">Xóa bộ lọc</button>
        <button v-else type="button" class="btn btn-primary" @click="openAddModal">
          <i class="fas fa-plus me-1" aria-hidden="true"></i> Thêm sách mới
        </button>
      </div>
    </section>
    <!-- Add/Edit Modal -->
    <div class="modal" tabindex="-1" :class="{ 'd-block': showAddModal }">
      <div class="modal-dialog modal-dialog-centered modal-dialog-scrollable modal-lg">
        <div class="modal-content shadow-lg">
          <div class="modal-header bg-light">
            <h5 class="modal-title fw-bold text-dark">
              <i :class="editingBook ? 'fas fa-pen-to-square text-primary me-2' : 'fas fa-plus-circle text-primary me-2'"></i>
              {{ editingBook ? 'Sửa thông tin sách' : 'Thêm sách mới' }}
            </h5>
            <button type="button" class="btn-close" @click="closeModal" aria-label="Đóng"></button>
          </div>

          <form @submit.prevent="handleSubmit" novalidate class="d-flex flex-column" style="min-height: 0;">
            <div class="modal-body py-3 px-4">
              <div v-if="editingBook" class="alert alert-light border small text-muted py-2 px-3 mb-3 d-flex align-items-center gap-2">
                <i class="fas fa-info-circle text-primary"></i>
                <span>Chỉ cần chỉnh sửa những trường muốn thay đổi, sau đó bấm <strong>"Cập nhật"</strong> để lưu.</span>
              </div>

              <div class="row g-3">
                <!-- Mã sách (chỉ hiện khi sửa) -->
                <div class="col-md-4" v-if="editingBook">
                  <label class="form-label fw-medium small mb-1">Mã sách <span class="text-danger">*</span></label>
                  <input 
                    type="text" 
                    class="form-control bg-light"
                    :class="{ 'is-invalid': errors.maSach }"
                    v-model="bookForm.maSach"
                    readonly
                  >
                  <div class="invalid-feedback" v-if="errors.maSach">{{ errors.maSach }}</div>
                </div>

                <!-- Tên sách -->
                <div :class="editingBook ? 'col-md-8' : 'col-12'">
                  <label class="form-label fw-medium small mb-1">Tên sách <span v-if="!editingBook" class="text-danger">*</span></label>
                  <input 
                    type="text" 
                    class="form-control"
                    :class="{ 'is-invalid': errors.tenSach }"
                    v-model="bookForm.tenSach"
                    placeholder="Nhập tên sách..."
                    :required="!editingBook"
                    @input="validateField('tenSach')"
                  >
                  <div class="invalid-feedback" v-if="errors.tenSach">{{ errors.tenSach }}</div>
                </div>

                <!-- Nhà xuất bản -->
                <div class="col-md-6">
                  <label class="form-label fw-medium small mb-1" for="book-publisher">Nhà xuất bản <span v-if="!editingBook" class="text-danger">*</span></label>
                  <AdminSelect
                    id="book-publisher"
                    v-model="bookForm.maNXB"
                    :options="publisherOptions"
                    :invalid="!!errors.maNXB"
                    placeholder="Chọn nhà xuất bản"
                    @change="validateField('maNXB')"
                  />
                  <div class="invalid-feedback" v-if="errors.maNXB">{{ errors.maNXB }}</div>
                </div>

                <!-- Tác giả -->
                <div class="col-md-6">
                  <label class="form-label fw-medium small mb-1" for="book-author">Tác giả <span v-if="!editingBook" class="text-danger">*</span></label>
                  <AdminSelect
                    id="book-author"
                    v-model="bookForm.maTacGia"
                    :options="authorOptions"
                    :invalid="!!errors.maTacGia"
                    placeholder="Chọn tác giả"
                    @change="validateField('maTacGia')"
                  />
                  <div class="invalid-feedback" v-if="errors.maTacGia">{{ errors.maTacGia }}</div>
                </div>

                <!-- Thể loại -->
                <div class="col-md-6">
                  <label class="form-label fw-medium small mb-1" for="book-category">Thể loại <span v-if="!editingBook" class="text-danger">*</span></label>
                  <AdminSelect
                    id="book-category"
                    v-model="bookForm.maTheLoai"
                    :options="categoryOptions"
                    :invalid="!!errors.maTheLoai"
                    placeholder="Chọn thể loại"
                    @change="validateField('maTheLoai')"
                  />
                  <div class="invalid-feedback" v-if="errors.maTheLoai">{{ errors.maTheLoai }}</div>
                </div>

                <!-- Năm xuất bản -->
                <div class="col-md-6">
                  <label class="form-label fw-medium small mb-1">Năm xuất bản <span v-if="!editingBook" class="text-danger">*</span></label>
                  <input 
                    type="number" 
                    class="form-control"
                    :class="{ 'is-invalid': errors.namXuatBan }"
                    v-model.number="bookForm.namXuatBan"
                    min="1900"
                    :max="new Date().getFullYear()"
                    :required="!editingBook"
                    @input="validateField('namXuatBan')"
                  >
                  <div class="invalid-feedback" v-if="errors.namXuatBan">{{ errors.namXuatBan }}</div>
                </div>

                <!-- Đơn giá -->
                <div class="col-md-6">
                  <label class="form-label fw-medium small mb-1">Đơn giá (VNĐ) <span v-if="!editingBook" class="text-danger">*</span></label>
                  <input 
                    type="number" 
                    class="form-control"
                    :class="{ 'is-invalid': errors.donGia }"
                    v-model.number="bookForm.donGia"
                    min="0"
                    placeholder="VD: 85000"
                    :required="!editingBook"
                    @input="validateField('donGia')"
                  >
                  <div class="invalid-feedback" v-if="errors.donGia">{{ errors.donGia }}</div>
                </div>

                <!-- Số lượng hiện có -->
                <div class="col-md-6">
                  <label class="form-label fw-medium small mb-1">Số quyển hiện có <span v-if="!editingBook" class="text-danger">*</span></label>
                  <input 
                    type="number" 
                    class="form-control"
                    :class="{ 'is-invalid': errors.soLuongHienCo }"
                    v-model.number="bookForm.soLuongHienCo"
                    min="0"
                    placeholder="VD: 10"
                    :required="!editingBook"
                    @input="validateField('soLuongHienCo')"
                  >
                  <div class="invalid-feedback" v-if="errors.soLuongHienCo">{{ errors.soLuongHienCo }}</div>
                </div>

                <!-- Nguồn gốc -->
                <div class="col-md-6">
                  <label class="form-label fw-medium small mb-1">Nguồn gốc <span v-if="!editingBook" class="text-danger">*</span></label>
                  <input 
                    type="text" 
                    class="form-control"
                    :class="{ 'is-invalid': errors.nguonGoc }"
                    v-model="bookForm.nguonGoc"
                    placeholder="VD: Việt Nam"
                    :required="!editingBook"
                    @input="validateField('nguonGoc')"
                  >
                  <div class="invalid-feedback" v-if="errors.nguonGoc">{{ errors.nguonGoc }}</div>
                </div>

                <!-- Hình ảnh bìa sách -->
                <div class="col-12 mt-2">
                  <label class="form-label fw-medium small mb-1">Hình ảnh bìa sách</label>
                  <div class="p-3 border rounded-3 bg-light d-flex align-items-center gap-3">
                    <!-- Ảnh bìa Preview / Hiện tại -->
                    <div class="position-relative flex-shrink-0" style="width: 64px; height: 86px;">
                      <img 
                        v-if="imagePreviewUrl" 
                        :src="imagePreviewUrl" 
                        alt="Preview ảnh mới" 
                        class="w-100 h-100 rounded border shadow-sm"
                        style="object-fit: cover;"
                      />
                      <img 
                        v-else-if="editingBook && bookForm.imagePath" 
                        :src="`${API_URL}/${bookForm.imagePath}`" 
                        @error="$event.target.style.display = 'none'"
                        alt="Ảnh bìa hiện tại" 
                        class="w-100 h-100 rounded border shadow-sm"
                        style="object-fit: cover;"
                      />
                      <div 
                        v-else 
                        class="w-100 h-100 rounded border bg-white d-flex flex-column align-items-center justify-content-center text-muted"
                        style="font-size: 11px;"
                      >
                        <i class="fas fa-image fa-2x mb-1 text-secondary opacity-50"></i>
                        <span>Chưa có ảnh</span>
                      </div>
                    </div>

                    <!-- Input chọn file và nút hủy chọn -->
                    <div class="flex-grow-1">
                      <div class="d-flex align-items-center gap-2 mb-1">
                        <input 
                          ref="fileInputRef"
                          type="file" 
                          class="form-control form-control-sm"
                          @change="handleImageUpload"
                          accept="image/*"
                        >
                        <button 
                          v-if="imageFile" 
                          type="button" 
                          class="btn btn-outline-danger btn-sm text-nowrap"
                          @click="clearSelectedImage"
                          title="Hủy chọn file mới"
                        >
                          <i class="fas fa-times me-1"></i>Bỏ chọn
                        </button>
                      </div>
                      <div class="small text-muted" style="font-size: 12px;">
                        <span v-if="imageFile" class="text-success fw-medium">
                          <i class="fas fa-check-circle me-1"></i>Đã chọn: {{ imageFile.name }}
                        </span>
                        <span v-else-if="editingBook">
                          <i class="fas fa-info-circle me-1 text-primary"></i>Để trống ô tải ảnh nếu muốn giữ nguyên ảnh bìa hiện tại.
                        </span>
                        <span v-else>
                          <i class="fas fa-info-circle me-1 text-secondary"></i>Tùy chọn tải ảnh bìa cho sách (.jpg, .png, .webp).
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <!-- Modal Footer (Luôn hiển thị cố định ở chân modal, không bị che khuất) -->
            <div class="modal-footer bg-light border-top justify-content-end py-2 px-4">
              <button type="button" class="btn btn-secondary px-3" @click="closeModal">
                <i class="fas fa-times me-1"></i>Hủy
              </button>
              <button type="submit" class="btn btn-primary px-4 fw-medium" :disabled="loading || Object.keys(errors).length > 0">
                <span v-if="loading" class="spinner-border spinner-border-sm me-2" role="status"></span>
                <i v-else :class="editingBook ? 'fas fa-save me-2' : 'fas fa-plus me-2'"></i>
                {{ loading ? 'Đang xử lý...' : (editingBook ? 'Cập nhật' : 'Thêm mới') }}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
    <div class="modal-backdrop fade show" v-if="showAddModal"></div>

    <!-- Delete Confirmation Modal -->
    <div class="modal fade" tabindex="-1" :class="{ 'd-block show': showDeleteModal }">
      <div class="modal-dialog modal-dialog-centered">
        <div class="modal-content border-0 shadow-lg" style="border-radius: 16px; overflow: hidden;">
          <div class="modal-header bg-danger text-white py-3 px-4">
            <h5 class="modal-title d-flex align-items-center gap-2 mb-0 fw-semibold fs-5">
              <i class="fas fa-trash-alt"></i>
              Xác nhận xóa sách
            </h5>
            <button type="button" class="btn-close btn-close-white" @click="showDeleteModal = false"></button>
          </div>
          <div class="modal-body text-center p-4">
            <div class="mb-3">
              <div class="d-inline-flex align-items-center justify-content-center rounded-circle" style="width: 64px; height: 64px; background-color: #FEE2E2; color: #DC2626;">
                <i class="fas fa-book-dead fa-2x"></i>
              </div>
            </div>
            <p class="fs-6 mb-1 text-secondary">Bạn có chắc chắn muốn xóa cuốn sách:</p>
            <h5 class="fw-bold text-danger mb-3">"{{ selectedBook?.tenSach }}"</h5>
            <div class="p-2 px-3 rounded-3 small text-muted" style="background-color: #F8FAFC; border: 1px dashed #CBD5E1;">
              <i class="fas fa-info-circle me-1 text-primary"></i>
              Hệ thống sẽ kiểm tra tính toàn vẹn (tồn kho và lịch sử mượn) trước khi thực hiện xóa.
            </div>
          </div>
          <div class="modal-footer bg-light border-0 justify-content-end py-3 px-4">
            <button type="button" class="btn btn-secondary px-4 rounded-pill" @click="showDeleteModal = false">Hủy</button>
            <button type="button" class="btn btn-danger px-4 rounded-pill" @click="handleDelete" :disabled="loading">
              <span v-if="loading" class="spinner-border spinner-border-sm me-1" role="status" aria-hidden="true"></span>
              {{ loading ? 'Đang xử lý...' : 'Xác nhận xóa' }}
            </button>
          </div>
        </div>
      </div>
    </div>
    <div class="modal-backdrop fade show" v-if="showDeleteModal"></div>

    <!-- Warning / Error Dialog Modal -->
    <div class="modal fade" tabindex="-1" :class="{ 'd-block show': showWarningModal }">
      <div class="modal-dialog modal-dialog-centered">
        <div class="modal-content border-0 shadow-lg" style="border-radius: 16px; overflow: hidden;">
          <div class="modal-header bg-danger text-white py-3 px-4">
            <h5 class="modal-title d-flex align-items-center gap-2 mb-0 fw-semibold fs-5">
              <i class="fas fa-shield-alt"></i>
              {{ warningTitle }}
            </h5>
            <button type="button" class="btn-close btn-close-white" @click="showWarningModal = false" aria-label="Close"></button>
          </div>
          <div class="modal-body text-center p-4">
            <div class="mb-3">
              <div class="d-inline-flex align-items-center justify-content-center rounded-circle" style="width: 72px; height: 72px; background-color: #FEE2E2; color: #DC2626;">
                <i class="fas fa-exclamation-triangle fa-2x"></i>
              </div>
            </div>
            <h5 class="fw-bold text-dark mb-2">{{ warningMessage }}</h5>
            <div v-if="warningHint" class="alert alert-light border text-start small mb-0 p-3 mt-3 rounded-3" style="background-color: #F8FAFC; border-color: #E2E8F0 !important;">
              <div class="d-flex align-items-start gap-2">
                <i class="fas fa-info-circle text-primary mt-1"></i>
                <div class="text-secondary">{{ warningHint }}</div>
              </div>
            </div>
          </div>
          <div class="modal-footer bg-light border-0 justify-content-center py-3">
            <button type="button" class="btn btn-primary px-4 py-2 rounded-pill fw-medium" @click="showWarningModal = false">
              <i class="fas fa-check me-2"></i>Đã hiểu
            </button>
          </div>
        </div>
      </div>
    </div>
    <div class="modal-backdrop fade show" v-if="showWarningModal"></div>
  </div>
</template>

<script>
import '@/assets/admin-management.css';
import { ref, computed, onMounted } from 'vue';
import { useStore } from 'vuex';
import LoadingSpinner from '@/components/LoadingSpinner.vue';
import AdminSelect from '@/components/admin/AdminSelect.vue';
import { showError, showSuccess } from '@/utils/notifications';
import api from '@/services/api';

export default {
  name: 'BookManagement',
  components: { LoadingSpinner, AdminSelect },
  
  setup() {
    const store = useStore();
    const showAddModal = ref(false);
    const showDeleteModal = ref(false);
    const showWarningModal = ref(false);
    const warningTitle = ref('Không thể xóa sách');
    const warningMessage = ref('');
    const warningHint = ref('');
    const editingBook = ref(null);
    const selectedBook = ref(null);
    const errors = ref({});
    const searchTerm = ref('');
    const selectedCategory = ref('');
    const selectedAuthor = ref('');
    const selectedPublisher = ref('');
    const sortOption = ref('name_asc');
    const imageFile = ref(null);
    const imagePreviewUrl = ref(null);
    const fileInputRef = ref(null);
    const API_URL = import.meta.env.VITE_API_IMAGE_URL;

    const bookForm = ref({
      maSach: '',
      tenSach: '',
      maNXB: '',
      maTacGia: '',
      maTheLoai: '',
      donGia: null,
      soLuongHienCo: null,
      namXuatBan: new Date().getFullYear(),
      nguonGoc: ''
    });

    const getOriginalBookValues = () => ({
      tenSach: editingBook.value.tenSach,
      maNXB: editingBook.value.maNXB || editingBook.value.NhaXuatBan?.maNXB || '',
      maTacGia: editingBook.value.maTacGia || editingBook.value.TacGia?.maTacGia || '',
      maTheLoai: editingBook.value.maTheLoai || editingBook.value.TheLoai?.maTheLoai || '',
      donGia: editingBook.value.donGia,
      soLuongHienCo: editingBook.value.soLuongHienCo,
      namXuatBan: editingBook.value.namXuatBan,
      nguonGoc: editingBook.value.nguonGoc,
    });

    const getChangedBookFields = () => {
      const originalValues = getOriginalBookValues();
      return Object.keys(originalValues).filter((field) =>
        String(bookForm.value[field] ?? '') !== String(originalValues[field] ?? '')
      );
    };

    const loading = computed(() => store.getters['book/isLoading']);
    const error = computed(() => store.getters['book/error']);
    const books = computed(() => store.getters['book/allBooks']);
    const publishers = computed(() => store.getters['publisher/allPublishers']);
    const authors = computed(() => store.getters['author/allAuthors']);
    const categories = computed(() => store.getters['category/allCategories']); // Assuming category store exists
    const publisherOptions = computed(() => publishers.value.map(publisher => ({
      value: publisher.maNXB,
      label: publisher.tenNXB
    })));
    const authorOptions = computed(() => authors.value.map(author => ({
      value: author.maTacGia,
      label: author.tenTacGia
    })));
    const categoryOptions = computed(() => categories.value.map(category => ({
      value: category.maTheLoai,
      label: category.tenTheLoai
    })));

    const getCategoryCount = (categoryId) => books.value.filter(book =>
      String(book.maTheLoai) === String(categoryId)
    ).length;

    const hasBookFilters = computed(() => Boolean(
      searchTerm.value.trim() || selectedCategory.value || selectedAuthor.value || selectedPublisher.value
    ));

    const filteredBooks = computed(() => {
      let result = [...(books.value || [])];
      if (selectedCategory.value) result = result.filter(book => String(book.maTheLoai) === selectedCategory.value);
      if (selectedAuthor.value) result = result.filter(book => String(book.maTacGia) === selectedAuthor.value);
      if (selectedPublisher.value) result = result.filter(book => String(book.maNXB) === selectedPublisher.value);

      const search = searchTerm.value.trim().toLocaleLowerCase('vi');
      if (search) {
        result = result.filter(book => [
          book.maSach,
          book.tenSach,
          book.NhaXuatBan?.tenNXB,
          book.TacGia?.tenTacGia,
          book.TheLoai?.tenTheLoai,
          book.nguonGoc,
        ].some(value => String(value ?? '').toLocaleLowerCase('vi').includes(search)));
      }

      switch (sortOption.value) {
        case 'name_desc': result.sort((a, b) => (b.tenSach || '').localeCompare(a.tenSach || '', 'vi')); break;
        case 'newest': result.sort((a, b) => Number(b.namXuatBan || 0) - Number(a.namXuatBan || 0)); break;
        case 'price_asc': result.sort((a, b) => Number(a.donGia || 0) - Number(b.donGia || 0)); break;
        case 'price_desc': result.sort((a, b) => Number(b.donGia || 0) - Number(a.donGia || 0)); break;
        default: result.sort((a, b) => (a.tenSach || '').localeCompare(b.tenSach || '', 'vi'));
      }
      return result;
    });

    const clearFilters = () => {
      searchTerm.value = '';
      selectedCategory.value = '';
      selectedAuthor.value = '';
      selectedPublisher.value = '';
      sortOption.value = 'name_asc';
    };

    const validateField = (field) => {
      const newErrors = { ...errors.value };
      const currentYear = new Date().getFullYear();

      if (field === 'tenSach') {
        if (!bookForm.value.tenSach) {
          newErrors.tenSach = 'Tên sách là bắt buộc';
        } else {
          delete newErrors.tenSach;
        }
      }

      if (field === 'maNXB') {
        if (!bookForm.value.maNXB) {
          newErrors.maNXB = 'Nhà xuất bản là bắt buộc';
        } else {
          delete newErrors.maNXB;
        }
      }

      if (field === 'maTacGia') {
        if (!bookForm.value.maTacGia) {
          newErrors.maTacGia = 'Tác giả là bắt buộc';
        } else {
          delete newErrors.maTacGia;
        }
      }

      if (field === 'maTheLoai') {
        if (!bookForm.value.maTheLoai) {
          newErrors.maTheLoai = 'Thể loại là bắt buộc';
        } else {
          delete newErrors.maTheLoai;
        }
      }

      if (field === 'donGia') {
        if (bookForm.value.donGia === null || bookForm.value.donGia === '') {
          newErrors.donGia = 'Đơn giá là bắt buộc';
        } else if (bookForm.value.donGia < 0) {
          newErrors.donGia = 'Đơn giá phải lớn hơn hoặc bằng 0';
        } else {
          delete newErrors.donGia;
        }
      }

      if (field === 'soLuongHienCo') {
        if (bookForm.value.soLuongHienCo === null || bookForm.value.soLuongHienCo === '') {
          newErrors.soLuongHienCo = 'Số lượng hiện có là bắt buộc';
        } else if (bookForm.value.soLuongHienCo < 0) {
          newErrors.soLuongHienCo = 'Số lượng hiện có phải lớn hơn hoặc bằng 0';
        } else {
          delete newErrors.soLuongHienCo;
        }
      }

      if (field === 'namXuatBan') {
        if (!bookForm.value.namXuatBan) {
          newErrors.namXuatBan = 'Năm xuất bản là bắt buộc';
        } else if (bookForm.value.namXuatBan < 1900 || bookForm.value.namXuatBan > currentYear) {
          newErrors.namXuatBan = `Năm xuất bản phải từ 1900 đến ${currentYear}`;
        } else {
          delete newErrors.namXuatBan;
        }
      }

      if (field === 'nguonGoc') {
        if (!bookForm.value.nguonGoc) {
          newErrors.nguonGoc = 'Nguồn gốc là bắt buộc';
        } else {
          delete newErrors.nguonGoc;
        }
      }

      errors.value = newErrors;
    };

    const validateForm = () => {
      if (editingBook.value) {
        getChangedBookFields().forEach(validateField);
        return Object.keys(errors.value).length === 0;
      }

      const newErrors = {};
      const currentYear = new Date().getFullYear();

      if (!bookForm.value.tenSach) {
        newErrors.tenSach = 'Tên sách là bắt buộc';
      }
      if (!bookForm.value.maNXB) {
        newErrors.maNXB = 'Nhà xuất bản là bắt buộc';
      }
      if (!bookForm.value.maTacGia) {
        newErrors.maTacGia = 'Tác giả là bắt buộc';
      }
      if (!bookForm.value.maTheLoai) {
        newErrors.maTheLoai = 'Thể loại là bắt buộc';
      }
      if (bookForm.value.donGia === null || bookForm.value.donGia === '') {
        newErrors.donGia = 'Đơn giá là bắt buộc';
      } else if (bookForm.value.donGia < 0) {
        newErrors.donGia = 'Đơn giá phải lớn hơn hoặc bằng 0';
      }
      if (bookForm.value.soLuongHienCo === null || bookForm.value.soLuongHienCo === '') {
        newErrors.soLuongHienCo = 'Số lượng hiện có là bắt buộc';
      } else if (bookForm.value.soLuongHienCo < 0) {
        newErrors.soLuongHienCo = 'Số lượng hiện có phải lớn hơn hoặc bằng 0';
      }
      if (!bookForm.value.namXuatBan) {
        newErrors.namXuatBan = 'Năm xuất bản là bắt buộc';
      } else if (bookForm.value.namXuatBan < 1900 || bookForm.value.namXuatBan > currentYear) {
        newErrors.namXuatBan = `Năm xuất bản phải từ 1900 đến ${currentYear}`;
      }
      if (!bookForm.value.nguonGoc) {
        newErrors.nguonGoc = 'Nguồn gốc là bắt buộc';
      }

      errors.value = newErrors;
      return Object.keys(newErrors).length === 0;
    };

    const fetchData = async () => {
      try {
        console.log('Fetching data for books, publishers, authors, and categories...');
        await Promise.all([
          store.dispatch('book/fetchBooks'),
          store.dispatch('publisher/fetchPublishers'),
          store.dispatch('author/fetchAuthors'),
          store.dispatch('category/fetchCategories') // Assuming category store exists
        ]);
        console.log('Data fetched successfully');
      } catch (error) {
        console.error('Error fetching data:', {
          message: error.message,
          stack: error.stack,
          response: error.response?.data
        });
        showError(error.message || 'Lỗi khi tải dữ liệu');
      }
    };

    const clearSelectedImage = () => {
      imageFile.value = null;
      if (imagePreviewUrl.value) {
        URL.revokeObjectURL(imagePreviewUrl.value);
        imagePreviewUrl.value = null;
      }
      if (fileInputRef.value) {
        fileInputRef.value.value = '';
      }
    };

    const openAddModal = () => {
      editingBook.value = null;
      errors.value = {};
      bookForm.value = {
        maSach: '',
        tenSach: '',
        maNXB: '',
        maTacGia: '',
        maTheLoai: '',
        donGia: null,
        soLuongHienCo: null,
        namXuatBan: new Date().getFullYear(),
        nguonGoc: '',
        imagePath: ''
      };
      clearSelectedImage();
      showAddModal.value = true;
    };

    const closeModal = () => {
      showAddModal.value = false;
      editingBook.value = null;
      errors.value = {};
      bookForm.value = {
        maSach: '',
        tenSach: '',
        maNXB: '',
        maTacGia: '',
        maTheLoai: '',
        donGia: null,
        soLuongHienCo: null,
        namXuatBan: new Date().getFullYear(),
        nguonGoc: '',
        imagePath: ''
      };
      clearSelectedImage();
    };

    const getQuantityClass = (quantity) => {
      if (quantity === 0) return 'text-danger fw-bold';
      if (quantity <= 3) return 'text-warning fw-bold';
      return 'text-success';
    };

    const getQuantityMessage = (quantity) => {
      if (quantity === 0) return 'Hết sách';
      if (quantity <= 3) return 'Sắp hết sách';
      return '';
    };

    const editBook = (book) => {
      editingBook.value = book;
      errors.value = {};
      clearSelectedImage();
      bookForm.value = { 
        maSach: book.maSach,
        tenSach: book.tenSach,
        maNXB: book.maNXB || book.NhaXuatBan?.maNXB || '',
        maTacGia: book.maTacGia || book.TacGia?.maTacGia || '',
        maTheLoai: book.maTheLoai || book.TheLoai?.maTheLoai || '',
        donGia: book.donGia ?? null,
        soLuongHienCo: book.soLuongHienCo ?? null,
        namXuatBan: book.namXuatBan,
        nguonGoc: book.nguonGoc,
        imagePath: book.imagePath || ''
      };
      showAddModal.value = true;
    };

    const confirmDelete = (book) => {
      store.commit('book/SET_ERROR', null);
      selectedBook.value = book;
      showDeleteModal.value = true;
    };

    const handleDelete = async () => {
      try {
        console.log('Deleting book:', selectedBook.value.maSach);
        await store.dispatch('book/deleteBook', {
          maSach: selectedBook.value.maSach,
          maTacGia: selectedBook.value.maTacGia || selectedBook.value.TacGia?.maTacGia,
          maTheLoai: selectedBook.value.maTheLoai || selectedBook.value.TheLoai?.maTheLoai
        });
        await fetchData();
        showDeleteModal.value = false;
        selectedBook.value = null;
        showSuccess('Xóa sách thành công');
        console.log('Book deleted successfully');
      } catch (error) {
        const errorMessage = error.response?.data?.message || error.message || 'Lỗi khi xóa sách';
        store.commit('book/SET_ERROR', null);
        showDeleteModal.value = false;

        warningTitle.value = 'Không thể xóa sách!';
        warningMessage.value = errorMessage;

        if (errorMessage.includes('đang được mượn') || errorMessage.includes('chờ duyệt')) {
          warningHint.value = 'Quy tắc toàn vẹn: Sách này hiện đang có độc giả mượn hoặc nằm trong phiếu chờ duyệt. Không thể xóa sách khi độc giả chưa hoàn tất trả sách.';
        } else if (errorMessage.includes('còn trong kho')) {
          warningHint.value = 'Quy tắc toàn vẹn: Sách vẫn còn số lượng trong kho. Nếu sách đã thanh lý hết, vui lòng bấm "Sửa" và cập nhật số quyển về 0 trước khi xóa.';
        } else if (errorMessage.includes('lịch sử mượn/trả')) {
          warningHint.value = 'Quy tắc toàn vẹn: Sách đã phát sinh dữ liệu mượn/trả trong quá khứ. Hệ thống khóa xóa để bảo toàn dữ liệu lịch sử và báo cáo tài chính/thống kê của thư viện.';
        } else {
          warningHint.value = 'Quy tắc toàn vẹn: Vui lòng kiểm tra lại các ràng buộc dữ liệu liên quan đến cuốn sách này.';
        }

        showWarningModal.value = true;
        selectedBook.value = null;
        console.error('Error deleting book:', {
          message: error.message,
          stack: error.stack,
          response: error.response?.data
        });
      }
    };

    const handleSubmit = async () => {
      const isValid = validateForm();
      if (!isValid) {
        console.warn('Validation failed:', errors.value);
        return;
      }

      try {
        const formData = new FormData();
        if (editingBook.value) {
          const changedFields = getChangedBookFields();
          if (changedFields.length === 0 && !imageFile.value) {
            showError('Bạn chưa thay đổi thông tin nào');
            return;
          }
          changedFields.forEach((field) => {
            formData.append(field, bookForm.value[field]);
          });
          if (imageFile.value) {
            formData.append('image', imageFile.value);
          }
        } else {
          formData.append('tenSach', bookForm.value.tenSach);
          formData.append('maNXB', bookForm.value.maNXB);
          formData.append('maTacGia', bookForm.value.maTacGia);
          formData.append('maTheLoai', bookForm.value.maTheLoai);
          formData.append('donGia', bookForm.value.donGia);
          formData.append('soQuyen', bookForm.value.soLuongHienCo);
          formData.append('namXuatBan', bookForm.value.namXuatBan);
          formData.append('nguonGoc', bookForm.value.nguonGoc);
          if (imageFile.value) {
            formData.append('image', imageFile.value);
          }
        }

        console.log('Submitting book:', {
          tenSach: bookForm.value.tenSach,
          maNXB: bookForm.value.maNXB,
          maTacGia: bookForm.value.maTacGia,
          maTheLoai: bookForm.value.maTheLoai,
          donGia: bookForm.value.donGia,
          soQuyen: bookForm.value.soLuongHienCo,
          namXuatBan: bookForm.value.namXuatBan,
          nguonGoc: bookForm.value.nguonGoc,
          hasImage: !!imageFile.value
        });

        if (editingBook.value) {
          await store.dispatch('book/updateBook', {
            identity: {
              maSach: editingBook.value.maSach,
              maTacGia: editingBook.value.maTacGia || editingBook.value.TacGia?.maTacGia,
              maTheLoai: editingBook.value.maTheLoai || editingBook.value.TheLoai?.maTheLoai
            },
            bookData: formData
          });
          showSuccess('Cập nhật sách thành công');
          console.log('Book updated successfully');
        } else {
          const response = await store.dispatch('book/createBook', formData);
          console.log('Create book response:', response);
          showSuccess('Thêm sách mới thành công');
        }
        await fetchData();
        closeModal();
      } catch (error) {
        console.error('Error submitting book:', {
          message: error.message,
          stack: error.stack,
          response: error.response?.data
        });
        let errorMessage = error.response?.data?.message || error.message || 'Lỗi khi lưu sách';
        if (error.response?.data?.code === 11000) {
          errorMessage = 'Mã sách đã tồn tại';
          errors.value.maSach = errorMessage;
        } else if (error.response?.data?.errors?.maTacGia) {
          errorMessage = 'Tác giả là bắt buộc';
          errors.value.maTacGia = errorMessage;
        } else if (error.response?.data?.errors?.maNXB) {
          errorMessage = 'Nhà xuất bản là bắt buộc';
          errors.value.maNXB = errorMessage;
        } else if (error.response?.data?.errors?.maTheLoai) {
          errorMessage = 'Thể loại là bắt buộc';
          errors.value.maTheLoai = errorMessage;
        }
        showError(errorMessage);
        if (error.response?.data?.errors) {
          errors.value = { ...errors.value, ...error.response.data.errors };
        }
      }
    };

    const handleImageUpload = (event) => {
      const file = event.target.files?.[0];
      if (file) {
        imageFile.value = file;
        if (imagePreviewUrl.value) {
          URL.revokeObjectURL(imagePreviewUrl.value);
        }
        imagePreviewUrl.value = URL.createObjectURL(file);
        console.log('Image selected:', file.name);
      }
    };

    const formatCurrency = (value) => {
      return new Intl.NumberFormat('vi-VN', { 
        style: 'currency', 
        currency: 'VND' 
      }).format(value);
    };

    const clearError = () => {
      store.commit('book/SET_ERROR', null);
    };

    onMounted(fetchData);

    return {
      showAddModal,
      showDeleteModal,
      showWarningModal,
      warningTitle,
      warningMessage,
      warningHint,
      editingBook,
      selectedBook,
      bookForm,
      loading,
      getQuantityClass,
      getQuantityMessage,
      error,
      errors,
      books,
      publishers,
      authors,
      categories,
      publisherOptions,
      authorOptions,
      categoryOptions,
      searchTerm,
      selectedCategory,
      selectedAuthor,
      selectedPublisher,
      sortOption,
      getCategoryCount,
      hasBookFilters,
      clearFilters,
      filteredBooks,
      openAddModal,
      closeModal,
      editBook,
      confirmDelete,
      handleDelete,
      handleSubmit,
      formatCurrency,
      clearError,
      validateField,
      handleImageUpload,
      clearSelectedImage,
      imageFile,
      imagePreviewUrl,
      fileInputRef,
      API_URL
    };
  }
};
</script>

<style scoped>
.badge { font-size: 0.9em; }
.text-muted { font-size: 0.85em; font-style: italic; }
.book-management {
  --book-ink: #17382d;
  --book-muted: #71847a;
  --book-line: #e3e9e4;
  color: var(--book-ink);
}

.book-page-heading {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: 24px;
  margin-bottom: 25px;
  padding: 4px 0 22px;
  border-bottom: 1px solid var(--book-line);
}

.book-eyebrow {
  margin: 0 0 7px;
  color: #198264;
  font-size: 0.68rem;
  font-weight: 800;
  letter-spacing: 0.14em;
  text-transform: uppercase;
}

.book-heading-copy h2 {
  margin: 0;
  color: var(--book-ink);
  font-size: clamp(1.55rem, 2.5vw, 2.05rem);
  font-weight: 800;
  letter-spacing: -0.045em;
}

.book-heading-subtitle {
  margin: 7px 0 0;
  color: var(--book-muted);
  font-size: 0.88rem;
}

.book-add-button {
  display: inline-flex;
  align-items: center;
  gap: 9px;
  min-height: 46px;
  padding: 0 19px;
  border-radius: 13px;
  white-space: nowrap;
}

.book-search-panel {
  margin-bottom: 27px;
  padding: 14px 17px;
  border: 1px solid var(--book-line);
  border-radius: 17px;
  background: #fff;
  box-shadow: 0 7px 22px rgba(23, 56, 45, 0.045);
}

.book-filter-row { display:grid; grid-template-columns:minmax(240px,2fr) repeat(4,minmax(135px,1fr)); gap:10px; }
.book-search-control {
  display: flex;
  align-items: center;
  gap: 12px;
  width: 100%;
  min-width:0;
  min-height: 48px;
  padding: 0 6px 0 14px;
  border: 1px solid #dce5df;
  border-radius: 12px;
  background: #fbfcfb;
}

.book-search-icon { color: #82968c; }

.book-search-input.form-control {
  min-width: 0;
  min-height: 42px;
  padding: 0;
  border: 0;
  background: transparent;
  box-shadow: none;
  font-size: 0.86rem;
}

.book-search-input:focus { outline: 0; }

.book-search-clear { display:grid; width:30px; height:30px; flex:0 0 auto; place-items:center; border:0; border-radius:50%; background:#edf3ef; color:#71877b; }
.book-search-clear:hover { background:#e1ece5; color:#1d684c; }
.book-filter-control { display:flex; min-width:0; min-height:48px; align-items:center; gap:8px; padding:0 10px; border:1px solid #dce5df; border-radius:12px; background:#fbfcfb; color:#6d8579; }
.book-filter-control > i { flex:0 0 auto; font-size:.78rem; }
.book-filter-control select { width:100%; min-width:0; height:44px; border:0; outline:0; background:transparent; color:#29473a; font:inherit; font-size:.75rem; }
.book-sort-control { background:#f4f8f5; }
.book-quick-categories { display:flex; align-items:center; gap:7px; margin-top:12px; padding-top:11px; overflow-x:auto; border-top:1px dashed #dce7df; scrollbar-width:thin; }
.book-quick-label { flex:0 0 auto; margin-right:3px; color:#668073; font-size:.7rem; font-weight:800; text-transform:uppercase; }
.book-category-pill { flex:0 0 auto; padding:7px 12px; border:1px solid transparent; border-radius:999px; background:#f1f5f2; color:#526d60; font-size:.72rem; font-weight:650; transition:background .15s ease,color .15s ease,border-color .15s ease; }
.book-category-pill:hover { background:#e8f2ec; color:#206c50; }
.book-category-pill.active { border-color:#b9d9c8; background:#e7f3ec; color:#176b4b; font-weight:800; }
.book-clear-filters { flex:0 0 auto; margin-left:auto; padding:6px 10px; border:0; background:transparent; color:#b34a45; font-size:.71rem; font-weight:750; }
.book-clear-filters:hover { text-decoration:underline; }

@media(max-width:1100px) { .book-filter-row { grid-template-columns:repeat(3,minmax(0,1fr)); } .book-search-control { grid-column:span 3; } }
@media(max-width:650px) { .book-filter-row { grid-template-columns:repeat(2,minmax(0,1fr)); } .book-search-control { grid-column:span 2; } .book-sort-control { grid-column:span 2; } .book-search-panel { padding:11px; } .book-quick-categories { margin-right:-3px; } .book-quick-label { display:none; } }
@media(max-width:390px) { .book-filter-row { grid-template-columns:1fr; } .book-search-control,.book-sort-control { grid-column:auto; } }

.book-list-heading {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  margin: 0 2px 13px;
}

.book-list-heading h3 {
  display: inline;
  margin: 0;
  color: var(--book-ink);
  font-size: 1.02rem;
  font-weight: 800;
}

.book-list-heading p {
  display: inline;
  margin: 0 0 0 10px;
  color: #85948d;
  font-size: 0.75rem;
}

.book-result-count { color: #778980; font-size: 0.75rem; white-space: nowrap; }
.book-list { display: flex; flex-direction: column; gap: 11px; }

.book-row {
  display: grid;
  grid-template-columns: 64px minmax(230px, 1.35fr) minmax(360px, 1.25fr) 154px;
  align-items: center;
  gap: 19px;
  min-height: 108px;
  padding: 14px 17px;
  border: 1px solid var(--book-line);
  border-radius: 16px;
  background: #fff;
  box-shadow: 0 6px 17px rgba(23, 56, 45, 0.04);
  transition: border-color 160ms ease, box-shadow 160ms ease, transform 160ms ease;
}

.book-row:hover {
  transform: translateY(-1px);
  border-color: #c7dfd1;
  box-shadow: 0 10px 24px rgba(23, 56, 45, 0.075);
}

.book-cover-frame {
  width: 58px;
  height: 78px;
  overflow: hidden;
  border-radius: 8px;
  background: #f0f2ef;
  box-shadow: 0 3px 8px rgba(23, 56, 45, 0.12);
}

.book-cover-image { display: block; width: 100%; height: 100%; object-fit: cover; }
.book-main-info { min-width: 0; }

.book-id-chip {
  display: inline-flex;
  align-items: center;
  min-height: 20px;
  margin-bottom: 5px;
  padding: 1px 8px;
  border-radius: 7px;
  background: #f1f5f2;
  color: #72867b;
  font-size: 0.65rem;
  font-weight: 800;
}

.book-main-info h4 {
  overflow: hidden;
  margin: 0 0 5px;
  color: #18382d;
  font-size: 0.95rem;
  font-weight: 800;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.book-main-info p { display: flex; flex-wrap: wrap; gap: 0 7px; margin: 0; color: #71847a; font-size: 0.73rem; }
.book-meta-separator { color: #b3beb7; }

.book-facts {
  display: grid;
  grid-template-columns: minmax(90px, 1fr) minmax(70px, 0.75fr) minmax(118px, 1.1fr);
  align-items: center;
  gap: 12px;
  min-width: 0;
  padding-left: 18px;
  border-left: 1px solid #e9eeea;
}

.book-fact { display: flex; flex-direction: column; align-items: flex-start; gap: 5px; min-width: 0; }
.book-fact > span { color: #93a099; font-size: 0.62rem; font-weight: 800; letter-spacing: 0.07em; text-transform: uppercase; }
.book-fact > strong { color: #214334; font-size: 0.82rem; font-weight: 750; white-space: nowrap; }
.book-stock-fact { gap: 3px; }

.book-stock-fact .book-stock-badge {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  min-height: 27px;
  padding: 3px 9px;
  border-radius: 999px;
  background: #e9f6ee;
  color: #26724f;
  font-size: 0.71rem;
}

.book-stock-badge .fa-circle { font-size: 0.43rem; }
.book-stock-fact .book-stock-badge.text-warning { background: #fff3df; color: #a25f20 !important; }
.book-stock-fact .book-stock-badge.text-danger { background: #ffebeb; color: #b8373b !important; }
.book-stock-fact small { color: #a25f20; font-size: 0.63rem; font-style: normal; }
.book-stock-fact.book-stock-empty small { color: #b8373b; }

.book-actions {
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: 8px;
  min-height: 70px;
  padding-left: 16px;
  border-left: 1px solid #e9eeea;
}

.book-action-button {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 7px;
  min-height: 38px;
  padding: 0 12px;
  border: 1px solid transparent;
  border-radius: 10px;
  background: #fff;
  font-size: 0.73rem;
  font-weight: 750;
  transition: background 150ms ease, border-color 150ms ease, transform 150ms ease;
}

.book-action-button:hover { transform: translateY(-1px); }
.book-action-edit { border-color: #b9dfcb; background: #f1faf5; color: #1d7655; }
.book-action-edit:hover { border-color: #8ac9a8; background: #e4f5ea; }
.book-action-delete { border-color: #f3c4c1; background: #fff4f3; color: #c44f49; }
.book-action-delete:hover { border-color: #eaa19c; background: #ffe9e7; }

.book-empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 62px 20px;
  border: 1px dashed #d8e3dc;
  border-radius: 18px;
  background: rgba(255, 255, 255, 0.78);
  text-align: center;
}

.book-empty-icon { display: grid; width: 66px; height: 66px; margin-bottom: 17px; place-items: center; border-radius: 22px; background: #eaf5ef; color: #218261; font-size: 1.35rem; }
.book-empty-state h4 { margin: 0 0 7px; color: #19382d; font-size: 1rem; font-weight: 800; }
.book-empty-state p { margin: 0 0 17px; color: #778980; font-size: 0.83rem; }

@media (max-width: 1200px) {
  .book-row { grid-template-columns: 60px minmax(180px, 1fr) minmax(320px, 1.25fr) 136px; gap: 13px; }
  .book-facts { grid-template-columns: minmax(80px, 1fr) minmax(60px, 0.7fr) minmax(110px, 1fr); gap: 8px; padding-left: 12px; }
  .book-actions { gap: 5px; padding-left: 10px; }
  .book-action-button { gap: 5px; padding: 0 9px; }
}

@media (max-width: 900px) {
  .book-row { grid-template-columns: 60px minmax(0, 1fr) 148px; gap: 12px 15px; }
  .book-facts { grid-column: 2; grid-row: 2; padding: 10px 0 0; border-top: 1px solid #edf0ed; border-left: 0; }
  .book-actions { grid-column: 3; grid-row: 1 / span 2; flex-direction: column; align-items: stretch; justify-content: center; padding-left: 12px; border-left: 1px solid #e9eeea; }
}

@media (max-width: 575.98px) {
  .book-page-heading { align-items: flex-start; flex-direction: column; gap: 14px; }
  .book-add-button { width: 100%; justify-content: center; }
  .book-search-panel { padding: 10px; }
  .book-search-control { gap: 8px; padding-left: 10px; }
  .book-list-heading { align-items: flex-start; }
  .book-list-heading p { display: block; margin: 4px 0 0; }
  .book-row { grid-template-columns: 52px minmax(0, 1fr); gap: 10px 12px; padding: 12px; }
  .book-cover-frame { width: 50px; height: 68px; }
  .book-facts { grid-column: 1 / -1; grid-row: auto; grid-template-columns: 1fr 0.7fr 1.2fr; padding: 10px 0 0; border-top: 1px solid #edf0ed; }
  .book-actions { grid-column: 1 / -1; grid-row: auto; flex-direction: row; justify-content: flex-end; padding: 10px 0 0; border-top: 1px solid #edf0ed; border-left: 0; }
  .book-action-button { flex: 1; }
}
</style>
