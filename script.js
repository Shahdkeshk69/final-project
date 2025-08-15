// English-only dynamic shop
const PRODUCTS = [{
        id: 1,
        title: 'Classic T‑shirt',
        category: 'Clothes',
        price: 25.00,
        oldPrice: 32.00,
        rating: 4.4,
        popularity: 820,
        createdAt: Date.now() - 1000 * 60 * 60 * 24 * 5,
        tags: ['Summer', 'Casual'],
        flags: { inStock: true, freeShipping: true, new: true, sale: true },
        image: "images/furniture-14-300x300.jpg",
        desc: 'Soft cotton tee. Great for everyday wear.'
    },
    {
        id: 1,
        title: 'Classic T‑shirt',
        category: 'Clothes',
        price: 25.00,
        oldPrice: 32.00,
        rating: 4.4,
        popularity: 820,
        createdAt: Date.now() - 1000 * 60 * 60 * 24 * 5,
        tags: ['Summer', 'Casual'],
        flags: { inStock: true, freeShipping: true, new: true, sale: true },
        image: 'images/fashion-5-300x300.jpg',
        desc: 'Soft cotton tee. Great for everyday wear.'
    },
    { id: 2, title: 'Smart Watch', category: 'Watches', price: 149.00, oldPrice: null, rating: 4.2, popularity: 540, createdAt: Date.now() - 1000 * 60 * 60 * 24 * 20, tags: ['Smart', 'Sport'], flags: { inStock: true, freeShipping: false, new: false, sale: false }, image: "images/fashion-2-300x300.jpg", desc: 'Track health and notifications on the go.' },
    {
        id: 3,
        title: 'Running Shoes',
        category: 'Shoes',
        price: 89.00,
        oldPrice: 119.00,
        rating: 4.6,
        popularity: 910,
        createdAt: Date.now() - 1000 * 60 * 60 * 24 * 10,
        tags: ['Sport', 'Outdoor'],
        flags: { inStock: true, freeShipping: true, new: false, sale: true },
        image: "images/furniture-14-300x300.jpg",
        desc: 'teeshert'
    },
    { id: 2, title: 'Smart Watch', category: 'Watches', price: 149.00, oldPrice: null, rating: 4.2, popularity: 540, createdAt: Date.now() - 1000 * 60 * 60 * 24 * 20, tags: ['Smart', 'Sport'], flags: { inStock: true, freeShipping: false, new: false, sale: false }, image: "images/fashion-2-300x300.jpg", desc: 'Track health and notifications on the go.' },
    {
        id: 3,
        title: 'Running Shoes',
        category: 'Shoes',
        price: 89.00,
        oldPrice: 119.00,
        rating: 4.6,
        popularity: 910,
        createdAt: Date.now() - 1000 * 60 * 60 * 24 * 10,
        tags: ['Sport', 'Outdoor'],
        flags: { inStock: true, freeShipping: true, new: false, sale: true },
        image: "images/furniture-14-300x300.jpg",
        desc: 'teeshert'
    },
];

for (let i = 6; i <= 24; i++) {
    const cat = ['Clothes', 'Watches', 'Shoes', 'Bags', 'Accessories'][i % 5];
    const img = ['tshirt', 'watch', 'shoes', 'bag', 'hoodie'][i % 5];
    const price = +(Math.random() * 100 + 20).toFixed(2);
    const sale = Math.random() < .35;
    const old = sale ? +(price * (1 + Math.random() * .3 + .1)).toFixed(2) : null;
    const rating = +(Math.random() * 2 + 3).toFixed(1);
    const pop = Math.floor(Math.random() * 1000);
    const createdAt = Date.now() - Math.floor(Math.random() * 1000 * 60 * 60 * 24 * 90);
    PRODUCTS.push({ id: i, title: `${cat} ${i}`, category: cat, price, oldPrice: old, rating, popularity: pop, createdAt, tags: ['Casual', 'Outdoor', 'Smart', 'Travel'].slice(0, (i % 3) + 1), flags: { inStock: Math.random() < .85, freeShipping: Math.random() < .5, new: createdAt > Date.now() - 1000 * 60 * 60 * 24 * 14, sale }, image: `images/${img}.svg`, desc: 'Demo product for training.' });
}

