function splitFiles(text) {
  var files = [], cur = { name: 'pasted code', lines: [] };
  String(text || '').split(/\r?\n/).forEach(function (l) { var m = /^\s*\/\/\s*FILE:\s*(.+)$/.exec(l); if (m) { if (cur.lines.join('').trim()) files.push(cur); cur = { name: m[1].trim(), lines: [] }; } else cur.lines.push(l); });
  if (cur.lines.join('').trim()) files.push(cur); return files;
}
var RULES = [
  { id: 'img-lazy', sev: 'medium', title: 'Image without lazy loading', re: /<img\b(?![^>]*\bloading=)[^>]*>/i, fix: 'Add loading="lazy" to images below the fold.' },
  { id: 'img-size', sev: 'medium', title: 'Image without width and height', re: /<img\b(?![^>]*\bwidth=)[^>]*>/i, fix: 'Set width and height so the layout does not jump while it loads.' },
  { id: 'img-url', sev: 'medium', title: 'Deprecated img_url filter', re: /\|\s*img_url\b/, fix: 'Use the image_url filter with the image_tag filter.' },
  { id: 'include', sev: 'low', title: 'Deprecated Liquid include tag', re: /\{%-?\s*include\b/, fix: 'Use {% render %} so snippets get their own scope.' },
  { id: 'script', sev: 'medium', title: 'Blocking script tag', re: /<script\b(?![^>]*\b(?:async|defer)\b)[^>]*\bsrc=[^>]*>/i, fix: 'Add defer or async, or load it after interaction.' },
  { id: 'echo-input', sev: 'high', title: 'User input echoed without escaping', re: /echo\s+\$_(?:GET|POST|REQUEST)\b/, fix: 'Wrap it in esc_html() or esc_attr().' },
  { id: 'echo-var', sev: 'medium', title: 'Variable echoed without escaping', re: /echo\s+\$\w+\s*;/, fix: 'Escape on output with esc_html(), esc_attr() or esc_url().' },
  { id: 'wpdb', sev: 'high', title: 'SQL built from a string', re: /\$wpdb->(?:query|get_results|get_var|get_row)\(\s*["'][^"']*["']\s*\./, fix: 'Use $wpdb->prepare() with placeholders.' },
  { id: 'query-posts', sev: 'medium', title: 'query_posts() is discouraged', re: /\bquery_posts\(/, fix: 'Use WP_Query or the pre_get_posts action.' },
  { id: 'eval', sev: 'high', title: 'eval() in a theme', re: /\beval\(/, fix: 'Remove it. There is almost always a safer way.' },
  { id: 'extract', sev: 'high', title: 'extract() on request data', re: /\bextract\(\s*\$_(?:GET|POST|REQUEST)/, fix: 'Read the fields you need explicitly and sanitise them.' }
];
function scan(text) {
  var files = splitFiles(text), out = [];
  files.forEach(function (f) {
    var postLine = 0, hasNonce = /wp_verify_nonce|check_admin_referer|check_ajax_referer/.test(f.lines.join('\n'));
    f.lines.forEach(function (l, i) {
      RULES.forEach(function (r) { if (r.re.test(l)) out.push({ id: r.id, sev: r.sev, title: r.title, file: f.name, line: i + 1, fix: r.fix }); });
      if (!postLine && /\$_POST\b/.test(l)) postLine = i + 1;
    });
    if (postLine && !hasNonce) out.push({ id: 'nonce', sev: 'medium', title: 'Form data handled without a nonce check', file: f.name, line: postLine, fix: 'Add a nonce to the form and verify it with wp_verify_nonce().' });
  });
  var order = { high: 0, medium: 1, low: 2 }; out.sort(function (a, b) { return order[a.sev] - order[b.sev]; });
  return { files: files.length, findings: out };
}
function run(inputs) {
  var r = scan(inputs[0]); if (!r.files) return { error: 'Paste at least one file. Separate several with a line like // FILE: sections/product.liquid' };
  var c = { high: 0, medium: 0, low: 0 }; r.findings.forEach(function (f) { c[f.sev]++; });
  return { stats: [['files', r.files], ['high', c.high], ['medium', c.medium], ['low', c.low]], items: r.findings.length ? r.findings.map(function (f) { return { sev: f.sev, title: f.title + ' (' + f.file + ':' + f.line + ')', text: f.fix }; }) : [{ sev: 'ok', title: 'No common theme problems found', text: 'Still run Lighthouse and test the checkout.' }] };
}
var SAMPLE_INPUTS = ['// FILE: sections/product.liquid\n<img src="{{ product.featured_image | img_url: \'600x\' }}" alt="{{ product.title }}">\n{% include \'product-card\' %}\n<script src="https://cdn.example.com/widget.js" />\n// FILE: functions.php\necho $_GET[\'q\'];\n$wpdb->query("DELETE FROM wp_posts WHERE ID = " . $id);\nquery_posts(\'cat=3\');\nif (isset($_POST[\'name\'])) { save($_POST[\'name\']); }'];
