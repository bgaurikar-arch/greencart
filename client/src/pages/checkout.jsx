import React, { useEffect, useState } from "react";
import { useAppContext } from "../context/AppContext";
import toast from "react-hot-toast";

const Checkout = () => {
    const {
        axios,
        user,
        products,
        cartItems,
        currency,
        navigate,
        getCartAmount,
        setCartItems,
    } = useAppContext();

    const [addresses, setAddresses] = useState([]);
    const [selectedAddress, setSelectedAddress] = useState("");
    const [paymentMethod, setPaymentMethod] = useState("COD");
    const [loading, setLoading] = useState(false);

    const cartProducts = Object.entries(cartItems)
        .map(([id, quantity]) => {
            const product = products.find(
                (item) => String(item._id || item.id) === String(id)
            );

            if (!product || Number(quantity) < 1) return null;

            return {
                ...product,
                quantity: Number(quantity),
            };
        })
        .filter(Boolean);

    const subtotal = getCartAmount();
    const tax = Math.floor(subtotal * 0.02 * 100) / 100;
    const total = subtotal + tax;

    useEffect(() => {
        if (!user) {
            toast.error("Please login before checkout.");
            navigate("/cart");
            return;
        }

        const fetchAddresses = async () => {
            try {
                const { data } = await axios.get("/api/address/get");

                if (data.success) {
                    setAddresses(data.addresses || []);

                    if (data.addresses?.length) {
                        setSelectedAddress(data.addresses[0]._id);
                    }
                } else {
                    toast.error(data.message || "Unable to load addresses");
                }
            } catch (error) {
                toast.error(
                    error.response?.data?.message ||
                    "Unable to load saved addresses"
                );
            }
        };

        fetchAddresses();
    }, [user, axios, navigate]);

    const placeOrder = async () => {
        if (!user) {
            toast.error("Please login first.");
            navigate("/cart");
            return;
        }

        if (!cartProducts.length) {
            toast.error("Your cart is empty.");
            navigate("/cart");
            return;
        }

        if (!selectedAddress) {
            toast.error("Please select a delivery address.");
            return;
        }

        // Current backend accepts MongoDB products only
        const hasDemoProduct = cartProducts.some(
            (product) => !product._id
        );

        if (hasDemoProduct) {
            toast.error(
                "Your cart contains demo products. Please use products saved in the database."
            );
            return;
        }

        setLoading(true);

        try {
            const items = cartProducts.map((product) => ({
                product: product._id,
                quantity: product.quantity,
            }));

            const orderData = {
                items,
                address: selectedAddress,
            };

            if (paymentMethod === "COD") {
                const { data } = await axios.post(
                    "/api/order/cod",
                    orderData
                );

                if (!data.success) {
                    throw new Error(data.message || "Could not place order");
                }

                // Clear backend cart and then local cart
                try {
                    await axios.post("/api/cart/update", {
                        cartItems: {},
                    });
                } catch (error) {
                    console.error("Cart clear error:", error);
                }

                setCartItems({});
                toast.success("Order placed successfully!");
                navigate("/my-orders");
            } else {
                const { data } = await axios.post(
                    "/api/order/stripe",
                    orderData
                );

                if (!data.success || !data.url) {
                    throw new Error(data.message || "Unable to start payment");
                }

                window.location.href = data.url;
            }
        } catch (error) {
            console.error("Checkout error:", error);
            toast.error(
                error.response?.data?.message ||
                error.message ||
                "Checkout failed"
            );
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="mt-10 mb-16">
            <h1 className="text-3xl font-semibold text-gray-800">
                Checkout
            </h1>

            <p className="text-gray-500 mt-2">
                Confirm your delivery address and payment method.
            </p>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mt-8">
                <div className="lg:col-span-2 space-y-6">
                    <section className="border rounded-xl p-5">
                        <div className="flex items-center justify-between gap-3 mb-4">
                            <h2 className="text-xl font-semibold">
                                Delivery Address
                            </h2>

                            <button
                                onClick={() => navigate("/add-address")}
                                className="text-primary hover:underline text-sm"
                            >
                                + Add Address
                            </button>
                        </div>

                        {addresses.length === 0 ? (
                            <div className="text-gray-500">
                                <p>No saved address found.</p>

                                <button
                                    onClick={() => navigate("/add-address")}
                                    className="mt-3 bg-primary text-white px-4 py-2 rounded-lg"
                                >
                                    Add Delivery Address
                                </button>
                            </div>
                        ) : (
                            <div className="space-y-3">
                                {addresses.map((address) => (
                                    <label
                                        key={address._id}
                                        className={`flex gap-3 p-4 rounded-lg border cursor-pointer ${
                                            selectedAddress === address._id
                                                ? "border-primary bg-green-50"
                                                : "border-gray-200"
                                        }`}
                                    >
                                        <input
                                            type="radio"
                                            name="deliveryAddress"
                                            value={address._id}
                                            checked={
                                                selectedAddress === address._id
                                            }
                                            onChange={() =>
                                                setSelectedAddress(address._id)
                                            }
                                            className="mt-1"
                                        />

                                        <div className="text-sm text-gray-600">
                                            <p className="font-semibold text-gray-800">
                                                {address.firstName}{" "}
                                                {address.lastName}
                                            </p>
                                            <p>{address.street}</p>
                                            <p>
                                                {address.city},{" "}
                                                {address.state}{" "}
                                                {address.zipcode}
                                            </p>
                                            <p>{address.country}</p>
                                            <p>{address.phone}</p>
                                        </div>
                                    </label>
                                ))}
                            </div>
                        )}
                    </section>

                    <section className="border rounded-xl p-5">
                        <h2 className="text-xl font-semibold mb-4">
                            Payment Method
                        </h2>

                        <div className="space-y-3">
                            <label className="flex items-center gap-3 border rounded-lg p-4 cursor-pointer">
                                <input
                                    type="radio"
                                    name="payment"
                                    checked={paymentMethod === "COD"}
                                    onChange={() => setPaymentMethod("COD")}
                                />
                                <div>
                                    <p className="font-medium">
                                        Cash on Delivery
                                    </p>
                                    <p className="text-sm text-gray-500">
                                        Pay when your order arrives.
                                    </p>
                                </div>
                            </label>

                            <label className="flex items-center gap-3 border rounded-lg p-4 cursor-pointer">
                                <input
                                    type="radio"
                                    name="payment"
                                    checked={paymentMethod === "Online"}
                                    onChange={() => setPaymentMethod("Online")}
                                />
                                <div>
                                    <p className="font-medium">
                                        Online Payment
                                    </p>
                                    <p className="text-sm text-gray-500">
                                        Continue to secure Stripe checkout.
                                    </p>
                                </div>
                            </label>
                        </div>
                    </section>
                </div>

                <aside className="border rounded-xl p-5 h-fit">
                    <h2 className="text-xl font-semibold mb-5">
                        Order Summary
                    </h2>

                    <div className="space-y-4">
                        {cartProducts.map((product) => (
                            <div
                                key={product._id || product.id}
                                className="flex justify-between gap-3 text-sm"
                            >
                                <span className="text-gray-600">
                                    {product.name} × {product.quantity}
                                </span>
                                <span className="font-medium whitespace-nowrap">
                                    {currency}
                                    {(
                                        Number(
                                            product.offerPrice ||
                                            product.price ||
                                            0
                                        ) * product.quantity
                                    ).toFixed(2)}
                                </span>
                            </div>
                        ))}

                        <div className="border-t pt-4 space-y-3 text-sm">
                            <div className="flex justify-between">
                                <span>Subtotal</span>
                                <span>
                                    {currency}{subtotal.toFixed(2)}
                                </span>
                            </div>

                            <div className="flex justify-between">
                                <span>Tax (2%)</span>
                                <span>{currency}{tax.toFixed(2)}</span>
                            </div>

                            <div className="border-t pt-3 flex justify-between text-lg font-semibold">
                                <span>Total</span>
                                <span>{currency}{total.toFixed(2)}</span>
                            </div>
                        </div>
                    </div>

                    <button
                        onClick={placeOrder}
                        disabled={loading || cartProducts.length === 0}
                        className="w-full mt-6 bg-primary text-white py-3 rounded-lg font-medium disabled:opacity-50"
                    >
                        {loading
                            ? "Please wait..."
                            : paymentMethod === "COD"
                            ? "Place Order"
                            : "Pay Online"}
                    </button>
                </aside>
            </div>
        </div>
    );
};

export default Checkout;