/**
 * Analytics Service
 * 
 * Provides financial trends, category breakdowns, daily averages, and periodic aggregations.
 * Currently serves structured mock analytics data from src/data/mockAnalyticsData.js.
 * 
 * TO BE CONFIRMED BY BACKEND DEVELOPER:
 * - GET /api/analytics?period={7Days|30Days|thisMonth|lastMonth}
 * - Backend response contract for charts and aggregates
 */

import { mockAnalyticsData } from '../data/mockAnalyticsData.js';
import { getTransactions } from './transactionService';

/**
 * Returns the number of days for the selected date range.
 * 
 * @param {'7 Days' | '30 Days' | 'This Month' | 'Last Month'} period 
 * @returns {number}
 */
export const getDaysInPeriod = (period) => {
    const today = new Date();
    switch (period) {
        case '7 Days':
            return 7;
        case '30 Days':
            return 30;
        case 'This Month':
            // September 2026 has 30 days
            return today.getDate;
        case 'Last Month':
            // August 2026 has 31 days
            return new Date(
                today.getFullYear(),
                today.getMonth(),
                0
            ).getDate();
        default:
            return 30;
    }
};

/**
 * Normalizes analytics data to guarantee mathematical consistency:
 * 1. Category spending amounts add up to displayed total spent.
 * 2. Category percentages are derived from category amounts and total spent.
 * 3. Net savings equals total income minus total expenses.
 * 4. Daily average is calculated consistently for the selected date range.
 * 
 * @param {object} rawData 
 * @param {'7 Days' | '30 Days' | 'This Month' | 'Last Month'} period 
 * @returns {object} Mathematically verified analytics data
 */
export const normalizeAnalyticsData = (rawData, period = 'This Month') => {
    if (!rawData) return rawData;

    const days = getDaysInPeriod(period);
    const totalIncome = Number(rawData.totalIncome) || 0;

    // 1. Ensure totalSpent matches the sum of category spending if categories exist
    let totalSpent = Number(rawData.totalSpent) || 0;
    if (Array.isArray(rawData.spendingByCategory) && rawData.spendingByCategory.length > 0) {
        const categorySum = rawData.spendingByCategory.reduce(
            (sum, cat) => sum + (Number(cat.amount) || 0),
            0
        );
        // If there is any discrepancy, synchronize totalSpent to match category sum
        if (categorySum > 0) {
            totalSpent = categorySum;
        }
    }

    // 2. Category percentages are calculated from their amounts and the total
    const spendingByCategory = (rawData.spendingByCategory || []).map((cat) => {
        const amount = Number(cat.amount) || 0;
        const percentage = totalSpent > 0 ? Math.round((amount / totalSpent) * 100) : 0;
        return {
            ...cat,
            amount,
            percentage,
        };
    });

    // 3. Net savings equals total income minus total expenses
    const netSavings = totalIncome - totalSpent;
    const savingsPercent = totalIncome > 0 ? Math.round((netSavings / totalIncome) * 100) : 0;
    const savingsSubtext = `${savingsPercent}% of total income`;

    // 4. Daily average is calculated consistently for the selected date range
    const dailyAverage = days > 0 ? Math.round(totalSpent / days) : 0;

    return {
        ...rawData,
        totalSpent,
        totalIncome,
        netSavings,
        savingsSubtext,
        dailyAverage,
        spendingByCategory,
    };
};

/**
 * Retrieves analytics overview data for the given date range.
 * 
 * @param {'7 Days' | '30 Days' | 'This Month' | 'Last Month'} period 
 * @returns {Promise<ReturnType<typeof normalizeAnalyticsData>>}
 */
