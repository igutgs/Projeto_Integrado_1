const { getConnection, oracledb } = require('./db');

async function bulkCreate(fichas) {
    let conn;
    try {
        conn = await getConnection();

        for (const f of fichas) {
            await conn.execute(
                `INSERT INTO Ficha (idAluno, idTreino) VALUES (:idAluno, :idTreino)`,
                { idAluno: f.idAluno, idTreino: f.idTreino },
                { autoCommit: false }
            );
        }

        await conn.commit();
        await conn.close();
    } catch (err) {
        if (conn) {
            try { await conn.rollback(); } catch (e) {}
            try { await conn.close(); } catch (e) {}
        }
        throw err;
    }
}

module.exports = { bulkCreate };