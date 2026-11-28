import './bootstrap';

// Tampilan progress saat loading
import NProgress from 'nprogress';
import 'nprogress/nprogress.css';

NProgress.configure({ showSpinner: false, speed: 400 });

if (sessionStorage.getItem('nprogress_active')) {
    sessionStorage.removeItem('nprogress_active');
    NProgress.set(0.75);
    requestAnimationFrame(() => {
        NProgress.done();
    });
}

const triggerProgress = () => {
    sessionStorage.setItem('nprogress_active', '1');
    NProgress.start();
};

document.addEventListener('DOMContentLoaded', () => {
    const triggerProgress = () => {
        sessionStorage.setItem('nprogress_active', '1');
        NProgress.start();
    };

    document.addEventListener('click', (e) => {
        if (e.defaultPrevented) return;

        const link = e.target.closest('a');
        if (!link) return;

        const href = link.getAttribute('href');
        const isSamePageAnchor = !href || href.startsWith('#') || href.startsWith('javascript:');
        const isNewTab = link.target === '_blank' || e.ctrlKey || e.metaKey;

        if (!isSamePageAnchor && !isNewTab) {
            triggerProgress();
        }
    });

    document.addEventListener('submit', (e) => {
        if (e.defaultPrevented) return;

        triggerProgress();
    });

    window.addEventListener('pageshow', (e) => {
        if (e.persisted) {
            sessionStorage.removeItem('nprogress_active');
            NProgress.done();
        }
    });
});

// Fitur show password
window.togglePassword = function (inputId, button) {
    const input = document.getElementById(inputId);
    const eyeIcon = button.querySelector('.icon-eye');
    const eyeOffIcon = button.querySelector('.icon-eye-off');

    if (input.type === 'password') {
        input.type = 'text';
        eyeIcon.style.display = 'none';
        eyeOffIcon.style.display = 'block';
    } else {
        input.type = 'password';
        eyeIcon.style.display = 'block';
        eyeOffIcon.style.display = 'none';
    }
}

// Fitur search auto submit
document.addEventListener('DOMContentLoaded', function () {
        const searchForm = document.getElementById('searchForm');
        const searchInput = document.getElementById('searchInput');
        let debounceTimer;

        if (searchInput && searchForm) {
            const wasAutoSubmitted = sessionStorage.getItem('searchAutoSubmitted') === 'true';

            if (wasAutoSubmitted) {
                sessionStorage.removeItem('searchAutoSubmitted');
                
                searchInput.focus();
                const length = searchInput.value.length;
                searchInput.setSelectionRange(length, length);
            }

            function submitCleanSearch(isAuto = false) {
                if (isAuto) {
                    sessionStorage.setItem('searchAutoSubmitted', 'true');
                }

                if (searchInput.value.trim() === '') {
                    const url = new URL(searchForm.action);
                    const formData = new FormData(searchForm);
                    formData.delete('search');

                    for (const [key, value] of formData.entries()) {
                        url.searchParams.append(key, value);
                    }
                    window.location.href = url.toString();
                } else {
                    searchForm.submit();
                }
            }

            searchInput.addEventListener('input', function () {
                clearTimeout(debounceTimer);
                debounceTimer = setTimeout(function () {
                    submitCleanSearch(true);
                }, 500);
            });

            searchForm.addEventListener('submit', function (e) {
                e.preventDefault(); 
                clearTimeout(debounceTimer);
                submitCleanSearch(false);
            });
        }
    });

// Overlay Form Category
document.addEventListener('DOMContentLoaded', function () {
    const categoryModal = document.getElementById('categoryModal');
    const categoryForm = document.getElementById('categoryForm');
    const modalTitle = document.getElementById('modalTitle');
    const formMethod = document.getElementById('formMethod');
    const categoryNameInput = document.getElementById('categoryNameInput');
    const btnAddCategory = document.getElementById('btnAddCategory');
    const btnCloseModal = document.getElementById('btnCloseModal');

    if (categoryModal && categoryForm) {
        if (btnAddCategory) {
            btnAddCategory.addEventListener('click', function () {
                modalTitle.textContent = 'Tambah Kategori';
                categoryForm.action = categoryForm.dataset.storeUrl;
                formMethod.value = 'POST';
                categoryNameInput.value = '';
                categoryModal.classList.add('show');
                categoryNameInput.focus();
            });
        }

        document.querySelectorAll('.btn-edit').forEach(function (button) {
            button.addEventListener('click', function () {
                const id = this.dataset.id;
                const name = this.dataset.name;

                modalTitle.textContent = 'Edit Kategori';
                categoryForm.action = `${categoryForm.dataset.updateUrl}/${id}`;
                formMethod.value = 'PUT';
                categoryNameInput.value = name;
                categoryModal.classList.add('show');
                categoryNameInput.focus();
            });
        });

        if (btnCloseModal) {
            btnCloseModal.addEventListener('click', function () {
                categoryModal.classList.remove('show');
            });
        }

        categoryModal.addEventListener('click', function (e) {
            if (e.target === categoryModal) {
                categoryModal.classList.remove('show');
            }
        });
    }
});

