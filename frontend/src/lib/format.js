export const formatDate = (iso) =>
  new Date(iso).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });

// All prices on the site are in Indian rupees: ₹1,25,000 or ₹449.50
export const formatPrice = (amount) => {
  const n = Number(amount) || 0;
  const digits = Number.isInteger(n) ? 0 : 2;
  return `₹${n.toLocaleString("en-IN", { minimumFractionDigits: digits, maximumFractionDigits: digits })}`;
};
