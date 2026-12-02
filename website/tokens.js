const escape = value => String(value).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const normalize = value => value.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
export const tokenGroups = ['Colors', 'Typography', 'Spacing & layout', 'Sizing', 'Borders & shape', 'Effects & motion', 'Other'];
const stateNames = ['Default', 'Hover', 'Active', 'Pressed', 'Focus', 'Disabled', 'Checked', 'Selected', 'Current', 'Valid', 'Invalid'];

export function describeToken({ name }) {
 const words = name.split('-');
 let group = 'Other';
 // Test specific CSS concepts first: font-size is typography, border-color is color.
 if (/(?:^|-)(color|background)(?:-|$)/.test(name)) group = 'Colors';
 else if (/(?:^|-)(font|letter-spacing|line-height|text-transform)(?:-|$)/.test(name)) group = 'Typography';
 else if (/(?:^|-)(border|radius|focus-ring)(?:-|$)/.test(name)) group = 'Borders & shape';
 else if (/(?:^|-)(shadow|opacity|motion|duration|easing)(?:-|$)/.test(name)) group = 'Effects & motion';
 else if (/(?:^|-)(gap|padding|margin|inset|offset|justify|alignment|z-index)(?:-|$)/.test(name)) group = 'Spacing & layout';
 else if (/(?:^|-)(size|width|height|aspect-ratio)(?:-|$)/.test(name)) group = 'Sizing';
 const states = stateNames.filter(state => words.includes(state.toLowerCase()));
 if (!states.length) states.push('Shared');
 return { name, group, states };
}

export function filterTokens(tokens, { query = '', group = '', state = '' } = {}) {
 const terms = normalize(query).split(' ').filter(Boolean);
 return tokens.filter(token => (!group || token.group === group) && (!state || token.states.includes(state)) && terms.every(term => normalize(token.name + ' ' + token.group + ' ' + token.states.join(' ')).includes(term)));
}

function tokenResults(tokens, collapsed = new Set(tokenGroups)) {
 const head = '<caption class="sr-only">Component styling tokens grouped by purpose</caption><colgroup><col class="token-name-column" /><col /></colgroup><thead><tr><th scope="col">Token</th><th scope="col">State</th></tr></thead>';
 if (!tokens.length) return head + '<tbody><tr><td colspan="2" class="token-empty">No matching tokens. Try another search or clear the filters.</td></tr></tbody>';
 return head + tokenGroups.map((group, index) => {
  const matches = tokens.filter(token => token.group === group);
  if (!matches.length) return '';
  const id = 'token-rows-' + index;
  const expanded = !collapsed.has(group);
  return '<tbody class="token-group-heading"><tr><td colspan="2"><button type="button" data-token-group="' + escape(group) + '" aria-expanded="' + expanded + '" aria-controls="' + id + '"><span class="token-chevron" aria-hidden="true">›</span><span>' + escape(group) + '</span><span class="token-group-count">' + matches.length + ' tokens</span></button></td></tr></tbody><tbody id="' + id + '"' + (expanded ? '' : ' hidden') + '>' + matches.map(token => '<tr><td><code>' + escape(token.name) + '</code></td><td><span class="token-states">' + token.states.map(state => '<span>' + state + '</span>').join('') + '</span></td></tr>').join('') + '</tbody>';
 }).join('');
}

export function tokenBrowser(rawTokens) {
 if (!rawTokens.length) return '<p class="muted">This component has no component-specific CSS variables in its stylesheet.</p>';
 const tokens = rawTokens.map(describeToken).sort((a,b) => a.name.localeCompare(b.name));
 const groups = tokenGroups.filter(group => tokens.some(token => token.group === group));
 const states = ['Shared', ...stateNames].filter(state => tokens.some(token => token.states.includes(state)));
 const options = values => values.map(value => '<option value="' + escape(value) + '">' + escape(value) + '</option>').join('');
 return '<div class="token-browser"><div class="token-tools"><label class="token-search">Search tokens<input type="search" id="token-search" placeholder="Name or purpose…" aria-controls="token-results" /></label><label>Purpose<select id="token-group" aria-controls="token-results"><option value="">All purposes</option>' + options(groups) + '</select></label><label>State<select id="token-state" aria-controls="token-results"><option value="">All states</option>' + options(states) + '</select></label></div><p class="token-hint">Expand a group to browse. Search and filters open matching groups. Shared tokens apply across states.</p><div class="token-result-bar"><span id="token-count" role="status" aria-live="polite" aria-atomic="true">' + tokens.length + ' of ' + tokens.length + ' tokens</span><button type="button" id="token-reset" hidden>Clear filters</button></div><table id="token-results" class="token-table">' + tokenResults(tokens) + '</table></div>';
}

export function bindTokenBrowser(root, rawTokens) {
 const search = root.querySelector('#token-search');
 if (!search) return;
 const group = root.querySelector('#token-group');
 const state = root.querySelector('#token-state');
 const reset = root.querySelector('#token-reset');
 const results = root.querySelector('#token-results');
 const collapsed = new Set(tokenGroups);
 const tokens = rawTokens.map(describeToken).sort((a,b) => a.name.localeCompare(b.name));
 function update() {
  const matches = filterTokens(tokens, { query: search.value, group: group.value, state: state.value });
  const filtering = Boolean(search.value.trim() || group.value || state.value);
  results.innerHTML = tokenResults(matches, filtering ? new Set() : collapsed);
  root.querySelector('#token-count').textContent = matches.length + ' of ' + tokens.length + ' tokens';
  reset.hidden = !search.value && !group.value && !state.value;
 }
 search.addEventListener('input', update);
 group.addEventListener('change', update);
 state.addEventListener('change', update);
 results.addEventListener('click', event => {
  const button = event.target.closest('[data-token-group]');
  if (!button) return;
  const expanded = button.getAttribute('aria-expanded') !== 'true';
  button.setAttribute('aria-expanded', String(expanded));
  root.querySelector('#' + button.getAttribute('aria-controls')).hidden = !expanded;
  if (expanded) collapsed.delete(button.dataset.tokenGroup);
  else collapsed.add(button.dataset.tokenGroup);
 });
 reset.addEventListener('click', () => { search.value = ''; group.value = ''; state.value = ''; update(); search.focus(); });
}