// Overlay Form Product
document.addEventListener('DOMContentLoaded', function () {
    const productModal = document.getElementById('productModal');
    const productForm = document.getElementById('productForm');

    if (productModal && productForm) {
        const modalTitle = document.getElementById('productModalTitle');
        const formMethod = document.getElementById('productFormMethod');
        const nameInput = document.getElementById('productNameInput');
        const categoryInput = document.getElementById('productCategoryInput');
        const priceInput = document.getElementById('productPriceInput');
        const descInput = document.getElementById('productDescInput');
        const statusInput = document.getElementById('productStatusInput');
        const statusText = document.getElementById('statusText');

        const dropzone = document.getElementById('uploadDropzone');
        const imageInput = document.getElementById('productImageInput');
        const imagePreview = document.getElementById('imagePreview');
        const uploadPlaceholder = document.getElementById('uploadPlaceholder');
        const fullscreenDropOverlay = document.getElementById('fullscreenDropOverlay');
        let dragCounter = 0;

        const btnAddProduct = document.getElementById('btnAddProduct');
        const btnCloseModal = document.getElementById('btnCloseProductModal');

        function updateStatusLabel() {
            statusText.textContent = statusInput.checked ? 'Active' : 'Inactive';
        }

        function resetImagePreview(src = '') {
            imageInput.value = '';
            if (src) {
                imagePreview.src = src;
                imagePreview.style.display = 'block';
                uploadPlaceholder.style.display = 'none';
            } else {
                imagePreview.src = '';
                imagePreview.style.display = 'none';
                uploadPlaceholder.style.display = 'flex';
            }
        }

        statusInput.addEventListener('change', updateStatusLabel);

        dropzone.addEventListener('click', () => imageInput.click());

        window.addEventListener('dragenter', (e) => {
            e.preventDefault();
            if (!productModal.classList.contains('show')) return;

            dragCounter++;
            fullscreenDropOverlay.classList.add('show');
        });

        window.addEventListener('dragleave', (e) => {
            e.preventDefault();
            if (!productModal.classList.contains('show')) return;

            dragCounter--;
            if (dragCounter <= 0) {
                dragCounter = 0;
                fullscreenDropOverlay.classList.remove('show');
            }
        });

        window.addEventListener('dragover', (e) => {
            e.preventDefault();
        });

        window.addEventListener('drop', (e) => {
            e.preventDefault();
            dragCounter = 0;
            fullscreenDropOverlay.classList.remove('show');

            if (!productModal.classList.contains('show')) return;

            const files = e.dataTransfer.files;
            if (files.length && files[0].type.startsWith('image/')) {
                const dataTransfer = new DataTransfer();
                dataTransfer.items.add(files[0]);
                imageInput.files = dataTransfer.files;
                imageInput.dispatchEvent(new Event('change'));
            }
        });

        imageInput.addEventListener('change', function () {
            const file = this.files[0];
            if (file) {
                const reader = new FileReader();
                reader.onload = (e) => {
                    imagePreview.src = e.target.result;
                    imagePreview.style.display = 'block';
                    uploadPlaceholder.style.display = 'none';
                };
                reader.readAsDataURL(file);
            }
        });

        if (btnAddProduct) {
            btnAddProduct.addEventListener('click', function () {
                modalTitle.textContent = 'Tambah Produk';
                productForm.action = productForm.dataset.storeUrl;
                formMethod.value = 'POST';

                nameInput.value = '';
                categoryInput.selectedIndex = 0;
                priceInput.value = '';
                descInput.value = '';
                statusInput.checked = false;
                updateStatusLabel();
                resetImagePreview();

                productModal.classList.add('show');
                nameInput.focus();
            });
        }

        document.querySelectorAll('.btn-edit-product').forEach(function (btn) {
            btn.addEventListener('click', function () {
                modalTitle.textContent = 'Edit Produk';
                productForm.action = `${productForm.dataset.updateUrl}/${this.dataset.id}`;
                formMethod.value = 'PUT';

                nameInput.value = this.dataset.name;
                categoryInput.value = this.dataset.category;
                priceInput.value = this.dataset.price;
                descInput.value = this.dataset.description || '';
                statusInput.checked = this.dataset.status === 'active';
                updateStatusLabel();
                resetImagePreview(this.dataset.image);

                productModal.classList.add('show');
                nameInput.focus();
            });
        });

        if (btnCloseModal) {
            btnCloseModal.addEventListener('click', () => productModal.classList.remove('show'));
        }
        productModal.addEventListener('click', (e) => {
            if (e.target === productModal) productModal.classList.remove('show');
        });
    }
});

