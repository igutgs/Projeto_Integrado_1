
const { getConnection, oracledb } = require('./db');
 
async function findOne({ where }) {
    if (!where) return null;
 
    const allowed = ['email', 'telefone', 'cpf', 'idAluno'];
    let key = Object.keys(where)[0];
    if (!allowed.includes(key)) return null;
    let value = where[key];
 
    const sql = `SELECT * FROM Aluno WHERE ${key} = :v`;
    let conn;
    try {
        conn = await getConnection();
        const result = await conn.execute(sql, { v: value }, { outFormat: oracledb.OUT_FORMAT_OBJECT });
        await conn.close();
        return result.rows[0] || null;
    } catch (err) {
        if (conn) try { await conn.close(); } catch (e) {}
        throw err;
    }
}
 
async function create(data) {
    const fields = [
        'nome', 'cpf', 'rg', 'telefone', 'email', 'cep', 'logradouro', 'numero',
        'complemento', 'bairro', 'cidade', 'uf', 'nivelTreino', 'qtdTreino',
        'altura', 'peso', 'tempo', 'dias', 'diasSemana', 'senha'
    ];
    const camposNumericos = ['altura', 'peso', 'dias', 'qtdTreino'];
    const cols = [];
    const binds = {};
    const bindNames = [];
    for (const f of fields) {
        if (data[f] !== undefined && data[f] !== null && data[f] !== '') {
            cols.push(f);
            bindNames.push(':' + f);
 
            if (camposNumericos.includes(f)) {
                binds[f] = parseFloat(data[f]) || null;
            } else {
                binds[f] = String(data[f]);
            }
        }
    }
    if (data.data_nascimento) {
        cols.push('data_nascimento');
        const dataSanitizada = data.data_nascimento.replace(/[^0-9\-]/g, '');
        bindNames.push(`TO_DATE('${dataSanitizada}', 'YYYY-MM-DD')`);
    }
    const sql = `INSERT INTO Aluno (${cols.join(',')}) VALUES (${bindNames.join(',')}) RETURNING idAluno INTO :id`;
    console.log('SQL GERADO:', sql);
    console.log('BINDS:', JSON.stringify(binds));
    let conn;
    try {
        conn = await getConnection();
        binds.id = { dir: oracledb.BIND_OUT, type: oracledb.NUMBER };
        const result = await conn.execute(sql, binds, { autoCommit: true });
        const id = result.outBinds.id[0] || result.outBinds.id;
        await conn.close();
        return { idAluno: id };
    } catch (err) {
        if (conn) try { await conn.close(); } catch (e) {}
        throw err;
    }
}
 
module.exports = { findOne, create };