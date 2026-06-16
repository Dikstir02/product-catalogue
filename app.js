const STORAGE_KEY = 'catalogueData';
const USERS_KEY = 'catalogueUsers';
const SESSION_KEY = 'catalogueSession';

const categories = ['Ashtray', 'Case', 'Cutter', 'Humidor', 'Lighter', 'Others', 'Set'];
const defaultBrands = ['Lexor', 'MCR', 'Savoy', 'Stark', 'Zenith'];
const initialUsers = [
  { username: 'Dexter', password: 'admin123', role: 'admin' },
  { username: 'manager', password: 'manager123', role: 'manager' },
  { username: 'exporter', password: 'exporter123', role: 'exporter' },
  { username: 'viewer', password: 'viewer123', role: 'user' }
];
const rolePermissions = {
  admin: { canEdit: true, canDelete: true, canExport: true, canBulk: true, canManageUsers: true },
  manager: { canEdit: true, canDelete: true, canExport: true, canBulk: true, canManageUsers: false },
  exporter: { canEdit: false, canDelete: false, canExport: true, canBulk: false, canManageUsers: false },
  user: { canEdit: false, canDelete: false, canExport: false, canBulk: false, canManageUsers: false }
};

let allData = loadData();
let users = loadUsers();
let currentUser = null;
let selectedIds = new Set();
let filterBrands = new Set();
let filterCategories = new Set();
let sortState = { field: 'sku', direction: 'asc' };
let exportSelection = 'all';
let exportColumns = {
  image: true,
  sku: true,
  brand: true,
  name: true,
  category: true,
  stock: true
};

const loginScreen = getEl('login-screen');
const appScreen = getEl('app-screen');
const loginForm = getEl('login-form');
const loginError = getEl('login-error');
const logoutBtn = getEl('logout-btn');
const confirmLogoutBtn = getEl('confirm-logout-btn');
const userSettingsBtn = getEl('user-settings-btn');
const logsBtn = getEl('logs-btn');
const incompleteBtn = getEl('incomplete-btn');
const openMissingBtn = getEl('open-missing-btn');
const notificationRow = getEl('notification-row');
const brandDropdown = getEl('brand-dropdown-btn');
const categoryDropdown = getEl('category-dropdown-btn');
const brandMenu = getEl('brand-menu');
const categoryMenu = getEl('category-menu');
const brandCheckboxes = getEl('brand-checkboxes');
const categoryCheckboxes = getEl('category-checkboxes');
const clearBrandFilter = getEl('clear-brand-filter');
const clearCategoryFilter = getEl('clear-category-filter');
const exportMainBtn = getEl('export-main-btn');
const exportMenu = getEl('export-menu');
const exportExcelBtn = getEl('export-excel-btn');
const exportPdfBtn = getEl('export-pdf-btn');
const exportSelectedBtn = getEl('export-selected-btn');
const exportSelectedMenu = getEl('export-selected-menu');
const exportSelectedExcelBtn = getEl('export-selected-excel-btn');
const exportSelectedPdfBtn = getEl('export-selected-pdf-btn');
const utilitiesBtn = getEl('utilities-btn');
const utilitiesMenu = getEl('utilities-menu');
const bulkImportBtn = getEl('bulk-import-btn');
const updateStocksBtn = getEl('update-stocks-btn');
const bulkImageUpdateBtn = getEl('bulk-image-update-btn');
const downloadTemplateMainBtn = getEl('download-template-main-btn');
const productForm = getEl('product-form');
const addForm = getEl('add-form');
const toggleFormBtn = getEl('toggle-form-btn');
const editForm = getEl('edit-form');
const tbody = getEl('product-tbody');
const searchInput = getEl('search-input');
const emptyMsg = getEl('empty-msg');
const limitWarning = getEl('limit-warning');
const selectAllCheckbox = getEl('select-all');
const selectedCount = getEl('selected-count');
const batchEditBtn = getEl('batch-edit-btn');
const batchDeleteBtn = getEl('batch-delete-btn');
const downloadTemplateBtn = getEl('download-template-btn');
const bulkImportModal = getEl('bulk-import-modal');
const bulkImportFile = getEl('bulk-import-file');
const bulkImportConfirmBtn = getEl('bulk-import-confirm-btn');
const updateStocksModal = getEl('update-stocks-modal');
const updateStocksFile = getEl('update-stocks-file');
const updateStocksRunBtn = getEl('update-stocks-run-btn');
const bulkImageModal = getEl('bulk-image-modal');
const bulkImageText = getEl('bulk-image-text');
const bulkImageRunBtn = getEl('bulk-image-run-btn');
const editLogList = getEl('edit-log-list');
const exportLogList = getEl('export-log-list');
const logsModal = getEl('logs-modal');
const userList = getEl('user-list');
const addUserBtn = getEl('add-user-btn');
const newUserUsername = getEl('new-user-username');
const newUserPassword = getEl('new-user-password');
const newUserRole = getEl('new-user-role');
const changePasswordBtn = getEl('change-password-btn');
const changePasswordInput = getEl('change-password-input');
const changePasswordConfirm = getEl('change-password-confirm');
const passwordModal = getEl('password-modal');
const exportColumnsModal = getEl('export-columns-modal');
const exportConfirmBtn = getEl('export-confirm-btn');
const exportColImage = getEl('export-col-image');
const exportColSku = getEl('export-col-sku');
const exportColBrand = getEl('export-col-brand');
const exportColName = getEl('export-col-name');
const exportColCategory = getEl('export-col-category');
const exportColStock = getEl('export-col-stock');
const progressModal = getEl('progress-modal');
const progressBar = getEl('progress-bar');
const progressStatus = getEl('progress-status');
const progressTitle = getEl('progress-title');

