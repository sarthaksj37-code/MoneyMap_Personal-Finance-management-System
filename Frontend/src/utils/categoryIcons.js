import {
  Coffee,
  ShoppingBag,
  Car,
  Home,
  MonitorPlay,
  Pill,
  Wallet,
} from 'lucide-react';

/**
 * Maps category and transaction type to the appropriate Lucide icon component and CSS class.
 * Ensures presentation details are cleanly separated from raw transaction data.
 * 
 * @param {string} category 
 * @param {'expense' | 'income'} type 
 * @returns {{ Icon: React.ComponentType, iconClass: string }}
 */
export const getCategoryIconConfig = (category = '', type = 'expense') => {
  if (type === 'income') {
    return {
      Icon: Wallet,
      iconClass: 'tx-icon-income',
    };
  }

  const normalized = category.toLowerCase().trim();

  if (normalized.includes('food') || normalized.includes('dining')) {
    return { Icon: Coffee, iconClass: 'tx-icon-food' };
  }
  if (normalized.includes('transport') || normalized.includes('commute')) {
    return { Icon: Car, iconClass: 'tx-icon-transport' };
  }
  if (normalized.includes('entertainment') || normalized.includes('subscription')) {
    return { Icon: MonitorPlay, iconClass: 'tx-icon-entertainment' };
  }
  if (normalized.includes('shopping') || normalized.includes('essentials')) {
    return { Icon: ShoppingBag, iconClass: 'tx-icon-shopping' };
  }
  if (normalized.includes('health') || normalized.includes('medicine')) {
    return { Icon: Pill, iconClass: 'tx-icon-health' };
  }
  if (normalized.includes('housing') || normalized.includes('rent') || normalized.includes('utilit')) {
    return { Icon: Home, iconClass: 'tx-icon-housing' };
  }

  // Fallback icon based on transaction type
  return {
    Icon: ShoppingBag,
    iconClass: 'tx-icon-shopping',
  };
};
