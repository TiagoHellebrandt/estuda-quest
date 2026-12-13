// O bundle web traz pacotes com `import.meta` (o print das telas, `npm run screens`). Sem a troca, o navegador dá
// "Cannot use import.meta outside a module". No aparelho e no Jest o resultado é o mesmo do preset padrão.
module.exports = function (api) {
  api.cache(true);
  return {
    presets: [['babel-preset-expo', { unstable_transformImportMeta: true }]],
  };
};
