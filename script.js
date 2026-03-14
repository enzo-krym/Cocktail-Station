/* ══════════════════════════════════════════
   DATA
══════════════════════════════════════════ */
const COCKTAILS = [{
        id: 'ananas-imperial',
        name: 'Ananas Impérial',
        emoji: '🍍',
        price: 9,
        desc: 'Tropical et généreux — une explosion de saveurs ensoleillées.',
        ingredients: ['Orange', 'Ananas', 'Grenadine', 'Eau Gazeuse'],
        uses: { Orange: 10, Ananas: 15, Grenadine: 5, 'Eau Gazeuse': 10 }
    },
    {
        id: 'aurore-boreale',
        name: 'Aurore Boréale',
        emoji: '🍊',
        price: 10,
        desc: 'Fruité et haut en couleur — lumineux comme les aurores du nord.',
        ingredients: ['Orange', 'Ananas', 'Grenadine', 'Eau Gazeuse'],
        uses: { Orange: 10, Ananas: 15, Grenadine: 5, 'Eau Gazeuse': 10 }
    },
    {
        id: 'accord-parfait',
        name: 'Accord Parfait',
        emoji: '🍹',
        price: 12,
        desc: 'Équilibre et harmonie — la rencontre parfaite des saveurs douces.',
        ingredients: ['Orange', 'Ananas', 'Grenadine', 'Eau Gazeuse'],
        uses: { Orange: 10, Ananas: 15, Grenadine: 5, 'Eau Gazeuse': 10 }
    },
    {
        id: 'splash-fraicheur',
        name: 'Le Splash Fraîcheur',
        emoji: '🍸',
        price: 11,
        desc: 'Léger et intensément pétillant — une vague de fraîcheur absolue.',
        ingredients: ['Orange', 'Ananas', 'Grenadine', 'Eau Gazeuse'],
        uses: { Orange: 10, Ananas: 15, Grenadine: 5, 'Eau Gazeuse': 10 }
    }
];

// Stocks en cl — 1 litre = 100 cl par ingrédient
const DEFAULT_INVENTORY = {
    Orange: 100,
    Ananas: 100,
    Grenadine: 100,
    'Eau Gazeuse': 100
};

const INGREDIENT_ICONS = {
    Orange: '🍊',
    Ananas: '🍍',
    Grenadine: '🫙',
    'Eau Gazeuse': '🫧'
};

/* ══════════════════════════════════════════
   STORAGE HELPERS
══════════════════════════════════════════ */

// Users: { username: { password, firstname, lastname } }
function getUsers() {
    try { return JSON.parse(localStorage.getItem('ln_users') || '{}'); } catch (e) { return {}; }
}

function saveUsers(v) { localStorage.setItem('ln_users', JSON.stringify(v)); }

function getInventory() {
    try {
        const raw = localStorage.getItem('ln_inv');
        if (!raw) return Object.assign({}, DEFAULT_INVENTORY);
        return JSON.parse(raw);
    } catch (e) {
        return Object.assign({}, DEFAULT_INVENTORY);
    }
}

function saveInventory(v) { localStorage.setItem('ln_inv', JSON.stringify(v)); }

function getOrders() {
    try { return JSON.parse(localStorage.getItem('ln_orders') || '[]'); } catch (e) { return []; }
}

function saveOrders(v) { localStorage.setItem('ln_orders', JSON.stringify(v)); }

function getCart() {
    try { return JSON.parse(localStorage.getItem('ln_cart') || '[]'); } catch (e) { return []; }
}

function saveCart(v) { localStorage.setItem('ln_cart', JSON.stringify(v)); }

/* ══════════════════════════════════════════
   STATE
══════════════════════════════════════════ */
let currentUser = null; // username string

/* ══════════════════════════════════════════
   LOGIN — enregistrement automatique
══════════════════════════════════════════ */
function doLogin() {
    const firstname = document.getElementById('login-firstname').value.trim();
    const lastname = document.getElementById('login-lastname').value.trim();
    const pass = document.getElementById('login-pass').value;
    const errEl = document.getElementById('login-error');

    errEl.style.display = 'none';

    if (!firstname || !lastname || !pass) {
        errEl.textContent = 'Veuillez remplir tous les champs.';
        errEl.style.display = 'block';
        return;
    }

    // Génère un username à partir du prénom+nom
    const username = (firstname + '_' + lastname).toLowerCase()
        .replace(/\s+/g, '_')
        .replace(/[^a-z0-9_]/g, '');

    const users = getUsers();

    if (users[username]) {
        // Compte existant — vérifier le mot de passe
        if (users[username].password !== pass) {
            errEl.textContent = 'Mot de passe incorrect pour ce nom.';
            errEl.style.display = 'block';
            document.getElementById('login-pass').value = '';
            return;
        }
    } else {
        // Nouveau client — enregistrement automatique
        users[username] = { password: pass, firstname, lastname };
        saveUsers(users);
    }

    currentUser = username;

    document.getElementById('login-pass').value = '';
    document.getElementById('login-firstname').value = '';
    document.getElementById('login-lastname').value = '';
    document.getElementById('nav-username').textContent = firstname + ' ' + lastname;
    document.getElementById('screen-login').classList.add('hidden');
    document.getElementById('app').classList.add('visible');

    localStorage.setItem('ln_inv', JSON.stringify(DEFAULT_INVENTORY));
    updateCartBadge();
    populateUserFilter();
    showView('menu');
}

