const allData = [];
let editingId = null;
let deletingId = null;

const tbody = document.getElementById('product-tbody');
const searchInput = document.getElementById('search-input');
const categoryFilter = document.getElementById('filter-category');
const brandFilter = document.getElementById('filter-brand');
const emptyMsg = document.getElementById('empty-msg');
const addForm = document.getElementById('add-form');
const toggleFormBtn = document.getElementById('toggle-form-btn');
const exportAllBtn = document.getElementById('export-all-btn');
const exportNoStockBtn = document.getElementById('export-no-stock-btn');

const productForm = document.getElementById('product-form');
const editForm = document.getElementById('edit-form');

searchInput.addEventListener('input', () => { updateBrandOptions(); render(); });
categoryFilter.addEventListener('change', () => { updateBrandOptions(); render(); });
brandFilter.addEventListener('change', render);

toggleFormBtn.addEventListener('click', toggleForm);
exportAllBtn.addEventListener('click', () => exportCSV(false));
exportNoStockBtn.addEventListener('click', () => exportCSV(true));
productForm.addEventListener('submit', handleAdd);
editForm.addEventListener('submit', handleEdit);

function generateId() {
  return `prod_${Math.random().toString(36).slice(2, 10)}`;
}

function toggleForm() {
  if (!addForm.classList.contains('hidden')) {
    addForm.classList.add('hidden');
    productForm.reset();
    editingId = null;
    toggleFormBtn.innerHTML = '<i data-lucide="plus"></i> Add product';
  } else {
    addForm.classList.remove('hidden');
    toggleFormBtn.innerHTML = '<i data-lucide="minus"></i> Close form';
  }
  lucide.createIcons();
}

function createProductRecord(data) {
  return {
    __id: generateId(),
    sku: data.sku,
    brand: data.brand,
    product_name: data.product_name,
    category: data.category,
    image_url: data.image_url,
    stock: data.stock,
    created_at: new Date().toISOString()
  };
}

function handleAdd(event) {
  event.preventDefault();

  const newProduct = createProductRecord({
    sku: document.getElementById('f-sku').value.trim(),
    brand: document.getElementById('f-brand').value.trim(),
    product_name: document.getElementById('f-name').value.trim(),
    category: document.getElementById('f-cat').value.trim(),
    image_url: document.getElementById('f-img').value.trim(),
    stock: parseInt(document.getElementById('f-stock').value, 10) || 0
  });

  if (allData.length >= 999) {
    document.getElementById('limit-warning').classList.remove('hidden');
    return;
  }

  allData.push(newProduct);
  productForm.reset();
  toggleForm();
  updateBrandOptions();
  render();
}

function handleEdit(event) {
  event.preventDefault();
  const existing = allData.find(item => item.__id === editingId);
  if (!existing) return;

  existing.sku = document.getElementById('edit-f-sku').value.trim();
  existing.brand = document.getElementById('edit-f-brand').value.trim();
  existing.product_name = document.getElementById('edit-f-name').value.trim();
  existing.category = document.getElementById('edit-f-cat').value.trim();
  existing.image_url = document.getElementById('edit-f-img').value.trim();
  existing.stock = parseInt(document.getElementById('edit-f-stock').value, 10) || 0;

  closeEditModal();
  updateBrandOptions();
  render();
}

function startEdit(id) {
  const item = allData.find(product => product.__id === id);
  if (!item) return;
  editingId = id;
  document.getElementById('edit-f-sku').value = item.sku;
  document.getElementById('edit-f-brand').value = item.brand;
  document.getElementById('edit-f-name').value = item.product_name;
  document.getElementById('edit-f-cat').value = item.category;
  document.getElementById('edit-f-img').value = item.image_url;
  document.getElementById('edit-f-stock').value = item.stock;
  document.getElementById('edit-modal').classList.remove('hidden');
  document.getElementById('edit-f-sku').focus();
}

function closeEditModal() {
  document.getElementById('edit-modal').classList.add('hidden');
  editingId = null;
}

function cancelDelete(id) {
  deletingId = null;
  render();
}

function deleteProduct(id) {
  if (deletingId === id) {
    const index = allData.findIndex(item => item.__id === id);
    if (index !== -1) {
      allData.splice(index, 1);
    }
    deletingId = null;
    updateBrandOptions();
    render();
    return;
  }
  deletingId = id;
  render();
}

