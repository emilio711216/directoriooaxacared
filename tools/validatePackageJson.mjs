// @ts-check
import { readFile } from 'fs/promises';
import { exit } from 'process';

/**
 * Validates that the package.json file has the expected properties.
 * This is useful to prevent accidental changes to the package.json file.
 * @returns {Promise<void>}
 */
async function validatePackageJson() {
  console.log('Validating package.json...');
  const packageJson = JSON.parse(await readFile('package.json', 'utf-8'));
  const errors = [];

  // Validate scripts
  if (!packageJson.scripts) {
    errors.push('The "scripts" property is missing.');
  } else {
    if (packageJson.scripts.dev !== 'next dev') {
      errors.push('The "dev" script should be "next dev".');
    }
    if (packageJson.scripts.start !== 'next start -p 8080') {
        errors.push('The "start" script should be "next start -p 8080".');
    }
    if (!packageJson.scripts['validate:pkg']) {
      errors.push('The "validate:pkg" script is missing.');
    }
  }

  // Validate packageManager
  if (!packageJson.packageManager) {
    errors.push('The "packageManager" property is missing.');
  } else if (!packageJson.packageManager.startsWith('npm@')) {
    errors.push('The "packageManager" should be a specific version of npm.');
  }

  // Validate engines
  if (!packageJson.engines) {
    errors.push('The "engines" property is missing.');
  } else if (!packageJson.engines.node) {
    errors.push('The "node" engine is missing.');
  }
  
  // Validate dependencies
  const allDependencies = {
      ...packageJson.dependencies, 
      ...packageJson.devDependencies
    };

  for (const [name, version] of Object.entries(allDependencies)) {
    if (!version || typeof version !== 'string') {
        errors.push(`Dependency "${name}" has an invalid version: ${version}.`);
        continue;
    }
    const invalidChars = ['^', '~', '>', '<', '='];
    if (invalidChars.some(char => version.startsWith(char))) {
        errors.push(`Dependency "${name}" should have an exact version, but found "${version}".`);
    }
  }


  if (errors.length > 0) {
    console.error('Validation failed with the following errors:');
    for (const error of errors) {
      console.error(`- ${error}`);
    }
    exit(1);
  }

  console.log('package.json is valid!');
}

validatePackageJson();
