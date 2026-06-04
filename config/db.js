require('dotenv').config();

const oracledb = require('oracledb');

if (process.env.ORACLE_CLIENT_LIB_DIR) {
    try {
        oracledb.initOracleClient({ libDir: process.env.ORACLE_CLIENT_LIB_DIR });
    } catch (err) {
        console.warn('Não foi possível inicializar Oracle Client automaticamente:', err.message);
    }
}

const DB_CONFIG = {
    user: process.env.DB_USER || 'system',
    password: process.env.DB_PASS || '',
    connectString: process.env.DB_CONNECT || 'localhost/XE'
};

async function getConnection() {
    const conn = await oracledb.getConnection(DB_CONFIG);
    await conn.execute(`ALTER SESSION SET NLS_DATE_FORMAT = 'YYYY-MM-DD'`);
    return conn;
}

async function testConnection() {
    try {
        const conn = await getConnection();
        await conn.close();
        console.log('Conexão com Oracle realizada com sucesso!');
    } catch (err) {
        console.error('Erro ao conectar ao Oracle:', err.message || err);
    }
}

testConnection();

module.exports = {
    oracledb,
    getConnection
};