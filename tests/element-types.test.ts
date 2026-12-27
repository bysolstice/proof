import { untypedKeys } from '../src/schema.ts';

import { describe, expect, test } from 'vite-plus/test';

describe('element-type suffixes', () => {
    test.for([
        'createButton',
        'sendingLoadingButton',
        'rememberDeviceCheckboxLabel',
        'breadcrumbAriaLabel',
        'firstDayRowLabel',
        'emailLabel',
        'description',
        'checkboxLabel',
        'loading',
        'membersLoading',
    ])('types %s', (key) => {
        // When / Then
        expect(untypedKeys({ [key]: 'x' })).toEqual([]);
    });

    test.for(['title', 'promoteTitle', 'body', 'rebutton', 'placeholder', 'invite'])('leaves %s untyped', (key) => {
        // When / Then
        expect(untypedKeys({ [key]: 'x' }).map((untyped) => untyped.pointer)).toEqual([`/${key}`]);
    });
});
