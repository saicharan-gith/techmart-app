import { useEffect, useState } from 'react';
import { Button } from '@fluentui/react-components';
import { Box24Regular, People24Regular, Receipt24Regular, Wallet24Regular, ArrowRight24Regular } from '@fluentui/react-icons';
import { CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { getDashboard } from '../api.js';
import { currency } from '../config.js';
import PageHeader from '../components/PageHeader.jsx';
import LoadingState from '../components/LoadingState.jsx';

function monthLabel(value) {
  const date = new Date(`${value}-01T00:00:00`);
  return date.toLocaleDateString('en-US', { month: 'short' });
}

export default function Dashboard() {
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  const today = new Intl.DateTimeFormat('en-US', { weekday: 'long', month: 'long', day: 'numeric' }).format(new Date()).toUpperCase();

  useEffect(() => {
    getDashboard().then(setData).catch((requestError) => setError(requestError.message));
  }, []);

  if (!data && !error) return <LoadingState label="Loading your store overview…" />;
  const stats = data?.stats;
  const cards = [
    { title: 'Total revenue', value: currency(stats?.revenue), change: 'Excludes pending orders', icon: Wallet24Regular, color: 'violet' },
    { title: 'Total orders', value: stats?.orders ?? 0, change: 'All-time orders', icon: Receipt24Regular, color: 'blue' },
    { title: 'Total customers', value: stats?.customers ?? 0, change: 'Registered customers', icon: People24Regular, color: 'green' },
    { title: 'Active products', value: stats?.products ?? 0, change: `${stats?.categories ?? 0} categories`, icon: Box24Regular, color: 'orange' }
  ];

  return (
    <>
      <PageHeader title="Dashboard" description="Here’s what’s happening with your store today." />
      {error && <div className="alert-error" role="alert">Couldn’t load dashboard: {error}</div>}
      {data && <>
        <div className="welcome-strip">
          <div><span className="welcome-kicker">{today}</span><h2>Your store, at a glance.</h2><p>Keep an eye on sales, fulfillment, and inventory — all in one place.</p></div>
          <div className="welcome-art" aria-hidden="true"><div className="art-orbit orbit-one" /><div className="art-orbit orbit-two" /><Box24Regular /></div>
        </div>
        <div className="stats-grid">
          {cards.map(({ title, value, change, icon: Icon, color }, index) => (
            <article className="stat-card panel" key={title}>
              <div className="stat-top"><span>{title}</span><div className={`stat-icon ${color}`}><Icon /></div></div>
              <div className="stat-value">{value}</div>
              <div className="stat-foot">{change}</div>
            </article>
          ))}
        </div>
        <div className="dashboard-grid">
          <article className="panel chart-panel">
            <div className="panel-heading"><div><h3>Revenue overview</h3><p>Monthly sales performance</p></div><span className="chart-legend"><i /> Revenue</span></div>
            <div className="chart-wrap">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={(data.monthlySales || []).map((item) => ({ ...item, label: monthLabel(item.month) }))} margin={{ top: 12, right: 12, bottom: 0, left: 0 }}>
                  <CartesianGrid stroke="#eef0f5" vertical={false} />
                  <XAxis dataKey="label" axisLine={false} tickLine={false} tick={{ fill: '#969bad', fontSize: 12 }} />
                  <YAxis axisLine={false} tickLine={false} tick={{ fill: '#969bad', fontSize: 12 }} tickFormatter={(value) => `$${value}`} width={58} />
                  <Tooltip formatter={(value) => currency(value)} contentStyle={{ border: '1px solid #eceef3', borderRadius: 10, boxShadow: '0 8px 24px #17204412' }} />
                  <Line type="monotone" dataKey="revenue" stroke="#5b5ce2" strokeWidth={3} dot={{ r: 4, fill: '#fff', strokeWidth: 2, stroke: '#5b5ce2' }} activeDot={{ r: 6 }} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </article>
          <article className="panel inventory-panel">
            <div className="panel-heading"><div><h3>Inventory attention</h3><p>Products running low</p></div><span className="attention-count">{data.lowStock?.length || 0}</span></div>
            <div className="inventory-list">
              {(data.lowStock || []).length === 0 ? <div className="empty-compact">All products are well stocked.</div> :
                data.lowStock.map((product) => (
                  <div className="inventory-item" key={product.id}>
                    <div className="product-placeholder"><Box24Regular /></div>
                    <div className="inventory-name"><strong>{product.name}</strong><span>{product.categoryName} · {product.sku}</span></div>
                    <span className={`stock-count ${product.stock <= 5 ? 'stock-critical' : ''}`}>{product.stock} left</span>
                  </div>
                ))}
            </div>
          </article>
        </div>
        <article className="panel recent-panel">
          <div className="panel-heading"><div><h3>Recent orders</h3><p>The latest orders from your customers</p></div><Button appearance="subtle" icon={<ArrowRight24Regular />} iconPosition="after" onClick={() => window.dispatchEvent(new CustomEvent('techmart:navigate', { detail: 'orders' }))}>View all</Button></div>
          <div className="table-scroll">
            <table className="data-table">
              <thead><tr><th>Order</th><th>Customer</th><th>Date</th><th>Total</th><th>Status</th></tr></thead>
              <tbody>{data.recentOrders?.map((order) => (
                <tr key={order.id}><td className="order-id">{order.orderNumber}</td><td>{order.customerName}</td><td>{order.orderDate}</td><td>{currency(order.totalAmount)}</td><td><span className={`status-pill status-${order.status.toLowerCase()}`}>{order.status}</span></td></tr>
              ))}</tbody>
            </table>
          </div>
        </article>
      </>}
    </>
  );
}
