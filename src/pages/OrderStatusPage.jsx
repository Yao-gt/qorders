import { useEffect, useState } from "react";

import {
  doc,
  onSnapshot
} from "firebase/firestore";

import { db } from "../services/firebase";

import { useParams } from "react-router-dom";

function OrderPage() {
  const [order, setOrder] =
    useState(null);

  const { orderId } = useParams();

  useEffect(() => {
    const unsubscribe = onSnapshot(
      doc(db, "orders", orderId),
      (docSnap) => {
        if (docSnap.exists()) {
          setOrder({
            id: docSnap.id,
            ...docSnap.data()
          });
        }
      }
    );

    return () => unsubscribe();
  }, [orderId]);

  if (!order) {
    return (
      <div
        className="min-h-screen bg-zinc-950 text-white flex items-center justify-center"
      >
        Cargando pedido...
      </div>
    );
  }

  const statusConfig = {
    pending: {
      text: "Pendiente ⏳",
      color: "text-yellow-400"
    },

    cooking: {
      text: "Preparando 👩🏻‍🍳",
      color: "text-blue-400"
    },

    ready: {
      text: "Pedido listo ✅",
      color: "text-green-400"
    },

    delivered: {
      text: "Entregado 🍽️",
      color: "text-zinc-400"
    }
  };

  return (
    <div
      className="min-h-screen bg-zinc-950 text-white p-6"
    >
      <div
        className="max-w-2xl mx-auto"
      >
        <h1
          className="text-4xl font-bold mb-6"
        >
          Pedido Mesa {order.table}
        </h1>

        <div
          className="bg-zinc-900 rounded-3xl p-6 border border-zinc-800"
        >
          <div className="text-center">
            <p className="text-zinc-400">
              Estado del pedido
            </p>

            <h2
              className={`text-4xl font-bold mt-3 ${statusConfig[order.status]?.color}`}
            >
              {
                statusConfig[order.status]
                  ?.text
              }
            </h2>
          </div>

          <div className="mt-10 space-y-3">
            {order.items?.map((item) => (
              <div
                key={item.productId}
                className="bg-zinc-800 rounded-2xl p-4 flex justify-between"
              >
                <p>
                  {item.quantity}x{" "}
                  {item.name}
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
            className="mt-8 border-t border-zinc-700 pt-6 flex justify-between text-2xl font-bold"
          >
            <span>Total</span>

            <span>
              S/ {order.total}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}

export default OrderPage;