function doLogout() {
    currentUser = null;
    document.getElementById('app').classList.remove('visible');
    document.getElementById('screen-login').classList.remove('hidden');
    document.querySelectorAll('.view').forEach(v => v.classList.remove('active'));
    document.querySelectorAll('.nav-btn').forEach(b => b.classList.remove('active'));
}

document.getElementById('login-pass')
    .addEventListener('keydown', e => { if (e.key === 'Enter') doLogin(); });
document.getElementById('login-firstname')
    .addEventListener('keydown', e => { if (e.key === 'Enter') doLogin(); });
document.getElementById('login-lastname')
    .addEventListener('keydown', e => { if (e.key === 'Enter') doLogin(); });

/* ══════════════════════════════════════════
   POPULATE USER FILTER (history-all)
══════════════════════════════════════════ */
function populateUserFilter() {
    const users = getUsers();
    const select = document.getElementById('filter-user');
    select.innerHTML = '<option value="">Tous les clients</option>';
    Object.entries(users).forEach(([uname, info]) => {
        const opt = document.createElement('option');
        opt.value = uname;
        opt.textContent = info.firstname + ' ' + info.lastname + ' (' + uname + ')';
        select.appendChild(opt);
    });
}

/* ══════════════════════════════════════════
   NAVIGATION
══════════════════════════════════════════ */
function showView(name) {
    document.querySelectorAll('.view').forEach(v => v.classList.remove('active'));
    document.querySelectorAll('.nav-btn').forEach(b => b.classList.remove('active'));

    const viewEl = document.getElementById('view-' + name);
    if (viewEl) viewEl.classList.add('active');

    const btnEl = document.getElementById('btn-' + name);
    if (btnEl) btnEl.classList.add('active');

    document.getElementById('main-content').scrollTop = 0;

    switch (name) {
        case 'menu':
            renderMenu();
            break;
        case 'cart':
            renderCart();
            break;
        case 'inventory':
            renderInventory();
            break;
        case 'history-user':
            renderUserHistory();
            break;
        case 'history-all':
            renderAllHistory();
            break;
    }
}

/* ══════════════════════════════════════════
   CART BADGE
══════════════════════════════════════════ */
function updateCartBadge() {
    const total = getCart().reduce((s, i) => s + i.qty, 0);
    document.getElementById('cart-badge').textContent = total;
}

/* ══════════════════════════════════════════
   RENDER — MENU
══════════════════════════════════════════ */
function renderMenu() {
    const inv = getInventory();
    document.getElementById('menu-grid').innerHTML = COCKTAILS.map(c => {
                const ok = Object.entries(c.uses).every(([b, q]) => (inv[b] || 0) >= q);
                return `
      <div class="cocktail-card">
        <div class="card-img">${c.emoji}</div>
        <div class="card-body">
          <div class="card-name">${c.name}</div>
          <div class="card-desc">${c.desc}</div>
          <div class="card-ingredients">
            ${c.ingredients.map(i => `<span class="tag">${i}</span>`).join('')}
          </div>
          <div class="card-footer">
            <span class="card-price">${c.price},00€</span>
            ${ok
              ? `<button class="add-to-cart-btn" onclick="addToCart('${c.id}')">+ Ajouter</button>`
              : `<span class="out-of-stock">Rupture</span>`}
          </div>
        </div>
      </div>`;
  }).join('');
}

/* ══════════════════════════════════════════
   ADD TO CART
══════════════════════════════════════════ */
function addToCart(id) {
  const c = COCKTAILS.find(x => x.id === id);
  if (!c) return;
  const inv = getInventory();
  for (const [b, q] of Object.entries(c.uses)) {
    if ((inv[b] || 0) < q) {
      showToast('❌', 'Stock insuffisant : ' + b);
      return;
    }
  }
  const cart = getCart();
  const existing = cart.find(i => i.id === id);
  if (existing) { existing.qty++; } else { cart.push({ id, qty: 1 }); }
  saveCart(cart);
  updateCartBadge();
  showToast('🍹', c.name + ' ajouté au panier !');
}

