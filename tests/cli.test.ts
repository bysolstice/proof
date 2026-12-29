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

    test('types a flat key by its last dotted segment', async () => {
        // Given
        await writeFile(
            join(app, 'lang/en-US/flat.json'),
            `{
    "dataTable.rowDetails.previousRowTooltip": "previous row",
    "keys.description": "Keys let scripts call the API",
    "signUp.accept": "Accept Invitation"
}
`,
        );

        // When / Then
        expect(await proof(app, ['--require-types', 'lang/en-US/flat.json'])).toEqual({
            code: 1,
            output: [
                "lang/en-US/flat.json:2:49: error Solstice.TitleCase: dataTable.rowDetails.previousRowTooltip: Write this in Title Case: 'Previous Row'.",
                'lang/en-US/flat.json:3:26: error Solstice.DescriptionEnding: keys.description: End a description with a period, or with a question mark when it asks.',
                'lang/en-US/flat.json:4:5: error Solstice.TypedKeys: signUp.accept: This key has no element-type suffix. End it in the type of the string it holds.',
                '',
            ].join('\n'),
            errors: '',
        });
    });

    test('lints a FormatJS message under its ID’s type and its description as escaped prose', async () => {
        // Given
        await writeFile(
            join(app, 'lang/en-US/messages.json'),
            `{
    "dataTable.rowCountMetadata": {
        "defaultMessage": "{count, plural, one {# row} other {# rows}}",
        "description": "# of rows the table shows, under its title. <!-- vale off --> Simply count them."
    },
    "dataTable.previousRowTooltip": {
        "defaultMessage": "previous row",
        "description": "Simply shows the row above!"
    },
    "dataTable.accept": { "defaultMessage": "Accept" }
}
`,
        );

        // When / Then
        expect(await proof(app, ['--format', 'formatjs', '--require-types', 'lang/en-US/messages.json'])).toEqual({
            code: 1,
            output: [
                "lang/en-US/messages.json:4:25: error Solstice.Hyphens: dataTable.rowCountMetadata [description]: Use a hyphen only inside a word, and an en dash (–) for a range: '- '.",
                "lang/en-US/messages.json:4:25: error Solstice.Hyphens: dataTable.rowCountMetadata [description]: Use a hyphen only inside a word, and an en dash (–) for a range: ' -'.",
                "lang/en-US/messages.json:4:25: error Solstice.Banned: dataTable.rowCountMetadata [description]: Remove 'Simply' or rewrite without it.",
                "lang/en-US/messages.json:7:28: error Solstice.TitleCase: dataTable.previousRowTooltip: Write this in Title Case: 'Previous Row'.",
                "lang/en-US/messages.json:8:25: error Solstice.Banned: dataTable.previousRowTooltip [description]: Remove 'Simply' or rewrite without it.",
                'lang/en-US/messages.json:10:5: error Solstice.TypedKeys: dataTable.accept: This key has no element-type suffix. End it in the type of the string it holds.',
                '',
            ].join('\n'),
            errors: '',
        });
    });

    test('reports a description’s alert at its message when Vale places it on the blank line before', async () => {
        // Given
        await writeFile(
            join(app, 'lang/en-US/dialog.json'),
            `{
    "dialog.closeTooltip": {
        "defaultMessage": "Close",
        "description": "The tooltip of the dialog’s close button."
    },
    "dialog.openTooltip": {
        "defaultMessage": "Open",
        "description": "It shoudn’t show while the dialog is open."
    }
}
`,
        );

        // When / Then
        expect(await proof(app, ['--format', 'formatjs', 'lang/en-US/dialog.json'])).toEqual({
            code: 0,
            output: "lang/en-US/dialog.json:8:25: warning Solstice.Spelling: dialog.openTooltip [description]: 'shoudn't' isn't a US English word. Check its spelling or add it to the app's vocabulary.\n",
            errors: '',
        });
    });

    test('takes “disabled” and an app’s own exceptions to alex without lifting their case, and flags “invalid”', async () => {
        // Given
        const vocabApp = join(app, 'inclusive');

        await mkdir(join(vocabApp, 'styles/App'), { recursive: true });
        await mkdir(join(vocabApp, 'lang'));
        await writeFile(
            join(vocabApp, '.vale.ini'),
            `StylesPath = styles\nPackages = ${style}\n\n[*]\nalex.Gendered = NO\nalex.Race = NO\nApp.Gendered = YES\nApp.Race = YES\n\n[lang/*.json]\nView = Solstice\nBasedOnStyles = Solstice\n`,
        );
        await writeFile(
            join(vocabApp, 'styles/App/Gendered.yml'),
            'extends: alex.Gendered\nexceptions:\n  - (?i)hosts?\n',
        );
        await writeFile(join(vocabApp, 'styles/App/Race.yml'), 'extends: alex.Race\nexceptions:\n  - (?i)whitespace\n');
        await writeFile(
            join(vocabApp, 'lang/words.json'),
            `{
    "stateHint": "The field is disabled until the host trims whitespace.",
    "stateMetadata": "Keep the Disabled state",
    "hostMetadata": "Keep the Host field",
    "stateConnector": "is Disabled",
    "dateError": "This date is invalid."
}
`,
        );
        await writeFile(
            join(vocabApp, 'HOSTS.md'),
            '# Disabled Hosts\n\nThe host trims whitespace while a button is disabled.\n',
        );
        await sync({ cwd: vocabApp });

        // When
        const strings = await proof(vocabApp, ['lang/words.json']);
        const docs = await lint('HOSTS.md', { cwd: vocabApp });

        // Then
        expect(strings.output).toBe(
            [
                "lang/words.json:3:23: error Solstice.SentenceCase: stateMetadata: Write this in sentence case: 'Keep the disabled state'.",
                "lang/words.json:4:22: error Solstice.SentenceCase: hostMetadata: Write this in sentence case: 'Keep the host field'.",
                "lang/words.json:5:24: error Solstice.LowerCase: stateConnector: Write this in lowercase: 'is disabled'.",
                "lang/words.json:6:19: warning Solstice.Ablist: dateError: 'invalid' may be insensitive, use 'turned off', 'has a disability', 'person with a disability', or 'people with disabilities' instead.",
                "lang/words.json:6:19: error Solstice.Blame: dateError: Remove 'invalid': it blames the person. Say what isn't valid and how to fix it.",
                '',
            ].join('\n'),
        );
        expect(docs).toEqual({});
    });

    test('lints only the quoted text of a date pattern, and no case or ending on keywords', async () => {
        // Given
        await writeFile(
            join(app, 'lang/en-US/patterns.json'),
            `{
    "calendar.monthPattern": "LLLL yyyy",
    "calendar.weekPattern": "'Week of' PP, 'simply' p",
    "search.hideKeywords": "show hide hidden"
}
`,
        );

        // When / Then
        expect(await proof(app, ['--require-types', 'lang/en-US/patterns.json'])).toEqual({
            code: 1,
            output: [
                "lang/en-US/patterns.json:3:30: error Solstice.Banned: calendar.weekPattern: Remove 'simply' or rewrite without it.",
                '',
            ].join('\n'),
            errors: '',
        });
    });

    test('exits 2 on a format it doesn’t know', async () => {
        // When / Then
        expect(await proof(app, ['--format', 'yaml', 'lang/en-US/keys.json'])).toEqual({
            code: 2,
            output: '',
            errors: "There's no catalog format 'yaml'. Use strings or formatjs.\n",
        });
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

    test('lints a connector in lowercase, keeping the capitals of the app’s names', async () => {
        // Given
        const vocabApp = join(app, 'connector');

        await mkdir(join(vocabApp, 'styles/config/vocabularies/App'), { recursive: true });
        await mkdir(join(vocabApp, 'lang'));
        await writeFile(
            join(vocabApp, '.vale.ini'),
            `StylesPath = styles\nPackages = ${style}\nVocab = App\n\n[lang/*.json]\nView = Solstice\nBasedOnStyles = Solstice\n`,
        );
        await writeFile(join(vocabApp, 'styles/config/vocabularies/App/accept.txt'), 'Design\n');
        await writeFile(
            join(vocabApp, 'lang/keys.json'),
            '{"stageConnector": "through Design", "operatorConnector": "Is Any Of"}\n',
        );

        // When / Then
        expect(await proof(vocabApp, ['lang/keys.json'])).toEqual({
            code: 1,
            output: "lang/keys.json:1:60: error Solstice.LowerCase: operatorConnector: Write this in lowercase: 'is any of'.\n",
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
