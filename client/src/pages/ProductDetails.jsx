
import { useEffect, useState } from "react";
import { useAppContext } from "../context/AppContext";
import { Link, useParams } from "react-router-dom";
import { assets } from "../assets/assets";
import ProductCard from "../components/ProductCard";

const ProductDetails = () => {
    const { products, navigate, currency, addToCart } = useAppContext();
    const { id } = useParams();

    const [relatedProducts, setRelatedProducts] = useState([]);
    const [thumbnail, setThumbnail] = useState("");

    const product = products.find(
        (item) => String(item._id || item.id) === String(id)
    );

    const getImageUrl = (image) => {
        if (!image) return "";

        const imagePath = Array.isArray(image) ? image[0] : image;

        if (typeof imagePath !== "string" || !imagePath) return "";

        if (/^(https?:\/\/|data:|blob:)/i.test(imagePath)) {
            return imagePath;
        }

        if (
            imagePath.startsWith("/assets/") ||
            imagePath.startsWith("/src/assets/")
        ) {
            return imagePath;
        }

        const backendUrl = (
            import.meta.env.VITE_BACKEND_URL || "http://localhost:4000"
        ).replace(/\/+$/, "");

        return `${backendUrl}/${imagePath.replace(/^\/+/, "")}`;
    };

    const images = Array.isArray(product?.image)
        ? product.image
        : product?.image
        ? [product.image]
        : Array.isArray(product?.images)
        ? product.images
        : product?.images
        ? [product.images]
        : [];

    const descriptions = Array.isArray(product?.description)
        ? product.description
        : product?.description
        ? [product.description]
        : [];

    useEffect(() => {
        if (!product) {
            setRelatedProducts([]);
            return;
        }

        const related = products.filter(
            (item) =>
                String(item._id || item.id) !==
                    String(product._id || product.id) &&
                item.category === product.category
        );

        setRelatedProducts(related.slice(0, 5));
    }, [products, product]);

    useEffect(() => {
        setThumbnail(images[0] || "");
    }, [product]);

    if (!products.length) {
        return (
            <div className="mt-20 text-center">
                Loading products...
            </div>
        );
    }

    if (!product) {
        return (
            <div className="mt-20 text-center">
                <h2 className="text-2xl font-semibold">
                    Product not found
                </h2>
                <p className="mt-2 text-gray-500">
                    This product may no longer be available.
                </p>
                <button
                    onClick={() => navigate("/products")}
                    className="mt-5 px-6 py-3 bg-primary text-white rounded"
                >
                    Browse Products
                </button>
            </div>
        );
    }

    const isDemo = product.isDemo === true || !product._id;

    const handleAddToCart = () => {
        if (isDemo) {
            window.alert(
                "This is a demo product. Please select a product added by the seller."
            );
            return;
        }

        addToCart(String(product._id));
    };

    const handleBuyNow = () => {
        if (isDemo) {
            window.alert(
                "This is a demo product. Please select a product added by the seller."
            );
            return;
        }

        addToCart(String(product._id));
        navigate("/cart");
    };

    return (
        <div className="mt-12">
            <p className="text-sm">
                <Link to="/">Home</Link> /{" "}
                <Link to="/products">Products</Link> /{" "}
                <Link
                    to={`/products/${String(
                        product.category || ""
                    ).toLowerCase()}`}
                >
                    {product.category}
                </Link>{" "}
                / <span className="text-primary">{product.name}</span>
            </p>

            {isDemo && (
                <p className="mt-4 text-amber-700">
                    Demo product: please select a product added by the
                    seller to place an order.
                </p>
            )}

            <div className="flex flex-col md:flex-row gap-10 md:gap-16 mt-6">
                <div className="flex gap-3">
                    <div className="flex flex-col gap-3">
                        {images.map((image, index) => (
                            <button
                                key={index}
                                type="button"
                                onClick={() => setThumbnail(image)}
                                className="border max-w-24 border-gray-300 rounded overflow-hidden"
                            >
                                <img
                                    src={getImageUrl(image)}
                                    alt={`${product.name} ${index + 1}`}
                                    className="w-20 h-20 object-contain"
                                />
                            </button>
                        ))}
                    </div>

                    <div className="border border-gray-300 w-72 h-72 md:w-96 md:h-96 rounded overflow-hidden flex items-center justify-center">
                        {thumbnail ? (
                            <img
                                src={getImageUrl(thumbnail)}
                                alt={product.name}
                                className="w-full h-full object-contain"
                            />
                        ) : (
                            <p className="text-gray-400">
                                No image available
                            </p>
                        )}
                    </div>
                </div>

                <div className="text-sm w-full md:w-1/2">
                    <h1 className="text-3xl font-medium">
                        {product.name}
                    </h1>

                    <div className="flex items-center gap-1 mt-2">
                        {Array.from({ length: 5 }).map((_, index) => (
                            <img
                                key={index}
                                src={
                                    index < 4
                                        ? assets.star_icon
                                        : assets.star_dull_icon
                                }
                                alt=""
                                className="w-4"
                            />
                        ))}
                        <span className="ml-2">(4)</span>
                    </div>

                    <div className="mt-6">
                        <p className="text-gray-500 line-through">
                            Price: {currency}{product.price}
                        </p>
                        <p className="text-2xl font-medium">
                            Offer Price: {currency}
                            {product.offerPrice ?? product.price}
                        </p>
                        <span className="text-gray-500">
                            (inclusive of all taxes)
                        </span>
                    </div>

                    <p className="text-base font-medium mt-6">
                        About Product
                    </p>
                    <ul className="list-disc ml-4 text-gray-500">
                        {descriptions.length > 0 ? (
                            descriptions.map((desc, index) => (
                                <li key={index}>{desc}</li>
                            ))
                        ) : (
                            <li>No description available.</li>
                        )}
                    </ul>

                    <div className="flex items-center mt-10 gap-4 text-base">
                        <button
                            onClick={handleAddToCart}
                            disabled={isDemo}
                            className="w-full py-3.5 bg-gray-100 text-gray-800 rounded hover:bg-gray-200 disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                            {isDemo ? "Demo Product" : "Add to Cart"}
                        </button>

                        <button
                            onClick={handleBuyNow}
                            disabled={isDemo}
                            className="w-full py-3.5 bg-primary text-white rounded hover:opacity-90 disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                            {isDemo ? "Unavailable" : "Buy Now"}
                        </button>
                    </div>
                </div>
            </div>

            <div className="flex flex-col items-center mt-20">
                <h2 className="text-3xl font-medium">
                    Related Products
                </h2>
                <div className="w-20 h-0.5 bg-primary rounded-full mt-2" />

                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3 md:gap-6 mt-6 w-full">
                    {relatedProducts
                        .filter((item) => item.inStock !== false)
                        .map((item) => (
                            <ProductCard
                                key={item._id || item.id}
                                product={item}
                            />
                        ))}
                </div>

                <button
                    onClick={() => {
                        navigate("/products");
                        window.scrollTo(0, 0);
                    }}
                    className="mx-auto px-12 my-16 py-2.5 border rounded text-primary hover:bg-primary/10"
                >
                    See More
                </button>
            </div>
        </div>
    );
};

export default ProductDetails;