let state = { q: '', cat: new Set(), min: null, max: null, rating: 0, feats: new Set(), avail: false, tags: new Set(), sort: 'pop', per: 12, page: 1, view: 'grid', cart: JSON.parse(localStorage.getItem('CART_EN') || '[]') };
const el = id => document.getElementById(id);
const grid = el('productGrid');
const pagination = el('pagination');
const sortSelect = el('sortSelect');
const perPageSelect = el('perPageSelect');
const resultsBar = el('resultsBar');
const openCartBtn = el('openCartBtn');
const cartDrawer = el('cart');
const cartItems = el('cartItems');
const cartTotal = el('cartTotal');

const cats = [...new Set(PRODUCTS.map(p => p.category))].sort();
el('categoryFilters').innerHTML = cats.map(c => `<label><input type='checkbox' value='${c}'> ${c}</label>`).join('');
const allTags = [...new Set(PRODUCTS.flatMap(p => p.tags))].sort();
el('tagFilters').innerHTML = allTags.map(t => `<label class='tag'><input type='checkbox' value='${t}'> ${t}</label>`).join('');

document.getElementById('searchForm').addEventListener('submit', e => {
    e.preventDefault();
    state.q = el('searchInput').value.trim();
    state.page = 1;
    render();
});
document.getElementById('categoryFilters').addEventListener('change', e => {
    if (e.target.type !== 'checkbox') return;
    e.target.checked ? state.cat.add(e.target.value) : state.cat.delete(e.target.value);
    state.page = 1;
    render();
});
document.getElementById('tagFilters').addEventListener('change', e => {
    if (e.target.type !== 'checkbox') return;
    e.target.checked ? state.tags.add(e.target.value) : state.tags.delete(e.target.value);
    state.page = 1;
    render();
});
document.getElementById('ratingFilters').addEventListener('change', e => {
    if (e.target.name !== 'rating') return;
    state.rating = +e.target.value;
    state.page = 1;
    render();
});
document.getElementById('applyPrice').addEventListener('click', () => {
    const min = el('minPrice').value;
    const max = el('maxPrice').value;
    state.min = min === '' ? null : +min;
    state.max = max === '' ? null : +max;
    state.page = 1;
    render();
});
document.getElementById('priceFrom').addEventListener('input', e => {
    state.min = +e.target.value;
    el('minPrice').value = state.min;
    state.page = 1;
    render();
});
document.getElementById('priceTo').addEventListener('input', e => {
    state.max = +e.target.value;
    el('maxPrice').value = state.max;
    state.page = 1;
    render();
});
document.querySelectorAll('.feat').forEach(i => i.addEventListener('change', e => {
    e.target.checked ? state.feats.add(e.target.value) : state.feats.delete(e.target.value);
    state.page = 1;
    render();
}));
document.querySelectorAll('.avail').forEach(i => i.addEventListener('change', e => {
    state.avail = e.target.checked;
    state.page = 1;
    render();
}));
document.getElementById('clearFilters').addEventListener('click', () => {
    state = {...state, q: '', cat: new Set(), min: null, max: null, rating: 0, feats: new Set(), avail: false, tags: new Set(), sort: 'pop', per: 12, page: 1 };
    document.querySelectorAll('input[type=checkbox]').forEach(i => i.checked = false);
    document.querySelector('input[name=rating][value="0"]').checked = true;
    el('minPrice').value = '';
    el('maxPrice').value = '';
    el('priceFrom').value = 0;
    el('priceTo').value = 2000;
    sortSelect.value = 'pop';
    perPageSelect.value = '12';
    render();
});

