// src/pages/Cart.jsx
import { useState } from "react";
import dayjs from "dayjs";
import "dayjs/locale/id";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { useCart } from "../context/CartContext";

dayjs.locale("id");

const checkoutSchema = z.object({
  name: z.string().trim().min(3, "Nama minimal 3 karakter."),
  address: z.string().trim().min(10, "Alamat minimal 10 karakter."),
  phone: z
    .string()
    .trim()
    .regex(/^(?:\+62|62|0)[0-9\s-]{8,13}$/, "Nomor telepon tidak valid."),
});

const cardStyle = {
  background: "#ffffff",
  borderRadius: "16px",
  boxShadow: "0 10px 30px rgba(15, 23, 42, 0.08)",
  padding: "1.5rem",
  marginTop: "1.5rem",
};

const inputStyle = {
  width: "100%",
  padding: "0.8rem 1rem",
  borderRadius: "10px",
  border: "1px solid #d0d7de",
  fontSize: "1rem",
  boxSizing: "border-box",
};

export default function Cart() {
  const { items, totalPrice, removeItem, clearCart, updateQuantity } =
    useCart();
  const [latestOrder, setLatestOrder] = useState(null);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(checkoutSchema),
    defaultValues: {
      name: "",
      address: "",
      phone: "",
    },
  });

  const handleCheckout = (customerData) => {
    const orderSnapshot = {
      ...customerData,
      items: items.map((item) => ({ ...item })),
      totalPrice,
      orderedAt: new Date().toISOString(),
    };

    setLatestOrder(orderSnapshot);
    clearCart();
    reset();
  };

  return (
    <div style={{ padding: "2rem", maxWidth: "900px", margin: "0 auto" }}>
      <h2>Keranjang Belanja</h2>

      {latestOrder ? (
        <div
          style={{
            ...cardStyle,
            background: "linear-gradient(135deg, #ecfdf5 0%, #f0fdf4 100%)",
            textAlign: "left",
          }}
        >
          <p
            style={{
              color: "#166534",
              fontWeight: "bold",
              marginBottom: "0.5rem",
            }}
          >
            Order berhasil dibuat
          </p>
          <h3 style={{ margin: "0 0 0.5rem", color: "#14532d" }}>
            Ringkasan Order Terakhir
          </h3>
          <p style={{ color: "#166534", marginBottom: "1rem" }}>
            Tanggal order:{" "}
            {dayjs(latestOrder.orderedAt).format("DD MMMM YYYY, HH:mm")}
          </p>
          <p style={{ marginBottom: "0.5rem" }}>
            <strong>Nama:</strong> {latestOrder.name}
          </p>
          <p style={{ marginBottom: "0.5rem" }}>
            <strong>Alamat:</strong> {latestOrder.address}
          </p>
          <p style={{ marginBottom: "1rem" }}>
            <strong>Telepon:</strong> {latestOrder.phone}
          </p>
          {latestOrder.items.map((item) => (
            <div
              key={item.id}
              style={{
                display: "flex",
                justifyContent: "space-between",
                gap: "1rem",
                padding: "0.75rem 0",
                borderTop: "1px solid rgba(22, 101, 52, 0.15)",
              }}
            >
              <span>
                {item.title} x {item.quantity}
              </span>
              <strong>${(item.price * item.quantity).toFixed(2)}</strong>
            </div>
          ))}
          <p style={{ marginTop: "1rem", fontSize: "1.1rem" }}>
            <strong>Total Order:</strong> ${latestOrder.totalPrice.toFixed(2)}
          </p>
        </div>
      ) : null}

      {items.length === 0 ? (
        <div style={{ textAlign: "center", padding: "3rem 1rem" }}>
          <h2>Keranjang Kosong</h2>
          <p>Belum ada produk di keranjang Anda.</p>
        </div>
      ) : (
        <>
          {items.map((item) => (
            <div
              key={item.id}
              style={{
                display: "flex",
                alignItems: "center",
                gap: "1rem",
                padding: "1rem",
                borderBottom: "1px solid #eee",
                textAlign: "left",
              }}
            >
              <img
                src={item.image}
                alt={item.title}
                style={{ width: "60px", height: "60px", objectFit: "contain" }}
              />
              <div style={{ flex: 1 }}>
                <h4 style={{ margin: "0 0 0.25rem" }}>{item.title}</h4>
                <p style={{ margin: 0, color: "#666" }}>
                  ${item.price.toFixed(2)} x {item.quantity}
                </p>
              </div>
              <div
                style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}
              >
                <button
                  type="button"
                  onClick={() => updateQuantity(item.id, -1)}
                >
                  -
                </button>
                <span>{item.quantity}</span>
                <button
                  type="button"
                  onClick={() => updateQuantity(item.id, 1)}
                >
                  +
                </button>
              </div>
              <p style={{ fontWeight: "bold" }}>
                ${(item.price * item.quantity).toFixed(2)}
              </p>
              <button
                type="button"
                onClick={() => removeItem(item.id)}
                style={{
                  background: "#e74c3c",
                  color: "white",
                  border: "none",
                  padding: "0.5rem",
                  borderRadius: "4px",
                  cursor: "pointer",
                }}
              >
                Hapus
              </button>
            </div>
          ))}

          <div style={{ ...cardStyle, textAlign: "left" }}>
            <h3 style={{ marginTop: 0 }}>Checkout</h3>
            <p style={{ marginBottom: "1rem", color: "#475569" }}>
              Isi data checkout untuk membuat order baru.
            </p>

            <form onSubmit={handleSubmit(handleCheckout)}>
              <div style={{ marginBottom: "1rem" }}>
                <label
                  htmlFor="name"
                  style={{ display: "block", marginBottom: "0.5rem" }}
                >
                  Nama
                </label>
                <input
                  id="name"
                  type="text"
                  placeholder="Nama lengkap"
                  style={inputStyle}
                  {...register("name")}
                />
                {errors.name ? (
                  <p style={{ color: "#dc2626", marginTop: "0.5rem" }}>
                    {errors.name.message}
                  </p>
                ) : null}
              </div>

              <div style={{ marginBottom: "1rem" }}>
                <label
                  htmlFor="address"
                  style={{ display: "block", marginBottom: "0.5rem" }}
                >
                  Alamat
                </label>
                <textarea
                  id="address"
                  rows="4"
                  placeholder="Masukkan alamat lengkap"
                  style={{ ...inputStyle, resize: "vertical" }}
                  {...register("address")}
                />
                {errors.address ? (
                  <p style={{ color: "#dc2626", marginTop: "0.5rem" }}>
                    {errors.address.message}
                  </p>
                ) : null}
              </div>

              <div style={{ marginBottom: "1.5rem" }}>
                <label
                  htmlFor="phone"
                  style={{ display: "block", marginBottom: "0.5rem" }}
                >
                  Nomor Telepon
                </label>
                <input
                  id="phone"
                  type="tel"
                  placeholder="08xxxxxxxxxx"
                  style={inputStyle}
                  {...register("phone")}
                />
                {errors.phone ? (
                  <p style={{ color: "#dc2626", marginTop: "0.5rem" }}>
                    {errors.phone.message}
                  </p>
                ) : null}
              </div>

              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  gap: "1rem",
                  flexWrap: "wrap",
                }}
              >
                <h3 style={{ margin: 0 }}>Total: ${totalPrice.toFixed(2)}</h3>
                <div
                  style={{ display: "flex", gap: "0.75rem", flexWrap: "wrap" }}
                >
                  <button
                    type="button"
                    onClick={clearCart}
                    style={{
                      padding: "0.75rem 1.5rem",
                      background: "#e2e8f0",
                      color: "#0f172a",
                      border: "none",
                      borderRadius: "8px",
                      cursor: "pointer",
                    }}
                  >
                    Kosongkan Keranjang
                  </button>
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    style={{
                      padding: "0.75rem 1.5rem",
                      background: "#16a34a",
                      color: "white",
                      border: "none",
                      borderRadius: "8px",
                      fontSize: "1rem",
                      cursor: "pointer",
                    }}
                  >
                    Buat Order
                  </button>
                </div>
              </div>
            </form>
          </div>
        </>
      )}
    </div>
  );
}
