/**
 * Safely adds one month to a given Date while preserving the exact time.
 * Handles edge cases like January 31st -> February 28th/29th.
 */
export function addOneMonth(date: Date | string): Date {
  return addMonths(date, 1);
}

/**
 * Safely adds an arbitrary number of months to a given Date.
 */
export function addMonths(date: Date | string, monthsToAdd: number): Date {
  const d = new Date(date);
  const targetMonth = d.getMonth() + monthsToAdd;
  d.setMonth(targetMonth);
  
  if (d.getMonth() !== ((targetMonth % 12) + 12) % 12) {
    d.setDate(0); 
  }
  return d;
}

/**
 * Validates if the current payment time is past the bill's due date.
 */
export function isLatePayment(dueDate: Date | string, paymentTime: Date | string): boolean {
  return new Date(paymentTime).getTime() > new Date(dueDate).getTime();
}
