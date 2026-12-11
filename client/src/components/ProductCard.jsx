import React from "react";
import { assets } from "../assets/assets";
import { useAppContext } from "../context/AppContext";

const ProductCard = ({ product }) => {
    const {
        currency,
        addToCart,
        removeFromCart,
        cartItems,
        navigate,
    } = useAppContext();

    if (!product) return null;

    const productId = String(product._id || product.id || "");

    const rawImage =
        product.image ??
        product.images ??
        product.imageUrl ??
        product.imageURL ??
        product.photo ??
        "";

    const imagePath = Array.isArray(rawImage)
        ? rawImage[0]
        : typeof rawImage === "string"
        ? rawImage
        : rawImage?.url || rawImage?.secure_url || "";

    const backendUrl = (
        import.meta.env.VITE_BACKEND_URL || "http://localhost:4000"
    ).replace(/\/$/, "");

    const productImage = imagePath.startsWith("/uploads/")
        ? backendUrl + imagePath
        : imagePath;

    const isDemo = product.isDemo === true;
    const quantity = Number(cartItems?.[productId] || 0);

    const handleOpenProduct = () => {
        if (!product.category || !productId) return;

        const category = String(product.category).toLowerCase();
        navigate("/products/" + category + "/" + productId);
        window.scrollTo(0, 0);
    };

    const handleAdd = (event) => {
        event.stopPropagation();

        if (!isDemo && productId && product.inStock !== false) {
            addToCart(productId);
        }
    };

    const handleRemove = (event) => {
        event.stopPropagation();

        if (productId) {
            removeFromCart(productId);
        }
    };

    return (
        <div
            onClick={handleOpenProduct}
            className="border border-gray-500/20 rounded-md md:px-4 px-3 py-3 bg-white min-w-56 max-w-56 w-full cursor-pointer hover:shadow-md transition"
        >
            <div className="group flex items-center justify-center px-2 h-36">
                {productImage ? (
                    <img
                        className="group-hover:scale-105 transition duration-300 max-w-26 md:max-w-36 max-h-32 object-contain"
                        src={productImage}
                        alt={product.name || "Product"}
                        onError={(event) => {
                            event.currentTarget.onerror = null;
                            event.currentTarget.style.display = "none";
                        }}
                    />
                ) : (
                    <p className="text-gray-400 text-sm">
                        Image unavailable
                    </p>
                )}
            </div>

            <div className="text-gray-500/70 text-sm">
                <p>{product.category || "General"}</p>

                <p className="text-gray-800 font-medium text-lg truncate w-full">
                    {product.name || "Unnamed Product"}
                </p>

                <div className="flex items-center gap-0.5 mt-1">
                    {Array(5)
                        .fill("")
                        .map((_, index) => (
                            <img
                                key={index}
                                className="md:w-3.5 w-3"
                                src={
                                    index < 4
                                        ? assets.star_icon
                                        : assets.star_dull_icon
                                }
                                alt=""
                            />
                        ))}
                    <p className="ml-1">(4)</p>
                </div>

                <div className="flex items-end justify-between mt-3 gap-2">
                    <div>
                        <p className="md:text-xl text-base font-medium text-primary">
                            {currency}
                            {product.offerPrice ?? product.price ?? 0}
                        </p>

                        {product.price != null &&
                            product.offerPrice != null &&
                            Number(product.offerPrice) <
                                Number(product.price) && (
                                <span className="text-gray-500/60 text-xs line-through">
                                    {currency}
                                    {product.price}
                                </span>
                            )}
                    </div>

                    <div
                        onClick={(event) => event.stopPropagation()}
                        className="text-primary"
                    >
                        {isDemo ? (
                            <span className="inline-flex items-center justify-center bg-gray-100 border border-gray-300 text-gray-600 px-2 h-[34px] rounded text-xs">
                                Demo
                            </span>
                        ) : product.inStock === false ? (
                            <span className="inline-flex items-center justify-center bg-red-50 border border-red-200 text-red-600 px-2 h-[34px] rounded text-xs">
                                Out of stock
                            </span>
                        ) : quantity === 0 ? (
                            <button
                                type="button"
                                onClick={handleAdd}
                                className="flex items-center justify-center gap-1 bg-primary/10 border border-primary/40 md:w-[80px] w-[64px] h-[34px] rounded cursor-pointer hover:bg-primary/20"
                            >
                                <img src={assets.cart_icon} alt="" />
                                Add
                            </button>
                        ) : (
                            <div className="flex items-center justify-center gap-2 md:w-20 w-16 h-[34px] bg-primary/25 rounded select-none">
                                <button
                                    type="button"
                                    onClick={handleRemove}
                                    className="cursor-pointer text-md px-2 h-full"
                                >
                                    -
                                </button>

                                <span className="w-5 text-center text-gray-800">
                                    {quantity}
                                </span>

                                <button
                                    type="button"
                                    onClick={handleAdd}
                                    className="cursor-pointer text-md px-2 h-full"
                                >
                                    +
                                </button>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ProductCard;