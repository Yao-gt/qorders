import { useEffect, useState } from "react";
import { db } from "../services/firebase";
import {
  collection,
  addDoc,
  onSnapshot,
  serverTimestamp
} from "firebase/firestore";
import { useParams } from "react-router-dom";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import {
  RESTAURANT_LOCATION
} from "../config/location";

function calculateDistance(
  lat1,
  lon1,
  lat2,
  lon2
) {
  const R = 6371; // radio tierra km

  const dLat =
    ((lat2 - lat1) * Math.PI) / 180;

  const dLon =
    ((lon2 - lon1) * Math.PI) / 180;

  const a =
    Math.sin(dLat / 2) *
    Math.sin(dLat / 2) +

    Math.cos((lat1 * Math.PI) / 180) *
    Math.cos((lat2 * Math.PI) / 180) *

    Math.sin(dLon / 2) *
    Math.sin(dLon / 2);

  const c =
    2 *
    Math.atan2(
      Math.sqrt(a),
      Math.sqrt(1 - a)
    );

  return R * c;
}

function normalizeText(text) {
  return text
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");
}

function HomePage() {
  const [products, setProducts] = useState([]);
  const [cart, setCart] = useState([]);
  const [isCartOpen, setIsCartOpen] =
    useState(false);
  const [openCategories, setOpenCategories] =
    useState({
      Menús: true
    });
  const [isConfirmOpen, setIsConfirmOpen] =
    useState(false);
  const [search, setSearch] =
    useState("");
  const [isSendingOrder, setIsSendingOrder] =
    useState(false);
  const [isCheckingLocation, setIsCheckingLocation] =
    useState(false);
  const { tableId } = useParams();
  const navigate = useNavigate();

  useEffect(() => {
    const unsubscribe = onSnapshot(
      collection(db, "products"),
      (snapshot) => {
        const data = snapshot.docs.map(
          (doc) => ({
            id: doc.id,
            ...doc.data()
          })
        );

        setProducts(data);
      }
    );

    return () => unsubscribe();
  }, []);

  useEffect(() => {
    setCart((prevCart) => {

      const removedItems = [];

      const updatedCart = prevCart
        .map((cartItem) => {
          const updatedProduct =
            products.find(
              (product) =>
                product.id === cartItem.id
            );

          const isAvailable =
            updatedProduct?.available !==
            false;

          if (!isAvailable) {
            removedItems.push(cartItem);
          }

          return {
            ...cartItem,
            available: isAvailable
          };
        })
        .filter(
          (item) => item.available !== false
        );

      if (removedItems.length === 1) {
        toast.error(
          `${removedItems[0].name} fue removido por falta de stock`,
          {
            id: `removed-${removedItems[0].id}`
          }
        );
      }

      if (removedItems.length > 1) {
        toast.error(
          `${removedItems.length} productos fueron removidos por falta de stock`,
          {
            id: "multiple-products-removed"
          }
        );
      }

      return updatedCart;
    });
  }, [products]);

  function addToCart(product) {
    const existingProduct = cart.find(
      (item) => item.id === product.id
    );

    if (existingProduct) {
      const updatedCart = cart.map((item) =>
        item.id === product.id
          ? {
            ...item,
            quantity: item.quantity + 1
          }
          : item
      );

      setCart(updatedCart);
    } else {
      setCart([
        ...cart,
        {
          ...product,
          quantity: 1
        }
      ]);
    }
  }

  function decreaseQuantity(productId) {
    const existingProduct = cart.find(
      (item) => item.id === productId
    );

    if (!existingProduct) return;

    if (existingProduct.quantity === 1) {
      setCart(
        cart.filter(
          (item) => item.id !== productId
        )
      );

      return;
    }

    const updatedCart = cart.map((item) =>
      item.id === productId
        ? {
          ...item,
          quantity: item.quantity - 1
        }
        : item
    );

    setCart(updatedCart);
  }

  function toggleCategory(category) {
    setOpenCategories((prev) => ({
      ...prev,
      [category]: !prev[category]
    }));
  }

  async function validateLocation() {
    return new Promise((resolve) => {
      navigator.geolocation.getCurrentPosition(
        (position) => {

          const userLat =
            position.coords.latitude;

          const userLng =
            position.coords.longitude;

          // Coordenadas restaurante
          const restaurantLat = RESTAURANT_LOCATION.location.lat;
          const restaurantLng = RESTAURANT_LOCATION.location.lng;

          const distance =
            calculateDistance(
              userLat,
              userLng,
              restaurantLat,
              restaurantLng
            );

          resolve(
            distance <=
            RESTAURANT_LOCATION.location.radiusKm
          );
        },
        () => resolve(false)
      );
    });
  }

  async function confirmSendOrder() {

    if (cart.length === 0) return;
    if (isSendingOrder) return;

    setIsSendingOrder(true);
    setIsCheckingLocation(true);

    try {

      const isInside =
        await validateLocation();

      if (!isInside) {

        setIsCheckingLocation(false);
        setIsSendingOrder(false);
        setIsConfirmOpen(false);

        toast.error(
          `Debes estar a máximo ${RESTAURANT_LOCATION.location.radiusKm * 1000} metros del restaurante`
        );

        return;
      }

      const docRef = await addDoc(
        collection(db, "orders"),
        {
          table: Number(tableId),

          items: cart.map((item) => ({
            productId: item.id,
            name: item.name,
            price: item.price,
            quantity: item.quantity
          })),

          total,
          status: "pending",
          createdAt: serverTimestamp()
        }
      );

      setIsCheckingLocation(false);
      setIsSendingOrder(false);
      setIsConfirmOpen(false);

      toast.success("Pedido enviado");

      setCart([]);

      navigate(`/order/${docRef.id}`);

    } catch (error) {

      console.error(error);

      setIsCheckingLocation(false);
      setIsSendingOrder(false);

      toast.error(
        "Error al enviar pedido"
      );
    }
  }

  const total = cart.reduce(
    (acc, item) =>
      acc + item.price * item.quantity,
    0
  );

  const totalItems = cart.reduce(
    (acc, item) => acc + item.quantity,
    0
  );

  const categories = [
    ...new Set(
      products.map(
        (product) => product.category
      )
    )
  ];

  const sortedCategories = categories.includes("Menús")
    ? [
      "Menús",
      ...categories.filter(
        (category) =>
          category !== "Menús"
      )
    ]
    : categories;

  const visibleCategories =
    sortedCategories.filter(
      (category) =>
        products.some((product) => {

          const searchText =
            normalizeText(search);

          return (
            product.category === category &&
            (
              normalizeText(product.name)
                .includes(searchText) ||

              normalizeText(product.description)
                .includes(searchText) ||

              normalizeText(product.category)
                .includes(searchText)
            )
          );
        })
    );

  return (
    <div className={`min-h-screen bg-zinc-950 text-white p-6 lg:pb-6 ${cart.length > 0 ? "pb-32" : "pb-6"}`}>
      <h1 className="text-4xl font-bold">Qorders</h1>

      <br />

      <h2 className="text-2xl font-bold">
        Mesa {tableId}
      </h2>

      <br />
      <hr />
      <br />

      <div className="mb-8">
        <input
          type="text"
          value={search}
          onChange={(e) =>
            setSearch(e.target.value)
          }
          placeholder="Buscar productos..."
          className="w-full bg-zinc-900 border border-zinc-800 rounded-2xl px-5 py-4 text-white placeholder:text-zinc-500"
        />
      </div>

      <div className="flex flex-col lg:flex-row gap-6">

        {/* PRODUCTOS */}
        <div className="flex-1">
          <div
            className="flex flex-col gap-6 "
          >
            {visibleCategories.map((category) => (
              <div
                key={category}
                className="mb-6 "
              >
                <button
                  onClick={() =>
                    toggleCategory(category)
                  }
                  className="w-full flex justify-between items-center bg-zinc-900 border border-zinc-800 rounded-2xl px-5 py-4"
                >
                  <h2 className="text-2xl font-bold">
                    {category}
                  </h2>

                  <span className="text-2xl">
                    {openCategories[category]
                      ? "−"
                      : "+"}
                  </span>
                </button>

                {openCategories[category] && (
                  <div className="mt-4 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">

                    {products
                      .filter((product) => {

                        const matchesCategory =
                          product.category === category;

                        const searchText =
                          normalizeText(search);

                        const matchesSearch =
                          normalizeText(product.name)
                            .includes(searchText) ||

                          normalizeText(product.description)
                            .includes(searchText) ||

                          normalizeText(product.category)
                            .includes(searchText);

                        return (
                          matchesCategory &&
                          matchesSearch
                        );
                      })

                      .sort((a, b) => {

                        // Destacados primero
                        if (a.highlight && !b.highlight) {
                          return -1;
                        }

                        if (!a.highlight && b.highlight) {
                          return 1;
                        }

                        // Disponibles antes que agotados
                        if (a.available && !b.available) {
                          return -1;
                        }

                        if (!a.available && b.available) {
                          return 1;
                        }

                        return 0;
                      })

                      .map((product) => {
                        const isHighlighted =
                          product.highlight === true;

                        return (
                          <div
                            key={product.id}
                            className={`rounded-2xl overflow-hidden border shadow-lg transition-all duration-300 hover:-translate-y-1 ${isHighlighted
                              ? "bg-gradient-to-br from-orange-500/10 to-zinc-900 border-orange-500 shadow-orange-500/20"
                              : "bg-zinc-900 border-zinc-800"
                              }`}
                          >
                            <img
                              src={product.picture}
                              alt={product.name}
                              className={`w-full object-cover ${isHighlighted
                                ? "h-64"
                                : "h-52"
                                }`}
                            />

                            <div className="p-4">
                              {isHighlighted && (
                                <div className="mb-3">
                                  <span className="bg-orange-500 text-white text-xs font-bold px-3 py-1 rounded-full">
                                    🔥 DESTACADO
                                  </span>
                                </div>
                              )}
                              <h2 className={`font-bold ${isHighlighted
                                ? "text-3xl"
                                : "text-2xl"
                                }`}>
                                {product.name}
                              </h2>

                              <p className="text-zinc-400 mt-2">
                                {product.description}
                              </p>

                              <div className="flex justify-between items-center mt-4">
                                <p className="text-2xl font-bold">
                                  S/ {product.price}
                                </p>

                                <button
                                  disabled={!product.available}
                                  onClick={() =>
                                    addToCart(product)
                                  }
                                  className={`px-4 py-2 rounded-xl font-semibold ${product.available
                                    ? "bg-orange-500 hover:bg-orange-600"
                                    : "bg-zinc-700 cursor-not-allowed"
                                    }`}
                                >
                                  {product.available
                                    ? "Agregar"
                                    : "Agotado"}
                                </button>
                              </div>
                            </div>
                          </div>
                        )
                      })}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* CARRITO DESKTOP */}
        <div
          className="hidden lg:block lg:w-96 bg-zinc-900 border border-zinc-800 rounded-2xl p-4 h-fit sticky top-6"
        >
          <h2 className="text-2xl font-bold">
            Carrito
          </h2>

          <div className="mt-4 space-y-3">
            {cart.map((item) => (
              <div
                key={item.id}
                className="bg-zinc-800 rounded-xl p-3"
              >
                <div
                  className="flex justify-between items-center"
                >
                  <div>
                    <p className="font-semibold">
                      {item.name}
                    </p>

                    <p className="text-sm text-zinc-400">
                      S/ {item.price}
                    </p>
                  </div>

                  <div
                    className="flex items-center gap-3"
                  >
                    <button
                      onClick={() =>
                        decreaseQuantity(item.id)
                      }
                      className="w-8 h-8 rounded-full bg-zinc-700"
                    >
                      -
                    </button>

                    <span>{item.quantity}</span>

                    <button
                      disabled={item.available === false}
                      onClick={() =>
                        addToCart(item)
                      }
                      className={`w-8 h-8 rounded-full ${item.available === false
                        ? "bg-zinc-700 cursor-not-allowed"
                        : "bg-orange-500"
                        }`}
                    >
                      +
                    </button>
                  </div>
                </div>

                <div className="mt-2 text-right">
                  <p className="font-bold">
                    S/ {item.quantity * item.price}
                  </p>
                </div>
              </div>
            ))}
          </div>

          <div className="mt-6 border-t border-zinc-700 pt-4">
            <div
              className="flex justify-between text-xl font-bold"
            >
              <span>Total</span>

              <span>S/ {total}</span>
            </div>

            <button
              onClick={() => setIsConfirmOpen(true)}
              className="w-full mt-4 bg-orange-500 py-4 rounded-2xl font-bold"
            >
              Enviar pedido
            </button>
          </div>
        </div>

        {/* CARRITO MOBILE */}

        {cart.length > 0 && (
          <div
            className="lg:hidden fixed bottom-4 left-4 right-4 bg-orange-500 rounded-2xl px-4 py-3 flex justify-between items-center shadow-2xl"
          >
            <div>
              <p className="font-bold">
                {totalItems} {totalItems === 1 ? "producto" : "productos"}
              </p>

              <p>S/ {total}</p>
            </div>

            <button
              onClick={() => setIsCartOpen(true)}
              className="bg-black/20 px-4 py-2 rounded-xl font-semibold"
            >
              Ver carrito
            </button>
          </div>
        )}

        {isCartOpen && (
          <div
            className="fixed inset-0 bg-black/60 z-40"
            onClick={() => setIsCartOpen(false)}
          />
        )}

        <div
          className={`fixed bottom-0 left-0 right-0 bg-zinc-900 rounded-t-3xl p-6 z-50 transition-transform duration-300 ${isCartOpen ? "translate-y-0" : "translate-y-full"}`}
        >
          <div
            className="w-16 h-1 bg-zinc-700 rounded-full mx-auto mb-6"
          />

          <div
            className="flex justify-between items-center mb-6"
          >
            <h2 className="text-2xl font-bold">
              Carrito
            </h2>

            <button
              onClick={() => setIsCartOpen(false)}
              className="text-zinc-400"
            >
              ✕
            </button>
          </div>

          <div className="space-y-3 max-h-80 overflow-y-auto">
            {cart.map((item) => (
              <div
                key={item.id}
                className="bg-zinc-800 rounded-xl p-3"
              >
                <div
                  className="flex justify-between items-center"
                >
                  <div>
                    <p className="font-semibold">
                      {item.name}
                    </p>

                    <p className="text-sm text-zinc-400">
                      S/ {item.price}
                    </p>
                  </div>

                  <div
                    className="flex items-center gap-3"
                  >
                    <button
                      onClick={() =>
                        decreaseQuantity(item.id)
                      }
                      className="w-8 h-8 rounded-full bg-zinc-700"
                    >
                      -
                    </button>

                    <span>{item.quantity}</span>

                    <button
                      disabled={item.available === false}
                      onClick={() =>
                        addToCart(item)
                      }
                      className={`w-8 h-8 rounded-full ${item.available === false
                        ? "bg-zinc-700 cursor-not-allowed"
                        : "bg-orange-500"
                        }`}
                    >
                      +
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="mt-6 border-t border-zinc-700 pt-4">
            <div
              className="flex justify-between text-xl font-bold"
            >
              <span>Total</span>

              <span>S/ {total}</span>
            </div>

            <button
              disabled={isSendingOrder}
              onClick={confirmSendOrder}
              className={`w-full mt-4 py-4 rounded-2xl font-bold ${isSendingOrder
                ? "bg-zinc-700 cursor-not-allowed"
                : "bg-orange-500"
                }`}
            >
              {isSendingOrder
                ? "Validando ubicación..."
                : "Enviar pedido"}
            </button>
          </div>
        </div>
      </div>
      {isConfirmOpen && (
        <>
          <div
            className="fixed inset-0 bg-black/70 z-50"
            onClick={() =>
              setIsConfirmOpen(false)
            }
          />

          <div className="fixed inset-0 flex items-center justify-center z-50 p-4">
            <div className="relative bg-zinc-900 border border-zinc-800 rounded-3xl w-full max-w-md p-6">

              <h2 className="text-2xl font-bold mb-4">
                Confirmar pedido
              </h2>

              <div className="space-y-3 max-h-80 overflow-y-auto">

                {cart.map((item) => (
                  <div
                    key={item.id}
                    className="flex justify-between bg-zinc-800 rounded-xl p-3"
                  >
                    <div>
                      <p className="font-semibold">
                        {item.name}
                      </p>

                      <p className="text-sm text-zinc-400">
                        {item.quantity} x S/ {item.price}
                      </p>
                    </div>

                    <p className="font-bold">
                      S/ {item.quantity * item.price}
                    </p>
                  </div>
                ))}
              </div>

              <div className="border-t border-zinc-700 mt-6 pt-4">

                <div className="flex justify-between text-xl font-bold">
                  <span>Total</span>

                  <span>S/ {total}</span>
                </div>

                <div className="flex gap-3 mt-6">

                  <button
                    onClick={() =>
                      setIsConfirmOpen(false)
                    }
                    className="flex-1 bg-zinc-700 py-3 rounded-2xl font-bold"
                  >
                    Cancelar
                  </button>

                  <button
                    disabled={isSendingOrder}
                    onClick={confirmSendOrder}
                    className={`flex-1 py-3 rounded-2xl font-bold transition-all ${isSendingOrder
                      ? "bg-zinc-700 cursor-not-allowed"
                      : "bg-orange-500 hover:bg-orange-600"
                      }`}
                  >
                    {isSendingOrder
                      ? "Validando..."
                      : "Confirmar"}
                  </button>

                </div>
              </div>
            </div>
            {isCheckingLocation && (
              <div className="absolute inset-0 bg-black/70 backdrop-blur-sm rounded-3xl flex flex-col items-center justify-center z-50">

                <div className="w-14 h-14 border-4 border-white/20 border-t-orange-500 rounded-full animate-spin" />

                <p className="mt-6 text-xl font-bold">
                  Validando pedido...
                </p>

                <p className="text-zinc-400 mt-2 text-sm">
                  Por favor espere
                </p>
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
}

export default HomePage;