import React, { useState, useEffect } from 'react';
import {
  Wallet,
  ArrowDown,
  Plus,
  Pencil,
  ChevronDown,
  Utensils,
  Home,
  Car,
  GraduationCap,
  ShoppingBag,
  Package,
  X,
  Calendar,
  AlertCircle
} from 'lucide-react';
import Sidebar from '../components/Sidebar';
import {
  getBudgetForMonth,
  setMonthlyBudget,
  addCategoryBudget,
  updateCategoryBudget,
  deleteCategoryBudget,
  normalizeBudgetData
} from '../services/budgetService';

import { mockUser } from '../data/mockUser';
import { AVAILABLE_MONTHS, mockBudgetData } from '../data/mockBudgetData';
import { TRANSACTION_CATEGORIES } from '../data/categories';
import { formatCurrency } from '../utils/formatCurrency';
import './Budget.css';

/**
 * Resolves Lucide icon component by iconKey
 */
const renderCategoryIcon = (iconKey) => {
  switch (iconKey) {
    case 'food':
      return <Utensils size={18} />;
    case 'hostel':
      return <Home size={18} />;
    case 'transport':
      return <Car size={18} />;
    case 'education':
      return <GraduationCap size={18} />;
    case 'shopping':
      return <ShoppingBag size={18} />;
    default:
      return <Package size={18} />;
  }
};