document.getElementById('gridBtn').addEventListener('click', () => {
    state.view = 'grid';
    document.getElementById('gridBtn').classList.add('active');
    document.getElementById('listBtn').classList.remove('active');
    render();
});
document.getElementById('listBtn').addEventListener('click', () => {
    state.view = 'list';
    document.getElementById('listBtn').classList.add('active');
    document.getElementById('gridBtn').classList.remove('active');
    render();
});

document.getElementById('openSidebarBtn').addEventListener('click', () => {
    document.getElementById('sidebar').classList.add('open');
    document.getElementById('overlay').hidden = false;
});
document.getElementById('closeSidebarBtn').addEventListener('click', () => {
    document.getElementById('sidebar').classList.remove('open');
    document.getElementById('overlay').hidden = true;
});
document.getElementById('overlay').addEventListener('click', () => {
    document.getElementById('sidebar').classList.remove('open');
    closeCart();
    document.getElementById('overlay').hidden = true;
});

sortSelect.addEventListener('change', () => {
    state.sort = sortSelect.value;
    state.page = 1;
    render();
});
perPageSelect.addEventListener('change', () => {
    state.per = +perPageSelect.value;
    state.page = 1;
    render();
});

document.getElementById('openCartBtn').addEventListener('click', openCart);
document.getElementById('closeCartBtn').addEventListener('click', closeCart);
document.getElementById('checkoutBtn').addEventListener('click', () => alert('Demo only — integrate payment later.'));

function applyFilters(data) { return data.filter(p => !state.q || p.title.toLowerCase().includes(state.q.toLowerCase())).filter(p => state.cat.size === 0 || state.cat.has(p.category)).filter(p => state.tags.size === 0 || p.tags.some(t => state.tags.has(t))).filter(p => state.min == null || p.price >= state.min).filter(p => state.max == null || p.price <= state.max).filter(p => p.rating >= state.rating).filter(p => !state.avail || p.flags.inStock).filter(p => [...state.feats].every(f => p.flags[f])); }

function applySort(data) {
    const arr = [...data];
    switch (state.sort) {
        case 'price-asc':
            arr.sort((a, b) => a.price - b.price);
            break;
        case 'price-desc':
            arr.sort((a, b) => b.price - a.price);
            break;
        case 'rating':
            arr.sort((a, b) => b.rating - a.rating);
            break;
        case 'new':
            arr.sort((a, b) => b.createdAt - a.createdAt);
            break;
        default:
            arr.sort((a, b) => b.popularity - a.popularity);
    }
    return arr;
}

function paginate(data) { const start = (state.page - 1) * state.per; return data.slice(start, start + state.per); }

function stars(r) { const f = Math.floor(r); const half = r - f >= .5; let s = '★'.repeat(f); if (half) s += '☆'; return s.padEnd(5, '☆'); }

function card(p, view) { if (view === 'list') return `<article class='card list'><div class='card__media'>${p.flags.sale?'<span class="badge">SALE</span>':''}<img src='${p.image}' alt='${p.title}'></div><div class='card__body'><h3 class='card__title'>${p.title}</h3><div class='rating'>${stars(p.rating)}</div><p>${p.desc}</p><div class='price'><strong>${p.price.toFixed(2)} USD</strong>${p.oldPrice?` <del>${p.oldPrice.toFixed(2)} USD</del>`:''}</div><div class='card__actions'><button class='btn btn--primary' onclick='addToCart(${p.id})'>Add to cart</button><button class='btn quick' onclick='quickView(${p.id})'>Quick view</button></div></div></article>`;return `<article class='card'><div class='card__media'>${p.flags.sale?'<span class="badge">SALE</span>':''}<img src='${p.image}' alt='${p.title}'></div><div class='card__body'><h3 class='card__title'>${p.title}</h3><div class='rating'>${stars(p.rating)}</div><div class='price'><strong>${p.price.toFixed(2)} USD</strong>${p.oldPrice?` <del>${p.oldPrice.toFixed(2)} USD</del>`:''}</div><div class='card__actions'><button class='btn btn--primary' onclick='addToCart(${p.id})'>Add to cart</button><button class='btn quick' onclick='quickView(${p.id})'>Quick view</button></div></div></article>`;}
function render(){const filtered=applyFilters(PRODUCTS); const sorted=applySort(filtered); const items=paginate(sorted); resultsBar.textContent=`${sorted.length} results — ${PRODUCTS.length} products total`; grid.classList.toggle('list',state.view==='list'); grid.innerHTML=items.map(p=>card(p,state.view)).join(''); const pages=Math.ceil(sorted.length/state.per)||1; const mk=(n,l=n)=>`<button class='page-btn' ${n===state.page?"aria-current='page'":""} onclick='goto(${n})'>${l}</button>`; const btns=[]; if(state.page>1) btns.push(mk(state.page-1,'‹')); for(let i=Math.max(1,state.page-2); i<=Math.min(pages,state.page+2); i++) btns.push(mk(i)); if(state.page<pages) btns.push(mk(state.page+1,'›')); pagination.innerHTML=btns.join('');}
window.goto=n=>{state.page=n; render();};

