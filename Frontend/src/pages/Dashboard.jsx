import React, { useState, useEffect } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import {
  Search,
  Bell,
  Plus,
  ArrowUpRight,
  ArrowDownRight,
  Target,
  Wallet,
  ChevronRight,
  TrendingUp,
  AlertTriangle
} from 'lucide-react';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell
} from 'recharts';
import Sidebar from '../components/Sidebar';
import { getDashboardSummary } from '../services/dashboardService';
import { getRecentTransactions } from '../services/transactionService';
import { mockUser } from '../data/mockUser';
import { getStoredUser } from '../services/userService';
import { mockDashboardData } from '../data/mockDashboardData';
import { formatCurrency } from '../utils/formatCurrency';
import { getTimeGreeting, getFullFormattedDate } from '../utils/formatDate';
import './Dashboard.css';
import { getTransactions } from '../services/transactionService';
import { getBudgetForMonth } from '../services/budgetService';

const LineTooltip = ({ active, payload, label }) => {
  if (!active || !payload || !payload.length) return null;
  return (
    <div className="chart-tooltip">
      <p className="tooltip-label">{label}</p>
      {payload.map((p, i) => (
        <p key={i} style={{ color: p.color }} className="tooltip-value">
          {p.name === 'income' ? 'Income' : 'Expenses'}: {formatCurrency(p.value)}
        </p>
      ))}
    </div>
  );
};

