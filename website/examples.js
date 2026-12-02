export const descriptions = {
 'lw-button': 'Native button behavior. Four levels of emphasis. Your content, your action.',
 'lw-button-group': 'Bring related actions together with shared spacing and connected edges.',
 'lw-link': 'A real destination, with native link behavior and a consistent visual language.',
 'lw-card': 'A flexible frame for consumer-owned headings, media, content, and actions.',
 'lw-card-group': 'Arrange cards in a responsive grid that adapts to its container.',
 'lw-list': 'Compose application lists from meaningful content and reusable anatomy.',
 'lw-tab': 'Related views with coordinated selection, keyboard movement, and panel relationships.',
 'lw-form-control': 'Native input behavior with form participation and composable labels.',
 'lw-form-group': 'Connect a label, control, and supporting message without hiding their content.',
 'lw-checkbox': 'Independent choices, with native checked, disabled, and form behavior.',
 'lw-switch': 'A clear on-or-off choice, built on a native checkbox.',
 'lw-radio': 'One choice from a group of related options.',
 'lw-select': 'Native selection with consumer-authored options and form integration.',
 'lw-slider': 'A native range control for choosing a value along a scale.',
 'lw-textarea': 'Room for longer input, with native form behavior.',
 'lw-tag': 'Compact context, semantic feedback, or an actionable filter.',
 'lw-progress': 'Show measurable progress or an activity with an unknown duration.',
 'lw-menu': 'Contextual actions composed around the native Popover API.',
 'lw-tooltip': 'Supporting information on focus or hover, anchored to a trigger.',
 'lw-dialog': 'A native modal dialog with consumer-owned content and focus coordination.',
 'lw-inline-alert': 'Keep relevant feedback in the flow of the page.',
 'lw-alert': 'Anchored feedback with space for a heading, message, and follow-up actions.',
 'lw-toast': 'A brief notification with consumer-owned text and actions.',
 'lw-toast-region': 'Coordinate the position and lifecycle of notification messages.',
 'lw-icon': 'SVG symbols with consistent sizing and optional accessible naming.',
 'lw-site-nav': 'Composable site navigation using the same content across screen sizes.',
 'lw-breadcrumbs': 'A navigable path that gives the current page a place in a hierarchy.',
 'lw-pagination': 'Move through pages with explicit current-page state.',
 'lw-side-nav': 'Structured application navigation with nested, consumer-owned links.',
 'lw-table': 'Enhance a native table while preserving captions, headers, cells, and actions.'
};
export const examples = {
 'lw-button': '<lw-button variant="filled">Explore the system</lw-button>',
 'lw-button-group': '<lw-button-group>\n  <lw-button variant="outline">Day</lw-button>\n  <lw-button variant="outline">Week</lw-button>\n  <lw-button variant="outline">Month</lw-button>\n</lw-button-group>',
 'lw-link': '<lw-link href="#/start">Read the getting started guide</lw-link>',
 'lw-card': '<lw-card>\n  <lw-card-header>\n    <span slot="overline">Built to compose</span>\n    <h3>Your content. Your canvas.</h3>\n    <p slot="subtitle">A component that makes room for your ideas.</p>\n  </lw-card-header>\n  <p>Keep the meaning in your HTML. Let the component take care of the frame.</p>\n  <lw-card-footer><lw-button variant="outline" toggle>Save for later</lw-button></lw-card-footer>\n</lw-card>',
 'lw-card-group': '<lw-card-group>\n  <lw-card><lw-card-header><h3>Signal</h3></lw-card-header><p>A flexible starting point.</p></lw-card>\n  <lw-card><lw-card-header><h3>Frequency</h3></lw-card-header><p>Make it your own.</p></lw-card>\n</lw-card-group>',
 'lw-list': '<lw-list>\n  <lw-list-item><lw-list-header><h3>Native by nature</h3><p slot="subtitle">Familiar HTML, enhanced.</p></lw-list-header></lw-list-item>\n  <lw-list-item><lw-list-header><h3>Open to composition</h3><p slot="subtitle">Content stays in your hands.</p></lw-list-header></lw-list-item>\n</lw-list>',
 'lw-tab': '<lw-tab>\n  <lw-tab-item selected>Overview</lw-tab-item>\n  <lw-tab-item>Details</lw-tab-item>\n  <lw-tab-panel><p>One content model. Room to explore.</p></lw-tab-panel>\n  <lw-tab-panel><p>Use the arrow keys to move between tabs.</p></lw-tab-panel>\n</lw-tab>',
 'lw-form-control': '<lw-form-group for="demo-email">\n  <label slot="label">Email address</label>\n  <lw-form-control id="demo-email" type="email" name="email" placeholder="you@example.com"></lw-form-control>\n  <small slot="message">A native input with a label you own.</small>\n</lw-form-group>',
 'lw-checkbox': '<lw-checkbox name="updates">Send me component updates</lw-checkbox>',
 'lw-switch': '<lw-switch checked name="notifications">Enable notifications</lw-switch>',
 'lw-radio': '<lw-form-group>\n  <span slot="label">Choose a workspace</span>\n  <lw-radio name="workspace" value="personal" checked>Personal</lw-radio>\n  <lw-radio name="workspace" value="team">Team</lw-radio>\n</lw-form-group>',
 'lw-select': '<lw-form-group for="demo-select">\n  <label slot="label">Design direction</label>\n  <lw-select id="demo-select" name="direction">\n    <option value="lightwave">Lightwave</option>\n    <option value="minimal">Minimal</option>\n    <option value="editorial">Editorial</option>\n  </lw-select>\n</lw-form-group>',
 'lw-slider': '<lw-form-group for="demo-slider">\n  <label slot="label">Intensity</label>\n  <lw-slider id="demo-slider" name="intensity" min="0" max="100" value="65"></lw-slider>\n</lw-form-group>',
 'lw-textarea': '<lw-form-group for="demo-message">\n  <label slot="label">Your next idea</label>\n  <lw-textarea id="demo-message" name="message" placeholder="What will you build?" rows="3"></lw-textarea>\n</lw-form-group>',
 'lw-tag': '<lw-tag state="info">New release</lw-tag>\n<lw-tag state="success">Ready</lw-tag>\n<lw-tag actionable toggle>Design systems</lw-tag>',
 'lw-progress': '<lw-progress mode="metered" value="72" max="100">\n  <span slot="label">Uploading assets</span>\n</lw-progress>',
 'lw-menu': '<lw-button popovertarget="example-menu" variant="outline">Open actions</lw-button>\n<lw-menu id="example-menu" popover>\n  <lw-menu-item><lw-button slot="action" lw-menu-action>Duplicate</lw-button></lw-menu-item>\n  <lw-menu-item><lw-button slot="action" lw-menu-action>Archive</lw-button></lw-menu-item>\n</lw-menu>',
 'lw-tooltip': '<lw-tooltip>\n  <lw-button slot="tooltip-trigger" variant="outline">Hover or focus me</lw-button>\n  Your content stays in the light DOM.\n</lw-tooltip>',
 'lw-dialog': '<lw-button id="open-demo-dialog" variant="filled">Open dialog</lw-button>\n<lw-dialog id="demo-dialog">\n  <h3 slot="heading">A space for your next idea</h3>\n  <p>Native modal behavior. Your heading, content, and actions.</p>\n  <lw-button slot="actions" data-dialog-close variant="outline">Close dialog</lw-button>\n</lw-dialog>',
 'lw-inline-alert': '<lw-inline-alert state="info">\n  <h3 slot="heading">A little context goes a long way.</h3>\n  Your changes are saved in this workspace.\n</lw-inline-alert>',
 'lw-icon': '<lw-icon name="bolt" size="large" label="Lightning"></lw-icon>\n<lw-icon name="star" size="large" label="Star"></lw-icon>\n<lw-icon name="heart" size="large" label="Heart"></lw-icon>',
 'lw-breadcrumbs': '<lw-breadcrumbs>\n  <lw-breadcrumb-item><a href="#/">Home</a></lw-breadcrumb-item>\n  <lw-breadcrumb-item><a href="#/components">Components</a></lw-breadcrumb-item>\n  <lw-breadcrumb-item current>Breadcrumbs</lw-breadcrumb-item>\n</lw-breadcrumbs>',
 'lw-pagination': '<lw-pagination>\n  <lw-pagination-item current><button type="button">1</button></lw-pagination-item>\n  <lw-pagination-item><button type="button">2</button></lw-pagination-item>\n  <lw-pagination-item><button type="button">3</button></lw-pagination-item>\n</lw-pagination>',
 'lw-table': '<lw-table>\n  <table>\n    <caption>Component foundations</caption>\n    <thead><tr><th>Foundation</th><th>Purpose</th></tr></thead>\n    <tbody><tr><td>HTML</td><td>Meaning and behavior</td></tr><tr><td>CSS</td><td>Expression and layout</td></tr><tr><td>Lit</td><td>Reactive components</td></tr></tbody>\n  </table>\n</lw-table>',
 'lw-side-nav': '<lw-side-nav label="Example navigation">\n  <lw-side-nav-list>\n    <lw-side-nav-item><a href="#/start">Getting started</a></lw-side-nav-item>\n    <lw-side-nav-item><a href="#/components">Components</a></lw-side-nav-item>\n  </lw-side-nav-list>\n</lw-side-nav>',
 'lw-site-nav': '<lw-site-nav>\n  <a slot="brand" href="#/">Lightwave</a>\n  <lw-site-nav-item><a href="#/start">Get started</a></lw-site-nav-item>\n  <lw-site-nav-item><a href="#/components">Components</a></lw-site-nav-item>\n</lw-site-nav>'
};
export function familyExample(tag) {
 if (examples[tag]) return {tag, markup: examples[tag]};
 const families = [['lw-card-', 'lw-card'], ['lw-list-', 'lw-list'], ['lw-tab-', 'lw-tab'], ['lw-menu-', 'lw-menu'], ['lw-site-nav-', 'lw-site-nav'], ['lw-side-nav-', 'lw-side-nav'], ['lw-breadcrumb-', 'lw-breadcrumbs'], ['lw-pagination-', 'lw-pagination']];
 if (['lw-form-group','lw-label','lw-message'].includes(tag)) return {tag:'lw-form-control', markup:examples['lw-form-control'].replace('<label slot="label">','<lw-label slot="label">').replace('</label>','</lw-label>').replace('<small slot="message">','<lw-message slot="message">').replace('</small>','</lw-message>')};
 const group = families.find(([prefix]) => tag.startsWith(prefix));
 return group ? {tag:group[1], markup:examples[group[1]]} : null;
}
export const categories = {
 Actions: ['button','link'], Containers: ['card','list'], Inputs: ['form'], Navigation: ['navigation','side navigation','tabs','menu'], Feedback: ['alert','toast','tag','tooltip','progress','dialog'], Display: ['icon','data']
};
export const categoryFor = component => Object.entries(categories).find(([, families]) => families.includes(component.family))?.[0] ?? 'Display';
export const labelFor = tag => tag.replace(/^lw-/, '').split('-').map(word => word[0].toUpperCase()+word.slice(1)).join(' ');

