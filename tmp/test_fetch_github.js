const fs = require('fs');
const path = require('path');
const vm = require('vm');

const filePath = path.join(__dirname, '..', 'js', 'projectManager.js');
const code = fs.readFileSync(filePath, 'utf8');

const sandbox = {
  console,
  fetch,
  setTimeout,
  clearTimeout,
  window: {},
};
vm.createContext(sandbox);

try {
  vm.runInContext(code, sandbox, { filename: filePath });
  (async () => {
    const pm = sandbox.window.projectManager;
    if (!pm || typeof pm.fetchGithubRepo !== 'function') {
      console.error('projectManager.fetchGithubRepo not found');
      process.exit(2);
    }
    const repo = process.argv[2] || 'https://github.com/facebook/react';
    try {
      const info = await pm.fetchGithubRepo(repo);
      console.log(JSON.stringify(info, null, 2));
    } catch (err) {
      console.error('FETCH ERR', err && err.message ? err.message : err);
      process.exit(3);
    }
  })();
} catch (err) {
  console.error('EVAL ERR', err);
  process.exit(1);
}
