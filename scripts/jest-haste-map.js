// Mapa de arquivos do Jest para este projeto (config `haste.hasteMapModulePath` no jest.config.js).
//
// O jest-haste-map ignora todo caminho absoluto que tenha `/.git/`, `/.hg/` ou `/.sl/`. O worktree dos gates
// periódicos do devloop fica em `.git/devloop/<feature>/periodic-wt`, e ali o Jest não achava nenhum teste
// ("No tests found"). Aqui o filtro das pastas de versão vale para o caminho relativo à pasta do projeto: a
// `.git` de dentro do projeto continua ignorada, e a pasta onde o projeto mora não conta. O padrão do usuário
// (`modulePathIgnorePatterns`, com caminho absoluto) e o `node_modules` seguem no caminho absoluto, como antes.
// Fica de fora o modo watch (`watch()`): o watcher recebe o `ignorePattern` de fábrica, então num projeto
// dentro de `.git` o `jest --watch` não vê mudanças. Os gates rodam `jest --ci`, sem watch.
const path = require('node:path');
const HasteMap = require('jest-haste-map').default;

const VCS_DIRECTORIES = new RegExp(
  ['.git', '.hg', '.sl']
    .map((vcs) => (path.sep + vcs + path.sep).replace(/[\\.]/g, '\\$&'))
    .join('|'),
);
const NODE_MODULES = `${path.sep}node_modules${path.sep}`;

class ProjectHasteMap extends HasteMap {
  constructor(options) {
    super(options);
    this._userIgnorePattern = options.ignorePattern;
    // `HasteMap.create` só chama `new` para um mapa próprio e não prepara o cache: fazemos isso aqui.
    this._cacheReady = this.setupCachePath(options);
  }

  async build() {
    await this._cacheReady;
    return super.build();
  }

  _ignore(filePath) {
    if (this._userIgnorePattern && this._userIgnorePattern.test(filePath)) return true;
    if (!this._options.retainAllFiles && filePath.includes(NODE_MODULES)) return true;
    const relative = path.relative(this._options.rootDir, filePath);
    const insideProject = !relative.startsWith('..') && !path.isAbsolute(relative);
    return VCS_DIRECTORIES.test(insideProject ? path.sep + relative : filePath);
  }
}

module.exports = ProjectHasteMap;