// Overlay notifkasi delete Kategori & Produk
window.closeDeleteModal = function () {
    const modal = document.getElementById('deleteModal');
    if (modal) {
        modal.classList.remove('show');
        modal.setAttribute('aria-hidden', 'true');
    }
};

document.addEventListener('click', (e) => {
    const deleteBtn = e.target.closest('.btn-hapus[data-url]');
    if (deleteBtn) {
        const modal = document.getElementById('deleteModal');
        const form = document.getElementById('deleteConfirmForm');
        const message = document.getElementById('deleteConfirmMessage');

        if (modal && form) {
            form.action = deleteBtn.dataset.url;
            if (message) {
                const type = deleteBtn.dataset.type || 'item';
                const name = deleteBtn.dataset.name || '';
                message.textContent = name
                    ? `Anda yakin ingin menghapus ${type} "${name}"?`
                    : `Anda yakin ingin menghapus ${type} ini?`;
            }

            modal.classList.add('show');
            modal.setAttribute('aria-hidden', 'false');
        }
        return;
    }

    const modal = document.getElementById('deleteModal');
    if (modal && e.target === modal) {
        window.closeDeleteModal();
    }
});

// Overlay Detail Order
const orderDetailModal = document.getElementById('orderDetailModal');

if (orderDetailModal) {
    const closeOrderModal = document.getElementById('btnCloseOrderModal');
    const orderStatusForm = document.getElementById('orderStatusForm');
    const itemsContainer = document.getElementById('modalOrderItems');
    const statusSelect = document.getElementById('modalOrderStatus');
    const saveBtn = orderStatusForm.querySelector('.btn-simpan');

    const formatRupiah = (angka) => {
        return Number(angka).toLocaleString('id-ID');
    };

    document.querySelectorAll('.btn-info-order').forEach((btn) => {
        btn.addEventListener('click', () => {
            document.getElementById('modalOrderNumber').textContent = btn.dataset.formattedId;
            document.getElementById('modalCustomerName').textContent = btn.dataset.name;
            document.getElementById('modalCustomerPhone').textContent = btn.dataset.phone;
            document.getElementById('modalOrderDate').textContent = btn.dataset.date;
            document.getElementById('modalOrderTime').textContent = btn.dataset.time || '-';
            document.getElementById('modalPaymentMethod').textContent = btn.dataset.payment;
            document.getElementById('modalTotalPrice').textContent = 'Rp ' + formatRupiah(btn.dataset.total);
            
            const currentStatus = btn.dataset.status;
            statusSelect.value = currentStatus;

            const isEditable = ['belum bayar', 'menunggu'].includes(currentStatus);
            statusSelect.disabled = !isEditable;
            if (saveBtn) {
                saveBtn.disabled = !isEditable;
            }

            orderStatusForm.action = btn.dataset.updateUrl;

            const items = JSON.parse(btn.dataset.items || '[]');
            itemsContainer.innerHTML = items.map((item) => {
                const productTitle = item.variant ? `${item.name} (${item.variant})` : item.name;
                return `
                    <div class="order-item-entry">
                        <div class="item-name">${productTitle}</div>
                        <div class="item-calc">
                            <span>${item.quantity} x ${formatRupiah(item.price)}</span>
                            <span>Rp ${formatRupiah(item.subtotal)}</span>
                        </div>
                    </div>
                `;
            }).join('');

            orderDetailModal.classList.add('show');
        });
    });

    closeOrderModal.addEventListener('click', () => {
        orderDetailModal.classList.remove('show');
    });

    orderDetailModal.addEventListener('click', (e) => {
        if (e.target === orderDetailModal) {
            orderDetailModal.classList.remove('show');
        }
    });
}