const Budget = () => {
  const [selectedMonth, setSelectedMonth] = useState('October 2026');
  const [budget, setBudget] = useState(() =>
    normalizeBudgetData(mockBudgetData['October 2026'])
  );

  // Modal States
  const [isSetBudgetOpen, setIsSetBudgetOpen] = useState(false);
  const [isAddCategoryOpen, setIsAddCategoryOpen] = useState(false);
  const [isEditCategoryOpen, setIsEditCategoryOpen] = useState(false);

  // Form States
  const [monthlyBudgetInput, setMonthlyBudgetInput] = useState('');
  const [categoryFormData, setCategoryFormData] = useState({
    name: 'Food & Dining',
    budget: '',
  });
  const [editingCategory, setEditingCategory] = useState(null);
  const [formError, setFormError] = useState('');

  // Load budget data when month changes
  useEffect(() => {
    let isMounted = true;

    getBudgetForMonth(selectedMonth)
      .then((data) => {
        if (isMounted) setBudget(data);
      })
      .catch((err) => {
        console.error('Budget fetch error:', err);
        if (isMounted) setBudget(null);
      });

    return () => {
      isMounted = false;
    };
  }, [selectedMonth]);

  // Open "Set Budget" modal
  const handleOpenSetBudget = () => {
    setMonthlyBudgetInput(budget ? String(budget.totalBudget) : '12000');
    setFormError('');
    setIsSetBudgetOpen(true);
  };

  // Submit "Set Budget"
  const handleSaveMonthlyBudget = async (e) => {
    e.preventDefault();
    const amount = parseFloat(monthlyBudgetInput);
    if (isNaN(amount) || amount <= 0) {
      setFormError('Please enter a valid budget amount.');
      return;
    }

    const updated = await setMonthlyBudget(selectedMonth, amount);
    setBudget(updated);
    setIsSetBudgetOpen(false);
  };

  // Open "Add Category" modal
  const handleOpenAddCategory = () => {
    setCategoryFormData({
      name: 'Food & Dining',
      budget: '',
    });
    setFormError('');
    setIsAddCategoryOpen(true);
  };

  // Submit "Add Category"
  const handleSaveNewCategory = async (e) => {
    e.preventDefault();
    setFormError('');

    const limit = parseFloat(categoryFormData.budget);
    if (isNaN(limit) || limit <= 0) {
      setFormError('Please enter a valid budget limit.');
      return;
    }

    // Check for duplicate category name
    const existing = budget?.categories?.find(
      (c) => c.name.toLowerCase() === categoryFormData.name.trim().toLowerCase()
    );
    if (existing) {
      setFormError(`A budget for "${categoryFormData.name}" already exists.`);
      return;
    }

    try {
      const updated = await addCategoryBudget(selectedMonth, {
        name: categoryFormData.name,
        budget: limit
      });

      setBudget(updated);
      setIsAddCategoryOpen(false);
    } catch (error) {
      console.error("Add category error:", error);
      setFormError(error.message);
    }
  };

  // Open "Edit Category" modal
  const handleOpenEditCategory = (cat) => {
    setEditingCategory(cat);
    setCategoryFormData({
      name: cat.name,
      budget: String(cat.budget),
    });
    setFormError('');
    setIsEditCategoryOpen(true);
  };

  // Submit "Edit Category"
  const handleSaveEditCategory = async (e) => {
    e.preventDefault();
    if (!editingCategory) return;

    const limit = parseFloat(categoryFormData.budget);
    if (isNaN(limit) || limit <= 0) {
      setFormError('Please enter a valid budget limit.');
      return;
    }

    try {
      const updated = await updateCategoryBudget(
        selectedMonth,
        editingCategory.id,
        limit
      );

      setBudget(updated);
      setIsEditCategoryOpen(false);
      setEditingCategory(null);
    } catch (error) {
      console.error("Update category error:", error);
      setFormError(error.message);
    }
  };

  const handleDeleteCategory = async (categoryId) => {
    const confirmDelete = window.confirm(
      'Are you sure you want to delete this category budget?'
    );

    if (!confirmDelete) return;

    try {
      await deleteCategoryBudget(categoryId);

      // Reload updated budget from database
      const updated = await getBudgetForMonth(selectedMonth);
      setBudget(updated);

    } catch (error) {
      console.error('Delete category error:', error);
      alert(error.message);
    }
  };

  return (
    <div className="budget-layout">
      <Sidebar user={mockUser} />

      <main className="budget-main">
        {/* Page Header */}
        <header className="budget-header">
          <div className="header-titles">
            <h1>Budget</h1>
            <p>Plan your spending and stay within your limits.</p>
          </div>

          <div className="budget-header-actions">
            {/* Month Selector Dropdown */}
            <div className="month-select-wrapper">
              <select
                className="month-dropdown"
                value={selectedMonth}
                onChange={(e) => setSelectedMonth(e.target.value)}
                aria-label="Select month"
              >
                {AVAILABLE_MONTHS.map((m) => (
                  <option key={m} value={m}>
                    {m}
                  </option>
                ))}
              </select>
              <ChevronDown size={16} className="dropdown-chevron" />
            </div>

            {/* Set Budget CTA */}
            <button className="btn btn-primary set-budget-btn" onClick={handleOpenSetBudget}>
              <Plus size={16} />
              Set Budget
            </button>
          </div>
        </header>

        <div className="budget-content">
          {budget ? (
            <>
              {/* 3 Summary Cards */}
              <section className="budget-summary-grid">
                {/* Total Budget Card */}
                <div className="card summary-card">
                  <div className="summary-card-header">
                    <span className="summary-card-title">Total Budget</span>
                    <div className="summary-icon-wrap icon-budget">
                      <Wallet size={18} />
                    </div>
                  </div>
                  <h2 className="summary-card-amount">{formatCurrency(budget.totalBudget)}</h2>
                  <p className="summary-card-subtext">{selectedMonth}</p>
                </div>

                {/* Total Spent Card */}
                <div className="card summary-card">
                  <div className="summary-card-header">
                    <span className="summary-card-title">Total Spent</span>
                    <div className="summary-icon-wrap icon-spent">
                      <ArrowDown size={18} />
                    </div>
                  </div>
                  <h2 className="summary-card-amount text-danger">
                    {formatCurrency(budget.totalSpent)}
                  </h2>
                  <p className="summary-card-subtext">{budget.percentageUsed}% of monthly budget</p>
                </div>

                {/* Remaining Budget Card */}
                <div className="card summary-card">
                  <div className="summary-card-header">
                    <span className="summary-card-title">Remaining Budget</span>
                    <div className="summary-icon-wrap icon-remaining">
                      <Plus size={18} />
                    </div>
                  </div>
                  <h2 className="summary-card-amount">{formatCurrency(budget.remainingBudget)}</h2>
                  <p className="summary-card-subtext">Available to spend</p>
                </div>
              </section>

              {/* Monthly Budget Progress Card */}
              <section className="card monthly-progress-card">
                <div className="progress-card-header">
                  <div className="progress-header-left">
                    <span className="progress-label">MONTHLY BUDGET</span>
                    <div className="progress-amount-row">
                      <span className="progress-main-amount">
                        {formatCurrency(budget.totalSpent)}
                      </span>
                      <span className="progress-secondary-text">
                        spent of {formatCurrency(budget.totalBudget)}
                      </span>
                    </div>
                  </div>
                  <span className="progress-badge">{budget.percentageUsed}% used</span>
                </div>

                {/* Progress Bar */}
                <div className="progress-bar-track">
                  <div
                    className="progress-bar-fill"
                    style={{
                      width: `${Math.min(100, Math.max(0, Number(budget.percentageUsed)))}%`,
                    }}
                  />
                </div>

                {/* Legend Below Progress Bar */}
                <div className="progress-legend-row">
                  <div className="legend-spent">
                    <span className="legend-dot dot-purple" />
                    <span>Spent {formatCurrency(budget.totalSpent)}</span>
                  </div>
                  <div className="legend-remaining">
                    <span className="legend-dot dot-gray" />
                    <span>Remaining {formatCurrency(budget.remainingBudget)}</span>
                  </div>
                </div>
              </section>

              {/* Category Budgets Table Card */}
              <section className="category-budgets-section">
                <div className="category-section-header">
                  <div>
                    <h2 className="category-section-title">Category Budgets</h2>
                    <p className="category-section-subtitle">
                      Track spending limits for each part of your month.
                    </p>
                  </div>

                  <button className="btn-add-category" onClick={handleOpenAddCategory}>
                    <Plus size={16} />
                    Add Category
                  </button>
                </div>

                <div className="card category-table-card">
                  {/* Table Header Row */}
                  <div className="category-table-head">
                    <span className="col-head col-category">CATEGORY</span>
                    <span className="col-head col-spent">SPENT / LIMIT</span>
                    <span className="col-head col-remaining">REMAINING</span>
                    <span className="col-head col-progress">PROGRESS</span>
                    <span className="col-head col-action" />
                  </div>

                  {/* Table Body Rows */}
                  <div className="category-table-body">
                    {budget.categories.map((cat) => (
                      <div key={cat.id} className="category-table-row">
                        {/* Category Name & Icon */}
                        <div className="col-category category-cell-main">
                          <div
                            className="category-icon-box"
                            style={{ backgroundColor: cat.iconBg, color: cat.iconColor }}
                          >
                            {renderCategoryIcon(cat.iconKey)}
                          </div>
                          <div className="category-text-meta">
                            <h4 className="category-name">{cat.name}</h4>
                            <span className="category-pct-used">{cat.percentage}% used</span>
                          </div>
                        </div>

                        {/* Spent / Limit */}
                        <div className="col-spent category-cell-spent">
                          <span className="amount-spent">{formatCurrency(cat.spent)}</span>
                          <span className="amount-limit"> / {formatCurrency(cat.budget)}</span>
                        </div>

                        {/* Remaining */}
                        <div className="col-remaining category-cell-remaining">
                          <span className="remaining-amount">{formatCurrency(cat.remaining)}</span>
                          <span className="remaining-label">remaining</span>
                        </div>

                        {/* Progress Bar */}
                        <div className="col-progress category-cell-progress">
                          <div className="mini-progress-track">
                            <div
                              className="mini-progress-fill"
                              style={{ width: `${Math.min(100, cat.percentage)}%` }}
                            />
                          </div>
                        </div>

                        {/* Action: Edit Button */}
                        <div className="col-action category-cell-action">
                          <button
                            className="btn-edit-category"
                            onClick={() => handleOpenEditCategory(cat)}
                            aria-label={`Edit ${cat.name} budget`}
                          >
                            <Pencil size={13} />
                            <span>Edit</span>
                          </button>

                          <button
                            className="btn-edit-category"
                            onClick={() => handleDeleteCategory(cat.id)}
                            aria-label={`Delete ${cat.name} budget`}
                          >
                            <X size={13} />
                            <span>Delete</span>
                          </button>
                        </div>
                      </div>
                    ))}

                    {budget.categories.length === 0 && (
                      <div className="no-categories-state">
                        <p>No category budgets added yet for this month.</p>
                        <button className="btn btn-outline" onClick={handleOpenAddCategory}>
                          <Plus size={14} /> Add First Category
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              </section>
            </>
          ) : (
            /* Sensible Empty State for unconfigured months */
            <div className="card budget-empty-state">
              <div className="empty-state-icon">
                <Calendar size={36} />
              </div>
              <h2 className="empty-state-title">No budget set for {selectedMonth}</h2>
              <p className="empty-state-desc">
                Start planning your finances for this month by creating a monthly budget target.
              </p>
              <button className="btn btn-primary" onClick={handleOpenSetBudget}>
                <Plus size={16} /> Set Budget for {selectedMonth}
              </button>
            </div>
          )}
        </div>
      </main>

      {/* ─── Modal 1: Set Monthly Budget ──────────────────────────────────────── */}
      {isSetBudgetOpen && (
        <div className="modal-overlay" onClick={() => setIsSetBudgetOpen(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>Set Monthly Budget</h2>
              <button
                className="close-btn"
                onClick={() => setIsSetBudgetOpen(false)}
                aria-label="Close"
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSaveMonthlyBudget}>
              <div className="modal-body">
                {formError && (
                  <div className="modal-alert-error">
                    <AlertCircle size={16} />
                    <span>{formError}</span>
                  </div>
                )}

                <div className="form-group">
                  <label>Selected Month</label>
                  <input
                    type="text"
                    className="form-control"
                    value={selectedMonth}
                    disabled
                    readOnly
                  />
                </div>

                <div className="form-group">
                  <label>Monthly Budget Amount (₹)</label>
                  <input
                    type="number"
                    className="form-control"
                    placeholder="e.g. 12000"
                    value={monthlyBudgetInput}
                    onChange={(e) => setMonthlyBudgetInput(e.target.value)}
                    required
                    min="1"
                    autoFocus
                  />
                </div>
              </div>

              <div className="modal-footer">
                <button
                  type="button"
                  className="btn btn-outline"
                  onClick={() => setIsSetBudgetOpen(false)}
                >
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary">
                  Save Budget
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ─── Modal 2: Add Category Budget ─────────────────────────────────────── */}
      {isAddCategoryOpen && (
        <div className="modal-overlay" onClick={() => setIsAddCategoryOpen(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>Add Category Budget</h2>
              <button
                className="close-btn"
                onClick={() => setIsAddCategoryOpen(false)}
                aria-label="Close"
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSaveNewCategory}>
              <div className="modal-body">
                {formError && (
                  <div className="modal-alert-error">
                    <AlertCircle size={16} />
                    <span>{formError}</span>
                  </div>
                )}

                <div className="form-group">
                  <label>Category</label>
                  <select
                    className="form-control"
                    value={categoryFormData.name}
                    onChange={(e) =>
                      setCategoryFormData((prev) => ({ ...prev, name: e.target.value }))
                    }
                  >
                    {TRANSACTION_CATEGORIES.filter((c) => c !== 'All Categories').map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                    <option value="Hostel">Hostel</option>
                  </select>
                </div>

                <div className="form-group">
                  <label>Budget Limit (₹)</label>
                  <input
                    type="number"
                    className="form-control"
                    placeholder="e.g. 2500"
                    value={categoryFormData.budget}
                    onChange={(e) =>
                      setCategoryFormData((prev) => ({ ...prev, budget: e.target.value }))
                    }
                    required
                    min="1"
                  />
                </div>

              </div>

              <div className="modal-footer">
                <button
                  type="button"
                  className="btn btn-outline"
                  onClick={() => setIsAddCategoryOpen(false)}
                >
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary">
                  Add Category
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ─── Modal 3: Edit Category Budget ────────────────────────────────────── */}
      {isEditCategoryOpen && editingCategory && (
        <div className="modal-overlay" onClick={() => setIsEditCategoryOpen(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>Edit Budget: {editingCategory.name}</h2>
              <button
                className="close-btn"
                onClick={() => setIsEditCategoryOpen(false)}
                aria-label="Close"
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSaveEditCategory}>
              <div className="modal-body">
                {formError && (
                  <div className="modal-alert-error">
                    <AlertCircle size={16} />
                    <span>{formError}</span>
                  </div>
                )}

                <div className="form-group">
                  <label>Category</label>
                  <input
                    type="text"
                    className="form-control"
                    value={editingCategory.name}
                    disabled
                    readOnly
                  />
                </div>

                <div className="form-group">
                  <label>Current Spent</label>
                  <input
                    type="text"
                    className="form-control"
                    value={formatCurrency(editingCategory.spent)}
                    disabled
                    readOnly
                  />
                </div>

                <div className="form-group">
                  <label>Budget Limit (₹)</label>
                  <input
                    type="number"
                    className="form-control"
                    placeholder="e.g. 3000"
                    value={categoryFormData.budget}
                    onChange={(e) =>
                      setCategoryFormData((prev) => ({ ...prev, budget: e.target.value }))
                    }
                    required
                    min="1"
                    autoFocus
                  />
                </div>
              </div>

              <div className="modal-footer">
                <button
                  type="button"
                  className="btn btn-outline"
                  onClick={() => setIsEditCategoryOpen(false)}
                >
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary">
                  Save Changes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Budget;
