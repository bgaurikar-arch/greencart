
import { createContext, useContext, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import axios from "axios";
import { dummyProducts } from "../assets/assets";

axios.defaults.withCredentials = true;
axios.defaults.baseURL =
    import.meta.env.VITE_BACKEND_URL || "http://localhost:4000";

export const AppContext = createContext(null);

export const AppContextProvider = ({ children }) => {
    const currency = import.meta.env.VITE_CURRENCY || "₹";
    const navigate = useNavigate();

    const [user, setUser] = useState(null);
    const [isSeller, setIsSeller] = useState(false);
    const [showUserLogin, setShowUserLogin] = useState(false);
    const [products, setProducts] = useState([]);
    const [productsLoaded, setProductsLoaded] = useState(false);
    const [cartItems, setCartItems] = useState({});
    const [searchQuery, setSearchQuery] = useState("");

    const fetchSeller = async () => {
        try {
            const { data } = await axios.get("/api/seller/is-auth");
            setIsSeller(Boolean(data.success));
        } catch (error) {
            console.error("Fetch seller error:", error.message);
            setIsSeller(false);
        }
    };

    const fetchUser = async () => {
        try {
            const { data } = await axios.get("/api/user/is-auth");

            if (data.success) {
                setUser(data.user);
                setCartItems(data.user.cartItems || {});
            } else {
                setUser(null);
                setCartItems({});
            }
        } catch (error) {
            console.error("Fetch user error:", error.message);
            setUser(null);
            setCartItems({});
        }
    };

    // Load real products from MongoDB
    const fetchProducts = async () => {
        setProductsLoaded(false);

        try {
            const { data } = await axios.get("/api/product/list");

            const databaseProducts = Array.isArray(data.products)
                ? data.products
                    .filter((product) => product._id)
                    .map((product) => ({
                        ...product,
                        isDemo: false,
                    }))
                : [];

            if (data.success && databaseProducts.length > 0) {
                setProducts(databaseProducts);
                console.log(
                    "Database products loaded:",
                    databaseProducts.length
                );
            } else {
                setProducts(
                    (dummyProducts || []).map((product) => ({
                        ...product,
                        isDemo: true,
                    }))
                );
                console.warn("No database products returned.");
            }
        } catch (error) {
            console.error(
                "Fetch products error:",
                error.response?.data || error.message
            );

            setProducts(
                (dummyProducts || []).map((product) => ({
                    ...product,
                    isDemo: true,
                }))
            );
            toast.error("Could not load database products.");
        } finally {
            setProductsLoaded(true);
        }
    };

    // Add a real database product to cart
    const addToCart = (itemId) => {
        const product = products.find(
            (item) => String(item._id || item.id) === String(itemId)
        );

        if (!product) {
            toast.error("Product not found. Refresh the page.");
            return false;
        }

        if (product.isDemo || !product._id) {
            toast.error("Product is not connected to the database yet.");
            return false;
        }

        if (product.inStock === false) {
            toast.error("This product is out of stock.");
            return false;
        }

        const id = String(product._id);

        setCartItems((previous) => ({
            ...previous,
            [id]: (Number(previous[id]) || 0) + 1,
        }));

        toast.success("Added to Cart");
        return true;
    };

    // Set quantity for a real database product
    const updateCartItem = (itemId, quantity) => {
        const product = products.find(
            (item) => String(item._id || item.id) === String(itemId)
        );

        if (!product || product.isDemo || !product._id) {
            toast.error("This product cannot be ordered yet.");
            return;
        }

        const newQuantity = Math.floor(Number(quantity));
        if (!Number.isFinite(newQuantity)) return;

        if (product.inStock === false && newQuantity > 0) {
            toast.error("This product is out of stock.");
            return;
        }

        const id = String(product._id);

        setCartItems((previous) => {
            const updated = { ...previous };

            if (newQuantity <= 0) {
                delete updated[id];
            } else {
                updated[id] = newQuantity;
            }

            return updated;
        });
    };

    // Remove one quantity
    const removeFromCart = (itemId) => {
        const id = String(itemId);

        setCartItems((previous) => {
            const updated = { ...previous };

            if (updated[id]) {
                updated[id] -= 1;

                if (updated[id] <= 0) {
                    delete updated[id];
                }
            }

            return updated;
        });
    };

    const getCartCount = () =>
        Object.values(cartItems).reduce(
            (total, quantity) => total + Number(quantity || 0),
            0
        );

    const getCartAmount = () => {
        let total = 0;

        for (const itemId in cartItems) {
            const product = products.find(
                (item) => String(item._id) === String(itemId)
            );

            if (product && !product.isDemo) {
                total +=
                    Number(product.offerPrice ?? product.price ?? 0) *
                    Number(cartItems[itemId] || 0);
            }
        }

        return Math.round(total * 100) / 100;
    };

    useEffect(() => {
        fetchUser();
        fetchSeller();
        fetchProducts();
    }, []);

    // Keep only valid database product IDs in the cart
    useEffect(() => {
        if (!productsLoaded) return;

        const validIds = new Set(
            products
                .filter((product) => !product.isDemo && product._id)
                .map((product) => String(product._id))
        );

        setCartItems((previous) => {
            const cleaned = {};

            for (const id in previous) {
                if (validIds.has(String(id))) {
                    cleaned[id] = previous[id];
                }
            }

            return cleaned;
        });
    }, [productsLoaded, products]);

    // Save cart for logged-in users
    useEffect(() => {
        if (!user || !productsLoaded) return;

        const saveCart = async () => {
            try {
                const { data } = await axios.post("/api/cart/update", {
                    cartItems,
                });

                if (!data.success) {
                    console.error("Cart update failed:", data.message);
                }
            } catch (error) {
                console.error(
                    "Update cart error:",
                    error.response?.data || error.message
                );
            }
        };

        saveCart();
    }, [cartItems, user, productsLoaded]);

    const value = {
        navigate,
        user,
        setUser,
        isSeller,
        setIsSeller,
        showUserLogin,
        setShowUserLogin,
        products,
        productsLoaded,
        currency,
        addToCart,
        updateCartItem,
        removeFromCart,
        cartItems,
        setCartItems,
        searchQuery,
        setSearchQuery,
        getCartAmount,
        getCartCount,
        axios,
        fetchProducts,
    };

    return (
        <AppContext.Provider value={value}>
            {children}
        </AppContext.Provider>
    );
};

export const useAppContext = () => useContext(AppContext);