examples['lw-alert'] = '<lw-alert state="info" dismissible>\n  <lw-button slot="alert-trigger" variant="outline">Show alert</lw-button>\n  <h3 slot="header">A useful signal</h3>\n  There is a new component to explore.\n</lw-alert>';
examples['lw-toast'] = '<lw-button id="show-demo-toast" variant="outline">Show notification</lw-button>\n<lw-toast-region aria-label="Example notifications">\n  <lw-toast id="demo-toast" state="success" timeout="6000">Your workspace is ready.</lw-toast>\n</lw-toast-region>';
examples['lw-toast-region'] = examples['lw-toast'];
examples['lw-inline-alert'] = examples['lw-inline-alert'].replace('slot="heading"', 'slot="header"');
examples['lw-site-nav'] = '<lw-site-nav>\n  <a slot="title" href="#/">Lightwave627</a>\n  <lw-site-nav-item><a href="#/start">Get started</a></lw-site-nav-item>\n  <lw-site-nav-item>\n    <span slot="label">Explore</span>\n    <lw-site-nav-menu slot="submenu">\n      <lw-site-nav-column>\n        <lw-site-nav-item><a href="#/components">Components</a></lw-site-nav-item>\n        <lw-site-nav-item><a href="#/foundations">Foundations</a></lw-site-nav-item>\n      </lw-site-nav-column>\n    </lw-site-nav-menu>\n  </lw-site-nav-item>\n</lw-site-nav>';
examples['lw-card-media'] = '<lw-card>\n  <lw-card-media><svg viewBox="0 0 320 130" role="img" aria-label="Cyan pulse line"><path d="M0 80 90 80 120 30 160 110 200 15 235 80 320 80" fill="none" stroke="#00bddb" stroke-width="4"/></svg></lw-card-media>\n  <lw-card-header><h3>A new wavelength</h3></lw-card-header>\n</lw-card>';
examples['lw-list-media'] = '<lw-list>\n  <lw-list-item><lw-list-media><lw-icon name="bolt" label="Lightning"></lw-icon></lw-list-media><lw-list-header><h3>A clear signal</h3></lw-list-header></lw-list-item>\n</lw-list>';
examples['lw-list-footer'] = '<lw-list>\n  <lw-list-item><lw-list-header><h3>Project notes</h3></lw-list-header><lw-list-footer><p>Updated today</p><lw-button slot="actions" variant="outline" toggle>Save</lw-button></lw-list-footer></lw-list-item>\n</lw-list>';
examples['lw-side-nav-category'] = '<lw-side-nav label="Example navigation">\n  <lw-side-nav-category>Workspace</lw-side-nav-category>\n  <lw-side-nav-list><lw-side-nav-item><a href="#/components">Components</a></lw-side-nav-item><lw-side-nav-item><a href="#/foundations">Foundations</a></lw-side-nav-item></lw-side-nav-list>\n</lw-side-nav>';


// Show the complete card composition in its family page.
examples["lw-card"] = examples["lw-card"].replace("<lw-card>", `<lw-card>\n  <lw-card-media><svg viewBox="0 0 320 90" role="img" aria-label="Cyan lightwave"><path d="M0 50 80 50 110 15 150 80 195 10 240 50 320 50" fill="none" stroke="#21d1ef" stroke-width="3"/></svg></lw-card-media>`);
