import { useEffect, useState } from "react";
import { uploadImage } from "../services/cloudinary";

import {
    collection,
    addDoc,
    deleteDoc,
    doc,
    updateDoc,
    onSnapshot
} from "firebase/firestore";
import {
    signOut
} from "firebase/auth";

import {
    auth
} from "../services/firebase";

import { db } from "../services/firebase";

import toast from "react-hot-toast";


function AdminPage() {
    const [products, setProducts] = useState([]);

    const [name, setName] = useState("");
    const [description, setDescription] =
        useState("");

    const [price, setPrice] = useState("");

    const [picture, setPicture] =
        useState(null);

    const [category, setCategory] =
        useState("");

    const [flavor, setFlavor] =
        useState("");

    const [supplies, setSupplies] =
        useState("");

    const [editingId, setEditingId] =
        useState(null);

    const [search, setSearch] =
        useState("");

    const [selectedCategory, setSelectedCategory] =
        useState("Todos");

    const filteredProducts =
        products
            .filter((product) => {

                const searchText =
                    search.toLowerCase();

                const matchesSearch =
                    product.name
                        .toLowerCase()
                        .includes(searchText) ||

                    (product.category || "")
                        .toLowerCase()
                        .includes(searchText);

                const matchesCategory =
                    selectedCategory === "Todos" ||

                    product.category ===
                    selectedCategory;

                return (
                    matchesSearch &&
                    matchesCategory
                );
            })

            .sort((a, b) => {

                // Destacados primero
                if (
                    a.highlight &&
                    !b.highlight
                ) {
                    return -1;
                }

                if (
                    !a.highlight &&
                    b.highlight
                ) {
                    return 1;
                }

                // Disponibles antes que agotados
                if (
                    a.available &&
                    !b.available
                ) {
                    return -1;
                }

                if (
                    !a.available &&
                    b.available
                ) {
                    return 1;
                }

                return 0;
            });

    const categories = [
        "Todos",
        ...new Set(
            products.map(
                (product) => product.category
            )
        )
    ];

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


    async function createProduct(e) {
        e.preventDefault();

        try {
            let pictureUrl = "";

            if (picture) {
                pictureUrl = await uploadImage(
                    picture
                );
            }

            await addDoc(collection(db, "products"), {
                name,
                description,
                category,
                flavor,

                supplies: supplies
                    .split(",")
                    .map((item) => item.trim()),

                price: Number(price),

                picture: pictureUrl,

                available: true,

                highlight: false
            });

            toast.success("Producto creado");

            setName("");
            setDescription("");
            setPrice("");
            setPicture(null);
            setCategory("");
            setFlavor("");
            setSupplies("");

        } catch (error) {
            console.error(error);

            toast.error("Error al crear producto");
        }
    }

    async function deleteProduct(id) {
        try {
            await deleteDoc(
                doc(db, "products", id)
            );

            toast.success("Producto eliminado");

        } catch (error) {
            console.error(error);

            toast.error(
                "Error al eliminar producto"
            );
        }
    }

    async function updateProduct(product) {
        try {
            await updateDoc(
                doc(db, "products", product.id),
                {
                    name: product.name,
                    description: product.description,
                    price: Number(product.price),
                    category: product.category,
                    flavor: product.flavor
                }
            );

            toast.success("Producto actualizado");

            setEditingId(null);

        } catch (error) {
            console.error(error);

            toast.error(
                "Error al actualizar producto"
            );
        }
    }

    async function toggleAvailability(
        productId,
        currentValue
    ) {
        try {
            await updateDoc(
                doc(db, "products", productId),
                {
                    available: !currentValue
                }
            );

        } catch (error) {
            console.error(error);

            toast.error(
                "Error actualizando disponibilidad"
            );
        }
    }

    async function toggleHighlight(product) {
        try {

            await updateDoc(
                doc(db, "products", product.id),
                {
                    highlight:
                        !product.highlight
                }
            );

            toast.success(
                product.highlight
                    ? "Producto ya no destacado"
                    : "Producto destacado ⭐"
            );

        } catch (error) {
            console.error(error);

            toast.error(
                "Error actualizando destaque"
            );
        }
    }

    return (
        <div
            className="min-h-screen bg-zinc-950 text-white p-6"
        >
            <div className="flex justify-between items-center mb-6">
                <h1 className="text-4xl font-bold">
                    Admin
                </h1>

                <button
                    onClick={() => signOut(auth)}
                    className="bg-red-500 hover:bg-red-600 px-4 py-2 rounded-xl font-semibold"
                >
                    Cerrar sesión
                </button>
            </div>

            <hr />
            <br />

            <form
                onSubmit={createProduct}
                className="bg-zinc-900 p-6 rounded-2xl space-y-4 max-w-xl"
            >
                <input
                    value={name}
                    onChange={(e) =>
                        setName(e.target.value)
                    }
                    placeholder="Nombre"
                    className="w-full bg-zinc-800 p-3 rounded-xl"
                />

                <input
                    value={description}
                    onChange={(e) =>
                        setDescription(e.target.value)
                    }
                    placeholder="Descripción"
                    className="w-full bg-zinc-800 p-3 rounded-xl"
                />

                <input
                    value={price}
                    onChange={(e) =>
                        setPrice(e.target.value)
                    }
                    placeholder="Precio"
                    type="number"
                    className="w-full bg-zinc-800 p-3 rounded-xl"
                />

                <input
                    type="file"
                    accept="image/*"
                    onChange={(e) =>
                        setPicture(e.target.files[0])
                    }
                    className="w-full bg-zinc-800 p-3 rounded-xl"
                />

                <input
                    value={category}
                    onChange={(e) =>
                        setCategory(e.target.value)
                    }
                    placeholder="Categoría"
                    className="w-full bg-zinc-800 p-3 rounded-xl"
                />

                <input
                    value={flavor}
                    onChange={(e) =>
                        setFlavor(e.target.value)
                    }
                    placeholder="Sabor"
                    className="w-full bg-zinc-800 p-3 rounded-xl"
                />

                <input
                    value={supplies}
                    onChange={(e) =>
                        setSupplies(e.target.value)
                    }
                    placeholder="Insumos separados por coma"
                    className="w-full bg-zinc-800 p-3 rounded-xl"
                />

                <button
                    type="submit"
                    className="w-full bg-orange-500 py-3 rounded-xl font-bold"
                >
                    Crear producto
                </button>
            </form>

            <div className="mt-10 mb-6 space-y-4">
                <div className="sticky top-0 z-20 bg-zinc-950 pb-4">
                    <input
                        value={search}
                        onChange={(e) =>
                            setSearch(e.target.value)
                        }
                        placeholder="Buscar por producto o categoría..."
                        className="w-full max-w-xl bg-zinc-900 border border-zinc-800 p-4 rounded-2xl"
                    />
                </div>

                <div className="flex gap-2 overflow-x-auto pb-2">

                    {categories.map((category) => (

                        <button
                            key={category}
                            onClick={() =>
                                setSelectedCategory(category)
                            }
                            className={`px-4 py-2 rounded-xl whitespace-nowrap font-semibold transition-all ${selectedCategory === category
                                ? "bg-orange-500 text-white"
                                : "bg-zinc-900 border border-zinc-800 text-zinc-300"
                                }`}
                        >
                            {category}
                        </button>
                    ))}
                </div>
            </div>

            <div
                className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
            >
                {filteredProducts.map((product) => (
                    <div
                        key={product.id}
                        className={`relative rounded-2xl overflow-hidden border ${product.highlight
                            ? "border-yellow-500 shadow-lg shadow-yellow-500/10"
                            : "border-zinc-800"
                            } bg-zinc-900`}
                    >

                        {/* BADGE DESTACADO */}
                        {product.highlight && (
                            <div className="absolute top-3 left-3 z-10 bg-yellow-500 text-black px-3 py-1 rounded-full text-sm font-bold shadow-lg">
                                ⭐ Destacado
                            </div>
                        )}

                        {/* IMAGEN */}
                        <img
                            src={product.picture}
                            alt={product.name}
                            className="w-full h-56 object-cover"
                        />

                        {/* CONTENIDO */}
                        <div className="p-5">

                            {editingId === product.id ? (
                                <input
                                    value={product.name}
                                    onChange={(e) => {
                                        const updatedProducts =
                                            products.map((p) =>
                                                p.id === product.id
                                                    ? {
                                                        ...p,
                                                        name: e.target.value
                                                    }
                                                    : p
                                            );

                                        setProducts(updatedProducts);
                                    }}
                                    className="w-full bg-zinc-800 p-2 rounded-xl text-xl font-bold"
                                />
                            ) : (
                                <h2 className="text-2xl font-bold">
                                    {product.name}
                                </h2>
                            )}

                            {editingId === product.id ? (
                                <input
                                    value={product.description}
                                    onChange={(e) => {
                                        const updatedProducts =
                                            products.map((p) =>
                                                p.id === product.id
                                                    ? {
                                                        ...p,
                                                        description: e.target.value
                                                    }
                                                    : p
                                            );

                                        setProducts(updatedProducts);
                                    }}
                                    className="w-full bg-zinc-800 p-2 rounded-xl mt-4"
                                />
                            ) : (
                                <p className="mt-3 text-zinc-400">
                                    {product.description}
                                </p>
                            )}

                            {editingId === product.id ? (
                                <input
                                    type="number"
                                    value={product.price}
                                    onChange={(e) => {
                                        const updatedProducts =
                                            products.map((p) =>
                                                p.id === product.id
                                                    ? {
                                                        ...p,
                                                        price: e.target.value
                                                    }
                                                    : p
                                            );

                                        setProducts(updatedProducts);
                                    }}
                                    className="w-full bg-zinc-800 p-2 rounded-xl mt-4"
                                />
                            ) : (
                                <p className="mt-4 text-2xl font-bold">
                                    S/ {product.price}
                                </p>
                            )}

                            {/* BOTONES */}
                            <div className="grid grid-cols-2 gap-2 mt-5">

                                <button
                                    onClick={() =>
                                        editingId === product.id
                                            ? updateProduct(product)
                                            : setEditingId(product.id)
                                    }
                                    className="bg-blue-500 py-2 rounded-xl font-semibold"
                                >
                                    {editingId === product.id
                                        ? "Guardar"
                                        : "Editar"}
                                </button>

                                <button
                                    onClick={() =>
                                        deleteProduct(product.id)
                                    }
                                    className="bg-red-500 py-2 rounded-xl font-semibold"
                                >
                                    Eliminar
                                </button>

                                <button
                                    onClick={() =>
                                        toggleAvailability(
                                            product.id,
                                            product.available
                                        )
                                    }
                                    className={`py-2 rounded-xl font-semibold ${product.available
                                        ? "bg-green-600"
                                        : "bg-zinc-700"
                                        }`}
                                >
                                    {product.available
                                        ? "Disponible"
                                        : "Agotado"}
                                </button>

                                <button
                                    onClick={() =>
                                        toggleHighlight(product)
                                    }
                                    className={`py-2 rounded-xl font-semibold ${product.highlight
                                        ? "bg-yellow-500 text-black"
                                        : "bg-zinc-700"
                                        }`}
                                >
                                    {product.highlight
                                        ? "Quitar destaque"
                                        : "Destacar ⭐"}
                                </button>

                            </div>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}

export default AdminPage;