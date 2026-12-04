<template>
  <div class="borrow-management">
    <LoadingSpinner :show="loading" />
    <header class="borrow-page-heading">
      <div><p class="borrow-eyebrow">Không gian quản trị</p><h2>Quản lý mượn sách</h2><p class="borrow-subtitle">Duyệt yêu cầu, theo dõi phiếu đang mượn và xác nhận sách trả.</p></div>
    </header>

    <section class="borrow-search-panel" aria-label="Tìm phiếu mượn">
      <i class="fas fa-search borrow-search-icon" aria-hidden="true"></i>
      <input v-model="searchTerm" class="form-control borrow-search-input" type="text" placeholder="Tìm theo tên hoặc mã độc giả, tên hoặc mã sách..." aria-label="Tìm phiếu theo độc giả hoặc sách">
      <span class="borrow-search-hint">Tìm kiếm trực tiếp</span>
    </section>

    <nav class="borrow-status-tabs" aria-label="Trạng thái phiếu mượn" role="tablist">
      <button type="button" class="borrow-tab" :class="{ active: currentTab === 'pending' }" :aria-selected="currentTab === 'pending'" role="tab" @click="currentTab = 'pending'"><span>Chờ duyệt</span><b>{{ requestCounts.pending }}</b></button>
      <button type="button" class="borrow-tab" :class="{ active: currentTab === 'active' }" :aria-selected="currentTab === 'active'" role="tab" @click="currentTab = 'active'"><span>Đang mượn</span><b>{{ requestCounts.active }}</b></button>
      <button type="button" class="borrow-tab" :class="{ active: currentTab === 'returnRequested' }" :aria-selected="currentTab === 'returnRequested'" role="tab" @click="currentTab = 'returnRequested'"><span>Chờ xác nhận trả</span><b>{{ requestCounts.returnRequested }}</b></button>
      <button type="button" class="borrow-tab" :class="{ active: currentTab === 'rejected' }" :aria-selected="currentTab === 'rejected'" role="tab" @click="currentTab = 'rejected'"><span>Từ chối</span><b>{{ requestCounts.rejected }}</b></button>
      <button type="button" class="borrow-tab" :class="{ active: currentTab === 'returned' }" :aria-selected="currentTab === 'returned'" role="tab" @click="currentTab = 'returned'"><span>Đã trả</span><b>{{ requestCounts.returned }}</b></button>
    </nav>

    <section class="borrow-requests-section" aria-label="Danh sách phiếu mượn">
      <div class="borrow-list-heading"><div><h3>{{ currentTabLabel }}</h3><p>{{ filteredRequests.length }} phiếu trong danh sách<span v-if="currentTab === 'pending'" class="borrow-priority-note"> · Ưu tiên yêu cầu gửi trước</span></p></div><span class="borrow-list-live"><i></i> Cập nhật từ hệ thống</span></div>

      <div v-if="filteredRequests.length" class="borrow-request-list">
        <article v-for="request in filteredRequests" :key="`${request.maPhieuMuon}:${request.maDocGia}`" class="borrow-request-card">
          <div class="borrow-request-topline">
            <span class="borrow-request-id">Phiếu mượn <strong>#PM{{ request.maPhieuMuon }}</strong></span>
            <span class="borrow-status-badge" :class="getStatusBadgeClass(request.trangThaiHienThi || request.trangThai)">{{ request.trangThaiHienThi || request.trangThai }}<small v-if="request.yeuCauTraAt">Yêu cầu trả · {{ formatDate(request.yeuCauTraAt) }}</small></span>
          </div>

          <div class="borrow-request-grid">
            <div class="borrow-reader-block">
              <span class="borrow-field-label">Độc giả</span>
              <div class="borrow-reader-identity"><span class="borrow-reader-avatar">{{ request.DocGia?.fullName?.trim().split(/\s+/).pop()?.slice(0, 1).toUpperCase() || 'Đ' }}</span><div><strong>{{ request.DocGia?.fullName || 'Chưa có thông tin' }}</strong><small>Mã độc giả · {{ request.DocGia?.maDocGia || request.maDocGia || 'N/A' }}</small><small v-if="request.DocGia?.email">{{ request.DocGia.email }}</small></div></div>
            </div>

            <div class="borrow-books-block">
              <span class="borrow-field-label">Sách trong phiếu <b>{{ request.ChiTietPhieuMuons?.length || 0 }}</b></span>
              <div v-for="ct in request.ChiTietPhieuMuons" :key="`${ct.maChiTietPM}:${ct.maPhieuMuon}:${ct.maSach}`" class="borrow-book-line">
                <div><strong>{{ ct.Sach?.tenSach || ct.tenSach || 'Chưa có tên sách' }}</strong><small>Mã sách · {{ ct.Sach?.maSach || ct.maSach || 'N/A' }}<span v-if="ct.soLuongSachMuon"> · SL {{ ct.soLuongSachMuon }}</span></small></div>
                <span class="borrow-book-stock" :class="getQuantityClass(ct.Sach?.soLuongHienCo)">Còn {{ ct.Sach?.soLuongHienCo || 0 }}</span>
              </div>
            </div>

            <div class="borrow-date-block"><span class="borrow-field-label">Ngày mượn</span><strong><i class="far fa-calendar"></i>{{ formatDate(request.ngayMuon) }}</strong><span class="borrow-field-label borrow-due-label">Ngày trả</span><strong><i class="far fa-calendar-check"></i>{{ request.ngayTra ? formatDate(request.ngayTra) : 'Chưa xác định' }}</strong></div>

            <div class="borrow-fine-block"><span class="borrow-field-label">Tiền phạt</span><template v-if="request.trangThai === 'Đã trả' && hasReturns(request)"><strong>{{ formatCurrency(getTotalFine(request)) }}</strong><small v-if="getTotalCompensation(request)" class="borrow-compensation">Bồi thường · {{ formatCurrency(getTotalCompensation(request)) }}</small><button v-if="request.DocGia?.noBoiThuong > 0 && getTotalFine(request) > 0" type="button" class="borrow-settle-button" @click="settleDebt(request)"><i class="fas fa-check"></i> Ghi nhận đã thu</button></template><strong v-else class="borrow-no-fine">Chưa ghi nhận</strong></div>
          </div>

          <div class="borrow-request-footer">
            <span class="borrow-item-total"><i class="fas fa-book-open"></i>{{ request.ChiTietPhieuMuons?.reduce((sum, item) => sum + Number(item.soLuongSachMuon || 1), 0) || 0 }} quyển</span>
            <div class="borrow-actions">
              <template v-if="request.trangThai === 'Chờ duyệt'"><button type="button" class="borrow-action borrow-approve" @click="showConfirmAction('approve', request)"><i class="fas fa-check"></i>Duyệt phiếu</button><button type="button" class="borrow-action borrow-reject" @click="showConfirmAction('reject', request)"><i class="fas fa-xmark"></i>Từ chối</button></template>
              <button v-if="request.trangThai === 'Đang mượn' && request.yeuCauTraAt" type="button" class="borrow-action borrow-return" @click="showConfirmAction('return', request)"><i class="fas fa-box-open"></i>Xác nhận trả sách</button>
              <button v-if="['Đang mượn', 'Đã trả'].includes(request.trangThai)" type="button" class="borrow-action borrow-slip" @click="downloadBorrowSlip(request.maPhieuMuon, request.maDocGia || request.DocGia?.maDocGia)"><i class="fas fa-download"></i>Phiếu mượn</button>
              <button v-if="request.trangThai === 'Đã trả' && hasReturns(request)" type="button" class="borrow-action borrow-slip" @click="downloadReturnSlip(firstReturn(request)?.returnRow.maPhieuTra, firstReturn(request)?.detail.maChiTietPM)"><i class="fas fa-download"></i>Phiếu trả</button>
              <button v-if="request.trangThai === 'Đã trả' && firstPenalizedReturn(request) !== null" type="button" class="borrow-action borrow-penalty-slip" @click="downloadPenaltyForm(firstPenalizedReturn(request)?.returnRow.maPhieuTra, firstPenalizedReturn(request)?.detail.maChiTietPM)"><i class="fas fa-file-invoice-dollar"></i>Phiếu phạt</button>
            </div>
          </div>
        </article>
      </div>

      <div v-else class="borrow-empty-state"><div class="borrow-empty-icon"><i class="fas fa-inbox"></i></div><h4>{{ searchTerm ? 'Không tìm thấy phiếu phù hợp' : 'Chưa có phiếu ở trạng thái này' }}</h4><p>{{ searchTerm ? 'Thử tìm theo tên hoặc mã độc giả, tên hoặc mã sách khác.' : 'Các phiếu sẽ xuất hiện tại đây khi có cập nhật mới.' }}</p></div>
    </section>
    <div class="modal" tabindex="-1" :class="{ 'd-block': showConfirmModal }">
      <div class="modal-dialog">
        <div class="modal-content">
          <div class="modal-header">
            <h5 class="modal-title">Xác nhận {{ getActionTitle }}</h5>
            <button type="button" class="btn-close" @click="closeConfirmModal"></button>
          </div>
          <div class="modal-body">
            <p>{{ confirmMessage }}</p>
            <div v-if="selectedAction === 'approve' && selectedRequest?.ChiTietPhieuMuons?.some(item => Number(item.soLuongSachMuon || 1) > Number(item.Sach?.soLuongHienCo || 0))" class="alert alert-warning">
              <strong>Số lượng sẽ được điều chỉnh theo tồn kho:</strong>
              <ul class="mb-0 mt-2">
                <li v-for="item in selectedRequest.ChiTietPhieuMuons.filter(book => Number(book.soLuongSachMuon || 1) > Number(book.Sach?.soLuongHienCo || 0))" :key="item.maSach">
                  {{ item.Sach?.tenSach || item.tenSach }}: yêu cầu {{ item.soLuongSachMuon || 1 }}, hiện còn {{ item.Sach?.soLuongHienCo || 0 }}, sẽ duyệt {{ Math.min(Number(item.soLuongSachMuon || 1), Number(item.Sach?.soLuongHienCo || 0)) }} quyển.
                </li>
              </ul>
            </div>
            <div v-if="selectedAction === 'return' && selectedRequest" class="return-condition-list">
              <div v-for="item in selectedRequest.ChiTietPhieuMuons" :key="item.maSach" class="border rounded p-3 mb-2">
                <div class="fw-semibold">{{ item.tenSach || item.Sach?.tenSach }} <small class="text-muted">× {{ item.soLuongSachMuon }}</small></div>
                <label class="form-label small mt-2 mb-1">Tình trạng khi nhận trả</label>
                <select v-model="returnConditions[item.maSach]" class="form-select form-select-sm">
                  <option value="nguyen_ven">Nguyên vẹn — không bồi thường</option>
                  <option value="hu_hong_nhe">Hư hỏng nhẹ — 20% đơn giá</option>
                  <option value="hu_hong_nang">Hư hỏng nặng — 100% đơn giá + 20.000đ/quyển</option>
                  <option value="mat">Mất sách — 100% đơn giá + 20.000đ/quyển</option>
                </select>
              </div>
              <div class="alert alert-warning mb-0">Phí bồi thường ước tính: <strong>{{ formatCurrency(estimatedCompensation) }}</strong>. Phí trễ hạn (nếu có) được tính riêng.</div>
            </div>
          </div>
          <div class="modal-footer">
            <button type="button" class="btn btn-secondary" @click="closeConfirmModal">Hủy</button>
            <button
              type="button"
              :class="getActionButtonClass"
              @click="handleConfirmAction"
              :disabled="loading"
            >
              {{ loading ? 'Đang xử lý...' : getActionButtonText }}
            </button>
          </div>
        </div>
      </div>
    </div>
    <div class="modal-backdrop fade show" v-if="showConfirmModal"></div>
  </div>
