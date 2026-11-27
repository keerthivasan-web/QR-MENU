import '@testing-library/jest-dom';

// Polyfill structuredClone & localStorage if needed in JSDOM
if (typeof window.structuredClone === 'undefined') {
  window.structuredClone = (val: any) => JSON.parse(JSON.stringify(val));
}
