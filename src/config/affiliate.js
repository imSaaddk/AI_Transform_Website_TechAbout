/**
 * Affiliate program settings.
 * Change these values to match the finalised commercial terms.
 */
export const affiliateConfig = {
  commissionRate: 0.2, // 20% of the first paid invoice
  attributionDays: 30, // how long a referral link credits the affiliate after a visit
  holdDays: 14, // commissions stay pending for this many days before becoming approved
  minPayoutUsd: 50, // minimum approved balance required to request a payout
  clickDedupeHours: 24, // repeat visits from the same link within this window are not counted again
  /**
   * Blocks signups and conversions where the visitor uses the affiliate's own code.
   * This build is a single-browser demo, where the affiliate and the visitor share one browser,
   * so the check is disabled here. Production must enable it and enforce it on the server,
   * where the visitor and the affiliate account can be compared reliably.
   */
  blockSelfReferral: false,
};