// Overlay konfirmasi edit profil
window.openEditModal = function () {
    const modal = document.getElementById('editModal');
    if (modal) {
        modal.classList.add('show');
        modal.setAttribute('aria-hidden', 'false');
    }
};

window.closeEditModal = function () {
    const modal = document.getElementById('editModal');
    if (modal) {
        modal.classList.remove('show');
        modal.setAttribute('aria-hidden', 'true');
    }
};

document.addEventListener('DOMContentLoaded', () => {
    const profileForm = document.getElementById('profileForm');
    const editModal = document.getElementById('editModal');
    const confirmEditBtn = document.getElementById('confirmEditBtn');

    if (!profileForm || !editModal) return;

    profileForm.addEventListener('submit', (e) => {
        e.preventDefault();

        if (!profileForm.reportValidity()) return;

        window.openEditModal();
    });

    confirmEditBtn?.addEventListener('click', () => {
        confirmEditBtn.disabled = true;
        window.closeEditModal();
        triggerProgress();
        profileForm.submit();
    });

    editModal.addEventListener('click', (e) => {
        if (e.target === editModal) {
            window.closeEditModal();
        }
    });
});

// Overlay notification logout
window.openLogoutModal = function () {
    const modal = document.getElementById('logoutModal');
    if (modal) {
        modal.classList.add('show');
        modal.setAttribute('aria-hidden', 'false');
    }
};

window.closeLogoutModal = function () {
    const modal = document.getElementById('logoutModal');
    if (modal) {
        modal.classList.remove('show');
        modal.setAttribute('aria-hidden', 'true');
    }
};

document.addEventListener('click', (e) => {
    const modal = document.getElementById('logoutModal');
    if (modal && e.target === modal) {
        window.closeLogoutModal();
    }
});

// Overlay tambah item
document.addEventListener('DOMContentLoaded', () => {
    const cartModal = document.getElementById('addToCartModal');
    if (!cartModal) return;

    const modalProductName = document.getElementById('modalProductName');
    const modalQtyValue = document.getElementById('modalQtyValue');
    const modalQtyMinus = document.getElementById('modalQtyMinus');
    const modalQtyPlus = document.getElementById('modalQtyPlus');
    const variantButtons = cartModal.querySelectorAll('.variant-btn');

    let cart = JSON.parse(localStorage.getItem('kopipeteh_cart') || '{}');
    let selectedProduct = null;
    let modalQty = 1;
    let modalVariant = 'Iced';

    function updateModalQtyDisplay() {
        modalQtyValue.textContent = modalQty;
        if (modalQtyMinus) {
            modalQtyMinus.disabled = modalQty <= 1;
        }
    }

    function updateCartBadge() {
        const totalQty = Object.values(cart).reduce((sum, item) => sum + item.qty, 0);
        const navBadge = document.querySelector('.cart-count span');
        if (navBadge) navBadge.textContent = totalQty;
    }

    function openCartModal(product) {
        selectedProduct = product;
        modalQty = 1;
        modalVariant = 'Iced';

        modalProductName.textContent = product.name;
        updateModalQtyDisplay();

        variantButtons.forEach((btn) => {
            btn.classList.toggle('active', btn.dataset.variant === 'Iced');
        });

        cartModal.classList.add('show');
        cartModal.setAttribute('aria-hidden', 'false');
    }

    function closeCartModal() {
        cartModal.classList.remove('show');
        cartModal.setAttribute('aria-hidden', 'true');
        selectedProduct = null;
    }

    updateCartBadge();

    document.addEventListener('click', (e) => {
        const addBtn = e.target.closest('.cart-add');
        if (!addBtn) return;

        const card = addBtn.closest('.item[data-id]');
        if (!card) return;

        openCartModal({
            id: card.dataset.id,
            name: card.dataset.name,
            price: parseInt(card.dataset.price, 10),
            img: card.dataset.img,
        });
    });

    modalQtyMinus?.addEventListener('click', () => {
        if (modalQty > 1) {
            modalQty--;
            updateModalQtyDisplay();
        }
    });

    modalQtyPlus?.addEventListener('click', () => {
        modalQty++;
        updateModalQtyDisplay();
    });

    variantButtons.forEach((btn) => {
        btn.addEventListener('click', () => {
            modalVariant = btn.dataset.variant;
            variantButtons.forEach((b) => b.classList.remove('active'));
            btn.classList.add('active');
        });
    });

    document.getElementById('modalCancelBtn')?.addEventListener('click', closeCartModal);

    cartModal.addEventListener('click', (e) => {
        if (e.target === cartModal) closeCartModal();
    });

    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && cartModal.classList.contains('show')) {
            closeCartModal();
        }
    });

    document.getElementById('modalConfirmBtn')?.addEventListener('click', () => {
        if (!selectedProduct) return;

        const key = `${selectedProduct.id}-${modalVariant}`;

        if (cart[key]) {
            cart[key].qty += modalQty;
            if (!cart[key].addedAt) cart[key].addedAt = Date.now();
        } else {
            cart[key] = {
                ...selectedProduct,
                variant: modalVariant,
                qty: modalQty,
                addedAt: Date.now(),
            };
        }

        localStorage.setItem('kopipeteh_cart', JSON.stringify(cart));
        updateCartBadge();
        closeCartModal();
        window.showSuccessNotification('Item dimasukkan ke keranjang');
    });
});