let editingId = null;
let currentExportTarget = 'all';
let editLog = [];
let exportLog = [];

loginForm.addEventListener('submit', handleLogin);
logoutBtn.addEventListener('click', () => openModal('logout-modal'));
confirmLogoutBtn.addEventListener('click', handleLogout);
userSettingsBtn.addEventListener('click', handleUserSettings);
logsBtn.addEventListener('click', () => openModal('logs-modal'));
incompleteBtn.addEventListener('click', showMissingItems);
openMissingBtn.addEventListener('click', showMissingItems);

brandDropdown.addEventListener('click', (event) => {
  event.stopPropagation();
  toggleMenu(brandMenu);
  closeMenu(categoryMenu);
});
categoryDropdown.addEventListener('click', (event) => {
  event.stopPropagation();
  toggleMenu(categoryMenu);
  closeMenu(brandMenu);
});
clearBrandFilter.addEventListener('click', (event) => { event.preventDefault(); filterBrands.clear(); buildFilterMenus(); render(); });
clearCategoryFilter.addEventListener('click', (event) => { event.preventDefault(); filterCategories.clear(); buildFilterMenus(); render(); });

exportMainBtn.addEventListener('click', (event) => { event.stopPropagation(); toggleMenu(exportMenu); });
exportSelectedBtn.addEventListener('click', (event) => { event.stopPropagation(); toggleMenu(exportSelectedMenu); });
exportExcelBtn.addEventListener('click', () => openExportOptions('all'));
exportSelectedExcelBtn.addEventListener('click', () => openExportOptions('selected'));
exportPdfBtn.addEventListener('click', () => exportPdf(false));
exportSelectedPdfBtn.addEventListener('click', () => exportPdf(true));

utilitiesBtn.addEventListener('click', (event) => { event.stopPropagation(); toggleMenu(utilitiesMenu); });
bulkImportBtn.addEventListener('click', () => openModal('bulk-import-modal'));
downloadTemplateMainBtn?.addEventListener('click', downloadImportTemplate);
downloadTemplateBtn?.addEventListener('click', downloadImportTemplate);
bulkImportConfirmBtn.addEventListener('click', handleBulkImport);
updateStocksBtn.addEventListener('click', () => openModal('update-stocks-modal'));
updateStocksRunBtn.addEventListener('click', handleStockUpdate);
bulkImageUpdateBtn.addEventListener('click', () => openModal('bulk-image-modal'));
bulkImageRunBtn.addEventListener('click', handleBulkImageUpdate);
batchEditBtn.addEventListener('click', () => openModal('batch-edit-modal'));
batchDeleteBtn.addEventListener('click', () => openModal('batch-delete-modal'));

toggleFormBtn.addEventListener('click', toggleForm);
productForm.addEventListener('submit', handleAdd);
editForm.addEventListener('submit', handleEdit);
selectAllCheckbox.addEventListener('change', () => toggleSelectAll(selectAllCheckbox.checked));
searchInput.addEventListener('input', render);

Array.from(document.querySelectorAll('.sort-btn')).forEach((button) => {
  button.addEventListener('click', () => {
    const field = button.dataset.sort;
    if (sortState.field === field) {
      sortState.direction = sortState.direction === 'asc' ? 'desc' : 'asc';
    } else {
      sortState.field = field;
      sortState.direction = 'asc';
    }
    updateSortButtons();
    render();
  });
});

addUserBtn.addEventListener('click', handleAddUser);
changePasswordBtn.addEventListener('click', handleChangePassword);
exportConfirmBtn.addEventListener('click', handleExportConfirm);
getEl('batch-edit-confirm-btn').addEventListener('click', () => {
  const brand = getEl('batch-edit-brand').value;
  const category = getEl('batch-edit-category').value;
  if (!brand && !category) {
    alert('Choose brand or category to apply.');
    return;
  }
  allData.forEach((item) => {
    if (selectedIds.has(item.__id)) {
      if (brand) item.brand = brand;
      if (category) item.category = category;
    }
  });
  persistData();
  recordEditLog(`Batch edited ${selectedIds.size} products`);
  render();
  closeModal('batch-edit-modal');
});

getEl('batch-delete-confirm-btn').addEventListener('click', () => {
  const confirmation = getEl('batch-delete-input').value.trim();
  if (confirmation !== 'DELETE') {
    alert('Type DELETE to confirm.');
    return;
  }
  allData = allData.filter((item) => !selectedIds.has(item.__id));
  persistData();
  recordEditLog(`Deleted ${selectedIds.size} selected products`);
  selectedIds.clear();
  render();
  closeModal('batch-delete-modal');
});

