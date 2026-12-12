import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  Search,
  Bell,
  Receipt,
  TrendingUp,
  Sparkles,
  Clock,
  ChevronRight
} from 'lucide-react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip
} from 'recharts';
import Sidebar from '../components/Sidebar';
import { getAnalyticsData, normalizeAnalyticsData } from '../services/analyticsService';
import { mockUser } from '../data/mockUser';
import { ANALYTICS_DATE_RANGES } from '../data/mockAnalyticsData';
import { mockAnalyticsData } from '../data/mockAnalyticsData';
import { formatCurrency } from '../utils/formatCurrency';
import './Analytics.css';

const LineChartTooltip = ({ active, payload, label }) => {
  if (!active || !payload || !payload.length) return null;
  return (
    <div className="analytics-tooltip">
      <p className="tooltip-label">{label}</p>
      <p className="tooltip-value" style={{ color: '#6B46FF' }}>
        Spending: {formatCurrency(payload[0].value)}
      </p>
    </div>
  );
};

const BarChartTooltip = ({ active, payload, label }) => {
  if (!active || !payload || !payload.length) return null;
  return (
    <div className="analytics-tooltip">
      <p className="tooltip-label">{label}</p>
      {payload.map((p, i) => (
        <p key={i} className="tooltip-value" style={{ color: p.color || (p.dataKey === 'income' ? '#6B46FF' : '#94A3B8') }}>
          {p.name}: {formatCurrency(p.value)}
        </p>
      ))}
    </div>
  );
};