// Filter menu
document.addEventListener('DOMContentLoaded', () => {
    const filterTabs = document.querySelectorAll('.menu-tab button');
    const menuItems = document.querySelectorAll('.product-list .item');
    const emptyMsg = document.getElementById('emptyFilterMsg');

    if (!filterTabs.length) return;

    filterTabs.forEach((tab) => {
        tab.addEventListener('click', (e) => {
            e.preventDefault();

            filterTabs.forEach((t) => t.classList.remove('active'));
            tab.classList.add('active');

            const selectedCategory = tab.dataset.filter;
            let visibleCount = 0;

            menuItems.forEach((item) => {
                const isMatch = selectedCategory === 'all' || item.dataset.category === selectedCategory;

                item.style.display = isMatch ? '' : 'none';
                if (isMatch) visibleCount++;
            });

            if (emptyMsg) {
                emptyMsg.style.display = visibleCount === 0 ? 'block' : 'none';
            }
        });
    });
});

// Fitur search menu
document.addEventListener('DOMContentLoaded', () => {
    const searchInput = document.querySelector('.search-box input');
    const searchForm = searchInput?.closest('form');
    const filterTabs = document.querySelectorAll('.menu-tab button');
    const menuItems = document.querySelectorAll('.product-list .item');
    const emptyMsg = document.getElementById('emptyFilterMsg');
    const menuSection = document.querySelector('.menu-section');
    const productList = document.querySelector('.product-list');

    if (!productList && searchInput) {
        searchInput.addEventListener('keydown', (e) => {
            if (e.key === 'Enter') {
                e.preventDefault();
                const query = searchInput.value.trim();
                if (query) {
                    window.location.href = `/menu?search=${encodeURIComponent(query)}`;
                }
            }
        });
        return;
    }

    if (!productList) return;

    let activeCategory = 'all';
    let searchQuery = '';

    function applyMenuFilters() {
        let visibleCount = 0;

        menuItems.forEach((item) => {
            const category = item.dataset.category || '';
            const name = (item.dataset.name || item.querySelector('.item-name')?.textContent || '').toLowerCase();
            const desc = (item.querySelector('.item-desc')?.textContent || '').toLowerCase();

            const matchesCategory = activeCategory === 'all' || category === activeCategory;
            const matchesSearch = !searchQuery || name.includes(searchQuery) || desc.includes(searchQuery);

            const isVisible = matchesCategory && matchesSearch;
            item.style.display = isVisible ? '' : 'none';

            if (isVisible) visibleCount++;
        });

        if (emptyMsg) {
            if (menuItems.length === 0) {
                emptyMsg.textContent = 'Tidak ada data';
            } else if (searchQuery) {
                emptyMsg.textContent = `Item "${searchInput.value.trim()}" tidak ditemukan`;
            } else {
                emptyMsg.textContent = 'Tidak ada item di kategori ini';
            }

            emptyMsg.style.display = visibleCount === 0 ? 'block' : 'none';
        }

        productList.classList.toggle('is-empty', visibleCount === 0);
    }

    function scrollToMenu() {
        if (!menuSection) return;
        const navHeight = document.querySelector('.navbar')?.offsetHeight || 0;
        const targetPosition = menuSection.offsetTop - navHeight;

        if (window.scrollY < targetPosition - 20) {
            window.scrollTo({ top: targetPosition, behavior: 'smooth' });
        }
    }

    filterTabs.forEach((tab) => {
        tab.addEventListener('click', () => {
            filterTabs.forEach((t) => t.classList.remove('active'));
            tab.classList.add('active');

            activeCategory = tab.dataset.filter;
            applyMenuFilters();
        });
    });

    if (searchInput) {
        searchForm?.addEventListener('submit', (e) => e.preventDefault());

        searchInput.addEventListener('input', () => {
            searchQuery = searchInput.value.toLowerCase().trim();
            applyMenuFilters();

            if (searchQuery.length > 0) {
                scrollToMenu();
            }
        });

        const urlParams = new URLSearchParams(window.location.search);
        const initialSearch = urlParams.get('search');
        if (initialSearch) {
            searchInput.value = initialSearch;
            searchQuery = initialSearch.toLowerCase().trim();
            applyMenuFilters();
            scrollToMenu();
        }
    }
});