function getEl(id) {
  return document.getElementById(id);
}

function init() {
  populateSelectOptions();
  buildFilterMenus();
  updateSortButtons();
  const savedUser = localStorage.getItem(SESSION_KEY);
  if (savedUser) {
    currentUser = JSON.parse(savedUser);
    showApp();
  } else {
    showLogin();
  }
  render();
}

function loadUsers() {
  const stored = localStorage.getItem(USERS_KEY);
  return stored ? JSON.parse(stored) : [...initialUsers];
}

function saveUsers() {
  localStorage.setItem(USERS_KEY, JSON.stringify(users));
}

function loadData() {
  const stored = localStorage.getItem(STORAGE_KEY);
  return stored ? JSON.parse(stored) : [];
}

function persistData() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(allData));
}

function handleLogin(event) {
  event.preventDefault();
  const username = getEl('login-username').value.trim();
  const password = getEl('login-password').value.trim();
  const user = users.find((item) => item.username === username && item.password === password);
  if (!user) {
    loginError.textContent = 'Invalid credentials. Try Dexter/admin123 or manager/manager123.';
    loginError.classList.remove('hidden');
    return;
  }
  loginError.classList.add('hidden');
  currentUser = { username: user.username, role: user.role };
  localStorage.setItem(SESSION_KEY, JSON.stringify(currentUser));
  showApp();
}

function handleLogout() {
  currentUser = null;
  localStorage.removeItem(SESSION_KEY);
  closeModal('logout-modal');
  showLogin();
}

function handleUserSettings() {
  if (!currentUser) return;
  if (currentUser.role === 'admin') {
    populateUserList();
    openModal('users-modal');
  } else {
    openModal('password-modal');
  }
}

function handleAddUser(event) {
  event.preventDefault();
  const username = newUserUsername.value.trim();
  const password = newUserPassword.value.trim();
  const role = newUserRole.value;
  if (!username || !password) {
    alert('Username and password are required.');
    return;
  }
  if (users.some((item) => item.username === username)) {
    alert('Username already exists.');
    return;
  }
  users.push({ username, password, role });
  saveUsers();
  newUserUsername.value = '';
  newUserPassword.value = '';
  newUserRole.value = 'manager';
  populateUserList();
}

function populateUserList() {
  userList.innerHTML = '';
  users.forEach((user) => {
    const entry = document.createElement('div');
    entry.className = 'flex items-center justify-between gap-3 rounded-3xl border border-slate-800 bg-slate-900/90 p-3';
    entry.innerHTML = `
      <div>
        <div class="font-medium text-slate-100">${escHtml(user.username)}</div>
        <div class="text-xs text-slate-500">${escHtml(user.role)}</div>
      </div>
      <button class="modern-btn px-3 py-2 rounded-2xl text-xs" type="button">Remove</button>
    `;
    const removeButton = entry.querySelector('button');
    removeButton.addEventListener('click', () => {
      if (user.username === currentUser.username) {
        alert('You cannot remove yourself while logged in.');
        return;
      }
      users = users.filter((item) => item.username !== user.username);
      saveUsers();
      populateUserList();
    });
    userList.appendChild(entry);
  });
}

function handleChangePassword(event) {
  event.preventDefault();
  const password = changePasswordInput.value.trim();
  const confirm = changePasswordConfirm.value.trim();
  if (!password || password !== confirm) {
    alert('Passwords must match.');
    return;
  }
  const storedUsers = loadUsers();
  const user = storedUsers.find((item) => item.username === currentUser.username);
  if (user) {
    user.password = password;
    users = storedUsers;
    saveUsers();
    alert('Password updated.');
    changePasswordInput.value = '';
    changePasswordConfirm.value = '';
    closeModal('password-modal');
  }
}

function showLogin() {
  loginScreen.classList.remove('hidden');
  appScreen.classList.add('hidden');
  addForm.classList.add('hidden');
  searchInput.value = '';
}

function showApp() {
  loginScreen.classList.add('hidden');
  appScreen.classList.remove('hidden');
  updateUIForRole();
  buildFilterMenus();
  render();
}

function updateUIForRole() {
  const permissions = currentUser ? rolePermissions[currentUser.role] : {};
  toggleFormBtn.style.display = permissions.canEdit ? 'inline-flex' : 'none';
  utilitiesBtn.style.display = permissions.canBulk ? 'inline-flex' : 'none';
  exportMainBtn.style.display = permissions.canExport ? 'inline-flex' : 'none';
  exportSelectedBtn.style.display = permissions.canExport ? 'inline-flex' : 'none';
  downloadTemplateMainBtn && (downloadTemplateMainBtn.style.display = permissions.canBulk ? 'inline-flex' : 'none');
  batchEditBtn.style.display = permissions.canEdit ? 'inline-flex' : 'none';
  batchDeleteBtn.style.display = permissions.canDelete ? 'inline-flex' : 'none';
  userSettingsBtn.style.display = 'inline-flex';
  logsBtn.style.display = 'inline-flex';
}