export const getAnalyticsData = async (period = 'This Month') => {
    const transactions = await getTransactions();

    //get todays date
    const today = new Date();

    const filteredTransactions = transactions.filter((transaction) => {
        const transactionDate = new Date(transaction.rawDate);

        if (period === 'This Month') {
            return (
                transactionDate.getMonth() === today.getMonth() &&
                transactionDate.getFullYear() === today.getFullYear()
            );
        }

        if (period === 'Last Month') {
            const lastMonth = new Date(
                today.getFullYear(),
                today.getMonth() - 1,
                1
            );

            return (
                transactionDate.getMonth() === lastMonth.getMonth() &&
                transactionDate.getFullYear() === lastMonth.getFullYear()
            );
        }

        if (period === '7 Days' || period === '30 Days') {
            const days = period === '7 Days' ? 7 : 30;

            const startDate = new Date(
                today.getFullYear(),
                today.getMonth(),
                today.getDate() - (days - 1)
            );

            const endDate = new Date(
                today.getFullYear(),
                today.getMonth(),
                today.getDate() + 1
            );

            return transactionDate >= startDate && transactionDate < endDate;
        }

        return true;

        return true;
    });

    //calculate total income
    const totalIncome = filteredTransactions.filter(tx => tx.type === 'income').reduce((sum, tx) => sum + tx.amount, 0);

    // const total expenses
    const totalSpent = filteredTransactions.filter(tx => tx.type === 'expense').reduce((sum, tx) => sum + tx.amount, 0);

    //Calculate net saving
    const netSavings = totalIncome - totalSpent;

    // Calculate expenses by category
    const categoryTotals = {};

    filteredTransactions
        .filter(tx => tx.type === 'expense')
        .forEach(tx => {
            const category = tx.category || 'Other';

            categoryTotals[category] =
                (categoryTotals[category] || 0) + tx.amount;
        });

    // Colors for category chart
    const colors = [
        '#6B46FF',
        '#22C55E',
        '#F59E0B',
        '#3B82F6',
        '#EF4444',
        '#EC4899'
    ];

    // Convert category totals into chart data
    const spendingByCategory = Object.entries(categoryTotals)
        .map(([name, amount], index) => ({
            name,
            amount,
            color: colors[index % colors.length]
        }));

    // Calculate daily spending
    const dailySpending = {};

    filteredTransactions
        .filter(tx => tx.type === 'expense')
        .forEach(tx => {
            const date = new Date(tx.rawDate).toLocaleDateString('en-CA');

            dailySpending[date] =
                (dailySpending[date] || 0) + tx.amount;
        });

    // Convert daily spending into chart data
    const spendingOverTime = Object.entries(dailySpending)
        .sort(([dateA], [dateB]) => dateA.localeCompare(dateB))
        .map(([date, amount]) => ({
            name: new Date(`${date}T00:00:00`).toLocaleDateString('en-IN', {
                day: 'numeric',
                month: 'short'
            }),
            amount
        }));

    // Calculate monthly income and expenses
    const monthlyTotals = {};

    transactions.forEach(tx => {
        const date = new Date(tx.rawDate);

        if (Number.isNaN(date.getTime())) return;

        const month = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;

        if (!monthlyTotals[month]) {
            monthlyTotals[month] = {
                income: 0,
                expense: 0
            };
        }

        if (tx.type === 'income') {
            monthlyTotals[month].income += tx.amount;
        } else if (tx.type === 'expense') {
            monthlyTotals[month].expense += tx.amount;
        }
    });

    // Generate data for the last 6 months
    const incomeVsExpenses = [];

    for (let i = 5; i >= 0; i--) {
        const date = new Date(
            today.getFullYear(),
            today.getMonth() - i,
            1
        );

        const monthKey = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;

        incomeVsExpenses.push({
            month: date.toLocaleDateString('en-IN', {
                month: 'short'
            }),
            income: monthlyTotals[monthKey]?.income || 0,
            expense: monthlyTotals[monthKey]?.expense || 0
        });
    }


    // Get the top 5 highest expenses
    const highestExpenses = filteredTransactions
        .filter(tx => tx.type === 'expense')
        .sort((a, b) => b.amount - a.amount)
        .slice(0, 5)
        .map(tx => ({
            id: tx.id,
            title: tx.title,
            category: tx.category,
            amount: tx.amount,
            date: tx.date,
            avatar: tx.category.charAt(0).toUpperCase(),
            avatarBg: '#F3E8FF',
            avatarColor: '#6B46FF'
        }));

    console.log('Selected Period:', period);
    console.log('Filtered Transactions:', filteredTransactions);
    console.log('Total Income:', totalIncome);
    console.log('Total Spent:', totalSpent);

    const rawData = {
        periodTitle: period,
        subtitle: 'Your spending activity for the selected period',
        totalIncome,
        totalSpent,
        spentSubtext: 'Total expenses for this period',
        spentTrend: 'neutral',
        spentSubtext: 'Total expenses for this period',
        spentTrend: 'neutral',
        spendingByCategory,
        spendingOverTime,
        incomeVsExpenses,
        highestExpenses,
    };

    return normalizeAnalyticsData(rawData, period)
};

export default {
    getAnalyticsData,
    normalizeAnalyticsData,
    getDaysInPeriod,
};