/* ══════════════════════════════════════════
   RENDER — CART
══════════════════════════════════════════ */
function renderCart() {
  const cart = getCart();
  const el   = document.getElementById('cart-content');

  if (!cart.length) {
    el.innerHTML = `
      <div class="empty-state">
        <span class="empty-icon">🍸</span>
        Votre panier est vide.<br>
        <small style="font-size:.78rem;opacity:.45">Ajoutez des cocktails depuis le menu.</small>
      </div>`;
    return;
  }

  let total = 0;
  const rows = cart.map(item => {
    const c = COCKTAILS.find(x => x.id === item.id);
    if (!c) return '';
    const sub = c.price * item.qty;
    total += sub;
    return `
      <tr>
        <td>${c.emoji} <strong>${c.name}</strong></td>
        <td>
          <div class="qty-controls">
            <button class="qty-btn" onclick="changeQty('${c.id}', -1)">−</button>
            <span class="qty-display">${item.qty}</span>
            <button class="qty-btn" onclick="changeQty('${c.id}', 1)">+</button>
          </div>
        </td>
        <td>${c.price.toFixed(2)}€</td>
        <td><strong style="color:var(--gold-light)">${sub.toFixed(2)}€</strong></td>
        <td><button class="remove-btn" onclick="removeFromCart('${c.id}')">✕</button></td>
      </tr>`;
  }).join('');

  el.innerHTML = `
    <table class="cart-table">
      <thead>
        <tr><th>Cocktail</th><th>Quantité</th><th>Prix unit.</th><th>Sous-total</th><th></th></tr>
      </thead>
      <tbody>${rows}</tbody>
    </table>
    <div class="cart-total-row">
      <div>
        <div class="cart-total-label">Total</div>
        <div class="cart-total-amount">${total.toFixed(2)}€</div>
      </div>
      <button class="checkout-btn" onclick="openCheckoutModal(${total})">
        Valider la commande →
      </button>
    </div>`;
}

function changeQty(id, delta) {
  const cart = getCart();
  const item = cart.find(i => i.id === id);
  if (!item) return;
  item.qty += delta;
  if (item.qty <= 0) cart.splice(cart.indexOf(item), 1);
  saveCart(cart);
  updateCartBadge();
  renderCart();
}

function removeFromCart(id) {
  saveCart(getCart().filter(i => i.id !== id));
  updateCartBadge();
  renderCart();
}

/* ══════════════════════════════════════════
   CHECKOUT
══════════════════════════════════════════ */
function openCheckoutModal(total) {
  const qty = getCart().reduce((s, i) => s + i.qty, 0);
  document.getElementById('modal-body').textContent =
    `Commande de ${qty} cocktail(s) pour un total de ${total.toFixed(2)}€. Confirmer ?`;
  document.getElementById('modal-overlay').classList.add('open');
}

function closeModal() {
  document.getElementById('modal-overlay').classList.remove('open');
}

function confirmCheckout() {
  closeModal();
  const cart   = getCart();
  const inv    = getInventory();
  const orders = getOrders();
  const now    = new Date().toLocaleString('fr-FR');

  cart.forEach(item => {
    const c = COCKTAILS.find(x => x.id === item.id);
    if (!c) return;
    for (const [b, q] of Object.entries(c.uses)) {
      inv[b] = Math.max(0, (inv[b] || 0) - q * item.qty);
    }
    orders.push({
      date:   now,
      user:   currentUser,
      name:   c.name,
      qty:    item.qty,
      price:  c.price * item.qty,
      status: 'Confirmé'
    });
  });

  saveInventory(inv);
  saveOrders(orders);
  saveCart([]);
  updateCartBadge();

  const users = getUsers();
  const info  = users[currentUser];
  const displayName = info ? info.firstname : currentUser;
  showToast('✅', 'Commande confirmée ! Merci ' + displayName + '.');
  showView('menu');
}