function populateSelectOptions() {
  const brandElements = [getEl('f-brand'), getEl('edit-f-brand'), getEl('batch-edit-brand')];
  const categoryElements = [getEl('f-category'), getEl('edit-f-category'), getEl('batch-edit-category')];
  brandElements.forEach((select) => {
    if (!select) return;
    select.innerHTML = '<option value="">Select a brand</option>' + defaultBrands.map((brand) => `<option value="${escHtml(brand)}">${escHtml(brand)}</option>`).join('');
  });
  categoryElements.forEach((select) => {
    if (!select) return;
    select.innerHTML = '<option value="">Select a category</option>' + categories.map((category) => `<option value="${escHtml(category)}">${escHtml(category)}</option>`).join('');
  });
}

function buildFilterMenus() {
  const brandValues = [...new Set(allData.map((item) => item.brand).filter(Boolean))].sort();
  brandCheckboxes.innerHTML = brandValues.length
    ? brandValues.map((brand) => {
        const checked = filterBrands.has(brand) ? 'checked' : '';
        return `<label class="filter-option"><input type="checkbox" value="${escHtml(brand)}" ${checked}> ${escHtml(brand)}</label>`;
      }).join('')
    : '<div class="text-slate-500 text-sm">No brands yet</div>';

  brandCheckboxes.querySelectorAll('input[type=checkbox]').forEach((checkbox) => {
    checkbox.addEventListener('change', () => {
      if (checkbox.checked) {
        filterBrands.add(checkbox.value);
      } else {
        filterBrands.delete(checkbox.value);
      }
      render();
    });
  });

  categoryCheckboxes.innerHTML = categories.map((category) => {
    const checked = filterCategories.has(category) ? 'checked' : '';
    return `<label class="filter-option"><input type="checkbox" value="${escHtml(category)}" ${checked}> ${escHtml(category)}</label>`;
  }).join('');

  categoryCheckboxes.querySelectorAll('input[type=checkbox]').forEach((checkbox) => {
    checkbox.addEventListener('change', () => {
      if (checkbox.checked) {
        filterCategories.add(checkbox.value);
      } else {
        filterCategories.delete(checkbox.value);
      }
      render();
    });
  });
}

function toggleForm() {
  if (!addForm.classList.contains('hidden')) {
    addForm.classList.add('hidden');
    productForm.reset();
    toggleFormBtn.innerHTML = '<i data-lucide="plus"></i> Add product';
  } else {
    addForm.classList.remove('hidden');
    toggleFormBtn.innerHTML = '<i data-lucide="minus"></i> Close form';
  }
  lucide.createIcons();
}

function createProductRecord(data) {
  return {
    __id: `prod_${Math.random().toString(36).slice(2, 10)}`,
    sku: data.sku,
    brand: data.brand,
    product_name: data.product_name,
    subname: data.subname || '',
    category: data.category,
    image_url: data.image_url,
    stock: data.stock,
    created_at: new Date().toISOString()
  };
}

function handleAdd(event) {
  event.preventDefault();
  if (!currentUser || !rolePermissions[currentUser.role].canEdit) {
    alert('You do not have permission to add products.');
    return;
  }

  const newProduct = createProductRecord({
    sku: getEl('f-sku').value.trim(),
    brand: getEl('f-brand').value.trim(),
    product_name: getEl('f-name').value.trim(),
    subname: getEl('f-subname').value.trim(),
    category: getEl('f-category').value.trim(),
    image_url: getEl('f-img').value.trim(),
    stock: parseInt(getEl('f-stock').value, 10) || 0
  });

  if (!newProduct.sku || !newProduct.brand || !newProduct.product_name || !newProduct.category) {
    alert('Please fill SKU, Brand, Name, and Category.');
    return;
  }

  if (allData.length >= 999) {
    limitWarning.classList.remove('hidden');
    return;
  }

  allData.push(newProduct);
  persistData();
  recordEditLog(`Added product ${newProduct.sku}`);
  productForm.reset();
  toggleForm();
  buildFilterMenus();
  render();
}

function handleEdit(event) {
  event.preventDefault();
  if (!currentUser || !rolePermissions[currentUser.role].canEdit) {
    alert('You do not have permission to edit products.');
    return;
  }
  const existing = allData.find((item) => item.__id === editingId);
  if (!existing) return;

  existing.sku = getEl('edit-f-sku').value.trim();
  existing.brand = getEl('edit-f-brand').value.trim();
  existing.product_name = getEl('edit-f-name').value.trim();
  existing.subname = getEl('edit-f-subname').value.trim();
  existing.category = getEl('edit-f-category').value.trim();
  existing.image_url = getEl('edit-f-img').value.trim();
  existing.stock = parseInt(getEl('edit-f-stock').value, 10) || 0;

  persistData();
  recordEditLog(`Edited product ${existing.sku}`);
  closeEditModal();
  buildFilterMenus();
  render();
}

