
import fs from 'fs/promises';
import path from 'path';

const semverRegex = /^(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)(?:-((?:0|[1-9]\d*|\d*[a-zA-Z-][0-9a-zA-Z-]*)(?:\.(?:0|[1-9]\d*|\d*[a-zA-Z-][0-9a-zA-Z-]*))*))?(?:\+([0-9a-zA-Z-]+(?:\.[0-9a-zA-Z-]+)*))?$/;

async function validatePackageJson() {
    console.log('Running package.json validator...');
    try {
        const packageJsonPath = path.resolve(process.cwd(), 'package.json');
        const content = await fs.readFile(packageJsonPath, 'utf-8');
        const data = JSON.parse(content);

        const allDependencies = {
            ...data.dependencies,
            ...data.devDependencies,
            ...data.peerDependencies,
        };

        const invalidVersions = [];

        for (const [pkg, version] of Object.entries(allDependencies)) {
            if (typeof version !== 'string') {
                invalidVersions.push({ pkg, version, reason: 'Version is not a string' });
                continue;
            }
            // Allow file protocol, git, etc.
            if (version.startsWith('file:') || version.startsWith('git+')) {
                continue;
            }
            // Remove range characters
            const cleanVersion = version.replace(/[\^~=<>|]/g, '').trim();

            if (!semverRegex.test(cleanVersion)) {
                invalidVersions.push({ pkg, version, reason: `Invalid semver format: "${cleanVersion}"` });
            }
        }

        if (invalidVersions.length > 0) {
            console.error('Validation failed: Invalid versions found in package.json!');
            invalidVersions.forEach(({ pkg, version, reason }) => {
                console.error(`- ${pkg}: "${version}" (${reason})`);
            });
            process.exit(1);
        }

        console.log('package.json validation successful!');
    } catch (error) {
        console.error('An error occurred during package.json validation:', error);
        process.exit(1);
    }
}

validatePackageJson();
