const fs = require("fs");

// Convert string in base → BigInt (no precision loss)
function parseValue(base, value) {
  const b = BigInt(base);
  let result = 0n;
  for (let i = 0; i < value.length; i++) {
    const ch = value[i].toLowerCase();
    let digit;

    if (ch >= "0" && ch <= "9") {
      digit = BigInt(ch.charCodeAt(0) - "0".charCodeAt(0));
    } else {
      // handle letters a–z → 10–35
      digit = BigInt(ch.charCodeAt(0) - "a".charCodeAt(0) + 10);
    }

    result = result * b + digit;
  }
  return result;
}

// Lagrange interpolation to compute constant term (f(0))
function lagrangeConstant(points) {
  const k = points.length;
  let c = 0n;

  for (let i = 0; i < k; i++) {
    let xi = points[i][0];
    let yi = points[i][1];

    let num = 1n;
    let den = 1n;
    for (let j = 0; j < k; j++) {
      if (i !== j) {
        let xj = points[j][0];
        num *= -xj;
        den *= (xi - xj);
      }
    }

    let term = (yi * num) / den;
    c += term;
  }

  return c;
}

function solveForConstantC(file) {
  const raw = fs.readFileSync(file);
  const data = JSON.parse(raw);

  const k = data.keys.k;

  let points = [];
  let idx = 1;
  for (let key in data) {
    if (key === "keys") continue;
    if (points.length >= k) break;

    const base = parseInt(data[key].base);
    const val = data[key].value;
    const y = parseValue(base, val); // now safe BigInt
    points.push([BigInt(idx), y]);
    idx++;
  }

  const c = lagrangeConstant(points);
  console.log(`Constant c from ${file}: ${c}`);
}

// Run for both files
solveForConstantC("data1.json");
solveForConstantC("data2.json");