function startEdit(id) {
  if (!currentUser || !rolePermissions[currentUser.role].canEdit) {
    alert('You do not have permission to edit products.');
    return;
  }
  const item = allData.find((product) => product.__id === id);
  if (!item) return;
  editingId = id;
  getEl('edit-f-sku').value = item.sku;
  getEl('edit-f-brand').value = item.brand;
  getEl('edit-f-name').value = item.product_name;
  getEl('edit-f-subname').value = item.subname || '';
  getEl('edit-f-category').value = item.category;
  getEl('edit-f-img').value = item.image_url;
  getEl('edit-f-stock').value = item.stock;
  getEl('edit-modal').classList.remove('hidden');
}

function closeEditModal() {
  getEl('edit-modal').classList.add('hidden');
  editingId = null;
}

function deleteProduct(id) {
  if (!currentUser || !rolePermissions[currentUser.role].canDelete) {
    alert('You do not have permission to delete products.');
    return;
  }
  if (!confirm('Delete this product?')) return;
  const index = allData.findIndex((item) => item.__id === id);
  if (index !== -1) {
    recordEditLog(`Deleted product ${allData[index].sku}`);
    allData.splice(index, 1);
    persistData();
    selectedIds.delete(id);
    buildFilterMenus();
    render();
  }
}

function toggleSelection(id, checked) {
  if (checked) {
    selectedIds.add(id);
  } else {
    selectedIds.delete(id);
  }
  updateSelectionState();
}

function toggleSelectAll(checked) {
  const filtered = getFiltered();
  if (checked) {
    filtered.forEach((item) => selectedIds.add(item.__id));
  } else {
    filtered.forEach((item) => selectedIds.delete(item.__id));
  }
  render();
  updateSelectionState();
}

function getFiltered() {
  const queryText = searchInput.value.toLowerCase().trim();
  const terms = queryText.split(',').map((term) => term.trim()).filter(Boolean);

  return allData
    .filter((item) => {
      const searchTarget = [item.sku, item.brand, item.product_name, item.subname, item.category]
        .map((value) => (value || '').toLowerCase())
        .join(' ');
      const searchMatch = !terms.length || terms.some((term) => searchTarget.includes(term));
      const brandMatch = !filterBrands.size || filterBrands.has(item.brand);
      const categoryMatch = !filterCategories.size || filterCategories.has(item.category);
      return searchMatch && brandMatch && categoryMatch;
    })
    .sort((a, b) => {
      const fieldA = a[sortState.field] || '';
      const fieldB = b[sortState.field] || '';
      if (sortState.field === 'stock') {
        return sortState.direction === 'asc' ? fieldA - fieldB : fieldB - fieldA;
      }
      const valueA = fieldA.toString().toLowerCase();
      const valueB = fieldB.toString().toLowerCase();
      if (valueA < valueB) return sortState.direction === 'asc' ? -1 : 1;
      if (valueA > valueB) return sortState.direction === 'asc' ? 1 : -1;
      return 0;
    });
}

function render() {
  const filtered = getFiltered();
  tbody.innerHTML = '';
  filtered.forEach((item) => tbody.appendChild(createRow(item)));
  emptyMsg.style.display = filtered.length ? 'none' : 'block';
  limitWarning.classList.toggle('hidden', allData.length < 999);
  updateSelectionState();
  updateMissingBadge();
  lucide.createIcons();
}

function createRow(item) {
  const tr = document.createElement('tr');
  tr.className = 'table-row-hover border-b border-slate-600/30';
  const checked = selectedIds.has(item.__id) ? 'checked' : '';
  const subnameHtml = item.subname ? `<div class="text-xs text-slate-500 mt-1">${escHtml(item.subname)}</div>` : '';
  const imageHtml = item.image_url
    ? `<a href="${escHtml(item.image_url)}" target="_blank" rel="noopener noreferrer"><img src="${escHtml(item.image_url)}" alt="${escHtml(item.product_name)}" class="product-thumb"></a>`
    : '<div class="product-thumb bg-slate-700/30 flex items-center justify-center text-slate-500"><svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"></path></svg></div>';

  tr.innerHTML = `
    <td class="px-4 py-3"><input type="checkbox" class="accent-indigo-500" ${checked} onchange="toggleSelection('${item.__id}', this.checked)"></td>
    <td class="px-4 py-3">${imageHtml}</td>
    <td class="px-4 py-3 font-medium text-slate-200">${escHtml(item.sku)}</td>
    <td class="px-4 py-3 font-medium text-slate-200">${escHtml(item.brand)}</td>
    <td class="px-4 py-3 font-medium text-slate-200">${escHtml(item.product_name)}${subnameHtml}</td>
    <td class="px-4 py-3 text-slate-400">${escHtml(item.category)}</td>
    <td class="px-4 py-3 text-slate-300 font-medium">${item.stock || 0}</td>
    <td class="px-4 py-3">
      <div class="flex gap-2 items-center">
        <button type="button" class="p-1 text-white hover:text-slate-200 transition" onclick="startEdit('${item.__id}')" title="Edit"><i data-lucide="edit-2"></i></button>
        <button type="button" class="p-1 text-red-400/70 hover:text-red-300 transition" onclick="deleteProduct('${item.__id}')" title="Delete"><i data-lucide="trash-2"></i></button>
      </div>
    </td>
  `;

  return tr;
}

