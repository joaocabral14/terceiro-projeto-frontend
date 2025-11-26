// app.js - front
const BACKEND = typeof BACKEND_URL !== 'undefined' ? BACKEND_URL : 'http://localhost:3000';

const createForm = document.getElementById('createForm');
const productsList = document.getElementById('productsList');
const findForm = document.getElementById('findForm');
const productById = document.getElementById('productById');

async function fetchProducts() {
  const res = await fetch(`${BACKEND}/products`);
  const data = await res.json();
  renderProducts(data || []);
}

function renderProducts(items) {
  productsList.innerHTML = '';
  if (!items.length) {
    productsList.innerHTML = '<p class="small">Nenhum produto cadastrado.</p>';
    return;
  }
  items.forEach(p => {
    const item = document.createElement('div');
    item.className = 'product-item';
    item.innerHTML = `
      <div class="product-details">
        <strong>#${p.id} — ${escapeHtml(p.name)}</strong>
        <div class="small">Preços: R$ ${Number(p.price).toFixed(2)}</div>
        <div class="small">Descrição: ${escapeHtml(p.description || '')}</div>
      </div>
      <div class="product-actions">
        <button data-id="${p.id}" class="btn-edit">Editar</button>
        <button data-id="${p.id}" class="btn-delete">Excluir</button>
      </div>
    `;
    productsList.appendChild(item);
  });

  // attach events
  document.querySelectorAll('.btn-delete').forEach(btn => {
    btn.addEventListener('click', async (e) => {
      const id = e.target.dataset.id;
      if (!confirm(`Excluir produto #${id}?`)) return;
      await fetch(`${BACKEND}/products/${id}`, { method: 'DELETE' });
      await fetchProducts();
    });
  });

  document.querySelectorAll('.btn-edit').forEach(btn => {
    btn.addEventListener('click', async (e) => {
      const id = e.target.dataset.id;
      // fetch the product
      const res = await fetch(`${BACKEND}/products/${id}`);
      const p = await res.json();
      showEditForm(p);
    });
  });
}

function showEditForm(p) {
  // show a small inline form
  const editing = document.createElement('div');
  editing.className = 'editing';
  editing.innerHTML = `
    <form id="editForm">
      <label>Nome <input type="text" id="editName" value="${escapeHtmlAttr(p.name)}" required></label>
      <label>Preço <input type="number" id="editPrice" step="0.01" value="${Number(p.price).toFixed(2)}" required></label>
      <label>Descrição <textarea id="editDescription">${escapeHtml(p.description || '')}</textarea></label>
      <button type="submit">Atualizar</button>
      <button type="button" id="cancelEdit">Cancelar</button>
    </form>
  `;
  // append to top of productsList or replace product element
  productsList.prepend(editing);

  document.getElementById('cancelEdit').addEventListener('click', () => {
    editing.remove();
  });

  document.getElementById('editForm').addEventListener('submit', async (ev) => {
    ev.preventDefault();
    const name = document.getElementById('editName').value;
    const price = document.getElementById('editPrice').value;
    const description = document.getElementById('editDescription').value;
    const resp = await fetch(`${BACKEND}/products/${p.id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, price, description })
    });
    if (!resp.ok) {
      alert('Erro ao atualizar');
      return;
    }
    editing.remove();
    await fetchProducts();
  });
}

createForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  const name = document.getElementById('name').value;
  const price = document.getElementById('price').value;
  const description = document.getElementById('description').value;
  const res = await fetch(`${BACKEND}/products`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ name, price, description })
  });
  if (res.ok) {
    createForm.reset();
    fetchProducts();
  } else {
    const err = await res.json();
    alert('Erro: ' + (err.error || JSON.stringify(err)));
  }
});

findForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  const id = document.getElementById('findId').value;
  productById.innerHTML = 'Carregando...';
  const res = await fetch(`${BACKEND}/products/${id}`);
  if (res.ok) {
    const p = await res.json();
    productById.innerHTML = `
      <div class="card">
        <strong>#${p.id} — ${escapeHtml(p.name)}</strong>
        <div class="small">R$ ${Number(p.price).toFixed(2)}</div>
        <div class="small">Descrição: ${escapeHtml(p.description || '')}</div>
      </div>
    `;
  } else {
    productById.innerHTML = `<p class="small">Produto não encontrado</p>`;
  }
});

function escapeHtml(str) {
  if (!str) return '';
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}
function escapeHtmlAttr(str){
  if (str === undefined || str === null) return '';
  return String(str).replace(/"/g,'&quot;').replace(/</g,'&lt;');
}

// initial load
fetchProducts();
