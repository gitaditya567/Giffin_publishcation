"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useApp } from "../../context/AppContext";
import { formatPrice } from "../../lib/format";
import { FORMAT_NAMES } from "../../lib/books";
import { FileText, ShoppingBag, Loader2, ExternalLink } from "lucide-react";

export default function Dashboard() {
  const { user, token, loading: accountLoading, getMySubmissions, getOrders } = useApp();
  const router = useRouter();

  const [activeTab, setActiveTab] = useState("submissions"); // 'submissions', 'orders'
  const [submissions, setSubmissions] = useState([]);
  const [orders, setOrders] = useState([]);
  
  const [loading, setLoading] = useState(true);

  const loadDashboardData = async () => {
    if (!token) return;
    setLoading(true);
    try {
      setSubmissions(await getMySubmissions());
      setOrders(await getOrders());
    } catch (err) {
      console.error("Error loading dashboard data:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (accountLoading) return;
    if (!token) {
      router.push("/login");
      return;
    }
    if (user?.role === "admin") {
      router.replace("/admin");
      return;
    }
    loadDashboardData();
  }, [accountLoading, token, user]);

  if (!user || user.role === "admin") {
    return (
      <div style={{ display: "flex", justifyContent: "center", alignItems: "center", height: "400px" }}>
        <Loader2 className="animate-spin" size={40} style={{ color: "var(--primary-color)" }} />
      </div>
    );
  }

  return (
    <div className="container">
      {/* Welcome Banner */}
      <div 
        style={{
          background: "radial-gradient(420px 160px at 100% 0%, rgba(193, 39, 45, 0.09), transparent 70%), linear-gradient(150deg, var(--accent-soft), #fff 65%)",
          border: "1px solid var(--border-color)",
          color: "var(--ink)",
          padding: "30px 40px",
          borderRadius: "var(--radius-md)",
          boxShadow: "var(--box-shadow)",
          marginBottom: "40px",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          flexWrap: "wrap",
          gap: "20px"
        }}
      >
        <div>
          <h1 style={{ fontSize: "28px", fontWeight: 800 }}>Welcome, {user.name}</h1>
          <p style={{ color: "var(--text-light)", fontSize: "14px", marginTop: "5px" }}>
            Role: <strong style={{ textTransform: "capitalize", color: "var(--primary-color)" }}>{user.role}</strong> | Portal ID: {user.id}
          </p>
        </div>
        <div style={{ display: "flex", gap: "10px" }}>
          {user.role !== "user" && (
            <button onClick={() => router.push("/publish-chapter")} className="btn btn-primary" style={{ padding: "10px 20px" }}>
              Submit Chapter
            </button>
          )}
        </div>
      </div>

      {/* Dashboard Sub-tabs */}
      <div 
        style={{ 
          display: "flex", 
          borderBottom: "2px solid var(--border-color)", 
          marginBottom: "30px",
          gap: "10px" 
        }}
      >
        <button
          onClick={() => setActiveTab("submissions")}
          style={{
            background: "none",
            border: "none",
            borderBottom: activeTab === "submissions" ? "3px solid var(--primary-color)" : "3px solid transparent",
            color: activeTab === "submissions" ? "var(--primary-color)" : "var(--text-light)",
            padding: "12px 20px",
            fontSize: "15px",
            fontWeight: "bold",
            cursor: "pointer",
            display: "flex",
            alignItems: "center",
            gap: "8px"
          }}
        >
          <FileText size={18} /> Submissions
        </button>
        <button
          onClick={() => setActiveTab("orders")}
          style={{
            background: "none",
            border: "none",
            borderBottom: activeTab === "orders" ? "3px solid var(--primary-color)" : "3px solid transparent",
            color: activeTab === "orders" ? "var(--primary-color)" : "var(--text-light)",
            padding: "12px 20px",
            fontSize: "15px",
            fontWeight: "bold",
            cursor: "pointer",
            display: "flex",
            alignItems: "center",
            gap: "8px"
          }}
        >
          <ShoppingBag size={18} /> Bookstore Orders
        </button>

      </div>

      {loading ? (
        <div style={{ display: "flex", justifyContent: "center", padding: "80px 0" }}>
          <Loader2 className="animate-spin" size={40} style={{ color: "var(--primary-color)" }} />
        </div>
      ) : (
        <>
          {/* Submissions Tab */}
          {activeTab === "submissions" && (
            <div>
              {submissions.length === 0 ? (
                <div className="card-glass" style={{ background: "white", textAlign: "center", padding: "60px 20px" }}>
                  <FileText size={48} style={{ color: "var(--text-light)", marginBottom: "15px" }} />
                  <h3>No Submissions Found</h3>
                  <p style={{ color: "var(--text-light)", marginTop: "8px" }}>
                    You have not submitted any manuscripts or chapters.
                  </p>
                </div>
              ) : (
                <div className="table-responsive">
                  <table className="table">
                    <thead>
                      <tr>
                        <th>Title / Format</th>
                        <th>Authors</th>
                        <th>Target Pub</th>
                        <th>Status</th>
                        <th>File / Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {submissions.map((sub) => (
                        <tr key={sub._id}>
                          <td>
                            <div style={{ fontWeight: "bold" }}>{sub.title}</div>
                            <div style={{ fontSize: "11px", color: "var(--text-light)", textTransform: "uppercase", marginTop: "2px" }}>
                              {sub.type} &bull; {new Date(sub.createdAt).toLocaleDateString()}
                            </div>
                          </td>
                          <td>{sub.authors}</td>
                          <td>{sub.targetPublication}</td>
                          <td>
                            <span className={`status-badge ${sub.status}`}>
                              {sub.status.replace("-", " ")}
                            </span>
                            {sub.adminComments && (
                              <div style={{ fontSize: "12px", color: "var(--text-light)", marginTop: "5px", fontStyle: "italic" }}>
                                Note: {sub.adminComments}
                              </div>
                            )}
                          </td>
                          <td>
                            <div style={{ display: "flex", gap: "10px", alignItems: "center" }}>
                              <a 
                                href={`${process.env.NEXT_PUBLIC_BACKEND_URL || ""}${sub.fileUrl}`} 
                                target="_blank" 
                                className="btn btn-outline" 
                                style={{ padding: "6px 12px", fontSize: "12px", display: "inline-flex", gap: "4px" }}
                              >
                                <ExternalLink size={12} /> View File
                              </a>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

          {/* Orders Tab */}
          {activeTab === "orders" && (
            <div>
              {orders.length === 0 ? (
                <div className="card-glass" style={{ background: "white", textAlign: "center", padding: "60px 20px" }}>
                  <ShoppingBag size={48} style={{ color: "var(--text-light)", marginBottom: "15px" }} />
                  <h3>No Orders Found</h3>
                  <p style={{ color: "var(--text-light)", marginTop: "8px" }}>
                    Your purchase history is empty.
                  </p>
                </div>
              ) : (
                <div className="table-responsive">
                  <table className="table">
                    <thead>
                      <tr>
                        <th>Order ID / Date</th>
                        <th>Items</th>
                        <th>Total Amount</th>
                        <th>Payment Status</th>
                        <th>Delivery Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {orders.map((order) => (
                        <tr key={order._id}>
                          <td>
                            <div style={{ fontWeight: "bold", fontSize: "13px" }}>#{order._id}</div>
                            <div style={{ fontSize: "11px", color: "var(--text-light)", marginTop: "2px" }}>
                              {new Date(order.createdAt).toLocaleString()}
                            </div>
                          </td>
                          <td>
                            <ul style={{ paddingLeft: "15px", margin: 0, fontSize: "13px" }}>
                              {order.items.map((it, idx) => (
                                <li key={idx}>
                                  {it.book?.title} ({FORMAT_NAMES[it.format || it.book?.type] || "Book"}) x {it.quantity}
                                </li>
                              ))}
                            </ul>
                          </td>
                          <td style={{ fontWeight: "bold" }}>{formatPrice(order.totalAmount)}</td>
                          <td>
                            <span className="status-badge accepted" style={{ fontSize: "10px", padding: "4px 8px" }}>
                              {order.paymentStatus}
                            </span>
                          </td>
                          <td>
                            <span 
                              className="status-badge" 
                              style={{ 
                                fontSize: "10px", 
                                padding: "4px 8px",
                                backgroundColor: order.orderStatus === "delivered" ? "#d1fae5" : "#fef3c7",
                                color: order.orderStatus === "delivered" ? "#059669" : "#d97706"
                              }}
                            >
                              {order.orderStatus}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

        </>
      )}
    </div>
  );
}
