const fs = require('fs');
const file = '.github/workflows/build-android.yml';
let content = fs.readFileSync(file, 'utf8');

content = content.replace(
  'startsWith(github.ref, \"refs/tags/v\")',
  \"startsWith(github.ref, 'refs/tags/v')\"
);

fs.writeFileSync(file, content);
console.log('Fixed build-android.yml');