function openCart(){cartDrawer.classList.add('open'); document.getElementById('overlay').hidden=false; renderCart();}
function closeCart(){cartDrawer.classList.remove('open'); if(!document.getElementById('sidebar').classList.contains('open')) document.getElementById('overlay').hidden=true;}
function setCartCount(){openCartBtn.dataset.count=state.cart.reduce((s,it)=>s+it.qty,0);}
function saveCart(){localStorage.setItem('CART_EN',JSON.stringify(state.cart)); setCartCount();}
function addToCart(id){const f=state.cart.find(i=>i.id===id); if(f) f.qty++; else {const p=PRODUCTS.find(p=>p.id===id); state.cart.push({id:p.id,title:p.title,price:p.price,image:p.image,qty:1});} saveCart(); openCart();}
function changeQty(id,d){const i=state.cart.findIndex(x=>x.id===id); if(i===-1)return; state.cart[i].qty+=d; if(state.cart[i].qty<=0) state.cart.splice(i,1); saveCart(); renderCart();}
function renderCart(){const body=state.cart.map(it=>`<div class='cart__item'><img src='${it.image}' alt='${it.title}'><div><div>${it.title}</div><div class='price'><strong>${it.price.toFixed(2)} USD</strong></div><div class='cart__qty'><button onclick='changeQty(${it.id},-1)'>-</button><span>${it.qty}</span><button onclick='changeQty(${it.id},1)'>+</button></div></div><button class='icon-btn' onclick='changeQty(${it.id},-999)'>🗑</button></div>`).join(''); document.getElementById('cartItems').innerHTML=body || '<p class="muted">Your cart is empty.</p>'; const total=state.cart.reduce((s,it)=>s+it.price*it.qty,0); document.getElementById('cartTotal').textContent=total.toFixed(2)+' USD';}
const qv=document.getElementById('quickView'); const qvMedia=document.getElementById('qvMedia'); const qvTitle=document.getElementById('qvTitle'); const qvPrice=document.getElementById('qvPrice'); const qvDesc=document.getElementById('qvDesc'); const qvRating=document.getElementById('qvRating');
document.querySelector('.modal__close').addEventListener('click',()=>qv.close());
function quickView(id){const p=PRODUCTS.find(x=>x.id===id); qvMedia.innerHTML=`<img src='${p.image}' alt='${p.title}'>`; qvTitle.textContent=p.title; qvPrice.innerHTML=`<strong>${p.price.toFixed(2)} USD</strong>${p.oldPrice?` <del>${p.oldPrice.toFixed(2)} USD</del>`:''}`; qvDesc.textContent=p.desc; qvRating.textContent=stars(p.rating); qv.showModal();}
(function boot(){document.getElementById('perPageSelect').value=state.per; document.getElementById('sortSelect').value=state.sort; setCartCount(); renderCart(); render();})();