const Analytics = () => {
  const [selectedRange, setSelectedRange] = useState('This Month');
  const [analytics, setAnalytics] = useState(() =>
    normalizeAnalyticsData({
      totalIncome: 0,
      totalSpent: 0,
      spendingByCategory: [],
      spendingOverTime: [],
      incomeVsExpenses: [],
      highestExpenses: [],
      periodTitle: 'This Month',
      subtitle: 'Your spending activity',
      spentSubtext: '',
      spentTrend: 'neutral',
      incomeSubtext: '',
      savingsSubtext: '',
      dailySubtext: ''
    }, 'This Month')
  );

  useEffect(() => {
    let isMounted = true;
    getAnalyticsData(selectedRange).then((data) => {
      if (isMounted && data) {
        setAnalytics(data);
      }
    });
    return () => {
      isMounted = false;
    };
  }, [selectedRange]);

  const {
    periodTitle,
    subtitle,
    totalSpent,
    spentSubtext,
    spentTrend,
    totalIncome,
    incomeSubtext,
    netSavings,
    savingsSubtext,
    dailyAverage,
    dailySubtext,
    spendingOverTime,
    spendingByCategory,
    incomeVsExpenses,
    highestExpenses,
  } = analytics;

  return (
    <div className="analytics-layout">
      <Sidebar user={mockUser} />

      <main className="analytics-main">
        {/* Header */}
        <header className="analytics-header">
          <div className="header-titles">
            <h1>Analytics</h1>
            <p>Understand your spending habits and financial trends.</p>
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
          </div>
        </header>

        <div className="analytics-content">
          {/* Top Filter Bar */}
          <div className="analytics-filter-row">
            <div className="filter-overview-info">
              <span className="overview-label">FINANCIAL OVERVIEW</span>
              <h2 className="overview-period">{periodTitle}</h2>
            </div>

            <div className="date-range-pills" role="tablist" aria-label="Date range selector">
              {ANALYTICS_DATE_RANGES.map((range) => {
                const isActive = selectedRange === range;
                return (
                  <button
                    key={range}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    className={`date-pill ${isActive ? 'active' : ''}`}
                    onClick={() => setSelectedRange(range)}
                  >
                    {range}
                  </button>
                );
              })}
            </div>
          </div>

          {/* 4 KPI Summary Cards */}
          <section className="analytics-kpi-grid">
            {/* Total Spent */}
            <div className="card kpi-card">
              <div className="kpi-card-header">
                <span className="kpi-card-title">Total Spent</span>
                <div className="kpi-icon-wrap icon-spent">
                  <Receipt size={18} />
                </div>
              </div>
              <h2 className="kpi-amount">{formatCurrency(totalSpent)}</h2>
              <p className={`kpi-subtext ${spentTrend === 'positive' ? 'trend-positive' : ''}`}>
                {spentSubtext}
              </p>
            </div>

            {/* Total Income */}
            <div className="card kpi-card">
              <div className="kpi-card-header">
                <span className="kpi-card-title">Total Income</span>
                <div className="kpi-icon-wrap icon-income">
                  <TrendingUp size={18} />
                </div>
              </div>
              <h2 className="kpi-amount">{formatCurrency(totalIncome)}</h2>
              <p className="kpi-subtext text-muted">{incomeSubtext}</p>
            </div>

            {/* Net Savings */}
            <div className="card kpi-card">
              <div className="kpi-card-header">
                <span className="kpi-card-title">Net Savings</span>
                <div className="kpi-icon-wrap icon-savings">
                  <Sparkles size={18} />
                </div>
              </div>
              <h2 className="kpi-amount">{formatCurrency(netSavings)}</h2>
              <p className="kpi-subtext text-muted">{savingsSubtext}</p>
            </div>

            {/* Daily Average */}
            <div className="card kpi-card">
              <div className="kpi-card-header">
                <span className="kpi-card-title">Daily Average</span>
                <div className="kpi-icon-wrap icon-daily">
                  <Clock size={18} />
                </div>
              </div>
              <h2 className="kpi-amount">{formatCurrency(dailyAverage)}</h2>
              <p className="kpi-subtext text-muted">{dailySubtext}</p>
            </div>
          </section>

          {/* Middle Row: Spending Over Time + Spending by Category */}
          <div className="analytics-charts-grid">
            {/* Spending Over Time Line/Area Chart */}
            <div className="card chart-card-large">
              <div className="chart-card-header">
                <div>
                  <h3 className="chart-title">Spending Over Time</h3>
                  <p className="chart-subtitle">{subtitle}</p>
                </div>
                <div className="chart-period-total">
                  <span className="period-total-label">Period total</span>
                  <span className="period-total-amount">{formatCurrency(totalSpent)}</span>
                </div>
              </div>

              <div className="chart-wrapper">
                <ResponsiveContainer width="100%" height={260}>
                  <AreaChart data={spendingOverTime} margin={{ top: 12, right: 12, left: -20, bottom: 0 }}>
                    <defs>
                      <linearGradient id="purpleGradient" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#6B46FF" stopOpacity={0.18} />
                        <stop offset="95%" stopColor="#6B46FF" stopOpacity={0.0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#F1F3F5" />
                    <XAxis
                      dataKey="name"
                      axisLine={false}
                      tickLine={false}
                      tick={{ fill: '#9CA3AF', fontSize: 11 }}
                    />
                    <YAxis
                      axisLine={false}
                      tickLine={false}
                      tick={{ fill: '#9CA3AF', fontSize: 11 }}
                      tickFormatter={(v) => (v === 0 ? '₹0' : `₹${v / 1000}k`)}
                    />
                    <Tooltip content={<LineChartTooltip />} />
                    <Area
                      type="monotone"
                      dataKey="amount"
                      stroke="#6B46FF"
                      strokeWidth={2.8}
                      fillOpacity={1}
                      fill="url(#purpleGradient)"
                      dot={{ r: 3.5, fill: '#6B46FF', stroke: '#FFFFFF', strokeWidth: 2 }}
                      activeDot={{ r: 6, fill: '#6B46FF', stroke: '#FFFFFF', strokeWidth: 2 }}
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Spending by Category Donut Chart */}
            <div className="card chart-card-donut">
              <div className="chart-card-header">
                <div>
                  <h3 className="chart-title">Spending by Category</h3>
                  <p className="chart-subtitle">Where your money went</p>
                </div>
              </div>

              <div className="donut-content-row">
                <div className="donut-chart-container">
                  <ResponsiveContainer width={170} height={170}>
                    <PieChart>
                      <Pie
                        data={spendingByCategory}
                        innerRadius={52}
                        outerRadius={76}
                        paddingAngle={3}
                        dataKey="amount"
                        stroke="none"
                      >
                        {spendingByCategory.map((entry, index) => (
                          <Cell key={`donut-${index}`} fill={entry.color} />
                        ))}
                      </Pie>
                      <Tooltip formatter={(v) => formatCurrency(v)} />
                    </PieChart>
                  </ResponsiveContainer>

                  <div className="donut-center-info">
                    <span className="donut-center-label">Total spent</span>
                    <span className="donut-center-val">{formatCurrency(totalSpent)}</span>
                  </div>
                </div>

                <div className="category-legend-list">
                  {spendingByCategory.map((cat, idx) => (
                    <div key={idx} className="category-legend-item">
                      <div className="cat-legend-left">
                        <span className="cat-dot" style={{ backgroundColor: cat.color }} />
                        <span className="cat-name">{cat.name}</span>
                      </div>
                      <div className="cat-legend-right">
                        <span className="cat-amount">{formatCurrency(cat.amount)}</span>
                        <span className="cat-pct">{cat.percentage}%</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Bottom Row: Income vs Expenses + Highest Expenses */}
          <div className="analytics-bottom-grid">
            {/* Income vs Expenses Bar Chart */}
            <div className="card bar-chart-card">
              <div className="chart-card-header">
                <div>
                  <h3 className="chart-title">Income vs Expenses</h3>
                  <p className="chart-subtitle">Last 6 months</p>
                </div>
                <div className="bar-chart-legend">
                  <div className="legend-item">
                    <span className="legend-indicator" style={{ background: '#6B46FF' }} />
                    <span>Income</span>
                  </div>
                  <div className="legend-item">
                    <span className="legend-indicator" style={{ background: '#CBD5E1' }} />
                    <span>Expenses</span>
                  </div>
                </div>
              </div>

              <div className="chart-wrapper">
                <ResponsiveContainer width="100%" height={240}>
                  <BarChart data={incomeVsExpenses} margin={{ top: 12, right: 12, left: -20, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#F1F3F5" />
                    <XAxis
                      dataKey="month"
                      axisLine={false}
                      tickLine={false}
                      tick={{ fill: '#9CA3AF', fontSize: 11 }}
                    />
                    <YAxis
                      axisLine={false}
                      tickLine={false}
                      tick={{ fill: '#9CA3AF', fontSize: 11 }}
                      tickFormatter={(v) => (v === 0 ? '₹0' : `₹${v / 1000}k`)}
                    />
                    <Tooltip content={<BarChartTooltip />} />
                    <Bar dataKey="income" name="Income" fill="#6B46FF" radius={[4, 4, 0, 0]} barSize={13} />
                    <Bar dataKey="expense" name="Expenses" fill="#CBD5E1" radius={[4, 4, 0, 0]} barSize={13} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Highest Expenses List */}
            <div className="card highest-expenses-card">
              <div className="chart-card-header">
                <div>
                  <h3 className="chart-title">Highest Expenses</h3>
                  <p className="chart-subtitle">Largest transactions this period</p>
                </div>
                <Link to="/expenses" className="view-expenses-link">
                  View Expenses <ChevronRight size={14} />
                </Link>
              </div>

              <div className="highest-expenses-list">
                {highestExpenses.map((item) => (
                  <div key={item.id} className="highest-expense-row">
                    <div className="expense-row-left">
                      <div
                        className="expense-avatar"
                        style={{ backgroundColor: item.avatarBg, color: item.avatarColor }}
                      >
                        {item.avatar}
                      </div>
                      <div className="expense-details">
                        <h4 className="expense-name">{item.title}</h4>
                        <p className="expense-meta">
                          {item.category} · {item.date}
                        </p>
                      </div>
                    </div>
                    <div className="expense-row-right">
                      <span className="expense-amount">−{formatCurrency(item.amount)}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

export default Analytics;
