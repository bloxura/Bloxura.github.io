
(() => {
  const BADGE = 'bloxura-verified-badge';
  let verifiedNames = [];

  function escapeRegex(value) {
    return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  }

  function createBadge() {
    const badge = document.createElement('span');
    badge.className = BADGE;
    badge.title = 'LWK Verified';
    badge.setAttribute('aria-label', 'LWK Verified');

    badge.innerHTML = `
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <circle cx="12" cy="12" r="12" fill="#00A2FF"/>
        <path d="M6.5 12.4 10 15.8 17.7 8.2"
          fill="none"
          stroke="#fff"
          stroke-width="2.7"
          stroke-linecap="round"
          stroke-linejoin="round"/>
      </svg>
    `;

    return badge;
  }

  function decorate(node) {
    const parent = node.parentElement;
    if (!parent || parent.closest(
      '.bloxura-verified-name, .' + BADGE + ', script, style, textarea'
    )) return;

    const value = node.nodeValue;
    if (!value || !verifiedNames.length) return;

    const names = verifiedNames
      .slice()
      .sort((a, b) => b.length - a.length)
      .map(escapeRegex);

    const regex = new RegExp(
      `(^|[^A-Za-z0-9_])(${names.join('|')})(?=$|[^A-Za-z0-9_])`,
      'gi'
    );

    const fragment = document.createDocumentFragment();
    let last = 0;
    let match;
    let found = false;

    while ((match = regex.exec(value)) !== null) {
      const start = match.index + match[1].length;
      const end = start + match[2].length;

      fragment.appendChild(
        document.createTextNode(value.slice(last, start))
      );

      const name = document.createElement('span');
      name.className = 'bloxura-verified-name';
      name.textContent = match[2];
      name.appendChild(createBadge());

      fragment.appendChild(name);
      last = end;
      found = true;
    }

    if (!found) return;

    fragment.appendChild(
      document.createTextNode(value.slice(last))
    );

    node.parentNode.replaceChild(fragment, node);
  }

  function scan(root) {
    const walker = document.createTreeWalker(
      root,
      NodeFilter.SHOW_TEXT
    );

    const nodes = [];
    let node;

    while ((node = walker.nextNode())) {
      nodes.push(node);
    }

    nodes.forEach(decorate);
  }

  async function start() {
    const { data, error } = await db
      .from('profiles')
      .select('nick')
      .eq('is_verified', true);

    if (error) {
      console.error('Verified badge error:', error);
      return;
    }

    verifiedNames = (data || [])
      .map(user => String(user.nick || '').trim())
      .filter(Boolean);

    const style = document.createElement('style');
    style.textContent = `
      .bloxura-verified-name {
        white-space: nowrap;
      }

      .${BADGE} {
        display: inline-flex;
        width: 18px;
        height: 18px;
        margin-left: 5px;
        vertical-align: -3px;
      }

      .${BADGE} svg {
        display: block;
        width: 100%;
        height: 100%;
      }
    `;

    document.head.appendChild(style);
    scan(document.body);

    new MutationObserver(records => {
      records.forEach(record => {
        record.addedNodes.forEach(node => {
          if (node.nodeType === Node.TEXT_NODE) {
            decorate(node);
          } else if (node.nodeType === Node.ELEMENT_NODE) {
            scan(node);
          }
        });
      });
    }).observe(document.body, {
      childList: true,
      subtree: true
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', start);
  } else {
    start();
  }
})();
