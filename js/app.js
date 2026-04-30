document.addEventListener('DOMContentLoaded', () => {
    const productGrid = document.getElementById('product-grid');
    const cartBtn = document.getElementById('cart-btn');
    const cartSidebar = document.getElementById('cart-sidebar');
    const header = document.querySelector('header');
    const closeCart = document.getElementById('close-cart');
    const cartItemsContainer = document.getElementById('cart-items');
    const cartTotalAmount = document.getElementById('cart-total-amount');
    const cartCount = document.getElementById('cart-count');
    const checkoutBtn = document.getElementById('checkout-btn');
    const checkoutModal = document.getElementById('checkout-modal');
    const closeModal = document.getElementById('close-modal');
    const qrContainer = document.getElementById('qr-container');
    const modalTotal = document.getElementById('modal-total');
    const confirmPaymentBtn = document.getElementById('confirm-payment-btn');

    const menuBtn = document.getElementById('menu-btn');
    const menuSidebar = document.getElementById('menu-sidebar');
    const closeMenu = document.getElementById('close-menu');
    const menuShopLink = document.getElementById('menu-shop-link');

    // --- Scroll Effect ---
    window.addEventListener('scroll', () => {
        if (window.scrollY > 50) {
            header.classList.add('scrolled');
        } else {
            header.classList.remove('scrolled');
        }
    });



    let cart = [];

    // --- Product Rendering ---
    async function renderProducts() {
        const products = await DataStore.getProducts();
        productGrid.innerHTML = products.map(product => `
            <div class="product-card reveal-hidden">
                <div class="product-image-container">
                    ${product.outOfStock || product.quantity <= 0 ? '<div class="out-of-stock-badge">OUT OF STOCK</div>' : ''}
                    <img src="${product.image}" alt="${product.title}" class="product-image">
                    ${!(product.outOfStock || product.quantity <= 0) ? `
                        <div class="product-overlay">
                            <button class="btn-primary add-to-cart" data-id="${product.id}">Add to Cart</button>
                        </div>
                    ` : ''}
                </div>
                <div class="product-info">
                    <div>
                        <h3 class="product-title">${product.title}</h3>
                        <p class="text-sm">${product.details}</p>
                    </div>
                    <span class="product-price">₹${product.price}</span>
                </div>
            </div>
        `).join('');

        initReveal(); // Trigger animations for new products

        // Re-attach listeners
        document.querySelectorAll('.add-to-cart').forEach(btn => {
            btn.addEventListener('click', (e) => {
                addToCart(e.target.dataset.id); // Don't parseInt here
            });
        });
    }

    // --- Cart Logic ---
    async function addToCart(id) {
        const products = await DataStore.getProducts();
        const product = products.find(p => p.id.toString() === id.toString());

        if (product && product.quantity > 0) {
            const existing = cart.find(item => item.id.toString() === id.toString());
            if (existing) {
                if (existing.qty < product.quantity) {
                    existing.qty++;
                } else {
                    alert("Not enough stock!");
                }
            } else {
                cart.push({ ...product, qty: 1 });
            }
            updateCart();
            openSidebar();
        }
    }

    function updateCart() {
        cartItemsContainer.innerHTML = cart.map(item => `
            <div class="cart-item">
                <img src="${item.image}" alt="${item.title}">
                <div class="cart-item-details">
                    <div>
                        <h4 class="cart-item-title">${item.title}</h4>
                        <p class="text-sm">₹${item.price}</p>
                    </div>
                    <div class="cart-item-actions">
                        <div class="d-flex gap-2 align-items-center">
                            <button class="qty-btn" onclick="changeQty('${item.id}', -1)">-</button>
                            <span>${item.qty}</span>
                            <button class="qty-btn" onclick="changeQty('${item.id}', 1)">+</button>
                        </div>
                        <button onclick="removeFromCart('${item.id}')" class="text-sm">Remove</button>
                    </div>
                </div>
            </div>
        `).join('');

        const total = cart.reduce((sum, item) => sum + (item.price * item.qty), 0);
        cartTotalAmount.textContent = `₹${total}`;
        modalTotal.textContent = `₹${total}`;
        cartCount.textContent = cart.reduce((sum, item) => sum + item.qty, 0);
    }

    window.changeQty = async (id, delta) => {
        const item = cart.find(i => i.id.toString() === id.toString());
        const products = await DataStore.getProducts();
        const product = products.find(p => p.id.toString() === id.toString());

        if (item) {
            if (delta > 0 && item.qty < product.quantity) {
                item.qty += delta;
            } else if (delta < 0 && item.qty > 1) {
                item.qty += delta;
            }
            updateCart();
        }
    };

    window.removeFromCart = (id) => {
        cart = cart.filter(item => item.id.toString() !== id.toString());
        updateCart();
    };

    // --- Sidebar & Modal Helpers ---
    function openSidebar() { cartSidebar.classList.add('open'); }
    function closeSidebar() { cartSidebar.classList.remove('open'); }

    cartBtn.addEventListener('click', openSidebar);
    closeCart.addEventListener('click', closeSidebar);

    checkoutBtn.addEventListener('click', () => {
        if (cart.length === 0) return alert("Cart is empty");

        const total = cart.reduce((sum, item) => sum + (item.price * item.qty), 0);
        const upiID = "jayasurya994257@oksbi"; // Updated UPI ID
        const name = "Sanjay Store";
        // Generating a mock UPI QR link
        const upiLink = `upi://pay?pa=${upiID}&pn=${encodeURIComponent(name)}&am=${total}&cu=INR`;
        const qrUrl = `https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=${encodeURIComponent(upiLink)}`;

        qrContainer.innerHTML = `<img src="${qrUrl}" alt="Payment QR Code">`;
        checkoutModal.classList.add('active');
        closeSidebar();
    });

    closeModal.addEventListener('click', () => {
        checkoutModal.classList.remove('active');
    });

    // --- Menu Toggle Logic ---
    menuBtn.addEventListener('click', () => {
        menuSidebar.classList.add('open');
        closeSidebar(); // Close cart if open
    });

    closeMenu.addEventListener('click', () => {
        menuSidebar.classList.remove('open');
    });

    menuShopLink.addEventListener('click', () => {
        menuSidebar.classList.remove('open');
    });

    // --- Profile Logic ---
    const openProfileBtn = document.getElementById('open-profile-btn');
    const profileModal = document.getElementById('profile-modal');
    const closeProfileModal = document.getElementById('close-profile-modal');
    const profileImgPreview = document.getElementById('profile-img-preview');
    const profileImgInput = document.getElementById('profile-img-input');
    const changePicBtn = document.getElementById('change-pic-btn');
    const profileNameInput = document.getElementById('profile-name');
    const profileMobile = document.getElementById('profile-mobile');
    const profileAddress = document.getElementById('profile-address');
    const verifyBtn = document.getElementById('verify-btn');
    const otpSection = document.getElementById('otp-section');
    const otpInput = document.getElementById('otp-input');
    const confirmOtpBtn = document.getElementById('confirm-otp-btn');
    const verifyStatus = document.getElementById('verify-status');
    const saveProfileBtn = document.getElementById('save-profile-btn');
    const profileOrderHistory = document.getElementById('profile-order-history');
    const logoutProfileBtn = document.getElementById('logout-profile-btn');

    // Setup Recaptcha
    window.recaptchaVerifier = new firebase.auth.RecaptchaVerifier('recaptcha-container', {
        'size': 'invisible',
        'callback': (response) => {
            // reCAPTCHA solved, allow signInWithPhoneNumber.
        }
    });

    async function loadProfile() {
        const user = DataStore.getUser();
        profileNameInput.value = user.name;
        profileImgPreview.src = user.image;
        profileMobile.value = user.mobile || '';
        profileAddress.value = user.address || '';

        if (user.isVerified) {
            verifyStatus.textContent = "Verified ✓";
            verifyStatus.style.color = "var(--color-success)";
            verifyBtn.style.display = "none";
        } else {
            verifyStatus.textContent = "Not Verified";
            verifyStatus.style.color = "var(--color-danger)";
            verifyBtn.style.display = "block";
        }

        const orders = await DataStore.getOrders();
        profileOrderHistory.innerHTML = orders.length > 0 ? orders.map(order => `
            <tr>
                <td>${order.date}</td>
                <td>₹${order.total}</td>
                <td style="color: ${order.status === 'Approved' ? 'var(--color-success)' : 'orange'}; font-weight: 600;">
                    ${order.status}
                </td>
            </tr>
        `).join('') : '<tr><td colspan="3" style="text-align: center; padding: 1rem;">No orders yet</td></tr>';
    }

    openProfileBtn.addEventListener('click', (e) => {
        e.preventDefault();
        loadProfile();
        profileModal.classList.add('active');
        menuSidebar.classList.remove('open');
    });

    closeProfileModal.addEventListener('click', () => {
        profileModal.classList.remove('active');
    });

    changePicBtn.addEventListener('click', () => profileImgInput.click());

    profileImgInput.addEventListener('change', (e) => {
        const file = e.target.files[0];
        if (file) {
            const reader = new FileReader();
            reader.onload = (event) => {
                profileImgPreview.src = event.target.result;
            };
            reader.readAsDataURL(file);
        }
    });

    verifyBtn.addEventListener('click', () => {
        let mobile = profileMobile.value.trim();
        if (!mobile) return alert("Please enter a mobile number");

        // If the number doesn't start with '+', assume it's an Indian number (+91)
        if (!mobile.startsWith('+')) {
            mobile = '+91' + mobile;
            profileMobile.value = mobile; // Update the input field for the user to see
        }

        verifyBtn.disabled = true;
        verifyBtn.textContent = "Sending...";

        firebase.auth().signInWithPhoneNumber(mobile, window.recaptchaVerifier)
            .then((confirmationResult) => {
                window.confirmationResult = confirmationResult;
                otpSection.classList.remove('hidden');
                alert("OTP has been sent to your mobile.");
                verifyBtn.textContent = "Resend OTP";
                verifyBtn.disabled = false;
            }).catch((error) => {
                console.error("SMS Error:", error);
                alert("Error sending SMS: " + error.message);
                verifyBtn.textContent = "Verify";
                verifyBtn.disabled = false;
            });
    });

    confirmOtpBtn.addEventListener('click', () => {
        const code = otpInput.value;
        if (!code) return alert("Please enter the OTP code.");

        confirmOtpBtn.disabled = true;
        confirmOtpBtn.textContent = "Verifying...";

        window.confirmationResult.confirm(code).then(async (result) => {
            const user = DataStore.getUser();
            user.isVerified = true;
            user.mobile = profileMobile.value;

            // Check if this user already has a profile in the cloud
            const cloudUser = await DataStore.getUserByPhone(user.mobile);
            if (cloudUser) {
                // Merge cloud data into local user
                Object.assign(user, cloudUser);
                alert("Welcome back! Your profile has been restored.");
            }

            await DataStore.saveUser(user);
            otpSection.classList.add('hidden');
            loadProfile();
            alert("Mobile verified and profile synced!");
            confirmOtpBtn.disabled = false;
            confirmOtpBtn.textContent = "Confirm";
        }).catch((error) => {
            console.error("OTP Error:", error);
            alert("Invalid OTP code. Please try again.");
            confirmOtpBtn.disabled = false;
            confirmOtpBtn.textContent = "Confirm";
        });
    });

    saveProfileBtn.addEventListener('click', async () => {
        const user = DataStore.getUser();
        user.name = profileNameInput.value;
        user.image = profileImgPreview.src;
        user.address = profileAddress.value;
        user.mobile = profileMobile.value;
        await DataStore.saveUser(user);
        alert("Profile updated successfully!");
    });


    logoutProfileBtn.addEventListener('click', async () => {
        if (!confirm("Are you sure you want to logout?")) return;
        const defaultUser = {
            name: "Powerhouse User",
            image: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?q=80&w=687&auto=format&fit=crop",
            address: "",
            mobile: "",
            isVerified: false
        };
        await DataStore.saveUser(defaultUser);
        loadProfile();
        alert("Logged out successfully!");
    });

    confirmPaymentBtn.addEventListener('click', async () => {
        const user = DataStore.getUser();
        if (!user.isVerified) {
            return alert("Please verify your mobile number in Profile before ordering.");
        }

        const total = cart.reduce((sum, item) => sum + (item.price * item.qty), 0);
        const newOrder = {
            items: [...cart],
            total: total,
            status: "Pending", // Admin needs to approve
            date: new Date().toLocaleString(),
            buyer: { ...user } // Attach buyer info
        };

        await DataStore.saveOrder(newOrder);

        alert("Order submitted! Waiting for admin approval.");
        cart = [];
        updateCart();
        checkoutModal.classList.remove('active');
    });

    // --- Reveal Animations ---
    const observerOptions = {
        threshold: 0.1,
        rootMargin: "0px 0px -50px 0px"
    };

    const revealObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('revealed');
                revealObserver.unobserve(entry.target);
            }
        });
    }, observerOptions);

    // --- Admin Secret (Click Logo 5 Times) ---
    let logoClickCount = 0;
    let logoClickTimer;
    const mainLogo = document.getElementById('main-logo');
    if (mainLogo) {
        mainLogo.addEventListener('click', () => {
            logoClickCount++;
            clearTimeout(logoClickTimer);
            
            if (logoClickCount === 5) {
                window.location.href = 'admin.html';
            }
            
            logoClickTimer = setTimeout(() => {
                logoClickCount = 0;
            }, 3000); // Reset if 3 seconds pass
        });
    }

    // Backup Secret Door (The invisible dot in footer)
    const secretDoor = document.getElementById('secret-admin-door');
    if (secretDoor) {
        secretDoor.addEventListener('click', () => {
            window.location.href = 'admin.html';
        });
    }

    // --- Reveal Animation Logic ---
    function initReveal() {
        // Tag elements for reveal if they don't have the class yet
        document.querySelectorAll('.product-card, .section-title, .hero > div').forEach(el => {
            if (!el.classList.contains('reveal-hidden')) {
                el.classList.add('reveal-hidden');
            }
        });

        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('revealed');
                }
            });
        }, { threshold: 0.1 });

        document.querySelectorAll('.reveal-hidden').forEach(el => observer.observe(el));
    }

    // Initial render
    renderProducts();
    initReveal();
});
