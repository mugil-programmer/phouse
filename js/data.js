const firebaseConfig = {
    apiKey: "AIzaSyDPoi1Iqi6_4uaC_CsbHJh6eFp19ImAZyE",
    authDomain: "powerhouse-e1688.firebaseapp.com",
    projectId: "powerhouse-e1688",
    storageBucket: "powerhouse-e1688.firebasestorage.app",
    messagingSenderId: "538754805477",
    appId: "1:538754805477:web:299c3f0630817e7892ee0c",
    measurementId: "G-SJ83DR1Y82"
};

if (!firebase.apps.length) {
    firebase.initializeApp(firebaseConfig);
}

const db = firebase.firestore();

const DEFAULT_USER = {
    name: "Powerhouse User",
    image: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?q=80&w=687&auto=format&fit=crop",
    address: "",
    mobile: "",
    isVerified: false
};

const INITIAL_PRODUCTS = [
    {
        id: 1,
        title: "Noir Statement Coat",
        price: 2499,
        image: "https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?q=80&w=687&auto=format&fit=crop",
        details: "Premium wool blend statement coat for the modern powerhouse.",
        quantity: 10,
        outOfStock: false
    },
    {
        id: 2,
        title: "Architectural Blazer",
        price: 1899,
        image: "https://images.unsplash.com/photo-1591047139829-d91aecb6caea?q=80&w=736&auto=format&fit=crop",
        details: "Sharp lines and structured silhouette defining power dressing.",
        quantity: 5,
        outOfStock: false
    },
    {
        id: 3,
        title: "Onyx Silk Dress",
        price: 3200,
        image: "https://images.unsplash.com/photo-1539008835279-434674508233?q=80&w=687&auto=format&fit=crop",
        details: "Fluid elegance meeting industrial strength.",
        quantity: 8,
        outOfStock: false
    },
    {
        id: 4,
        title: "Urban Command Boots",
        price: 1200,
        image: "https://images.unsplash.com/photo-1542291026-7eec264c27ff?q=80&w=1170&auto=format&fit=crop",
        details: "Rugged durability with a refined aesthetic finish.",
        quantity: 0,
        outOfStock: true
    }
];

const DataStore = {
    // Products
    getProducts: async () => {
        try {
            console.log("Fetching products from Firestore...");
            const snapshot = await db.collection('products').get();
            if (snapshot.empty) {
                console.log("Database empty. Seeding initial products...");
                // Seed data if empty (for first time setup)
                for (const p of INITIAL_PRODUCTS) {
                    await db.collection('products').doc(p.id.toString()).set(p);
                }
                console.log("Seeding complete!");
                return INITIAL_PRODUCTS;
            }
            const products = snapshot.docs.map(doc => doc.data());
            console.log("Products loaded:", products.length);
            return products;
        } catch (error) {
            console.error("Firestore Error (getProducts):", error);
            return INITIAL_PRODUCTS; // Fallback to local data if firestore fails
        }
    },
    updateProduct: async (product) => {
        try {
            await db.collection('products').doc(product.id.toString()).set(product);
            console.log("Product updated:", product.id);
        } catch (error) {
            console.error("Firestore Error (updateProduct):", error);
        }
    },
    deleteProduct: async (id) => {
        try {
            await db.collection('products').doc(id.toString()).delete();
            console.log("Product deleted:", id);
        } catch (error) {
            console.error("Firestore Error (deleteProduct):", error);
        }
    },

    // Orders
    getOrders: async () => {
        try {
            const snapshot = await db.collection('orders').orderBy('date', 'desc').get();
            return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
        } catch (error) {
            console.error("Firestore Error (getOrders):", error);
            return [];
        }
    },
    saveOrder: async (order) => {
        try {
            await db.collection('orders').add(order);
            console.log("Order saved successfully");
        } catch (error) {
            console.error("Firestore Error (saveOrder):", error);
            alert("Error saving order. Please try again.");
        }
    },
    updateOrderStatus: async (orderId, status) => {
        try {
            await db.collection('orders').doc(orderId).update({ status });
            console.log("Order status updated:", status);
        } catch (error) {
            console.error("Firestore Error (updateOrderStatus):", error);
        }
    },

    // User Profiles (Cloud Sync)
    getUserByPhone: async (phone) => {
        try {
            const doc = await db.collection('users').doc(phone).get();
            return doc.exists ? doc.data() : null;
        } catch (error) {
            console.error("Firestore Error (getUserByPhone):", error);
            return null;
        }
    },
    saveUser: async (user) => {
        // Save to LocalStorage for instant access
        localStorage.setItem('user', JSON.stringify(user));
        
        // If user is verified and has a phone, sync to Firestore
        if (user.isVerified && user.mobile) {
            try {
                await db.collection('users').doc(user.mobile).set(user);
                console.log("Profile synced to cloud");
            } catch (error) {
                console.error("Firestore Error (saveUser sync):", error);
            }
        }
    },
    getUser: () => JSON.parse(localStorage.getItem('user')) || DEFAULT_USER
};
