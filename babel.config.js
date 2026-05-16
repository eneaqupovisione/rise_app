// Replaces import.meta → {} for web (Safari rejects import.meta outside ES modules)
// Zustand v5 uses import.meta.env.MODE which breaks Metro web bundles
const importMetaWebPlugin = ({ types: t }) => ({
  visitor: {
    MetaProperty(path) {
      if (
        t.isIdentifier(path.node.meta, { name: 'import' }) &&
        t.isIdentifier(path.node.property, { name: 'meta' })
      ) {
        path.replaceWith(
          t.parenthesizedExpression(
            t.objectExpression([
              t.objectProperty(
                t.identifier('env'),
                t.objectExpression([
                  t.objectProperty(
                    t.identifier('MODE'),
                    t.memberExpression(
                      t.memberExpression(t.identifier('process'), t.identifier('env')),
                      t.identifier('NODE_ENV')
                    )
                  ),
                ])
              ),
            ])
          )
        );
      }
    },
  },
});

module.exports = function (api) {
  const isWeb = api.caller((cal) => !!(cal && cal.platform === 'web'));

  return {
    presets: [
      ['babel-preset-expo', { jsxImportSource: 'nativewind' }],
      'nativewind/babel',
    ],
    plugins: [
      [
        'module-resolver',
        {
          root: ['./'],
          alias: { '@': './src' },
        },
      ],
      ...(isWeb ? [importMetaWebPlugin] : []),
    ],
  };
};
