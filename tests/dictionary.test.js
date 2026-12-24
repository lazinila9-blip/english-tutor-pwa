import test from 'node:test';
import assert from 'node:assert/strict';
import { dictionary, findDictionaryTerms, annotateKnownTerms } from '../dictionary.js';

test('dictionary contains economics and academic terms', () => {
  assert.equal(dictionary.inflation, 'инфляция');
  assert.equal(dictionary.gdp, 'ВВП');
  assert.equal(dictionary.abstract, 'аннотация');
});

test('findDictionaryTerms finds unique terms in text order', () => {
  const text = 'Inflation and interest rates affect GDP. The abstract summarizes the research.';
  const terms = findDictionaryTerms(text);
  assert.deepEqual(
    terms.map((item) => item.term),
    ['inflation', 'interest rates', 'gdp', 'abstract', 'summarizes', 'research']
  );
  assert.equal(terms[1].translation, 'процентные ставки');
});

test('findDictionaryTerms is case insensitive', () => {
  const terms = findDictionaryTerms('INFLATION affects Economic Growth.');
  assert.deepEqual(
    terms.map((item) => item.term),
    ['inflation', 'economic growth']
  );
});

test('findDictionaryTerms returns an empty list when nothing is known', () => {
  assert.deepEqual(findDictionaryTerms('Completely unknown words.'), []);
});

test('annotateKnownTerms adds translations inline', () => {
  assert.equal(
    annotateKnownTerms('Inflation affects GDP.'),
    'Inflation [инфляция] affects GDP [ВВП].'
  );
});
