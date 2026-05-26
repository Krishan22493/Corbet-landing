/* ============================================
   Corbet — Landing Page Interactions
   ============================================ */

(() => {
  'use strict';

  // -------------------- Product Data --------------------
  const products = [
    { id: 1, name: 'Linen Drape Shirt',  category: 'men',         price: 128, original: null, bg: 'linear-gradient(135deg,#d4c4a8 0%,#a89074 100%)', initial: 'L', badge: 'New',     rating: 5 },
    { id: 2, name: 'Wool Trench Coat',    category: 'women',       price: 295, original: 350,  bg: 'linear-gradient(135deg,#3d2f24 0%,#1a1410 100%)', initial: 'T', badge: 'Sale',    rating: 5 },
    { id: 3, name: 'Pleated Trouser',     category: 'women',       price: 145, original: null, bg: 'linear-gradient(135deg,#5a4a3a 0%,#2c2418 100%)', initial: 'P', badge: null,      rating: 5 },
    { id: 4, name: 'Cashmere Crew',       category: 'men',         price: 185, original: null, bg: 'linear-gradient(135deg,#9b8268 0%,#6b5b48 100%)', initial: 'C', badge: 'New',     rating: 5 },
    { id: 5, name: 'Silk Slip Dress',     category: 'women',       price: 220, original: null, bg: 'linear-gradient(135deg,#7a3d6f 0%,#4a2545 100%)', initial: 'S', badge: null,      rating: 4 },
    { id: 6, name: 'Leather Belt',        category: 'accessories', price:  85, original: null, bg: 'linear-gradient(135deg,#5a3a2a 0%,#2a1810 100%)', initial: 'B', badge: null,      rating: 5 },
    { id: 7, name: 'Canvas Tote',         category: 'accessories', price:  68, original:  90,  bg: 'linear-gradient(135deg,#c9b8a3 0%,#8a7560 100%)', initial: 'T', badge: 'Sale',    rating: 5 },
    { id: 8, name: 'Tailored Blazer',     category: 'men',         price: 320, original: null, bg: 'linear-gradient(135deg,#2c4a3e 0%,#1a2c24 100%)', initial: 'B', badge: null,      rating: 5 },
  ];

  const cart = [];

  // -------------------- DOM References --------------------
  const $ = (id) => document.getElementById(id);
  const navbar         = $('navbar');
  const hamburger      = $('hamburger');
  const navLinks       = $('navLinks');
  const productGrid    = $('productGrid');
  const filterTabs     = $('filterTabs');
  const cartBtn        = $('cartBtn');
  const cartClose      = $('cartClose');
  const cartDrawer     = $('cartDrawer');
  const cartOverlay    = $('cartOverlay');
  const cartItemsEl    = $('cartItems');
  const cartCountEl    = $('cartCount');
  const cartTotalEl    = $('cartTotal');
  const newsletterForm = $('newsletterForm');
  const emailInput     = $('emailInput');
  const formMessage    = $('formMessage');
  const testimonialTrack = $('testimonialTrack');
  const prevBtn        = $('prevBtn');
  const nextBtn        = $('nextBtn');
  const toast          = $('toast');

  // -------------------- Render Products --------------------
  function renderProducts(filter = 'all') {
    const list = filter === 'all' ? products : products.filter(p => p.category === filter);

    productGrid.innerHTML = list.map(p => `
      <article class="product-card reveal" data-id="${p.id}">
        <div class="product-image">
          ${p.badge ? `<span class="product-badge ${p.badge.toLowerCase()}">${p.badge}</span>` : ''}
          <div class="product-image-bg" style="background:${p.bg};">${p.initial}</div>
          <button class="product-quick-add" data-id="${p.id}">+ Quick Add</button>
        </div>
        <div class="product-info">
          <span class="product-category">${p.category}</span>
          <h3 class="product-name">${p.name}</h3>
          <div class="product-price">
            <span>$${p.price}</span>
            ${p.original ? `<span class="original">$${p.original}</span>` : ''}
          </div>
          <div class="product-stars">${'★'.repeat(p.rating)}${'☆'.repeat(5 - p.rating)}</div>
        </div>
      </article>
    `).join('');

    // Re-observe newly rendered cards
    document.querySelectorAll('.product-card.reveal').forEach(el => revealObserver.observe(el));

    // Bind quick-add buttons
    productGrid.querySelectorAll('.product-quick-add').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const id = parseInt(btn.dataset.id, 10);
        addToCart(id);
      });
    });
  }

  // -------------------- Filter Tabs --------------------
  filterTabs.addEventListener('click', (e) => {
    if (!e.target.matches('.filter-tab')) return;
    filterTabs.querySelectorAll('.filter-tab').forEach(t => t.classList.remove('active'));
    e.target.classList.add('active');
    renderProducts(e.target.dataset.filter);
  });

  // -------------------- Cart --------------------
  function addToCart(id) {
    const product = products.find(p => p.id === id);
    if (!product) return;
    const existing = cart.find(item => item.id === id);
    if (existing) {
      existing.qty += 1;
    } else {
      cart.push({ ...product, qty: 1 });
    }
    updateCartUI();
    showToast(`${product.name} added to bag`);
  }

  function removeFromCart(id) {
    const idx = cart.findIndex(item => item.id === id);
    if (idx === -1) return;
    const removed = cart.splice(idx, 1)[0];
    updateCartUI();
    showToast(`${removed.name} removed`);
  }

  function updateCartUI() {
    const totalQty = cart.reduce((sum, item) => sum + item.qty, 0);
    const totalPrice = cart.reduce((sum, item) => sum + item.qty * item.price, 0);

    cartCountEl.textContent = totalQty;
    cartCountEl.classList.toggle('active', totalQty > 0);
    cartTotalEl.textContent = `$${totalPrice.toFixed(2)}`;

    if (cart.length === 0) {
      cartItemsEl.innerHTML = '<p class="cart-empty">Your bag is empty.</p>';
      return;
    }

    cartItemsEl.innerHTML = cart.map(item => `
      <div class="cart-item">
        <div class="cart-item-image" style="background:${item.bg};"></div>
        <div class="cart-item-info">
          <div class="cart-item-name">${item.name}</div>
          <div class="cart-item-meta">Qty: ${item.qty} · ${item.category}</div>
          <div class="cart-item-price">$${(item.price * item.qty).toFixed(2)}</div>
          <button class="cart-item-remove" data-id="${item.id}">Remove</button>
        </div>
      </div>
    `).join('');

    cartItemsEl.querySelectorAll('.cart-item-remove').forEach(btn => {
      btn.addEventListener('click', () => removeFromCart(parseInt(btn.dataset.id, 10)));
    });
  }

  function openCart() {
    cartDrawer.classList.add('active');
    cartOverlay.classList.add('active');
    document.body.style.overflow = 'hidden';
  }
  function closeCart() {
    cartDrawer.classList.remove('active');
    cartOverlay.classList.remove('active');
    document.body.style.overflow = '';
  }

  cartBtn.addEventListener('click', openCart);
  cartClose.addEventListener('click', closeCart);
  cartOverlay.addEventListener('click', closeCart);
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeCart();
  });

  // -------------------- Toast --------------------
  let toastTimer;
  function showToast(message) {
    toast.textContent = message;
    toast.classList.add('active');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove('active'), 2500);
  }

  // -------------------- Mobile Menu --------------------
  hamburger.addEventListener('click', () => {
    hamburger.classList.toggle('active');
    navLinks.classList.toggle('active');
  });
  navLinks.querySelectorAll('a').forEach(a => {
    a.addEventListener('click', () => {
      hamburger.classList.remove('active');
      navLinks.classList.remove('active');
    });
  });

  // -------------------- Navbar Scroll Effect --------------------
  let lastScroll = 0;
  window.addEventListener('scroll', () => {
    const y = window.scrollY;
    navbar.classList.toggle('scrolled', y > 20);
    lastScroll = y;
  }, { passive: true });

  // -------------------- Reveal on Scroll --------------------
  const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        revealObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -60px 0px' });

  function initReveal() {
    const selectors = [
      '.section-header', '.collection-card', '.about-visual', '.about-text',
      '.testimonial-card', '.newsletter-content', '.hero-stats'
    ];
    document.querySelectorAll(selectors.join(',')).forEach(el => {
      el.classList.add('reveal');
      revealObserver.observe(el);
    });
  }

  // -------------------- Testimonial Slider --------------------
  let slideIdx = 0;
  function getVisibleSlides() {
    if (window.innerWidth <= 768) return 1;
    if (window.innerWidth <= 1024) return 2;
    return 3;
  }
  function updateSlider() {
    const cards = testimonialTrack.querySelectorAll('.testimonial-card');
    const visible = getVisibleSlides();
    const maxIdx = Math.max(0, cards.length - visible);
    if (slideIdx > maxIdx) slideIdx = maxIdx;
    const card = cards[0];
    if (!card) return;
    const cardWidth = card.getBoundingClientRect().width;
    const gap = 32;
    testimonialTrack.style.transform = `translateX(-${slideIdx * (cardWidth + gap)}px)`;
  }
  prevBtn.addEventListener('click', () => {
    slideIdx = Math.max(0, slideIdx - 1);
    updateSlider();
  });
  nextBtn.addEventListener('click', () => {
    const cards = testimonialTrack.querySelectorAll('.testimonial-card');
    const maxIdx = Math.max(0, cards.length - getVisibleSlides());
    slideIdx = Math.min(maxIdx, slideIdx + 1);
    updateSlider();
  });

  // Auto-rotate every 6s (pause on hover)
  let autoSlideTimer = setInterval(autoSlide, 6000);
  function autoSlide() {
    const cards = testimonialTrack.querySelectorAll('.testimonial-card');
    const maxIdx = Math.max(0, cards.length - getVisibleSlides());
    slideIdx = slideIdx >= maxIdx ? 0 : slideIdx + 1;
    updateSlider();
  }
  testimonialTrack.parentElement.addEventListener('mouseenter', () => clearInterval(autoSlideTimer));
  testimonialTrack.parentElement.addEventListener('mouseleave', () => {
    autoSlideTimer = setInterval(autoSlide, 6000);
  });

  window.addEventListener('resize', updateSlider);

  // -------------------- Newsletter --------------------
  newsletterForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const email = emailInput.value.trim();
    const valid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

    if (!valid) {
      formMessage.textContent = 'Please enter a valid email address.';
      formMessage.style.color = '#c0392b';
      return;
    }

    formMessage.style.color = '';
    formMessage.textContent = 'Thanks for subscribing! Check your inbox for 10% off.';
    emailInput.value = '';
    showToast('Subscribed successfully');

    setTimeout(() => { formMessage.textContent = ''; }, 5000);
  });

  // -------------------- Smooth scroll for hash links --------------------
  document.querySelectorAll('a[href^="#"]').forEach(link => {
    link.addEventListener('click', (e) => {
      const target = link.getAttribute('href');
      if (target.length < 2) return;
      const el = document.querySelector(target);
      if (!el) return;
      e.preventDefault();
      const offset = 80;
      const top = el.getBoundingClientRect().top + window.scrollY - offset;
      window.scrollTo({ top, behavior: 'smooth' });
    });
  });

  // -------------------- Init --------------------
  renderProducts();
  updateCartUI();
  initReveal();
  updateSlider();

  // Welcome log
  console.log('%cCORBET', 'font: 600 28px serif; color:#b8956a; letter-spacing:0.3em;');
  console.log('%cWear your story.', 'font-style: italic; color:#4a4a4a;');
})();