function getFiltered() {
  const query = searchInput.value.toLowerCase().trim();
  const category = categoryFilter.value;
  const brand = brandFilter.value;

  return allData.filter(item => {
    const matchesSearch = !query || [item.sku, item.brand, item.product_name, item.category]
      .some(value => (value || '').toLowerCase().includes(query));
    const matchesCategory = !category || item.category === category;
    const matchesBrand = !brand || item.brand === brand;
    return matchesSearch && matchesCategory && matchesBrand;
  });
}

function updateBrandOptions() {
  const filtered = allData.filter(item => {
    const query = searchInput.value.toLowerCase().trim();
    const category = categoryFilter.value;
    const matchesSearch = !query || [item.sku, item.brand, item.product_name, item.category]
      .some(value => (value || '').toLowerCase().includes(query));
    const matchesCategory = !category || item.category === category;
    return matchesSearch && matchesCategory;
  });

  const brands = [...new Set(filtered.map(item => item.brand).filter(Boolean))].sort();
  const previousValue = brandFilter.value;
  brandFilter.innerHTML = '<option value="">All Brands</option>';
  brands.forEach(brand => {
    const opt = document.createElement('option');
    opt.value = brand;
    opt.textContent = brand;
    brandFilter.appendChild(opt);
  });
  if (brands.includes(previousValue)) {
    brandFilter.value = previousValue;
  } else {
    brandFilter.value = '';
  }
}

function render() {
  const filtered = getFiltered();
  emptyMsg.style.display = filtered.length ? 'none' : 'block';
  document.getElementById('limit-warning').classList.toggle('hidden', allData.length < 999);

  tbody.innerHTML = '';
  filtered.forEach(item => tbody.appendChild(createRow(item)));
}

function createRow(item) {
  const tr = document.createElement('tr');
  tr.className = 'table-row-hover border-b border-slate-600/30';

  const imgHtml = item.image_url ?
    `<a href="${escHtml(item.image_url)}" target="_blank" rel="noopener noreferrer"><img src="${escHtml(item.image_url)}" alt="${escHtml(item.product_name)}" class="product-thumb"></a>` :
    '<div class="product-thumb bg-slate-700/30 flex items-center justify-center text-slate-500"><svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"></path></svg></div>';

  tr.innerHTML = `
    <td class="px-4 py-3">${imgHtml}</td>
    <td class="px-4 py-3 font-medium text-slate-200">${escHtml(item.sku)}</td>
    <td class="px-4 py-3 font-medium text-slate-200">${escHtml(item.brand)}</td>
    <td class="px-4 py-3 font-medium text-slate-200">${escHtml(item.product_name)}</td>
    <td class="px-4 py-3 text-slate-400">${escHtml(item.category)}</td>
    <td class="px-4 py-3 text-slate-300 font-medium">${item.stock || 0}</td>
    <td class="px-4 py-3">
      <div class="flex gap-2 items-center">
        <button type="button" class="p-1 text-white hover:text-slate-200 transition" onclick="startEdit('${item.__id}')" title="Edit">
          <i data-lucide="edit-2"></i>
        </button>
        <button type="button" class="p-1 text-red-400/70 hover:text-red-300 transition" onclick="deleteProduct('${item.__id}')" title="Delete">
          <i data-lucide="trash-2"></i>
        </button>
      </div>
    </td>
  `;

  if (deletingId === item.__id) {
    const actionCell = tr.querySelector('td:last-child > div');
    actionCell.innerHTML = `
      <div class="flex gap-2 items-center">
        <button type="button" class="px-2 py-1 bg-red-600 hover:bg-red-700 text-white text-xs rounded font-medium transition" onclick="deleteProduct('${item.__id}')">Confirm</button>
        <button type="button" class="px-2 py-1 bg-slate-600 hover:bg-slate-700 text-white text-xs rounded font-medium transition" onclick="cancelDelete('${item.__id}')">Cancel</button>
      </div>
    `;
  }

  return tr;
}

function escHtml(value) {
  const el = document.createElement('div');
  el.textContent = value || '';
  return el.innerHTML;
}

function exportCSV(noStock = false) {
  const rows = getFiltered();
  if (!rows.length) {
    alert('No products available to export.');
    return;
  }

  let csv = 'SKU,Brand,Name,Category,Stock,Image URL\n';
  rows.forEach(row => {
    if (noStock && row.stock > 0) return;
    csv += [row.sku, row.brand, row.product_name, row.category, row.stock || 0, row.image_url || ''].map(escCsv).join(',') + '\n';
  });

  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = noStock ? 'product-catalogue-no-stock.csv' : 'product-catalogue.csv';
  anchor.click();
  URL.revokeObjectURL(url);
}

function escCsv(value) {
  const str = (value || '').toString();
  return `"${str.replace(/"/g, '""')}"`;
}

render();