// Fitur keranjang & payment 
document.addEventListener('DOMContentLoaded', () => {
    const successFlag = document.getElementById('orderSuccessFlag');
    if (successFlag) {
        localStorage.removeItem('kopipeteh_cart');
        localStorage.removeItem('kopipeteh_checkout_form');
        const navBadge = document.querySelector('.cart-count span');
        if (navBadge) navBadge.textContent = '0';
        if (successFlag.dataset.message) {
            alert(successFlag.dataset.message);
        }
    }

    const cartListContainer = document.getElementById('cartListContainer');
    const checkoutForm = document.getElementById('checkoutForm');
    if (!cartListContainer || !checkoutForm) return;
    const nameInput = checkoutForm.querySelector('input[name="name"]');
    const phoneInput = checkoutForm.querySelector('input[name="phone"]');
    const FORM_STORAGE_KEY = 'kopipeteh_checkout_form';

    const savedForm = JSON.parse(localStorage.getItem(FORM_STORAGE_KEY) || '{}');
    if (nameInput && !nameInput.value && savedForm.name) {
        nameInput.value = savedForm.name;
    }
    if (phoneInput && !phoneInput.value && savedForm.phone) {
        phoneInput.value = savedForm.phone;
    }

    function saveFormInputs() {
        localStorage.setItem(FORM_STORAGE_KEY, JSON.stringify({
            name: nameInput ? nameInput.value : '',
            phone: phoneInput ? phoneInput.value : '',
        }));
    }

    nameInput?.addEventListener('input', saveFormInputs);
    phoneInput?.addEventListener('input', saveFormInputs);

    const cartTotalPriceEl = document.getElementById('cartTotalPrice');
    const payBtn = document.getElementById('openPaymentModalBtn');
    const hiddenInputsContainer = document.getElementById('checkoutHiddenInputs');

    const paymentModal = document.getElementById('paymentMethodModal');
    const modalPaymentTotal = document.getElementById('modalPaymentTotal');
    const paymentOptionBtns = paymentModal.querySelectorAll('.payment-option-btn');
    const cancelPaymentBtn = document.getElementById('cancelPaymentModalBtn');
    const confirmOrderBtn = document.getElementById('confirmOrderBtn');

    let selectedPaymentMethod = 'cash';

    const formatRupiah = (angka) => 'Rp ' + Number(angka).toLocaleString('id-ID');

    function getCart() {
        return JSON.parse(localStorage.getItem('kopipeteh_cart') || '{}');
    }

    function saveCart(cart) {
        localStorage.setItem('kopipeteh_cart', JSON.stringify(cart));
        updateNavbarBadge(cart);
        renderCartItems();
    }

    function updateNavbarBadge(cart) {
        const totalQty = Object.values(cart).reduce((sum, item) => sum + item.qty, 0);
        const navBadge = document.querySelector('.cart-count span');
        if (navBadge) navBadge.textContent = totalQty;
    }

    function renderCartItems() {
        const cart = getCart();
        const entries = Object.entries(cart).sort(([, a], [, b]) => {
            return (a.addedAt || 0) - (b.addedAt || 0);
        });

        if (entries.length === 0) {
            cartListContainer.innerHTML = `
                <div class="cart-empty-state">
                    <p>Keranjang Anda masih kosong.</p>
                </div>
            `;
            cartTotalPriceEl.textContent = 'Rp 0';
            payBtn.disabled = true;
            return;
        }

        payBtn.disabled = false;
        let grandTotal = 0;

        cartListContainer.innerHTML = entries.map(([key, item]) => {
            const subtotal = item.price * item.qty;
            grandTotal += subtotal;

            return `
                <div class="item" data-key="${key}">
                    <img src="${item.img}" alt="${item.name}">
                    <div class="item-name">
                        <p>${item.name}</p>
                        <div class="item-variants">
                            <button type="button" class="variant-btn ${item.variant === 'Iced' ? 'active' : ''}" data-variant="Iced">Iced</button>
                            <button type="button" class="variant-btn ${item.variant === 'Hot' ? 'active' : ''}" data-variant="Hot">Hot</button>
                        </div>
                    </div>
                    <div class="item-subtotal">
                        <p>${formatRupiah(subtotal)}</p>
                        <div class="item-qty">
                            <button type="button" class="qty-btn qty-minus" ${item.qty <= 1 ? 'disabled' : ''}>-</button>
                            <span>${item.qty}</span>
                            <button type="button" class="qty-btn qty-plus">+</button>
                        </div>
                    </div>
                    <button type="button" class="discard-btn">
                        <img src="/images/icons/delete.svg" alt="Hapus">
                    </button>
                </div>
            `;
        }).join('');

        cartTotalPriceEl.textContent = formatRupiah(grandTotal);
        if (modalPaymentTotal) {
            modalPaymentTotal.textContent = formatRupiah(grandTotal);
        }
    }

    cartListContainer.addEventListener('click', (e) => {
        const itemRow = e.target.closest('.item[data-key]');
        if (!itemRow) return;

        const key = itemRow.dataset.key;
        const cart = getCart();
        const item = cart[key];
        if (!item) return;

        const variantBtn = e.target.closest('.variant-btn');
        if (variantBtn) {
            const newVariant = variantBtn.dataset.variant;
            if (newVariant === item.variant) return;

            const newKey = `${item.id}-${newVariant}`;
            if (cart[newKey]) {
                cart[newKey].qty += item.qty;
            } else {
                cart[newKey] = { ...item, variant: newVariant };
            }
            delete cart[key];
            saveCart(cart);
            return;
        }

        if (e.target.closest('.qty-plus')) {
            item.qty += 1;
            saveCart(cart);
            return;
        }

        if (e.target.closest('.qty-minus')) {
            if (item.qty > 1) {
                item.qty -= 1;
                saveCart(cart);
            }
            return;
        }

        if (e.target.closest('.discard-btn')) {
            delete cart[key];
            saveCart(cart);
        }
    });

    checkoutForm.addEventListener('submit', (e) => {
        e.preventDefault();

        const cart = getCart();
        if (Object.keys(cart).length === 0) return;

        if (!checkoutForm.reportValidity()) return;

        paymentModal.classList.add('show');
        paymentModal.setAttribute('aria-hidden', 'false');
    });

    paymentOptionBtns.forEach((btn) => {
        btn.addEventListener('click', () => {
            selectedPaymentMethod = btn.dataset.method;
            paymentOptionBtns.forEach((b) => b.classList.remove('active'));
            btn.classList.add('active');
        });
    });

    function closePaymentModal() {
        paymentModal.classList.remove('show');
        paymentModal.setAttribute('aria-hidden', 'true');
    }

    cancelPaymentBtn?.addEventListener('click', closePaymentModal);
    paymentModal.addEventListener('click', (e) => {
        if (e.target === paymentModal) closePaymentModal();
    });

    confirmOrderBtn?.addEventListener('click', () => {
        const cart = getCart();
        const items = Object.values(cart)
            .filter((item) => item && typeof item === 'object' && Number(item.qty) > 0)
            .sort((a, b) => (a.addedAt || 0) - (b.addedAt || 0))
            .map((item) => ({
                id: item.id,
                name: item.name,
                variant: item.variant,
                price: Number(item.price),
                quantity: Number(item.qty),
            }));

        if (items.length === 0) {
            alert('Keranjang masih kosong atau data item tidak valid.');
            return;
        }

        const activeMethodBtn = paymentModal.querySelector('.payment-option-btn.active');
        const selectedMethod = activeMethodBtn ? activeMethodBtn.dataset.method : 'cash';

        const paymentMethodInput = checkoutForm.querySelector('input[name="payment_method"]');
        const cartItemsInput = checkoutForm.querySelector('input[name="items"]');

        if (paymentMethodInput) paymentMethodInput.value = selectedMethod;
        if (cartItemsInput) cartItemsInput.value = JSON.stringify(items);

        confirmOrderBtn.disabled = true;
        confirmOrderBtn.textContent = 'Memproses...';
        triggerProgress();
        checkoutForm.submit();
    });

    renderCartItems();
});

