import { useEffect, useState } from "react";
import apiClient from "../api/client";
import PageHeader from "../components/PageHeader";

const initialState = {
  productId: "",
  type: "IN",
  quantity: 1,
  reason: "",
};

const InventoryPage = () => {
  const [products, setProducts] = useState([]);
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [payload, setPayload] = useState(initialState);
  const [error, setError] = useState("");

  const fetchData = async () => {
    setLoading(true);
    try {
      const [productResponse, transactionResponse] = await Promise.all([
        apiClient.get("/products"),
        apiClient.get("/inventory/logs"),
      ]);
      setProducts(productResponse.data.data.products);
      setTransactions(transactionResponse.data.data.transactions);
    } catch (apiError) {
      setError(
        apiError?.response?.data?.message || "Unable to fetch inventory data.",
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const onChange = (event) => {
    setPayload((prev) => ({
      ...prev,
      [event.target.name]:
        event.target.name === "quantity"
          ? Number(event.target.value)
          : event.target.value,
    }));
  };

  const onAdjust = async (event) => {
    event.preventDefault();
    setError("");

    try {
      await apiClient.post("/inventory/adjust", payload);
      setPayload(initialState);
      fetchData();
    } catch (apiError) {
      setError(apiError?.response?.data?.message || "Stock update failed.");
    }
  };

  return (
    <section>
      <PageHeader
        title="Inventory Movement"
        description="Apply inbound, outbound, and adjustment transactions with audit logs."
      />

      <article className="panel form-panel">
        <h3>Adjust Stock</h3>
        <form className="form-grid" onSubmit={onAdjust}>
          <select
            name="productId"
            value={payload.productId}
            onChange={onChange}
            required
          >
            <option value="">Select Product</option>
            {products.map((product) => (
              <option key={product._id} value={product._id}>
                {product.name} ({product.sku})
              </option>
            ))}
          </select>

          <select name="type" value={payload.type} onChange={onChange}>
            <option value="IN">IN</option>
            <option value="OUT">OUT</option>
            <option value="ADJUSTMENT">ADJUSTMENT</option>
          </select>

          <input
            name="quantity"
            type="number"
            min="1"
            value={payload.quantity}
            onChange={onChange}
            required
          />
          <input
            name="reason"
            value={payload.reason}
            onChange={onChange}
            placeholder="Reason"
          />

          <button type="submit" className="primary-btn">
            Apply Update
          </button>
        </form>
        {error && <p className="error-text">{error}</p>}
      </article>

      <article className="panel">
        <h3>Transaction Logs</h3>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Date</th>
                <th>Product</th>
                <th>Type</th>
                <th>Qty</th>
                <th>Previous</th>
                <th>New</th>
                <th>By</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan="7">Loading transactions...</td>
                </tr>
              ) : transactions.length === 0 ? (
                <tr>
                  <td colSpan="7" className="empty-state">
                    No inventory movement yet. Submit your first stock update.
                  </td>
                </tr>
              ) : (
                transactions.map((item) => (
                  <tr key={item._id}>
                    <td>{new Date(item.createdAt).toLocaleDateString()}</td>
                    <td>{item.product?.name || "Unknown"}</td>
                    <td>{item.type}</td>
                    <td>{item.quantity}</td>
                    <td>{item.previousStock}</td>
                    <td>{item.newStock}</td>
                    <td>{item.user?.name || "Unknown"}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </article>
    </section>
  );
};

export default InventoryPage;
