// Node module hooks that let plain CommonJS-typed CRA source files under src/data
// be loaded as ES modules without adding dependencies or touching package.json.
// - resolve: extensionless relative specifiers ('./timelinePeriods') get '.js'
// - load: '.js' files are forced to format 'module'; '.json' files are wrapped as
//   a default-exporting module so `import x from './y.json'` works without attributes.

export async function resolve(specifier, context, nextResolve) {
  if (specifier.startsWith('.') && !/\.(js|mjs|cjs|json|jsx)$/.test(specifier)) {
    try {
      return await nextResolve(`${specifier}.js`, context);
    } catch (error) {
      if (error?.code !== 'ERR_MODULE_NOT_FOUND') throw error;
    }
  }
  return nextResolve(specifier, context);
}

export async function load(url, context, nextLoad) {
  if (url.endsWith('.json')) {
    const { source } = await nextLoad(url, { ...context, format: 'text' });
    const text = typeof source === 'string' ? source : Buffer.from(source).toString('utf8');
    return { format: 'module', source: `export default ${text};\n`, shortCircuit: true };
  }
  if (url.endsWith('.js')) {
    const { source } = await nextLoad(url, { ...context, format: 'module-type' });
    return { format: 'module', source, shortCircuit: true };
  }
  return nextLoad(url, context);
}
