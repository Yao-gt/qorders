import { useEffect, useState } from "react";
import { useRef } from "react";

import {
  collection,
  onSnapshot,
  query,
  orderBy,
  updateDoc,
  deleteDoc,
  doc
} from "firebase/firestore";

import {
  signOut
} from "firebase/auth";

import {
  auth
} from "../services/firebase";

import { db } from "../services/firebase";

import toast from "react-hot-toast";

function KitchenPage() {
  const [orders, setOrders] = useState([]);
  const isFirstLoad = useRef(true);

  useEffect(() => {
    const q = query(
      collection(db, "orders"),
      orderBy("createdAt", "desc")
    );

    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        const data = snapshot.docs.map(
          (doc) => ({
            id: doc.id,
            ...doc.data()
          })
        );

        const statusPriority = {
          pending: 0,
          cooking: 1,
          ready: 2,
          delivered: 3
        };

        const sortedOrders = data.sort(
          (a, b) =>
            statusPriority[a.status] -
            statusPriority[b.status]
        );

        if (!isFirstLoad.current) {

          snapshot.docChanges().forEach(
            (change) => {

              if (change.type === "added") {

                const audio = new Audio(
                  "/sounds/notification.mp3"
                );

                audio.play().catch((error) => {
                  console.error(error);
                });

                toast.success(
                  "Nuevo pedido recibido 🍜",
                  {
                    id: change.doc.id
                  }
                );
              }
            }
          );
        }

        isFirstLoad.current = false;

        setOrders(sortedOrders);
      }
    );

    return () => unsubscribe();
  }, []);

  async function updateStatus(
    orderId,
    status
  ) {
    try {
      await updateDoc(
        doc(db, "orders", orderId),
        {
          status
        }
      );

      toast.success("Estado actualizado");

    } catch (error) {
      console.error(error);

      toast.error(
        "Error actualizando estado"
      );
    }
  }

  async function deleteOrder(orderId) {
    try {
      await deleteDoc(
        doc(db, "orders", orderId)
      );

      toast.success("Pedido eliminado");

    } catch (error) {
      console.error(error);

      toast.error(
        "Error eliminando pedido"
      );
    }
  }

  return (
    <div
      className="min-h-screen bg-zinc-950 text-white p-6"
    >
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-4xl font-bold">
          Cocina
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

      <div className="space-y-6">
        {orders.map((order) => (
          <div
            key={order.id}
            className="bg-zinc-900 rounded-2xl p-6 border border-zinc-800"
          >
            <div
              className="flex justify-between items-center mb-4"
            >
              <div>
                <h2 className="text-2xl font-bold">
                  Mesa {order.table}
                </h2>

                <p className="text-zinc-400">
                  {
                    order.status === "pending"
                      ? "Pendiente ⏳"
                      : order.status === "cooking"
                        ? "Preparando pedido 👩🏻‍🍳"
                        : order.status === "ready"
                          ? "Pedido listo ✅"
                          : "Entregado"
                  }
                </p>
              </div>

              <p className="text-2xl font-bold">
                S/ {order.total}
              </p>
            </div>

            <div className="space-y-2">
              {order.items?.map((item) => (
                <div
                  key={item.productId}
                  className="flex justify-between bg-zinc-800 p-3 rounded-xl"
                >
                  <p>
                    {item.quantity}x {item.name}
                  </p>

                  <p>
                    S/{" "}
                    {item.price *
                      item.quantity}
                  </p>
                </div>
              ))}
            </div>

            <div
              className="flex gap-2 mt-6 flex-wrap"
            >
              <button
                onClick={() =>
                  updateStatus(
                    order.id,
                    "pending"
                  )
                }
                className="bg-yellow-500 px-4 py-2 rounded-xl font-semibold"
              >
                Pendiente
              </button>

              <button
                onClick={() =>
                  updateStatus(
                    order.id,
                    "cooking"
                  )
                }
                className="bg-blue-500 px-4 py-2 rounded-xl font-semibold"
              >
                Preparando
              </button>

              <button
                onClick={() =>
                  updateStatus(
                    order.id,
                    "ready"
                  )
                }
                className="bg-green-500 px-4 py-2 rounded-xl font-semibold"
              >
                Listo
              </button>

              <button
                onClick={() =>
                  updateStatus(
                    order.id,
                    "delivered"
                  )
                }
                className="bg-zinc-700 px-4 py-2 rounded-xl font-semibold"
              >
                Entregado
              </button>

              {order.status === "delivered" && (
                <button
                  onClick={() =>
                    deleteOrder(order.id)
                  }
                  className="bg-red-600 px-4 py-2 rounded-xl font-semibold"
                >
                  Eliminar pedido
                </button>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default KitchenPage;