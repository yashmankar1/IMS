import { useEffect, useMemo, useState } from "react";
import apiClient from "../api/client";
import PageHeader from "../components/PageHeader";
import { formatCurrency } from "../utils/currency";

const initialForm = {
  sku: "",
  name: "",
  category: "",
  description: "",
  supplier: "",
  price: 0,
  costPrice: 0,
  quantityInStock: 0,
  reorderLevel: 10,
};

const ProductsPage = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [error, setError] = useState("");
  const [formData, setFormData] = useState(initialForm);

  const fetchProducts = async () => {
    setLoading(true);
    try {
      const response = await apiClient.get("/products", { params: { search } });
      setProducts(response.data.data.products);
    } catch (apiError) {
      setError(
        apiError?.response?.data?.message || "Failed to fetch products.",
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  const onChange = (event) => {
    setFormData((prev) => ({
      ...prev,
      [event.target.name]:
        event.target.type === "number"
          ? Number(event.target.value)
          : event.target.value,
    }));
  };

  const onAddProduct = async (event) => {
    event.preventDefault();
    setError("");

    try {
      await apiClient.post("/products", formData);
      setFormData(initialForm);
      fetchProducts();
    } catch (apiError) {
      setError(apiError?.response?.data?.message || "Failed to add product.");
    }
  };

  const onDelete = async (id) => {
    try {
      await apiClient.delete(`/products/${id}`);
      fetchProducts();
    } catch (apiError) {
      setError(
        apiError?.response?.data?.message || "Failed to delete product.",
      );
    }
  };

  const lowStockProducts = useMemo(
    () =>
      products.filter(
        (product) => product.quantityInStock <= product.reorderLevel,
      ),
    [products],
  );

  return (
    <section>
      <PageHeader
        title="Product Catalog"
        description="Track SKUs, supplier data, pricing, and safety stock limits."
      />

      <article className="panel form-panel">
        <h3>Add New Product</h3>
        <form className="form-grid" onSubmit={onAddProduct}>
          <input
            name="sku"
            value={formData.sku}
            onChange={onChange}
            placeholder="SKU"
            required
          />
          <input
            name="name"
            value={formData.name}
            onChange={onChange}
            placeholder="Product Name"
            required
          />
          <input
            name="category"
            value={formData.category}
            onChange={onChange}
            placeholder="Category"
            required
          />
          <input
            name="supplier"
            value={formData.supplier}
            onChange={onChange}
            placeholder="Supplier"
          />
          <input
            name="price"
            type="number"
            min="0"
            step="0.01"
            value={formData.price}
            onChange={onChange}
            required
          />
          <input
            name="costPrice"
            type="number"
            min="0"
            step="0.01"
            value={formData.costPrice}
            onChange={onChange}
            required
          />
          <input
            name="quantityInStock"
            type="number"
            min="0"
            value={formData.quantityInStock}
            onChange={onChange}
          />
          <input
            name="reorderLevel"
            type="number"
            min="0"
            value={formData.reorderLevel}
            onChange={onChange}
          />
          <textarea
            name="description"
            value={formData.description}
            onChange={onChange}
            placeholder="Description"
            rows="3"
          />
          <button type="submit" className="primary-btn">
            Save Product
          </button>
        </form>
      </article>

      <article className="panel">
        <div className="table-actions">
          <h3>All Products</h3>
          <input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search by name or SKU"
          />
          <button className="secondary-btn" onClick={fetchProducts}>
            Search
          </button>
        </div>

        {error && <p className="error-text">{error}</p>}

        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>SKU</th>
                <th>Name</th>
                <th>Category</th>
                <th>Stock</th>
                <th>Price</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan="6">Loading products...</td>
                </tr>
              ) : products.length === 0 ? (
                <tr>
                  <td colSpan="6" className="empty-state">
                    No products found. Add your first SKU above.
                  </td>
                </tr>
              ) : (
                products.map((product) => (
                  <tr key={product._id}>
                    <td>{product.sku}</td>
                    <td>{product.name}</td>
                    <td>{product.category}</td>
                    <td>{product.quantityInStock}</td>
                    <td>{formatCurrency(product.price)}</td>
                    <td>
                      <button
                        className="danger-btn"
                        onClick={() => onDelete(product._id)}
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </article>

      <article className="panel">
        <h3>Low Stock Alerts</h3>
        {lowStockProducts.length === 0 ? (
          <p>No low stock alerts right now.</p>
        ) : (
          <ul className="alerts-list">
            {lowStockProducts.map((product) => (
              <li key={product._id}>
                {product.name} ({product.sku}) has {product.quantityInStock}{" "}
                units left.
              </li>
            ))}
          </ul>
        )}
      </article>
    </section>
  );
};

export default ProductsPage;
