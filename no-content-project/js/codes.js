const RESERVED = new Set(["1987", "2026", "0404", "0007", "1212"]);
const makeCode = () => { let code; do { code = String(Math.floor(1000 + Math.random() * 9000)); } while (RESERVED.has(code)); return code; };
export function createSessionCodes() {
  let first = makeCode(), second = makeCode();
  while (second === first) second = makeCode();
  return { paper: first, archive: second };
}