/* ══════════════════════════════════════════
   RENDER — INVENTORY
══════════════════════════════════════════ */
function renderInventory() {
  const inv = getInventory();
  document.getElementById('inv-grid').innerHTML =
    Object.entries(DEFAULT_INVENTORY).map(([ingredient, defaultQty]) => {
      const qty = inv[ingredient] ?? defaultQty;
      const pct = Math.round(qty / defaultQty * 100);
      const low = qty <= 10;
      return `
        <div class="inv-card ${low ? 'inv-low' : 'inv-ok'}">
          <div class="inv-icon">${INGREDIENT_ICONS[ingredient] || '🫙'}</div>
          <div class="inv-name">${ingredient}</div>
          <div class="inv-qty">${qty}<span class="inv-unit"> cl</span></div>
          <div class="inv-bar">
            <div class="inv-bar-fill" style="width:${pct}%"></div>
          </div>
          ${low ? `<div class="inv-warn">⚠ Stock bas</div>` : ''}
        </div>`;
    }).join('');
}

/* ══════════════════════════════════════════
   RENDER — HISTORY USER
══════════════════════════════════════════ */
function renderUserHistory() {
  const orders   = getOrders().filter(o => o.user === currentUser);
  const total    = orders.reduce((s, o) => s + o.price, 0);
  const totalQty = orders.reduce((s, o) => s + o.qty, 0);

  document.getElementById('user-stats').innerHTML = `
    <div class="stat-card">
      <div class="stat-label">Commandes</div>
      <div class="stat-value">${orders.length}</div>
    </div>
    <div class="stat-card">
      <div class="stat-label">Cocktails</div>
      <div class="stat-value">${totalQty}</div>
    </div>
    <div class="stat-card">
      <div class="stat-label">Total dépensé</div>
      <div class="stat-value">${total.toFixed(2)}€</div>
    </div>`;

  const body  = document.getElementById('user-hist-body');
  const empty = document.getElementById('user-hist-empty');

  if (!orders.length) {
    body.innerHTML = '';
    empty.style.display = 'block';
    return;
  }
  empty.style.display = 'none';
  body.innerHTML = [...orders].reverse().map(o => `
    <tr>
      <td style="color:var(--text-dim);font-size:.78rem">${o.date}</td>
      <td>${o.name}</td>
      <td>${o.qty}</td>
      <td style="color:var(--gold)">${o.price.toFixed(2)}€</td>
      <td><span class="badge badge-green">${o.status}</span></td>
    </tr>`).join('');
}

/* ══════════════════════════════════════════
   RENDER — HISTORY ALL
══════════════════════════════════════════ */
function renderAllHistory() {
  const fu     = document.getElementById('filter-user').value;
  const fc     = document.getElementById('filter-cocktail').value.toLowerCase();
  const users  = getUsers();
  const all    = getOrders();
  let filtered = [...all];
  if (fu) filtered = filtered.filter(o => o.user === fu);
  if (fc) filtered = filtered.filter(o => o.name.toLowerCase().includes(fc));

  document.getElementById('all-stats').innerHTML = `
    <div class="stat-card">
      <div class="stat-label">Commandes</div>
      <div class="stat-value">${all.length}</div>
    </div>
    <div class="stat-card">
      <div class="stat-label">Cocktails servis</div>
      <div class="stat-value">${all.reduce((s, o) => s + o.qty, 0)}</div>
    </div>
    <div class="stat-card">
      <div class="stat-label">Chiffre d'affaires</div>
      <div class="stat-value">${all.reduce((s, o) => s + o.price, 0).toFixed(2)}€</div>
    </div>
    <div class="stat-card">
      <div class="stat-label">Clients actifs</div>
      <div class="stat-value">${[...new Set(all.map(o => o.user))].length}</div>
    </div>`;

  const body  = document.getElementById('all-hist-body');
  const empty = document.getElementById('all-hist-empty');

  if (!filtered.length) {
    body.innerHTML = '';
    empty.style.display = 'block';
    return;
  }
  empty.style.display = 'none';
  body.innerHTML = [...filtered].reverse().map(o => {
    const info = users[o.user];
    const label = info ? info.firstname + ' ' + info.lastname : o.user;
    return `
      <tr>
        <td style="color:var(--text-dim);font-size:.78rem">${o.date}</td>
        <td><span class="badge badge-gold">${label}</span></td>
        <td>${o.name}</td>
        <td>${o.qty}</td>
        <td style="color:var(--gold)">${o.price.toFixed(2)}€</td>
        <td><span class="badge badge-green">${o.status}</span></td>
      </tr>`;
  }).join('');
}

/* ══════════════════════════════════════════
   TOAST
══════════════════════════════════════════ */
let toastTimer;
function showToast(icon, msg) {
  const t = document.getElementById('toast');
  document.getElementById('toast-icon').textContent = icon;
  document.getElementById('toast-msg').textContent  = msg;
  t.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.classList.remove('show'), 3000);
}

/* ══════════════════════════════════════════
   INIT
══════════════════════════════════════════ */
updateCartBadge();