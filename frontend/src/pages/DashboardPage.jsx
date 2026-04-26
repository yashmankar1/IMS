import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from "recharts";
import { useEffect, useState } from "react";
import apiClient from "../api/client";
import PageHeader from "../components/PageHeader";
import StatCard from "../components/StatCard";
import { formatCurrency } from "../utils/currency";

const chartColors = [
  "#0f766e",
  "#f59e0b",
  "#ef4444",
  "#3b82f6",
  "#22c55e",
  "#f97316",
];

const DashboardPage = () => {
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchSummary = async () => {
    setLoading(true);
    try {
      const response = await apiClient.get("/dashboard/summary");
      setSummary(response.data.data);
    } catch (apiError) {
      setError(
        apiError?.response?.data?.message || "Failed to load dashboard data.",
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSummary();
  }, []);

  if (error) {
    return <p className="error-text">{error}</p>;
  }

  if (loading || !summary) {
    return <p>Loading dashboard...</p>;
  }

  return (
    <section>
      <PageHeader
        title="Operations Dashboard"
        description="Live snapshot of stock health, valuation, and movement."
      />

      <div className="inline-actions">
        <button className="secondary-btn" onClick={fetchSummary}>
          Refresh Dashboard
        </button>
      </div>

      <div className="stats-grid">
        <StatCard
          label="Total Products"
          value={summary.totalProducts}
          hint="Active catalog units"
        />
        <StatCard
          label="Stock Units"
          value={summary.totalStockUnits}
          hint="Total items in warehouses"
        />
        <StatCard
          label="Low Stock Alerts"
          value={summary.lowStockCount}
          hint="Need immediate restock"
        />
        <StatCard
          label="Inventory Value"
          value={formatCurrency(summary.inventoryValue)}
          hint="Based on cost price"
        />
      </div>

      <div className="panel-grid">
        <article className="panel">
          <h3>Category Distribution</h3>
          <div className="chart-wrap">
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={summary.stockByCategory}
                  dataKey="value"
                  nameKey="name"
                  outerRadius={100}
                  label
                >
                  {summary.stockByCategory.map((entry, index) => (
                    <Cell
                      key={entry.name}
                      fill={chartColors[index % chartColors.length]}
                    />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>

            {summary.stockByCategory.length === 0 && (
              <p className="empty-state">
                No product categories available yet.
              </p>
            )}
          </div>
        </article>

        <article className="panel">
          <h3>Recent Transactions</h3>
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Type</th>
                  <th>Qty</th>
                  <th>Previous</th>
                  <th>New</th>
                </tr>
              </thead>
              <tbody>
                {summary.recentTransactions.length === 0 ? (
                  <tr>
                    <td colSpan="4" className="empty-state">
                      No transactions recorded yet.
                    </td>
                  </tr>
                ) : (
                  summary.recentTransactions.map((item) => (
                    <tr key={item._id}>
                      <td>{item.type}</td>
                      <td>{item.quantity}</td>
                      <td>{item.previousStock}</td>
                      <td>{item.newStock}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </article>
      </div>
    </section>
  );
};

export default DashboardPage;