function escHtml(value) {
  const el = document.createElement('div');
  el.textContent = value || '';
  return el.innerHTML;
}

function openModal(id) {
  getEl(id).classList.remove('hidden');
}

function closeModal(id) {
  getEl(id).classList.add('hidden');
}

function toggleMenu(menu) {
  if (!menu) return;
  menu.classList.toggle('hidden');
}

function closeMenu(menu) {
  if (!menu) return;
  menu.classList.add('hidden');
}

document.addEventListener('click', (event) => {
  if (!event.target.closest('.dropdown-menu') && !event.target.closest('#export-main-btn') && !event.target.closest('#export-selected-btn') && !event.target.closest('#utilities-btn') && !event.target.closest('#brand-dropdown-btn') && !event.target.closest('#category-dropdown-btn')) {
    closeMenu(exportMenu);
    closeMenu(exportSelectedMenu);
    closeMenu(utilitiesMenu);
    closeMenu(brandMenu);
    closeMenu(categoryMenu);
  }
});

function updateSelectionState() {
  const filtered = getFiltered();
  const selectedCountValue = selectedIds.size;
  selectedCount.textContent = selectedCountValue ? `${selectedCountValue} items selected` : '';
  selectedCount.classList.toggle('hidden', !selectedCountValue);
  const permissions = currentUser ? rolePermissions[currentUser.role] : {};
  batchEditBtn.style.display = permissions.canEdit && selectedCountValue ? 'inline-flex' : 'none';
  batchDeleteBtn.style.display = permissions.canDelete && selectedCountValue ? 'inline-flex' : 'none';
  downloadTemplateMainBtn && (downloadTemplateMainBtn.style.display = permissions.canBulk ? 'inline-flex' : 'none');
  selectAllCheckbox.checked = filtered.length > 0 && filtered.every((item) => selectedIds.has(item.__id));
}

function openExportOptions(target) {
  exportSelection = target;
  exportColImage.checked = exportColumns.image;
  exportColSku.checked = exportColumns.sku;
  exportColBrand.checked = exportColumns.brand;
  exportColName.checked = exportColumns.name;
  exportColCategory.checked = exportColumns.category;
  exportColStock.checked = exportColumns.stock;
  openModal('export-columns-modal');
}

function handleExportConfirm() {
  exportColumns = {
    image: exportColImage.checked,
    sku: exportColSku.checked,
    brand: exportColBrand.checked,
    name: exportColName.checked,
    category: exportColCategory.checked,
    stock: exportColStock.checked
  };
  closeModal('export-columns-modal');
  if (exportSelection === 'selected') {
    exportExcel(true);
  } else {
    exportExcel(false);
  }
}

function getExportRows(selectedOnly = false) {
  const rows = selectedOnly ? allData.filter((item) => selectedIds.has(item.__id)) : getFiltered();
  if (!rows.length) {
    alert(selectedOnly ? 'Please select items to export.' : 'There are no products to export.');
    return [];
  }
  return rows;
}

function exportExcel(selectedOnly = false) {
  const rows = getExportRows(selectedOnly);
  if (!rows.length) return;

  const workbook = new ExcelJS.Workbook();
  const sheet = workbook.addWorksheet('Catalogue');
  const columns = [];
  if (exportColumns.image) columns.push({ header: 'Image URL', key: 'image_url', width: 30 });
  if (exportColumns.sku) columns.push({ header: 'SKU', key: 'sku', width: 20 });
  if (exportColumns.brand) columns.push({ header: 'Brand', key: 'brand', width: 20 });
  if (exportColumns.name) columns.push({ header: 'Name', key: 'name', width: 30 });
  if (exportColumns.category) columns.push({ header: 'Category', key: 'category', width: 20 });
  if (exportColumns.stock) columns.push({ header: 'Stock', key: 'stock', width: 12 });
  sheet.columns = columns;

  rows.forEach((item) => {
    const row = {};
    if (exportColumns.image) row.image_url = item.image_url || '';
    if (exportColumns.sku) row.sku = item.sku;
    if (exportColumns.brand) row.brand = item.brand;
    if (exportColumns.name) row.name = item.subname ? `${item.product_name} (${item.subname})` : item.product_name;
    if (exportColumns.category) row.category = item.category;
    if (exportColumns.stock) row.stock = item.stock || 0;
    sheet.addRow(row);
  });

  workbook.xlsx.writeBuffer().then((buffer) => {
    saveAs(new Blob([buffer], { type: 'application/octet-stream' }), selectedOnly ? 'catalogue-selected.xlsx' : 'catalogue.xlsx');
    recordExportLog(`Exported ${rows.length} ${selectedOnly ? 'selected' : 'filtered'} products to Excel`);
  });
}