// Countdown konfirmasi pembayaran QRIS
document.addEventListener('DOMContentLoaded', () => {
    const qrisForm = document.getElementById('qrisConfirmForm');
    const qrisBtn = document.getElementById('qrisConfirmBtn');
    if (!qrisForm || !qrisBtn) return;

    let remaining = parseInt(qrisBtn.dataset.remaining || '0', 10);

    const formatTime = (sec) => {
        const minutes = String(Math.floor(sec / 60)).padStart(2, '0');
        const seconds = String(sec % 60).padStart(2, '0');
        return `${minutes}:${seconds}`;
    };

    if (remaining > 0) {
        qrisBtn.disabled = true;
        qrisBtn.textContent = `Konfirmasi Bayar (${formatTime(remaining)})`;

        const timer = setInterval(() => {
            remaining -= 1;

            if (remaining <= 0) {
                clearInterval(timer);
                qrisBtn.disabled = false;
                qrisBtn.textContent = 'Konfirmasi Bayar';
            } else {
                qrisBtn.textContent = `Konfirmasi Bayar (${formatTime(remaining)})`;
            }
        }, 1000);
    }

    qrisForm.addEventListener('submit', () => {
        qrisBtn.disabled = true;
        qrisBtn.textContent = 'Memproses...';
    });
});

