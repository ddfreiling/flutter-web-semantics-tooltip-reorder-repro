// Paste into the DevTools console of the app tab, after the app has loaded.
// Logs every semantics element that is removed or added, with the size of
// its subtree, and the root node's child order after each change.
(() => {
  const host = document.querySelector('flt-semantics-host');
  if (!host) {
    console.error('No <flt-semantics-host> found. Paste this into the console of the app tab, after the app has loaded.');
    return;
  }
  const name = (n) => (n.id || n.tagName.toLowerCase()).replace('flt-semantic-node-', 'n');
  const size = (n) => n.querySelectorAll('*').length + 1;
  const rootOrder = () => [...document.getElementById('flt-semantic-node-1').children].map(name).join(', ');
  new MutationObserver((records) => {
    for (const r of records) {
      for (const n of r.removedNodes) {
        if (n.nodeType === Node.ELEMENT_NODE) console.log(`  removed ${name(n)} (${size(n)} elements) from ${name(r.target)}`);
      }
      for (const n of r.addedNodes) {
        if (n.nodeType === Node.ELEMENT_NODE) console.log(`  added ${name(n)} (${size(n)} elements) to ${name(r.target)}`);
      }
    }
    console.log(`n1 children: ${rootOrder()}`);
  }).observe(host, { childList: true, subtree: true });
  console.log(`Logger installed. n1 children: ${rootOrder()}. Now hover "Two" until its tooltip shows, then move the pointer away.`);
})();