</template>

<script>
import '@/assets/admin-management.css';
import { ref, computed, onMounted, onBeforeUnmount, getCurrentInstance } from 'vue';
import { useStore } from 'vuex';
import LoadingSpinner from '@/components/LoadingSpinner.vue';
import { showError } from '@/utils/notifications';
import api from '@/services/api';

export default {
  name: 'BorrowManagement',
  components: { LoadingSpinner },
  setup() {
    const store = useStore();
    const currentTab = ref('pending');
    const handleAdminBorrowTab = event => {
      if (['pending', 'returnRequested'].includes(event.detail?.tab)) currentTab.value = event.detail.tab;
    };
    const loading = ref(false);
    const { proxy } = getCurrentInstance();
    const showConfirmModal = ref(false);
    const selectedRequest = ref(null);
    const selectedAction = ref('');
    const returnConditions = ref({});
    const searchTerm = ref('');

    const borrowRequests = computed(() => store.getters['borrow/allBorrowRequests']);
    const estimatedCompensation = computed(() => {
      if (!selectedRequest.value) return 0;
      return selectedRequest.value.ChiTietPhieuMuons.reduce((sum, item) => {
        const condition = returnConditions.value[item.maSach] || 'nguyen_ven';
        const unitPrice = Number(item.Sach?.donGia || 0);
        const qty = Number(item.soLuongSachMuon || 1);
        return sum + (condition === 'hu_hong_nhe' ? Math.round(unitPrice * 0.2) * qty
          : ['hu_hong_nang', 'mat'].includes(condition) ? (unitPrice + 20000) * qty : 0);
      }, 0);
    });
    const formatCurrency = value => `${new Intl.NumberFormat('vi-VN').format(value)} VNĐ`;

    const requestCounts = computed(() => {
      const requests = borrowRequests.value || [];
      return {
        pending: requests.filter(request => request.trangThai === 'Chờ duyệt').length,
        active: requests.filter(request => request.trangThai === 'Đang mượn' && !request.yeuCauTraAt).length,
        returnRequested: requests.filter(request => request.trangThai === 'Đang mượn' && !!request.yeuCauTraAt).length,
        rejected: requests.filter(request => request.trangThai === 'Từ chối').length,
        returned: requests.filter(request => request.trangThai === 'Đã trả').length,
      };
    });

    const currentTabLabel = computed(() => ({
      pending: 'Phiếu chờ duyệt',
      active: 'Phiếu đang mượn',
      returnRequested: 'Phiếu chờ xác nhận trả',
      rejected: 'Phiếu bị từ chối',
      returned: 'Phiếu đã trả',
    })[currentTab.value] || 'Danh sách phiếu');
    const filteredRequests = computed(() => {
      let requests = borrowRequests.value;

      const filters = {
        pending: request => request.trangThai === 'Chờ duyệt',
        active: request => request.trangThai === 'Đang mượn' && !request.yeuCauTraAt,
        returnRequested: request => request.trangThai === 'Đang mượn' && !!request.yeuCauTraAt,
        rejected: request => request.trangThai === 'Từ chối',
        returned: request => request.trangThai === 'Đã trả'
      };
      if (filters[currentTab.value]) requests = requests.filter(filters[currentTab.value]);

      if (searchTerm.value.trim()) {
        const search = searchTerm.value.toLowerCase().trim();
        requests = requests.filter(request =>
          (request.DocGia?.fullName || '').toLowerCase().includes(search) ||
          request.DocGia?.maDocGia?.toString().includes(search) ||
          request.ChiTietPhieuMuons.some(ct =>
            ct.Sach?.tenSach?.toLowerCase().includes(search) ||
            ct.Sach?.maSach?.toString().includes(search)
          )
        );
      }

      // Serve pending requests in the order they were submitted. Mongo documents
      // include createdAt; the increasing request ID is a stable fallback.
      if (currentTab.value === 'pending') {
        requests = [...requests].sort((a, b) => {
          const createdA = Date.parse(a.createdAt || a.ngayTao || '');
          const createdB = Date.parse(b.createdAt || b.ngayTao || '');
          if (Number.isFinite(createdA) && Number.isFinite(createdB) && createdA !== createdB) {
            return createdA - createdB;
          }
          return Number(a.maPhieuMuon || 0) - Number(b.maPhieuMuon || 0);
        });
      }

      return requests;
    });

    const getReturns = (request) => request.ChiTietPhieuMuons.flatMap(detail =>
      detail.PhieuTra.map(returnRow => ({ detail, returnRow }))
    );
    const hasReturns = (request) => getReturns(request).length > 0;
    const firstReturn = (request) => getReturns(request)[0] || null;
    const firstPenalizedReturn = (request) => getReturns(request).find(
      ({ returnRow }) => Number(returnRow.tienPhat) > 0
    ) || null;
    const getTotalFine = (request) => getReturns(request).reduce(
      (total, { returnRow }) => total + Number(returnRow.tienPhat || 0) + Number(returnRow.tienBoiThuong || 0), 0
    );
    const getTotalCompensation = request => getReturns(request).reduce((sum, { returnRow }) => sum + Number(returnRow.tienBoiThuong || 0), 0);
    const settleDebt = async request => {
      try {
        await api.post(`/docgia/${request.maDocGia}/settle-debt`);
        proxy.$toast.show('Đã ghi nhận thanh toán và mở khóa tài khoản', 'success');
        await fetchBorrowRequests();
      } catch (error) {
        proxy.$toast.show(error.response?.data?.error || 'Không thể ghi nhận thanh toán', 'danger');
      }
    };

    const getActionTitle = computed(() => {
      const titles = {
        approve: 'duyệt yêu cầu',
        reject: 'từ chối yêu cầu',
        return: 'xác nhận trả sách'
      };
      return titles[selectedAction.value] || '';
    });

    const confirmMessage = computed(() => {
      if (!selectedRequest.value) return '';
      const messages = {
        approve: `Bạn có chắc muốn duyệt yêu cầu mượn sách của độc giả "${selectedRequest.value.DocGia?.fullName}" không?`,
        reject: `Bạn có chắc muốn từ chối yêu cầu mượn sách của độc giả "${selectedRequest.value.DocGia?.fullName}" không?`,
        return: `Chỉ xác nhận sau khi đã nhận sách thực tế từ độc giả "${selectedRequest.value.DocGia?.fullName}". Tiếp tục?`
      };
      return messages[selectedAction.value] || '';
    });

    const getActionButtonClass = computed(() => {
      const classes = {
        approve: 'btn btn-success',
        reject: 'btn btn-danger',
        return: 'btn btn-info'
      };
      return classes[selectedAction.value] || 'btn btn-primary';
    });

    const getActionButtonText = computed(() => {
      const texts = {
        approve: 'Duyệt',
        reject: 'Từ chối',
        return: 'Xác nhận'
      };
      return texts[selectedAction.value] || '';
    });

    const formatDate = (date) => {
      return date ? new Date(date).toLocaleDateString('vi-VN') : '-';
    };

    const getStatusBadgeClass = (status) => {
      const classes = {
        'Chờ duyệt': 'badge bg-warning',
        'Đang mượn': 'badge bg-success',
        'Chờ xác nhận trả': 'badge bg-warning text-dark',
        'Từ chối': 'badge bg-danger',
        'Đã trả': 'badge bg-info'
      };
      return classes[status] || 'badge bg-secondary';
    };

    const getQuantityClass = (quantity) => {
      if (quantity <= 0) return 'text-danger fw-bold';
      if (quantity < 3) return 'text-warning fw-bold';
      return 'text-success';
    };

    const fetchBorrowRequests = async () => {
      loading.value = true;
      try {
        await store.dispatch('borrow/fetchBorrowRequests');
      } catch (error) {
        showError(error.response?.data?.message || 'Có lỗi xảy ra');
      } finally {
        loading.value = false;
      }
    };

    const downloadBorrowSlip = async (maPhieuMuon, maDocGia) => {
      try {
        loading.value = true;
        const response = await api.get(`/muonsach/export/borrow/${encodeURIComponent(maPhieuMuon)}/${encodeURIComponent(maDocGia)}`, { responseType: 'blob' });
        const url = window.URL.createObjectURL(new Blob([response.data]));
        const link = document.createElement('a');
        link.href = url;
        link.setAttribute('download', `phieu_muon_${maPhieuMuon}.pdf`);
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        window.URL.revokeObjectURL(url);
      } catch (err) {
        showError(err.response?.data?.message || 'Không thể tải phiếu mượn');
      } finally {
        loading.value = false;
      }
    };

    const downloadReturnSlip = async (maPhieuTra, maChiTietPM) => {
      try {
        loading.value = true;
        const response = await api.get(`/muonsach/export/return/${encodeURIComponent(maPhieuTra)}/${encodeURIComponent(maChiTietPM)}`, { responseType: 'blob' });
        const url = window.URL.createObjectURL(new Blob([response.data]));
        const link = document.createElement('a');
        link.href = url;
        link.setAttribute('download', `phieu_tra_${maPhieuTra}.pdf`);
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        window.URL.revokeObjectURL(url);
      } catch (err) {
        showError(err.response?.data?.message || 'Không thể tải phiếu trả');
      } finally {
        loading.value = false;
      }
    };

    const downloadPenaltyForm = async (maPhieuTra, maChiTietPM) => {
      try {
        loading.value = true;
        const response = await api.get(`/muonsach/export/penalty/${encodeURIComponent(maPhieuTra)}/${encodeURIComponent(maChiTietPM)}`, { responseType: 'blob' });
        const url = window.URL.createObjectURL(new Blob([response.data]));
        const link = document.createElement('a');
        link.href = url;
        link.setAttribute('download', `form_phat_${maPhieuTra}.pdf`);
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        window.URL.revokeObjectURL(url);
      } catch (err) {
        showError(err.response?.data?.message || 'Không thể tải phiếu phạt');
      } finally {
        loading.value = false;
      }
    };

    const showConfirmAction = (action, request) => {
      selectedAction.value = action;
      selectedRequest.value = request;
      returnConditions.value = Object.fromEntries((request.ChiTietPhieuMuons || []).map(item => [item.maSach, 'nguyen_ven']));
      showConfirmModal.value = true;
    };

    const closeConfirmModal = () => {
      showConfirmModal.value = false;
      selectedRequest.value = null;
      selectedAction.value = '';
      returnConditions.value = {};
    };

    const handleConfirmAction = async () => {
      const statusMap = {
        approve: 'Đang mượn',
        reject: 'Từ chối',
        return: 'Đã trả'
      };

      await updateStatus({
        maPhieuMuon: selectedRequest.value.maPhieuMuon,
        maDocGia: selectedRequest.value.maDocGia || selectedRequest.value.DocGia?.maDocGia,
        status: statusMap[selectedAction.value]
        ,tinhTrangSach: selectedAction.value === 'return' ? returnConditions.value : undefined
      });
      closeConfirmModal();
    };

    const updateStatus = async (identity) => {
      loading.value = true;
      try {
        const result = await store.dispatch('borrow/updateBorrowStatus', identity);
        const adjusted = result?.adjustedQuantities || [];
        const quantityNote = identity.status === 'Đang mượn' && adjusted.length
          ? ` Đã duyệt theo tồn kho: ${adjusted.map(item => `${item.tenSach} ${item.approved}/${item.requested} quyển`).join(', ')}.`
          : '';
        proxy.$toast.show(`Cập nhật trạng thái thành công.${quantityNote}`, 'success');
        await fetchBorrowRequests();
      } catch (error) {
        proxy.$toast.show(error.response?.data?.message || 'Có lỗi xảy ra', 'danger');
      } finally {
        loading.value = false;
      }
    };

    onMounted(fetchBorrowRequests);
    onMounted(() => window.addEventListener('admin-borrow-tab', handleAdminBorrowTab));
    onBeforeUnmount(() => window.removeEventListener('admin-borrow-tab', handleAdminBorrowTab));

    return {
      currentTab,
      requestCounts,
      currentTabLabel,
      loading,
      searchTerm,
      filteredRequests,
      showConfirmModal,
      selectedRequest,
      selectedAction,
      returnConditions,
      estimatedCompensation,
      formatCurrency,
      getActionTitle,
      hasReturns,
      firstReturn,
      firstPenalizedReturn,
      getTotalFine,
      getTotalCompensation,
      settleDebt,
      confirmMessage,
      getActionButtonClass,
      getActionButtonText,
      formatDate,
      getStatusBadgeClass,
      getQuantityClass,
      showConfirmAction,
      closeConfirmModal,
      handleConfirmAction,
      updateStatus,
      downloadBorrowSlip,
      downloadReturnSlip,
      downloadPenaltyForm
    };
  }
};
</script>