// Notifikasi success
let successNotifTimer = null;

window.closeSuccessNotification = function () {
    const notif = document.getElementById('successNotification');
    if (!notif) return;

    clearTimeout(successNotifTimer);
    notif.classList.add('hide');
};

window.showSuccessNotification = function (message, duration = 4000) {
    const notif = document.getElementById('successNotification');
    const textEl = document.getElementById('successNotificationText');
    const progressEl = document.getElementById('notificationProgress');
    if (!notif || !textEl || !progressEl) return;

    clearTimeout(successNotifTimer);

    if (message) {
        textEl.textContent = message;
    }

    if (notif.classList.contains('hide')) {
        requestAnimationFrame(() => {
            notif.classList.remove('hide');
        });
    }

    progressEl.style.transition = 'none';
    progressEl.style.width = '100%';
    progressEl.getBoundingClientRect();
    progressEl.style.transition = `width ${duration}ms linear`;
    progressEl.style.width = '0%';

    successNotifTimer = setTimeout(() => {
        window.closeSuccessNotification();
    }, duration);
};

document.addEventListener('DOMContentLoaded', () => {
    const notif = document.getElementById('successNotification');
    const closeBtn = document.getElementById('closeSuccessNotification');

    closeBtn?.addEventListener('click', window.closeSuccessNotification);

    if (notif && notif.dataset.autoShow === 'true') {
        window.showSuccessNotification();
    }
});

// Notifikasi error
let errorNotifTimer = null;

window.closeErrorNotification = function () {
    const notif = document.getElementById('errorNotification');
    if (!notif) return;

    clearTimeout(errorNotifTimer);
    notif.classList.add('hide');
};

window.showErrorNotification = function (message, duration = 4000) {
    const notif = document.getElementById('errorNotification');
    const textEl = document.getElementById('errorNotificationText');
    const progressEl = document.getElementById('errorNotificationProgress');
    if (!notif || !textEl || !progressEl) return;

    clearTimeout(errorNotifTimer);

    if (message) {
        textEl.textContent = message;
    }

    if (notif.classList.contains('hide')) {
        requestAnimationFrame(() => {
            notif.classList.remove('hide');
        });
    }

    progressEl.style.transition = 'none';
    progressEl.style.width = '100%';
    progressEl.getBoundingClientRect();
    progressEl.style.transition = `width ${duration}ms linear`;
    progressEl.style.width = '0%';

    errorNotifTimer = setTimeout(() => {
        window.closeErrorNotification();
    }, duration);
};

document.addEventListener('DOMContentLoaded', () => {
    const notif = document.getElementById('errorNotification');
    const closeBtn = document.getElementById('closeErrorNotification');

    closeBtn?.addEventListener('click', window.closeErrorNotification);

    if (notif && notif.dataset.autoShow === 'true') {
        window.showErrorNotification();
    }
});