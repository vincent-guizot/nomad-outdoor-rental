/** Pembangun WHERE kecil: setiap kondisi menambah parameter $n sendiri. */
function whereBuilder() {
  const clauses = [];
  const params = [];
  const add = (sql, ...values) => {
    let out = sql;
    for (const v of values) {
      params.push(v);
      out = out.replace("?", `$${params.length}`);
    }
    clauses.push(out);
  };
  return { add, params, sql: () => (clauses.length ? `WHERE ${clauses.join(" AND ")}` : "") };
}

module.exports = { whereBuilder };
