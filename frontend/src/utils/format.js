export const formatMoney = (n) => `$${Number(n || 0).toFixed(2)}`;

export const formatDate = (d) =>
  new Date(d).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });

export const addDays = (days) => new Date(Date.now() + days * 24 * 60 * 60 * 1000);

export const pluralize = (n, one, many) => (n === 1 ? one : many);
