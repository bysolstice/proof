import { lint, sync } from '@vale-cli/vale';
import { execFile } from 'node:child_process';
import { mkdir, mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { afterAll, beforeAll, describe, expect, test } from 'vite-plus/test';

const cli = fileURLToPath(new URL('../src/cli.ts', import.meta.url));
const style = fileURLToPath(new URL('../vale', import.meta.url));

const catalog = `{
    "revokeKey": {
        "dialogTitle": "Revoke {name}?",
        "confirmButton": "revoke key",
        "dialogBody": "Scripts using this key stop working at once",
        "countLabel": "{count, plural, one {# Key} other {# keys}}",
        "accept": "Accept Invitation",
        "savedToast": "Saved "
    }
}
`;

const doc = `# Using it in an app

See [the setup guide](https://example.com/setup) for each step.

## A Heading Written Well Beyond Forty Characters

- create a key
- Simply run \`just check\`.
- Click Save to log in, e.g. now!
`;

const proof = (cwd: string, args: string[]): Promise<{ code: number; output: string; errors: string }> =>
    new Promise((resolve) => {
        execFile(process.execPath, [cli, ...args], { cwd }, (error, stdout, stderr) => {
            resolve({ code: error ? Number(error.code) : 0, output: stdout, errors: stderr });
        });
    });

describe('proof', () => {
    let app: string;

    beforeAll(async () => {
        app = await mkdtemp(join(tmpdir(), 'proof-'));
        await mkdir(join(app, 'lang/en-US'), { recursive: true });
        await writeFile(
            join(app, '.vale.ini'),
            `StylesPath = styles\nPackages = ${style}\n\n[lang/**/*.json]\nView = Solstice\nBasedOnStyles = Solstice\n`,
        );
        await writeFile(join(app, 'lang/en-US/keys.json'), catalog);
    });

    afterAll(async () => {
        await rm(app, { recursive: true, force: true });
    });

    test('reports each alert at its key, and each branch’s alert with its branch', async () => {
        // When / Then
        expect(await proof(app, ['lang/en-US/keys.json'])).toEqual({
            code: 1,
            output: [
                "lang/en-US/keys.json:4:27: error Solstice.TitleCase: revokeKey.confirmButton: Write this in Title Case: 'Revoke Key'.",
                'lang/en-US/keys.json:5:24: error Solstice.PeriodEnding: revokeKey.dialogBody: End this with a period.',
                "lang/en-US/keys.json:6:24: error Solstice.TitleCase: revokeKey.countLabel [count: other]: Write this in Title Case: '2 Keys'.",
                'lang/en-US/keys.json:8:24: error Solstice.Whitespace: revokeKey.savedToast: Remove the space at the start or end. A sentence is one message, never glued from pieces.',
                '',
            ].join('\n'),
            errors: '',
        });
    });

    test('rejects untyped keys when the app requires types', async () => {
        // When
        const { output } = await proof(app, ['--require-types', 'lang/en-US/keys.json']);

        // Then
        expect(output).toContain(
            'lang/en-US/keys.json:7:9: error Solstice.TypedKeys: revokeKey.accept: This key has no element-type suffix.',
        );
    });

    test('exits 0 on a clean catalog', async () => {
        // Given
        await writeFile(join(app, 'lang/en-US/clean.json'), '{"saveButton": "Save", "keysHint": "Use API keys."}\n');

        // When / Then
        expect(await proof(app, ['--require-types', 'lang/en-US/clean.json'])).toEqual({
            code: 0,
            output: '',
            errors: '',
        });
    });

    test('accepts the shared acronyms and the app’s own, in Acronyms and Spelling alike', async () => {
        // Given
        const vocabApp = join(app, 'vocab');

        await mkdir(join(vocabApp, 'styles/config/vocabularies/App'), { recursive: true });
        await mkdir(join(vocabApp, 'lang'));
        await writeFile(
            join(vocabApp, '.vale.ini'),
            `StylesPath = styles\nPackages = ${style}\nVocab = App\n\n[lang/*.json]\nView = Solstice\nBasedOnStyles = Solstice\n`,
        );
        await writeFile(join(vocabApp, 'styles/config/vocabularies/App/accept.txt'), 'SAMLs?\n');
        await writeFile(
            join(vocabApp, 'lang/keys.json'),
            '{"keysHint": "Use API keys, URLs, IDs, PDFs, CSV files, SSO, and 2FA.", "ssoHint": "Use SAML or SAMLs, not LDAP."}\n',
        );

        // When / Then
        expect(await proof(vocabApp, ['lang/keys.json'])).toEqual({
            code: 1,
            output: "lang/keys.json:1:85: error Solstice.Acronyms: ssoHint: 'LDAP' isn't an allowed acronym. Spell it out or add it to the app's vocabulary.\n",
            errors: '',
        });
    });

    test('lints a catalog given by a ./ or an absolute path', async () => {
        // When
        const runs = await Promise.all(
            ['./lang/en-US/keys.json', join(app, 'lang/en-US/keys.json')].map((path) => proof(app, [path])),
        );

        // Then
        expect(runs.map(({ output }) => output.includes('Solstice.TitleCase'))).toEqual([true, true]);
    });

    test('rejects a catalog that isn’t an object', async () => {
        // Given
        await writeFile(join(app, 'lang/en-US/list.json'), '["Save"]\n');

        // When / Then
        expect(await proof(app, ['lang/en-US/list.json'])).toEqual({
            code: 1,
            output: 'lang/en-US/list.json:1:1: error Solstice.CatalogSyntax: A catalog is a JSON object of keys.\n',
            errors: '',
        });
    });

    test('still reports the other catalogs when one can’t be read, and exits 2', async () => {
        // When
        const { code, output } = await proof(app, ['lang/en-US/missing.json', 'lang/en-US/keys.json']);

        // Then
        expect(code).toBe(2);
        expect(output).toContain('Solstice.TitleCase');
    });

    test('exits 2 with its usage when given no catalog', async () => {
        // When
        const { code, errors } = await proof(app, []);

        // Then
        expect(code).toBe(2);
        expect(errors).toMatch(/^Usage: proof \[--require-types\] <catalog\.json>\.\.\./);
    });

    test('leaves the app’s Markdown to Vale, which gives it the doc rules and none of the interface rules', async () => {
        // Given
        await writeFile(join(app, 'README.md'), doc);
        await sync({ cwd: app });

        // When
        const alerts = await lint('README.md', { cwd: app });

        // Then
        expect(alerts['README.md']?.map((alert) => [alert.Line, alert.Check])).toEqual([
            [1, 'Solstice.HeadingCase'],
            [8, 'Solstice.Banned'],
        ]);
    });
});
