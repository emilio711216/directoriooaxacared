// tools/validatePackageJson.mjs
import fs from 'fs';
import path from 'path';

const packageJsonPath = path.resolve(process.cwd(), 'package.json');
const packageJsonContent = fs.readFileSync(packageJsonPath, 'utf-8');

try {
  JSON.parse(packageJsonContent);
  console.log('✅ package.json is valid JSON.');
} catch (error) {
  console.error('❌ Error: package.json is not valid JSON.', error);
  process.exit(1);
}
