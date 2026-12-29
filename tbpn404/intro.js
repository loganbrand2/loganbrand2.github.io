// Three reviewable opening compositions share the same game and artwork.
(() => {
  const variant = new URLSearchParams(location.search).get('intro');
  document.documentElement.dataset.intro = ['overprint', 'broadcast', 'split'].includes(variant) ? variant : 'broadcast';
})();
