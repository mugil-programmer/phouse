console.log("CRITICAL: admin.js file is LOADED");

document.addEventListener('DOMContentLoaded', () => {
    console.log("CRITICAL: DOM is ready, initializing Admin UI...");
    const loginSection = document.getElementById('login-section');
    const adminDashboard = document.getElementById('admin-dashboard');
    const loginForm = document.getElementById('login-form');
    const logoutBtn = document.getElementById('logout-btn');
    
    const adminProductList = document.getElementById('admin-product-list');
    const adminOrderList = document.getElementById('admin-order-list');
    
    const productModal = document.getElementById('product-modal');
    const productForm = document.getElementById('product-form');
    const addProductBtn = document.getElementById('add-product-btn');
    const closeProductModal = document.getElementById('close-product-modal');
    
    // --- Authentication ---
    function checkAuth() {
        console.log("Checking Auth State...");
        firebase.auth().onAuthStateChanged((user) => {
            if (user) {
                console.log("Admin Logged In:", user.email);
                loginSection.style.display = 'none'; // Force hide
                adminDashboard.classList.remove('hidden');
                adminDashboard.style.display = 'flex'; // Force show
                renderAdminProducts();
                renderAdminOrders();
            } else {
                console.log("Admin Not Logged In");
                loginSection.style.display = 'flex'; // Force show
                adminDashboard.classList.add('hidden');
                adminDashboard.style.display = 'none'; // Force hide
            }
        });
    }

    loginForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const email = document.getElementById('login-email').value;
        const pass = document.getElementById('login-password').value;

        console.log("Attempting Login...");
        firebase.auth().signInWithEmailAndPassword(email, pass)
            .then(() => {
                console.log("Login Success");
                checkAuth();
            }).catch((error) => {
                console.error("Login Error:", error.message);
                alert("Login Failed: " + error.message);
            });
    });

    logoutBtn.addEventListener('click', () => {
        firebase.auth().signOut().then(() => {
            console.log("Logged Out");
            checkAuth();
        });
    });

    // --- Tab Switching ---
    document.querySelectorAll('.admin-nav a[data-tab]').forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            const tab = link.dataset.tab;
            console.log("Switching to tab:", tab);
            
            document.querySelectorAll('.admin-panel').forEach(p => p.classList.remove('active'));
            const activePanel = document.getElementById(`${tab}-panel`);
            if (activePanel) activePanel.classList.add('active');
            
            document.querySelectorAll('.admin-nav a').forEach(l => l.classList.remove('active'));
            link.classList.add('active');
        });
    });

    // --- Product Management ---
    async function renderAdminProducts() {
        try {
            const products = await DataStore.getProducts();
            console.log("Rendering Admin Products:", products.length);
            adminProductList.innerHTML = products.map(p => `
                <tr>
                    <td><img src="${p.image}" style="width: 50px; height: 50px; object-fit: cover; border-radius: 4px;"></td>
                    <td>${p.title}</td>
                    <td>₹${p.price}</td>
                    <td>${p.quantity}</td>
                    <td>
                        <span style="color: ${p.outOfStock || p.quantity <= 0 ? 'red' : 'green'}">
                            ${p.outOfStock || p.quantity <= 0 ? 'Out of Stock' : 'Active'}
                        </span>
                    </td>
                    <td>
                        <button class="btn-secondary" style="padding: 0.3rem 0.6rem; font-size: 0.7rem;" onclick="editProduct('${p.id}')">Edit</button>
                        <button class="btn-danger" style="padding: 0.3rem 0.6rem; font-size: 0.7rem;" onclick="deleteProduct('${p.id}')">Delete</button>
                    </td>
                </tr>
            `).join('');
        } catch (err) {
            console.error("Render Products Error:", err);
        }
    }

    window.editProduct = async (id) => {
        const products = await DataStore.getProducts();
        const p = products.find(prod => prod.id.toString() === id.toString());
        if (p) {
            document.getElementById('edit-id').value = p.id;
            document.getElementById('p-title').value = p.title;
            document.getElementById('p-price').value = p.price;
            document.getElementById('p-qty').value = p.quantity;
            document.getElementById('p-image-data').value = p.image;
            document.getElementById('p-image-preview').src = p.image;
            document.getElementById('image-preview-container').style.display = 'block';
            document.getElementById('p-details').value = p.details;
            document.getElementById('p-outofstock').checked = p.outOfStock;
            
            document.getElementById('modal-title').textContent = "Edit Product";
            productModal.classList.add('active');
        }
    };

    window.deleteProduct = async (id) => {
        if (confirm("Are you sure?")) {
            await DataStore.deleteProduct(id);
            renderAdminProducts();
        }
    };

    addProductBtn.addEventListener('click', () => {
        productForm.reset();
        document.getElementById('edit-id').value = "";
        document.getElementById('p-image-data').value = "";
        document.getElementById('image-preview-container').style.display = 'none';
        document.getElementById('modal-title').textContent = "Add Product";
        productModal.classList.add('active');
    });

    closeProductModal.addEventListener('click', () => {
        productModal.classList.remove('active');
    });

    productForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const id = document.getElementById('edit-id').value;
        
        const productData = {
            id: id ? id : Date.now().toString(),
            title: document.getElementById('p-title').value,
            price: parseInt(document.getElementById('p-price').value),
            quantity: parseInt(document.getElementById('p-qty').value),
            image: document.getElementById('p-image-data').value,
            details: document.getElementById('p-details').value,
            outOfStock: document.getElementById('p-outofstock').checked
        };

        await DataStore.updateProduct(productData);
        productModal.classList.remove('active');
        renderAdminProducts();
    });

    // --- Order Management ---
    async function renderAdminOrders() {
        try {
            const orders = await DataStore.getOrders();
            console.log("Rendering Admin Orders:", orders.length);
            adminOrderList.innerHTML = orders.map(o => `
                <tr>
                    <td>${o.date}</td>
                    <td>#${o.id.substring(0, 8)}...</td>
                    <td>₹${o.total}</td>
                    <td>
                        <span style="color: ${o.status === 'Approved' ? 'green' : 'orange'}">${o.status}</span>
                    </td>
                    <td>
                        <div class="d-flex" style="gap: 0.5rem;">
                            <button class="btn-secondary" style="padding: 0.4rem 0.8rem; font-size: 0.75rem;" onclick="viewBuyer('${o.id}')">View Buyer</button>
                            ${o.status === 'Pending' ? `
                                <button class="btn-primary" style="padding: 0.4rem 0.8rem; font-size: 0.75rem;" onclick="approveOrder('${o.id}')">Approve</button>
                            ` : ''}
                        </div>
                    </td>
                </tr>
            `).join('');
        } catch (err) {
            console.error("Render Orders Error:", err);
        }
    }

    window.approveOrder = async (id) => {
        const orders = await DataStore.getOrders();
        const order = orders.find(o => o.id === id);
        if (order) {
            await DataStore.updateOrderStatus(id, "Approved");
            
            const products = await DataStore.getProducts();
            for (const item of order.items) {
                const pIndex = products.findIndex(p => p.id.toString() === item.id.toString());
                if (pIndex !== -1) {
                    products[pIndex].quantity -= item.qty;
                    if (products[pIndex].quantity <= 0) {
                        products[pIndex].quantity = 0;
                        products[pIndex].outOfStock = true;
                    }
                    await DataStore.updateProduct(products[pIndex]);
                }
            }
            
            renderAdminOrders();
            renderAdminProducts();
        }
    };

    // --- Image Upload Logic ---
    const pImageFile = document.getElementById('p-image-file');
    const pImageData = document.getElementById('p-image-data');
    const imagePreviewContainer = document.getElementById('image-preview-container');
    const pImagePreview = document.getElementById('p-image-preview');

    if (pImageFile) {
        pImageFile.addEventListener('change', (e) => {
            const file = e.target.files[0];
            if (file) {
                const reader = new FileReader();
                reader.onload = (event) => {
                    pImageData.value = event.target.result;
                    pImagePreview.src = event.target.result;
                    imagePreviewContainer.style.display = 'block';
                };
                reader.readAsDataURL(file);
            }
        });
    }

    // --- Buyer Profile View ---
    const buyerModal = document.getElementById('buyer-modal');
    const buyerInfoContent = document.getElementById('buyer-info-content');
    const closeBuyerModal = document.getElementById('close-buyer-modal');

    window.viewBuyer = async (orderId) => {
        const orders = await DataStore.getOrders();
        const order = orders.find(o => o.id.toString() === orderId.toString());
        if (order && order.buyer) {
            const b = order.buyer;
            buyerInfoContent.innerHTML = `
                <div style="text-align: center; margin-bottom: 1.5rem;">
                    <img src="${b.image}" style="width: 100px; height: 100px; border-radius: 50%; object-fit: cover; border: 2px solid var(--color-gold);">
                    <h3 class="text-lg mt-2">${b.name}</h3>
                </div>
                <div class="text-sm">
                    <p><strong>Mobile:</strong> ${b.mobile}</p>
                    <p><strong>Status:</strong> ${b.isVerified ? '<span style="color: green; font-weight: 700;">Verified ✓</span>' : '<span style="color: red;">Unverified</span>'}</p>
                    <p style="margin-top: 1rem;"><strong>Shipping Address:</strong></p>
                    <p style="background: #f9f9f9; padding: 1rem; border: 1px solid #eee; margin-top: 0.5rem; line-height: 1.4;">${b.address || 'No address provided'}</p>
                </div>
            `;
            buyerModal.classList.add('active');
        } else {
            alert("Buyer info not available for this order.");
        }
    };

    if (closeBuyerModal) {
        closeBuyerModal.addEventListener('click', () => {
            buyerModal.classList.remove('active');
        });
    }

    checkAuth();
});
