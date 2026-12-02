import fs from 'node:fs';
import path from 'node:path';
import ts from 'typescript';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const configFile = ts.readConfigFile(path.join(root, 'tsconfig.json'), ts.sys.readFile);
const config = ts.parseJsonConfigFileContent(configFile.config, ts.sys, root);
const program = ts.createProgram(config.fileNames, config.options);
const checker = program.getTypeChecker();
const entry = program.getSourceFile(path.join(root, 'src/index.ts'));
const exports = checker.getExportsOfModule(checker.getSymbolAtLocation(entry));
const classes = new Map();
const lifecycle = new Set(['constructor', 'render', 'connectedCallback', 'disconnectedCallback', 'firstUpdated', 'updated', 'willUpdate', 'update', 'shouldUpdate', 'createRenderRoot', 'formResetCallback', 'formDisabledCallback', 'formStateRestoreCallback', 'formAssociatedCallback']);
const text = node => node?.getText() ?? '';
const decorators = node => ts.canHaveDecorators(node) ? ts.getDecorators(node) ?? [] : [];
const doc = node => ts.displayPartsToString(checker.getSymbolAtLocation(node.name)?.getDocumentationComment(checker) ?? []);
const unique = rows => [...new Map(rows.map(row => [row.name, row])).values()];
const typeOf = node => checker.typeToString(checker.getTypeAtLocation(node), node, ts.TypeFormatFlags.NoTruncation | ts.TypeFormatFlags.InTypeAlias);
for (const symbol of exports) {
  const original = symbol.flags & ts.SymbolFlags.Alias ? checker.getAliasedSymbol(symbol) : symbol;
  for (const declaration of original.declarations ?? []) {
    if (!ts.isClassDeclaration(declaration)) continue;
    const registration = decorators(declaration).find(d => ts.isCallExpression(d.expression) && text(d.expression.expression) === 'customElement');
    if (!registration) continue;
    classes.set(text(declaration.name), { declaration, tag: registration.expression.arguments[0].text });
  }
}
function describe(name) {
  const { declaration, tag } = classes.get(name);
  const source = declaration.getSourceFile();
  const sourcePath = path.relative(root, source.fileName).replaceAll('\\', '/');
  const base = declaration.heritageClauses?.flatMap(c => c.types).find(t => classes.has(text(t.expression)));
  const inherited = base ? describe(text(base.expression)) : { properties: [], methods: [], events: [], tokens: [], getters: [] };
  const properties = [], methods = [], getters = [];
  for (const member of declaration.members) {
    if (member.modifiers?.some(m => [ts.SyntaxKind.PrivateKeyword, ts.SyntaxKind.ProtectedKeyword, ts.SyntaxKind.StaticKeyword].includes(m.kind))) continue;
    const memberName = text(member.name);
    const property = decorators(member).find(d => ts.isCallExpression(d.expression) && text(d.expression.expression) === 'property');
    if (property) {
      const options = property.expression.arguments[0];
      const option = key => options && ts.isObjectLiteralExpression(options) ? options.properties.find(p => text(p.name) === key)?.initializer : undefined;
      const attribute = option('attribute');
      properties.push({ name: memberName, attribute: attribute?.kind === ts.SyntaxKind.FalseKeyword ? null : attribute && ts.isStringLiteral(attribute) ? attribute.text : memberName.toLowerCase(), type: typeOf(member), default: text(member.initializer) || 'undefined', reflects: option('reflect')?.kind === ts.SyntaxKind.TrueKeyword, description: doc(member), owner: tag });
    } else if (ts.isMethodDeclaration(member) && !lifecycle.has(memberName)) {
      const signature = checker.getSignatureFromDeclaration(member);
      methods.push({ name: memberName, signature: memberName + checker.signatureToString(signature, member, ts.TypeFormatFlags.NoTruncation), description: doc(member), owner: tag });
    } else if (ts.isGetAccessor(member)) {
      getters.push({ name: memberName, type: typeOf(member), description: doc(member), owner: tag });
    }
  }
  const slots = unique([...source.text.matchAll(/<slot\b([^>]*)>/g)].map(m => ({ name: m[1].match(/\bname=["']([^"']+)["']/)?.[1] ?? '(default)' })));
  const events = [];
  function visit(node) {
    if (ts.isNewExpression(node) && text(node.expression) === 'CustomEvent' && node.arguments?.[0] && ts.isStringLiteral(node.arguments[0])) {
      events.push({ name: node.arguments[0].text, type: node.typeArguments?.map(text).join(', ') || 'CustomEvent', owner: tag });
    }
    ts.forEachChild(node, visit);
  }
  visit(declaration);
  const cssFiles = source.statements.filter(ts.isImportDeclaration).map(node => node.moduleSpecifier.text).filter(file => file.endsWith('.css?raw'));
  const css = cssFiles.map(file => fs.readFileSync(path.resolve(path.dirname(source.fileName), file.replace('?raw', '')), 'utf8')).join('\n');
  const tokens = unique([...css.matchAll(/--lw-comp-[a-z0-9-]+/g)].map(m => ({ name: m[0] })));
  const parts = unique([...source.text.matchAll(/\bpart=["']([^"']+)["']/g)].flatMap(m => m[1].split(/\s+/).map(name => ({ name }))));
  return { tag, className: name, source: sourcePath, family: sourcePath.split('/')[2], extends: base ? text(base.expression) : 'LitElement', properties: unique([...inherited.properties, ...properties]), getters: unique([...inherited.getters, ...getters]), methods: unique([...inherited.methods, ...methods]), slots, events: unique([...inherited.events, ...events]), tokens: unique([...inherited.tokens, ...tokens]), parts };
}
const components = [...classes.keys()].map(describe).sort((a, b) => a.tag.localeCompare(b.tag));
const pkg = JSON.parse(fs.readFileSync(path.join(root, 'package.json'), 'utf8'));
const output = path.join(root, 'website/data/api.json');
fs.mkdirSync(path.dirname(output), { recursive: true });
fs.writeFileSync(output, JSON.stringify({ package: pkg.name, version: pkg.version, components }, null, 2) + '\n');
console.log('Generated API reference for ' + components.length + ' exported components.');
