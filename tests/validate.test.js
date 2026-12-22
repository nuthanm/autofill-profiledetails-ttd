import test from 'node:test';
import assert from 'node:assert/strict';
import { validAadhaar, cleanPerson, checkPerson } from '../validate.js';

const person = { name: 'Lakshmi Rao', age: '62', gender: 'female', idType: 'aadhaar', idNumber: '999941057058' };

test('accepts valid Aadhaar numbers', () => {
  for (const n of ['999941057058', '999971658847', '999933119405', '999955183433']) assert.ok(validAadhaar(n), n);
});

test('catches every single wrong digit in an Aadhaar number', () => {
  const good = person.idNumber;
  for (let i = 0; i < 12; i++) {
    for (let d = 0; d < 10; d++) {
      const typed = good.slice(0, i) + d + good.slice(i + 1);
      if (typed !== good) assert.equal(validAadhaar(typed), false, typed);
    }
  }
});

test('catches swapped neighbouring digits', () => {
  const good = person.idNumber;
  for (let i = 0; i < 11; i++) {
    const typed = good.slice(0, i) + good[i + 1] + good[i] + good.slice(i + 2);
    if (typed !== good) assert.equal(validAadhaar(typed), false, typed);
  }
});

test('rejects Aadhaar numbers of the wrong shape', () => {
  for (const n of ['', '99994105705', '9999410570580', '099941057058', '99994105705a']) assert.equal(validAadhaar(n), false, n);
});

test('tidies spaces and ID formatting', () => {
  const p = cleanPerson({ ...person, name: '  Lakshmi   Rao ', age: ' 62 ', idNumber: '9999 4105-7058' });
  assert.deepEqual(p, person);
});

test('accepts a complete person', () => assert.deepEqual(checkPerson(person), {}));

test('reports each problem on its own field', () => {
  assert.deepEqual(checkPerson({ ...person, name: 'లక్ష్మి' }), { name: 'errName' });
  for (const age of ['', '0', '121', '6x']) assert.deepEqual(checkPerson({ ...person, age }), { age: 'errAge' });
  assert.deepEqual(checkPerson({ ...person, gender: '' }), { gender: 'errGender' });
  assert.deepEqual(checkPerson({ ...person, idNumber: '999941057059' }), { idNumber: 'errAadhaar' });
  assert.deepEqual(checkPerson({ ...person, idType: 'passport', idNumber: 'PASSPORT' }), { idNumber: 'errPassport' });
  assert.deepEqual(checkPerson({ ...person, idType: 'passport', idNumber: 'A1234567' }), {});
});