function exportPdf(selectedOnly = false) {
  const rows = getExportRows(selectedOnly);
  if (!rows.length) return;
  const { jsPDF } = window.jspdf;
  const doc = new jsPDF({ orientation: 'landscape', unit: 'pt', format: 'a4' });
  doc.setFontSize(10);
  const headers = [];
  if (exportColumns.image) headers.push('Image URL');
  if (exportColumns.sku) headers.push('SKU');
  if (exportColumns.brand) headers.push('Brand');
  if (exportColumns.name) headers.push('Name');
  if (exportColumns.category) headers.push('Category');
  if (exportColumns.stock) headers.push('Stock');

  const startX = 40;
  let currentY = 40;
  headers.forEach((header, index) => {
    doc.text(header, startX + index * 100, currentY);
  });
  currentY += 20;

  rows.forEach((item) => {
    if (currentY > 520) {
      doc.addPage();
      currentY = 40;
    }
    const values = [];
    if (exportColumns.image) values.push(item.image_url || '');
    if (exportColumns.sku) values.push(item.sku);
    if (exportColumns.brand) values.push(item.brand);
    if (exportColumns.name) values.push(item.subname ? `${item.product_name} (${item.subname})` : item.product_name);
    if (exportColumns.category) values.push(item.category);
    if (exportColumns.stock) values.push(String(item.stock || 0));
    values.forEach((value, index) => {
      doc.text(value || '', startX + index * 100, currentY, { maxWidth: 90 });
    });
    currentY += 18;
  });

  doc.save(selectedOnly ? 'catalogue-selected.pdf' : 'catalogue.pdf');
  recordExportLog(`Exported ${rows.length} ${selectedOnly ? 'selected' : 'filtered'} products to PDF`);
}

function downloadImportTemplate() {
  const workbook = new ExcelJS.Workbook();
  const sheet = workbook.addWorksheet('Template');
  sheet.columns = [
    { header: 'SKU', key: 'sku', width: 20 },
    { header: 'Brand', key: 'brand', width: 20 },
    { header: 'Name', key: 'name', width: 30 },
    { header: 'Subname', key: 'subname', width: 25 },
    { header: 'Category', key: 'category', width: 20 },
    { header: 'Stock', key: 'stock', width: 12 },
    { header: 'Image URL', key: 'image_url', width: 40 }
  ];
  sheet.addRow({ sku: 'SKU-001', brand: 'Lexor', name: 'Example Product', subname: 'Deluxe', category: 'Ashtray', stock: 12, image_url: 'https://...' });
  workbook.xlsx.writeBuffer().then((buffer) => {
    saveAs(new Blob([buffer], { type: 'application/octet-stream' }), 'product-import-template.xlsx');
  });
}

async function handleBulkImport(event) {
  event.preventDefault();
  if (!currentUser || !rolePermissions[currentUser.role].canBulk) {
    alert('You do not have permission to perform bulk import.');
    return;
  }
  const file = bulkImportFile.files[0];
  if (!file) {
    alert('Please choose an Excel file to import.');
    return;
  }
  openProgress('Importing products...', 'Preparing import');
  try {
    const workbook = new ExcelJS.Workbook();
    const arrayBuffer = await file.arrayBuffer();
    await workbook.xlsx.load(arrayBuffer);
    const sheet = workbook.worksheets[0];
    const imported = [];
    sheet.eachRow({ includeEmpty: false }, (row, rowNumber) => {
      if (rowNumber === 1) return;
      const [sku, brand, name, subname, category, stock, image_url] = row.values.slice(1);
      if (!sku || !brand || !name || !category) return;
      imported.push({ sku: String(sku).trim(), brand: String(brand).trim(), name: String(name).trim(), subname: String(subname || '').trim(), category: String(category).trim(), stock: parseInt(stock, 10) || 0, image_url: String(image_url || '').trim() });
    });
    imported.forEach((item) => {
      allData.push(createProductRecord({ sku: item.sku, brand: item.brand, product_name: item.name, subname: item.subname, category: item.category, image_url: item.image_url, stock: item.stock }));
    });
    persistData();
    recordEditLog(`Imported ${imported.length} products`);
    buildFilterMenus();
    render();
    alert(`Imported ${imported.length} products.`);
    closeModal('bulk-import-modal');
  } catch (error) {
    console.error(error);
    alert('Could not import the file. Make sure it is a valid Excel workbook.');
  } finally {
    closeModal('progress-modal');
  }
}

async function handleStockUpdate(event) {
  event.preventDefault();
  if (!currentUser || !rolePermissions[currentUser.role].canBulk) {
    alert('You do not have permission to update stocks.');
    return;
  }
  const file = updateStocksFile.files[0];
  if (!file) {
    alert('Please choose an Excel file to update stocks.');
    return;
  }
  openProgress('Updating stock values...', 'Reading file');
  try {
    const workbook = new ExcelJS.Workbook();
    const buffer = await file.arrayBuffer();
    await workbook.xlsx.load(buffer);
    const sheet = workbook.worksheets[0];
    let updates = 0;
    sheet.eachRow({ includeEmpty: false }, (row, rowNumber) => {
      if (rowNumber === 1) return;
      const [sku, stock] = row.values.slice(1);
      if (!sku) return;
      const normalizedSku = String(sku).trim();
      const item = allData.find((product) => product.sku === normalizedSku);
      if (item) {
        item.stock = parseInt(stock, 10) || 0;
        updates += 1;
      }
    });
    persistData();
    recordEditLog(`Updated stock for ${updates} products`);
    render();
    alert(`Stock updated for ${updates} products.`);
    closeModal('update-stocks-modal');
  } catch (error) {
    console.error(error);
    alert('Could not update stocks. Ensure the file has SKU and STOCK columns.');
  } finally {
    closeModal('progress-modal');
  }
}

