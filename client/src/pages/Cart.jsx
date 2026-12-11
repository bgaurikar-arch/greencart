import { useEffect, useState } from "react";
import { useAppContext } from "../context/AppContext";
import toast from "react-hot-toast";

const Cart = () => {
    const {
        products,
        currency,
        cartItems,
        removeFromCart,
        updateCartItem,
        navigate,
        setCartItems,
    } = useAppContext();

    const [cartArray, setCartArray] = useState([]);

    // Cart products ko database aur demo products dono se match karega
    useEffect(() => {
        if (!products || products.length === 0 || !cartItems) {
            setCartArray([]);
            return;
        }

        const tempArray = [];
        const validItems = {};

        Object.entries(cartItems).forEach(([id, quantityValue]) => {
            const quantity = Number(quantityValue);

            if (!Number.isInteger(quantity) || quantity < 1) return;

            const product = products.find(
                (item) => String(item._id || item.id) === String(id)
            );

            if (!product) return;

            validItems[id] = quantity;

            tempArray.push({
                ...product,
                quantity,
            });
        });

        setCartArray(tempArray);

        // Invalid cart IDs ko remove karega
        const currentKeys = Object.keys(cartItems);
        const validKeys = Object.keys(validItems);

        if (
            currentKeys.length !== validKeys.length ||
            currentKeys.some((key) => !validItems[key])
        ) {
            setCartItems(validItems);
        }
    }, [products, cartItems, setCartItems]);

    // Product image ka correct URL banaye
    const getImageUrl = (product) => {
        let imagePath = product.image || product.images?.[0] || "";

        if (Array.isArray(imagePath)) {
            imagePath = imagePath[0] || "";
        }

        if (typeof imagePath !== "string" || !imagePath.trim()) {
            return "";
        }

        // Already complete image URL hai
        if (/^(https?:\/\/|data:|blob:)/i.test(imagePath)) {
            return imagePath;
        }

        // Vite/frontend assets
        if (
            imagePath.startsWith("/assets/") ||
            imagePath.startsWith("/src/assets/")
        ) {
            return imagePath;
        }

        // Backend image
        const backendUrl = (
            import.meta.env.VITE_BACKEND_URL || "http://localhost:4000"
        ).replace(/\/+$/, "");

        return `${backendUrl}/${imagePath.replace(/^\/+/, "")}`;
    };

    const subtotal = cartArray.reduce(
        (sum, item) =>
            sum + Number(item.offerPrice || item.price || 0) * item.quantity,
        0
    );

    const tax = Math.floor(subtotal * 2) / 100;
    const total = subtotal + tax;

    const handleQuantityChange = (product, quantity) => {
        const productId = product._id || product.id;

        if (!productId) {
            toast.error("Product ID not found");
            return;
        }

        updateCartItem(productId, quantity);
    };

    const handleRemove = (product) => {
        const productId = product._id || product.id;

        if (productId) {
            removeFromCart(productId);
            toast.success("Product removed from cart");
        }
    };

    if (!products || products.length === 0) {
        return (
            <div className="mt-20 text-center text-gray-600">
                Loading products...
            </div>
        );
    }

    return (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-10 mb-16">
            <h1 className="text-3xl font-semibold text-gray-800 mb-2">
                Shopping Cart
            </h1>

            <p className="text-gray-500 mb-8">
                {cartArray.reduce((count, item) => count + item.quantity, 0)}{" "}
                items in your cart
            </p>

            {cartArray.length === 0 ? (
                <div className="bg-white border rounded-xl p-10 text-center">
                    <p className="text-xl font-medium text-gray-700">
                        Your cart is empty
                    </p>

                    <p className="text-gray-500 mt-2">
                        Add some fresh products to your cart.
                    </p>

                    <button
                        onClick={() => navigate("/products")}
                        className="mt-6 bg-primary text-white px-6 py-3 rounded-lg hover:opacity-90"
                    >
                        Continue Shopping
                    </button>
                </div>
            ) : (
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    {/* Cart Products */}
                    <div className="lg:col-span-2 space-y-4">
                        {cartArray.map((product) => {
                            const productId = product._id || product.id;
                            const imageUrl = getImageUrl(product);

                            return (
                                <div
                                    key={productId}
                                    className="bg-white border border-gray-200 rounded-xl p-4 flex flex-col sm:flex-row sm:items-center gap-4"
                                >
                                    {/* Product Image */}
                                    <div
                                        onClick={() => {
                                            navigate(
                                                `/products/${product.category?.toLowerCase()}/${productId}`
                                            );
                                            window.scrollTo(0, 0);
                                        }}
                                        className="w-28 h-28 flex-shrink-0 bg-gray-50 rounded-lg border flex items-center justify-center overflow-hidden cursor-pointer"
                                    >
                                        {imageUrl ? (
                                            <img
                                                src={imageUrl}
                                                alt={product.name || "Product"}
                                                className="w-full h-full object-contain p-2"
                                                onError={(event) => {
                                                    event.currentTarget.style.display =
                                                        "none";

                                                    const parent =
                                                        event.currentTarget.parentElement;

                                                    if (parent) {
                                                        parent.innerHTML =
                                                            '<span style="font-size:12px;color:#6b7280">Image unavailable</span>';
                                                    }
                                                }}
                                            />
                                        ) : (
                                            <span className="text-xs text-gray-500 text-center px-2">
                                                Image unavailable
                                            </span>
                                        )}
                                    </div>

                                    {/* Product Details */}
                                    <div className="flex-1 min-w-0">
                                        <h2 className="font-semibold text-gray-800 text-lg">
                                            {product.name || "Product"}
                                        </h2>

                                        <p className="text-sm text-gray-500 mt-1">
                                            Category: {product.category || "N/A"}
                                        </p>

                                        <p className="text-sm text-gray-500 mt-1">
                                            Weight: {product.weight || "N/A"}
                                        </p>

                                        <p className="text-primary font-semibold mt-2">
                                            {currency}
                                            {Number(
                                                product.offerPrice ||
                                                    product.price ||
                                                    0
                                            )}
                                        </p>

                                        <div className="flex items-center gap-3 mt-3">
                                            <label
                                                htmlFor={`quantity-${productId}`}
                                                className="text-sm text-gray-600"
                                            >
                                                Quantity:
                                            </label>

                                            <select
                                                id={`quantity-${productId}`}
                                                value={product.quantity}
                                                onChange={(event) =>
                                                    handleQuantityChange(
                                                        product,
                                                        Number(
                                                            event.target.value
                                                        )
                                                    )
                                                }
                                                className="border rounded-md px-3 py-1.5 outline-none"
                                            >
                                                {Array.from(
                                                    {
                                                        length: Math.max(
                                                            10,
                                                            product.quantity
                                                        ),
                                                    },
                                                    (_, index) => (
                                                        <option
                                                            key={index + 1}
                                                            value={index + 1}
                                                        >
                                                            {index + 1}
                                                        </option>
                                                    )
                                                )}
                                            </select>
                                        </div>
                                    </div>

                                    {/* Subtotal and Remove */}
                                    <div className="sm:text-right flex sm:flex-col items-center sm:items-end justify-between gap-4">
                                        <p className="font-semibold text-gray-800">
                                            {currency}
                                            {(
                                                Number(
                                                    product.offerPrice ||
                                                        product.price ||
                                                        0
                                                ) * product.quantity
                                            ).toFixed(2)}
                                        </p>

                                        <button
                                            onClick={() =>
                                                handleRemove(product)
                                            }
                                            className="text-red-500 text-sm hover:text-red-700"
                                        >
                                            Remove
                                        </button>
                                    </div>
                                </div>
                            );
                        })}

                        <button
                            onClick={() => navigate("/products")}
                            className="text-primary hover:underline text-sm mt-2"
                        >
                            ← Continue Shopping
                        </button>
                    </div>

                    {/* Order Summary */}
                    <div className="bg-white border border-gray-200 rounded-xl p-6 h-fit">
                        <h2 className="text-xl font-semibold text-gray-800 mb-5">
                            Order Summary
                        </h2>

                        <div className="space-y-4 text-gray-600">
                            <div className="flex justify-between gap-3">
                                <span>Subtotal</span>
                                <span>
                                    {currency}
                                    {subtotal.toFixed(2)}
                                </span>
                            </div>

                            <div className="flex justify-between gap-3">
                                <span>Tax (2%)</span>
                                <span>
                                    {currency}
                                    {tax.toFixed(2)}
                                </span>
                            </div>

                            <div className="border-t pt-4 flex justify-between gap-3 text-lg font-semibold text-gray-800">
                                <span>Total</span>
                                <span>
                                    {currency}
                                    {total.toFixed(2)}
                                </span>
                            </div>
                        </div>

                       <button
    onClick={() => {
        navigate("/checkout");
        window.scrollTo(0, 0);
    }}
    className="w-full mt-6 bg-primary text-white py-3 rounded-lg font-medium hover:opacity-90 transition"
>
    Proceed to Checkout
</button>

                        <p className="text-xs text-gray-500 text-center mt-3">
                            Final delivery and payment details are confirmed at
                            checkout.
                        </p>
                    </div>
                </div>
            )}
        </div>
    );
};

export default Cart;