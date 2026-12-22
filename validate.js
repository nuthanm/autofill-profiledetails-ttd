// Checks run while adding a person, so mistakes are caught before booking day.
const D = [[0,1,2,3,4,5,6,7,8,9],[1,2,3,4,0,6,7,8,9,5],[2,3,4,0,1,7,8,9,5,6],[3,4,0,1,2,8,9,5,6,7],[4,0,1,2,3,9,5,6,7,8],
  [5,9,8,7,6,0,4,3,2,1],[6,5,9,8,7,1,0,4,3,2],[7,6,5,9,8,2,1,0,4,3],[8,7,6,5,9,3,2,1,0,4],[9,8,7,6,5,4,3,2,1,0]];
const P = [[0,1,2,3,4,5,6,7,8,9],[1,5,7,6,2,8,3,0,9,4],[5,8,0,3,7,9,6,1,4,2],[8,9,1,6,0,4,3,5,2,7],
  [9,4,5,3,1,2,6,8,7,0],[4,2,8,6,5,7,3,9,0,1],[2,7,9,3,8,0,6,4,1,5],[7,0,4,6,9,1,3,2,5,8]];

// Aadhaar's last digit is a Verhoeff check digit, so typing slips can be detected offline.
export function validAadhaar(n) {
  if (!/^[2-9]\d{11}$/.test(n)) return false;
  return [...n].reverse().reduce((c, d, i) => D[c][P[i % 8][+d]], 0) === 0;
}

export function cleanPerson(p) {
  return {
    ...p,
    name: p.name.trim().replace(/\s+/g, ' '),
    age: p.age.trim(),
    idNumber: p.idNumber.replace(/[\s-]/g, '').toUpperCase(),
  };
}

// Returns { field: messageKey } for each problem.
export function checkPerson(p) {
  const e = {};
  if (!/^[A-Za-z][A-Za-z .']*$/.test(p.name)) e.name = 'errName';
  if (!/^\d{1,3}$/.test(p.age) || +p.age < 1 || +p.age > 120) e.age = 'errAge';
  if (!p.gender) e.gender = 'errGender';
  if (p.idType === 'aadhaar' ? !validAadhaar(p.idNumber) : !/^(?=.*\d)[A-Z0-9]{6,9}$/.test(p.idNumber)) {
    e.idNumber = p.idType === 'aadhaar' ? 'errAadhaar' : 'errPassport';
  }
  return e;
}
