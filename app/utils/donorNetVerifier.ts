import { ChecklistTier } from '../types';

export type DonorNetStatus = 'red' | 'yellow' | 'green';

export interface DonorNetCheckResult {
  status: DonorNetStatus;
  percentage: number;
}

export const checkDonorNetReadiness = (checkedItems: Set<string>, tiers: ChecklistTier[]): DonorNetCheckResult => {
    if (!tiers || !Array.isArray(tiers)) {
        return { status: 'red', percentage: 0 };
    }
    const allValidItemIds = new Set<string>();
    for (const tier of tiers) {
        if (Array.isArray(tier.items)) {
            for (const item of tier.items) {
                if (item && item.id) {
                    allValidItemIds.add(item.id);
                }
            }
        }
    }
    const totalItems = allValidItemIds.size;
    
    if (totalItems === 0) {
        return { status: 'red', percentage: 0 };
    }

    let validCheckedCount = 0;
    if (checkedItems && typeof checkedItems.forEach === 'function') {
        checkedItems.forEach(id => {
            if (allValidItemIds.has(id)) {
                validCheckedCount++;
            }
        });
    }

    const percentage = Math.min(100, Math.round((validCheckedCount / totalItems) * 100));

    let status: DonorNetStatus;
    if (percentage >= 95) {
        status = 'green';
    } else if (percentage >= 80) {
        status = 'yellow';
    } else {
        status = 'red';
    }

    return { status, percentage };
};