const Dashboard = () => {
  const navigate = useNavigate();
  const currentUser = getStoredUser();
  const [dashboardData, setDashboardData] = useState(mockDashboardData);
  const [transactions, setTransactions] = useState([]);

  useEffect(() => {
    let isMounted = true;

    // Fetch dashboard overview metrics from service layer
    getDashboardSummary().then((data) => {
      if (isMounted && data) {
        setDashboardData(data);
      }
    });

    // Fetch recent transactions from shared transaction service
    getRecentTransactions(7).then((txs) => {
      if (isMounted && txs) {
        setTransactions(txs);
      }
    });

    return () => {
      isMounted = false;
    };
  }, []);

  const { summary, lineChartData, budgetOverview, pendingSplits } = dashboardData;
  const pieData = dashboardData.pieData || dashboardData.categorySpending || [];

  const pct = budgetOverview.totalBudget > 0
    ? Math.min(Math.round((budgetOverview.totalSpent / budgetOverview.totalBudget) * 100), 100)
    : 0;
  const remaining = budgetOverview.totalBudget - budgetOverview.totalSpent;

  return (
    <div className="dashboard-layout">
      <Sidebar />

      <main className="dashboard-main">
        {/* Header */}
        <header className="dashboard-header">
          <div className="header-greeting">
            <h1>{getTimeGreeting()}, {currentUser.name} 👋</h1>
            <p>{getFullFormattedDate()}</p>
          </div>
          <div className="header-actions">
            <div className="search-bar">
              <Search size={16} className="search-icon" />
              <input type="text" placeholder="Search transactions…" />
            </div>
            <button className="notification-btn" aria-label="Notifications">
              <Bell size={18} />
              <span className="badge" />
            </button>
            <button className="btn btn-primary add-btn" onClick={() => navigate('/expenses')}>
              <Plus size={16} />
              Add Expense
            </button>
          </div>
        </header>

        <div className="dashboard-content">

          {/* Summary Cards */}
          <section className="summary-cards">
            <div className="card summary-card">
              <div className="summary-icon balance-icon"><Wallet size={18} /></div>
              <p className="summary-title">Total Balance</p>
              <h2 className="summary-amount">{formatCurrency(summary.totalBalance)}</h2>
              <p className="summary-meta">
                <span className="badge-up"><ArrowUpRight size={12} /> {summary.balanceChange}</span> {summary.balancePeriod || 'vs last month'}
              </p>
            </div>
            <div className="card summary-card">
              <div className="summary-icon income-icon"><ArrowUpRight size={18} /></div>
              <p className="summary-title">Monthly Income</p>
              <h2 className="summary-amount">{formatCurrency(summary.monthlyIncome)}</h2>
              <p className="summary-meta">
                <span className="badge-up"><TrendingUp size={12} /> {summary.incomeChange}</span> {summary.incomePeriod || 'vs last month'}
              </p>
            </div>
            <div className="card summary-card">
              <div className="summary-icon expense-icon"><ArrowDownRight size={18} /></div>
              <p className="summary-title">Monthly Expenses</p>
              <h2 className="summary-amount">{formatCurrency(summary.monthlyExpenses)}</h2>
              <p className="summary-meta">
                <span className="badge-down"><ArrowUpRight size={12} /> {summary.expenseChange}</span> {summary.expensePeriod || 'vs last month'}
              </p>
            </div>
            <div className="card summary-card">
              <div className="summary-icon savings-icon"><Target size={18} /></div>
              <p className="summary-title">Savings This Month</p>
              <h2 className="summary-amount">{formatCurrency(summary.savingsThisMonth)}</h2>
              <p className="summary-meta">
                <span className="badge-up"><ArrowUpRight size={12} /> {summary.savingsRate}</span> {summary.savingsSubtext || 'of income saved'}
              </p>
            </div>
          </section>

          {/* Monthly Spending — full width */}
          <div className="card spending-card">
            <div className="spending-header">
              <div className="spending-left">
                <p className="spending-label">MONTHLY SPENDING</p>
                <h2 className="spending-amount">{formatCurrency(budgetOverview.totalSpent)}</h2>
                <p className="spending-sub">
                  <strong>{pct}%</strong> of {formatCurrency(budgetOverview.totalBudget)} budget used · {budgetOverview.daysLeft || 9} days left
                </p>
              </div>
              <div className="spending-right">
                <p className="spending-label">REMAINING</p>
                <p className="spending-remaining">{formatCurrency(remaining)}</p>
                <NavLink to="/budget" className="view-link">
                  View Budget <ChevronRight size={13} />
                </NavLink>
              </div>
            </div>
            <div className="spending-bar-bg">
              <div className="spending-bar-fill" style={{ width: `${pct}%` }} />
            </div>
          </div>

          {/* Two-column grid */}
          <div className="dashboard-grid">

            {/* ── Left Column ── */}
            <div className="grid-left">

              {/* Income vs Expenses */}
              <div className="card chart-card">
                <div className="card-header">
                  <h3 className="card-title">Income vs Expenses</h3>
                  <NavLink to="/analytics" className="view-link">
                    View Analytics <ChevronRight size={13} />
                  </NavLink>
                </div>
                <ResponsiveContainer width="100%" height={240}>
                  <LineChart data={lineChartData} margin={{ top: 8, right: 8, left: -20, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E5E7EB" />
                    <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: '#6B7280', fontSize: 12 }} />
                    <YAxis axisLine={false} tickLine={false} tick={{ fill: '#6B7280', fontSize: 12 }} tickFormatter={v => `₹${v / 1000}k`} />
                    <Tooltip content={<LineTooltip />} />
                    <Line type="monotone" dataKey="income" name="income" stroke="#10B981" strokeWidth={2.5} dot={{ r: 3 }} activeDot={{ r: 5 }} />
                    <Line type="monotone" dataKey="expense" name="expense" stroke="#6B46FF" strokeWidth={2.5} dot={{ r: 3 }} activeDot={{ r: 5 }} />
                  </LineChart>
                </ResponsiveContainer>
                <div className="chart-legend">
                  <span className="legend-dot" style={{ background: '#10B981' }} />Income
                  <span className="legend-dot legend-dot--right" style={{ background: '#6B46FF' }} />Expenses
                </div>
              </div>

              {/* Recent Transactions */}
              <div className="card tx-card">
                <div className="card-header">
                  <h3 className="card-title">Recent Transactions</h3>
                  <NavLink to="/expenses" className="view-link">
                    View all <ChevronRight size={13} />
                  </NavLink>
                </div>
                <div className="tx-list">
                  {transactions.map(tx => (
                    <div key={tx.id} className="tx-item">
                      <div className="tx-left">
                        <div className="tx-icon-bg">
                          <tx.Icon size={18} className={tx.iconClass} />
                        </div>
                        <div className="tx-details">
                          <h4 className="tx-name">{tx.title || tx.name}</h4>
                          <p className="tx-category">
                            {tx.description || tx.desc || tx.category}
                            {(tx.paymentMethod || tx.method) && <span className="tx-method">{tx.paymentMethod || tx.method}</span>}
                          </p>
                        </div>
                      </div>
                      <div className="tx-right">
                        <p className={`tx-amount ${tx.type === 'income' ? 'text-success' : 'text-danger'}`}>
                          {tx.type === 'income' ? '+' : '−'}{formatCurrency(tx.amount)}
                        </p>
                        <p className="tx-date">{tx.date}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

            </div>{/* /grid-left */}

            {/* ── Right Column ── */}
            <div className="grid-right">

              {/* Top Categories */}
              <div className="card categories-card">
                <div className="card-header">
                  <h3 className="card-title">Top Categories</h3>
                  <NavLink to="/analytics" className="view-link">
                    View <ChevronRight size={13} />
                  </NavLink>
                </div>
                <div className="pie-wrapper">
                  <ResponsiveContainer width="100%" height={170}>
                    <PieChart>
                      <Pie data={pieData} innerRadius={50} outerRadius={70} paddingAngle={4} dataKey="value" stroke="none">
                        {pieData.map((entry, i) => <Cell key={i} fill={entry.color} />)}
                      </Pie>
                      <Tooltip formatter={v => formatCurrency(v)} />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
                <div className="category-list">
                  {pieData.map((entry, i) => (
                    <div key={i} className="category-row">
                      <div className="category-left">
                        <span className="category-dot" style={{ background: entry.color }} />
                        <span className="category-name">{entry.name}</span>
                      </div>
                      <span className="category-amount">{formatCurrency(entry.value)}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Budget Summary — compact */}
              <div className="card budget-summary-card">
                <div className="card-header">
                  <h3 className="card-title">Budget Summary</h3>
                  <NavLink to="/budget" className="view-link">
                    View Budget <ChevronRight size={13} />
                  </NavLink>
                </div>
                <div className="budget-kpi-row">
                  <div className="budget-kpi">
                    <p className="kpi-label">SPENT</p>
                    <p className="kpi-value text-danger">{formatCurrency(budgetOverview.totalSpent)}</p>
                  </div>
                  <div className="budget-kpi">
                    <p className="kpi-label">BUDGET</p>
                    <p className="kpi-value">{formatCurrency(budgetOverview.totalBudget)}</p>
                  </div>
                  <div className="budget-kpi">
                    <p className="kpi-label">LEFT</p>
                    <p className="kpi-value text-primary">{formatCurrency(remaining)}</p>
                  </div>
                </div>
                <div className="spending-bar-bg" style={{ marginBottom: 20 }}>
                  <div className="spending-bar-fill" style={{ width: `${pct}%` }} />
                </div>
                <div className="budget-cat-list">
                  {budgetOverview.categories.map((cat, i) => {
                    const catPct = Math.min(Math.round((cat.spent / cat.total) * 100), 100);
                    return (
                      <div key={i} className="budget-cat-item">
                        <div className="budget-cat-header">
                          <span className="budget-cat-name">
                            {cat.warning && <AlertTriangle size={11} className="warn-icon" />}
                            {cat.name}
                          </span>
                          <span className={`budget-cat-amounts ${cat.warning ? 'text-danger' : 'text-muted'}`}>
                            {formatCurrency(cat.spent)} / {formatCurrency(cat.total)}
                          </span>
                        </div>
                        <div className="mini-bar-bg">
                          <div className="mini-bar-fill" style={{ width: `${catPct}%`, background: cat.color }} />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Pending Splits */}
              <div className="card splits-card">
                <div className="card-header">
                  <h3 className="card-title">Pending Splits</h3>
                  <NavLink to="/splits" className="view-link">
                    View all <ChevronRight size={13} />
                  </NavLink>
                </div>
                <div className="splits-list">
                  {pendingSplits.map(split => (
                    <div key={split.id} className="split-item">
                      <div className="split-left">
                        <div className="split-avatar" style={{ background: split.color }}>
                          {split.avatar}
                        </div>
                        <div className="split-details">
                          <p className="split-name">{split.name}</p>
                          <p className="split-desc">{split.desc} · {split.date}</p>
                        </div>
                      </div>
                      <div className="split-right">
                        <span className="split-amount text-primary">{formatCurrency(split.amount)}</span>
                        <button className="remind-btn">Remind</button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

            </div>{/* /grid-right */}
          </div>{/* /dashboard-grid */}
        </div>{/* /dashboard-content */}
      </main>
    </div>
  );
};

export default Dashboard;
