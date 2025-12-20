import { ChecklistTier } from '../types';

export type DonorNetStatus = 'red' | 'yellow' | 'green';

export interface DonorNetCheckResult {
  status: DonorNetStatus;
  percentage: number;
}

export const checkDonorNetReadiness = (checkedItems: Set<string>, tiers: ChecklistTier[]): DonorNetCheckResult => {
    const totalItems = tiers.reduce((acc, tier) => acc + tier.items.length, 0);
    
    if (totalItems === 0) {
        return { status: 'red', percentage: 0 };
    }

    const percentage = Math.round((checkedItems.size / totalItems) * 100);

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