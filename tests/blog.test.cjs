// npm run test:insights. The blog editor's plain text <-> the blocks a post page draws.
const { test } = require('node:test');
const assert = require('node:assert');
const { posts, toBlocks, toText, slugify } = require('../.test-build-insights/blog.js');

test('the built-in posts survive a trip through the editor unchanged', () => {
  for (const p of posts) assert.deepStrictEqual(toBlocks(toText(p.body)), p.body, p.slug);
});

test('headings, lists, quotes and paragraphs', () => {
  assert.deepStrictEqual(toBlocks('## Head\r\nfirst line\nsecond line\n\n- one\n- two\n> said\n\n\nlast'), [
    { type: 'h2', text: 'Head' },
    { type: 'p', text: 'first line second line' },
    { type: 'ul', items: ['one', 'two'] },
    { type: 'quote', text: 'said' },
    { type: 'p', text: 'last' },
  ]);
  assert.deepStrictEqual(toBlocks('  \n\n'), []);
});

test('web address from a title', () => {
  assert.strictEqual(slugify('  Why don’t teams follow up? 3 fixes! '), 'why-dont-teams-follow-up-3-fixes');
});