<style scoped>
.badge {
  font-size: 0.9em;
}
.text-danger {
  color: #dc3545 !important;
}
.text-warning {
  color: #ffc107 !important;
}
.text-success {
  color: #198754 !important;
}
.borrow-management { --borrow-ink:#17382d; --borrow-muted:#71847a; --borrow-line:#e3e9e4; color:var(--borrow-ink); }
.borrow-page-heading { display:flex; align-items:flex-end; justify-content:space-between; gap:24px; margin-bottom:24px; padding:4px 0 20px; border-bottom:1px solid var(--borrow-line); }
.borrow-eyebrow { margin:0 0 7px; color:#198264; font-size:.68rem; font-weight:800; letter-spacing:.14em; text-transform:uppercase; }
.borrow-page-heading h2 { margin:0; color:#17382d; font-size:clamp(1.55rem,2.5vw,2.05rem); font-weight:800; letter-spacing:-.045em; }
.borrow-subtitle { margin:7px 0 0; color:var(--borrow-muted); font-size:.88rem; }
.borrow-search-panel { display:flex; align-items:center; gap:12px; width:min(100%,820px); min-height:56px; margin-bottom:20px; padding:0 15px; border:1px solid #dce5df; border-radius:14px; background:#fff; box-shadow:0 5px 17px rgba(23,56,45,.04); }
.borrow-search-icon { color:#82968c; }
.borrow-search-input.form-control { min-width:0; min-height:48px; padding:0; border:0; background:transparent; box-shadow:none; font-size:.86rem; }
.borrow-search-input:focus { outline:0; }
.borrow-search-hint { color:#92a098; font-size:.69rem; white-space:nowrap; }
.borrow-status-tabs { display:flex; align-items:center; gap:5px; margin:0 0 18px; padding:8px; overflow-x:auto; border:1px solid #e4eae5; border-radius:15px; background:#fff; scrollbar-width:thin; }
.borrow-tab { display:inline-flex; flex:0 0 auto; align-items:center; gap:10px; min-height:42px; padding:0 14px; border:0; border-radius:10px; background:transparent; color:#6f8178; font-size:.79rem; font-weight:700; white-space:nowrap; transition:background 150ms ease,color 150ms ease; }
.borrow-tab b { display:inline-grid; min-width:23px; height:23px; padding:0 6px; place-items:center; border-radius:999px; background:#f0f3f0; color:#6b8075; font-size:.68rem; }
.borrow-tab:hover { background:#f5f8f5; color:#285c48; }
.borrow-tab.active { background:#e8f5ee; color:#176b50; }
.borrow-tab.active b { background:#d3ebdc; color:#176b50; }
.borrow-requests-section { min-width:0; }
.borrow-list-heading { display:flex; align-items:center; justify-content:space-between; gap:16px; margin:0 2px 13px; }
.borrow-list-heading h3 { margin:0; color:#17382d; font-size:1rem; font-weight:800; }
.borrow-list-heading p { margin:4px 0 0; color:#85948d; font-size:.74rem; }
.borrow-priority-note { color:#188362; font-weight:700; }
.borrow-list-live { display:inline-flex; align-items:center; gap:7px; color:#6f8579; font-size:.7rem; }
.borrow-list-live i { width:7px; height:7px; border-radius:50%; background:#1fa57a; box-shadow:0 0 0 3px rgba(31,165,122,.12); }
.borrow-request-list { display:flex; flex-direction:column; gap:12px; }
.borrow-request-card { overflow:hidden; border:1px solid #e1e8e2; border-radius:17px; background:#fff; box-shadow:0 6px 18px rgba(23,56,45,.045); transition:border-color 150ms ease,box-shadow 150ms ease; }
.borrow-request-card:hover { border-color:#c8dfd2; box-shadow:0 10px 24px rgba(23,56,45,.075); }
.borrow-request-topline { display:flex; align-items:center; justify-content:space-between; gap:12px; min-height:48px; padding:8px 17px; border-bottom:1px solid #edf0ed; background:#fbfcfb; }
.borrow-request-id { color:#74877d; font-size:.72rem; }
.borrow-request-id strong { display:inline-flex; margin-left:5px; padding:4px 8px; border-radius:7px; background:#edf4ef; color:#267354; font-size:.72rem; font-family:ui-monospace,monospace; }
.borrow-status-badge { display:inline-flex; flex-direction:column; align-items:flex-end; gap:2px; padding:5px 10px; border-radius:999px; font-size:.68rem; font-weight:800; line-height:1.2; white-space:nowrap; }
.borrow-status-badge small { font-size:.61rem; font-weight:600; opacity:.82; }
.borrow-request-grid { display:grid; grid-template-columns:minmax(200px,1.05fr) minmax(270px,1.55fr) minmax(130px,.72fr) minmax(145px,.8fr); gap:16px; padding:17px; }
.borrow-field-label { display:block; margin-bottom:9px; color:#87978f; font-size:.63rem; font-weight:800; letter-spacing:.065em; text-transform:uppercase; }
.borrow-reader-identity { display:flex; align-items:flex-start; gap:10px; min-width:0; }
.borrow-reader-avatar { display:grid; width:38px; height:38px; flex:0 0 auto; place-items:center; border:1px solid #d8ebe0; border-radius:12px; background:#eaf5ef; color:#207657; font-size:.85rem; font-weight:850; }
.borrow-reader-identity > div { display:flex; min-width:0; flex-direction:column; gap:4px; }
.borrow-reader-identity strong { overflow:hidden; color:#18382d; font-size:.82rem; font-weight:800; text-overflow:ellipsis; }
.borrow-reader-identity small { color:#7a8c83; font-size:.68rem; overflow-wrap:anywhere; }
.borrow-books-block { min-width:0; }
.borrow-books-block .borrow-field-label b { display:inline-grid; min-width:19px; height:19px; margin-left:4px; place-items:center; border-radius:50%; background:#edf4ef; color:#267354; font-size:.63rem; }
.borrow-book-line { display:flex; align-items:center; justify-content:space-between; gap:9px; padding:8px 10px; border:1px solid #edf0ed; border-radius:10px; background:#fcfdfc; }
.borrow-book-line + .borrow-book-line { margin-top:6px; }
.borrow-book-line > div { display:flex; min-width:0; flex-direction:column; gap:3px; }
.borrow-book-line strong { overflow:hidden; color:#28483a; font-size:.75rem; font-weight:750; text-overflow:ellipsis; }
.borrow-book-line small { color:#84948c; font-size:.64rem; }
.borrow-book-stock { flex:0 0 auto; padding:4px 7px; border-radius:999px; background:#eaf5ef; color:#26724f; font-size:.62rem; font-weight:750; }
.borrow-book-stock.text-warning { background:#fff3df; color:#a25f20!important; }
.borrow-book-stock.text-danger { background:#ffebeb; color:#b8373b!important; }
.borrow-date-block,.borrow-fine-block { display:flex; min-width:0; flex-direction:column; align-items:flex-start; padding-left:15px; border-left:1px solid #e9eeea; }
.borrow-date-block > strong { display:flex; align-items:center; gap:7px; color:#395649; font-size:.76rem; font-weight:750; white-space:nowrap; }
.borrow-date-block > strong i { color:#729185; font-size:.7rem; }
.borrow-due-label { margin:12px 0 6px; }
.borrow-fine-block > strong { color:#b74646; font-size:.82rem; font-weight:800; }
.borrow-fine-block > .borrow-no-fine { color:#93a099; font-size:.72rem; font-weight:650; }
.borrow-compensation { margin-top:4px; color:#bb4949; font-size:.65rem; }
.borrow-settle-button { display:inline-flex; align-items:center; gap:5px; margin-top:7px; padding:5px 8px; border:1px solid #b9dfcb; border-radius:8px; background:#f1faf5; color:#1d7655; font-size:.65rem; font-weight:750; }
.borrow-settle-button:hover { background:#e4f5ea; }
.borrow-request-footer { display:flex; align-items:center; justify-content:space-between; gap:12px; min-height:54px; padding:9px 17px; border-top:1px solid #edf0ed; background:#fcfdfc; }
.borrow-item-total { display:inline-flex; align-items:center; gap:7px; color:#71847a; font-size:.69rem; white-space:nowrap; }
.borrow-item-total i { color:#41866a; }
.borrow-actions { display:flex; flex-wrap:wrap; justify-content:flex-end; gap:7px; }
.borrow-action { display:inline-flex; align-items:center; gap:6px; min-height:33px; padding:0 10px; border:1px solid transparent; border-radius:9px; font-size:.67rem; font-weight:750; white-space:nowrap; transition:background 140ms ease,transform 140ms ease; }
.borrow-action:hover { transform:translateY(-1px); }
.borrow-approve { border-color:#b9dfcb; background:#eaf7ef; color:#23744e; }
.borrow-approve:hover { background:#d9f0e2; }
.borrow-reject { border-color:#f0c9c8; background:#fff3f2; color:#b74848; }
.borrow-reject:hover { background:#ffe5e3; }
.borrow-return { border-color:#b8dce4; background:#eef8fa; color:#28768a; }
.borrow-return:hover { background:#ddf1f5; }
.borrow-slip { border-color:#dfe6e1; background:#fff; color:#597166; }
.borrow-slip:hover { background:#f2f7f3; }
.borrow-penalty-slip { border-color:#f0dfb5; background:#fff9ea; color:#9b6a15; }
.borrow-penalty-slip:hover { background:#fff1ce; }
.borrow-empty-state { display:flex; flex-direction:column; align-items:center; padding:58px 20px; border:1px dashed #d8e3dc; border-radius:18px; background:rgba(255,255,255,.78); text-align:center; }
.borrow-empty-icon { display:grid; width:64px; height:64px; margin-bottom:16px; place-items:center; border-radius:21px; background:#eaf5ef; color:#218261; font-size:1.3rem; }
.borrow-empty-state h4 { margin:0 0 7px; color:#19382d; font-size:1rem; font-weight:800; }
.borrow-empty-state p { margin:0; color:#778980; font-size:.82rem; }
@media(max-width:1050px) { .borrow-request-grid { grid-template-columns:minmax(180px,1fr) minmax(240px,1.4fr); } .borrow-date-block,.borrow-fine-block { padding:11px 0 0; border-top:1px solid #edf0ed; border-left:0; } .borrow-date-block { grid-column:1; } .borrow-fine-block { grid-column:2; } }
@media(max-width:650px) { .borrow-page-heading { align-items:flex-start; } .borrow-search-panel { width:100%; } .borrow-search-hint { display:none; } .borrow-status-tabs { margin-right:-4px; } .borrow-list-heading { align-items:flex-start; } .borrow-list-live { display:none; } .borrow-request-grid { grid-template-columns:minmax(0,1fr); gap:13px; padding:13px; } .borrow-date-block,.borrow-fine-block { grid-column:1; } .borrow-date-block { display:grid; grid-template-columns:1fr 1fr; align-items:center; column-gap:10px; } .borrow-date-block .borrow-field-label:first-child { grid-column:1; } .borrow-date-block > strong:first-of-type { grid-column:1; } .borrow-date-block .borrow-due-label { grid-column:2; grid-row:1; margin:0 0 6px; } .borrow-date-block > strong:last-child { grid-column:2; grid-row:2; } .borrow-request-footer { align-items:flex-start; flex-direction:column; padding:11px 13px; } .borrow-actions { justify-content:flex-start; width:100%; } .borrow-action { flex:1 1 auto; justify-content:center; } .borrow-request-topline { padding:8px 13px; } }
</style>
