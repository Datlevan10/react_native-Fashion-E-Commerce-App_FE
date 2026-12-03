import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

test('literal navigation destinations are registered', async () => {
    const filesToInspect = [
        'src/navigation/RootNavigator.js',
        'src/navigation/AdminDrawerNavigator.js',
        'src/components/Navbar/CustomTabNavigator.js',
    ];
    const registered = new Set();
    for (const file of filesToInspect) {
        const source = await readFile(file, 'utf8');
        for (const match of source.matchAll(/\['([^']+)',\s*\w+\]|name=["']([^"']+)["']/g)) {
            registered.add(match[1] || match[2]);
        }
    }

    const { output } = await import('node:child_process').then(({ execFileSync }) => ({
        output: execFileSync(
            'rg',
            ['-l', 'navigation\\.(navigate|replace|reset)\\(', 'src', '-g', '*.js'],
            { encoding: 'utf8' },
        ),
    }));
    const files = output.trim().split('\n').filter(Boolean);
    const invalid = [];
    for (const file of files) {
        const source = await readFile(file, 'utf8');
        for (const match of source.matchAll(
            /navigation\.(?:navigate|replace)\(\s*["']([^"']+)["']/g,
        )) {
            if (!registered.has(match[1])) invalid.push(`${file}: ${match[1]}`);
        }
    }
    assert.deepEqual(invalid, []);
});