function handleBulkImageUpdate() {
  if (!currentUser || !rolePermissions[currentUser.role].canBulk) {
    alert('You do not have permission to update images.');
    return;
  }
  const lines = bulkImageText.value.trim().split('\n').map((line) => line.trim()).filter(Boolean);
  if (!lines.length) {
    alert('Enter image update lines. Use SKU,URL or one URL per selected product.');
    return;
  }
  let changed = 0;
  lines.forEach((line) => {
    const parts = line.split(',').map((part) => part.trim());
    if (parts.length === 2) {
      const [sku, url] = parts;
      const item = allData.find((product) => product.sku === sku);
      if (item) {
        item.image_url = url;
        changed += 1;
      }
    }
  });
  if (!changed && selectedIds.size) {
    const urls = lines.filter((line) => !line.includes(',')).map((line) => line.trim());
    const selected = allData.filter((item) => selectedIds.has(item.__id));
    selected.slice(0, urls.length).forEach((item, index) => {
      item.image_url = urls[index];
      changed += 1;
    });
  }
  if (!changed) {
    alert('No products were updated. Use SKU,URL lines or select products and supply URLs.');
    return;
  }
  persistData();
  recordEditLog(`Updated images for ${changed} products`);
  render();
  alert(`Updated images for ${changed} products.`);
  closeModal('bulk-image-modal');
}

function showMissingItems() {
  const issues = allData
    .filter((item) => !item.image_url || !item.brand || !item.category || !item.product_name)
    .map((item) => {
      const parts = [];
      if (!item.image_url) parts.push('Missing image');
      if (!item.brand) parts.push('Missing brand');
      if (!item.category) parts.push('Missing category');
      if (!item.product_name) parts.push('Missing name');
      return { sku: item.sku, issue: parts.join(', ') };
    });
  const tbody = getEl('missing-items-tbody');
  tbody.innerHTML = issues.length
    ? issues.map((issue) => `<tr class="border-b border-slate-800"><td class="px-4 py-3 font-medium text-slate-100">${escHtml(issue.sku)}</td><td class="px-4 py-3 text-slate-300">${escHtml(issue.issue)}</td><td class="px-4 py-3"><button class="modern-btn px-3 py-2 rounded-2xl text-xs" type="button" onclick="searchFor('${escHtml(issue.sku)}')">Review</button></td></tr>`).join('')
    : '<tr><td colspan="3" class="px-4 py-6 text-center text-slate-500">No issues found.</td></tr>';
  openModal('missing-items-modal');
}

function searchFor(term) {
  searchInput.value = term;
  render();
  closeModal('missing-items-modal');
}

function updateMissingBadge() {
  const issues = allData.filter((item) => !item.image_url || !item.brand || !item.category || !item.product_name).length;
  const badge = getEl('incomplete-badge');
  badge.textContent = issues;
  badge.classList.toggle('hidden', issues === 0);
  if (notificationRow) {
    notificationRow.classList.toggle('hidden', issues === 0);
  }
}

function recordEditLog(message) {
  editLog.unshift(`${new Date().toLocaleString()}: ${message}`);
  if (editLog.length > 30) editLog.pop();
  renderLogs();
}

function recordExportLog(message) {
  exportLog.unshift(`${new Date().toLocaleString()}: ${message}`);
  if (exportLog.length > 30) exportLog.pop();
  renderLogs();
}

function renderLogs() {
  exportLogList.innerHTML = exportLog.length ? exportLog.map((entry) => `<div class="text-slate-300 text-sm">${escHtml(entry)}</div>`).join('') : '<div class="text-slate-500 text-sm">No export activity yet.</div>';
  editLogList.innerHTML = editLog.length ? editLog.map((entry) => `<div class="text-slate-300 text-sm">${escHtml(entry)}</div>`).join('') : '<div class="text-slate-500 text-sm">No edit history yet.</div>';
}

function openProgress(title, status) {
  progressTitle.textContent = title;
  progressStatus.textContent = status;
  progressBar.style.width = '25%';
  openModal('progress-modal');
}

function updateProgress(percent, status) {
  progressBar.style.width = `${percent}%`;
  progressStatus.textContent = status;
}

function updateSortButtons() {
  document.querySelectorAll('.sort-btn').forEach((button) => {
    button.classList.remove('bg-indigo-600', 'text-white');
    if (button.dataset.sort === sortState.field) {
      button.classList.add('bg-indigo-600', 'text-white');
    }
  });
}

init();

