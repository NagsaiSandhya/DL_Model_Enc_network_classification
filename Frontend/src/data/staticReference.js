/* STATIC REFERENCE FALLBACK — clearly marked placeholder data.
   The backend currently exposes no dataset-aggregate endpoint (only per-model
   metadata and per-session history), so dashboard totals fall back to these
   verified training-pipeline numbers. Swap for real API data when available:
   - captures: 37 rows in data/processed/capture_inventory.csv
   - windows/split: data/processed/features_windows.csv (5363 nonvpn / 3864 vpn)
   - testAccuracy: results/metrics/vpn_metrics.json (test.accuracy)
   TODO(api): replace with GET /api/dataset-stats when the backend provides it.
*/
export const STATIC_TRAINING_STATS = {
  source: 'static-training-reference',
  captures: 37,
  windows: 9227,
  nonvpnWindows: 5363,
  vpnWindows: 3864,
  testAccuracy: 0.9634,
};
