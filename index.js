
const express = require('express')
const app = express()
const bodyParser = require("body-parser")
const Usuario = require('./config/Usuario')
const ClasseFicha = require('./models/ClasseFicha')
const { ClasseUsuario, ClasseUsuarioLogin } = require('./models/ClasseUsuario');
const { getConnection, oracledb } = require('./config/db');

app.use(bodyParser.urlencoded({ extended: false }))
app.use(bodyParser.json())
app.use(express.static('public'))
app.use(express.static('.'))

app.get('/', function (req, res) { res.sendFile(__dirname + '/index.html') })
app.get('/cadastro', function (req, res) { res.redirect('/pages/CADASTRO.html') })
app.get('/login', function (req, res) { res.redirect('/pages/LOGIN.html') })

// Buscar exercícios de um treino
app.get('/treino/:idTreino', async function (req, res) {
    try {
        const idTreino = parseInt(req.params.idTreino)
        const conn = await getConnection()
        const result = await conn.execute(
            `SELECT e.NOME as EXERCICIO, e.GRUPOMUSC, pt.SERIES, pt.REP, pt.DESCANSO
             FROM protTreino pt
             JOIN Exercicio e ON e.IDEXC = pt.IDEXC
             WHERE pt.IDTREINO = :id
             ORDER BY pt.IDEXC`,
            { id: idTreino },
            { outFormat: oracledb.OUT_FORMAT_OBJECT }
        )
        await conn.close()
        res.status(200).json({ exercicios: result.rows })
    } catch (error) {
        console.error('ERRO /treino:', error.message)
        res.status(500).json({ mensagem: error.message })
    }
})

// Rota de contato/solicitação
app.post('/contato-form', async function (req, res) {
    try {
        const { nome, email, cpf, unidade, mensagem } = req.body

        if (!nome || !email || !mensagem)
            return res.status(400).json({ mensagem: 'Preencha os campos obrigatórios' })

        const conn = await getConnection()
        await conn.execute(
            `INSERT INTO Solicitacao (nome, email, cpf, unidade, mensagem)
             VALUES (:nome, :email, :cpf, :unidade, :mensagem)`,
            {
                nome,
                email,
                cpf: cpf || null,
                unidade: unidade || null,
                mensagem
            },
            { autoCommit: true }
        )
        await conn.close()

        console.log('Solicitação recebida de:', email)
        res.status(200).json({ mensagem: 'Solicitação enviada com sucesso!' })

    } catch (error) {
        console.error('ERRO /contato-form:', error.message)
        res.status(500).json({ mensagem: error.message })
    }
})

// Rota de sugestão de playlist
app.post('/playlist-form', async function (req, res) {
    try {
        const { musica, unidade } = req.body

        if (!musica)
            return res.status(400).json({ mensagem: 'Informe o nome da música' })

        const conn = await getConnection()
        await conn.execute(
            `INSERT INTO Playlist (musica, unidade) VALUES (:musica, :unidade)`,
            {
                musica,
                unidade: unidade || null
            },
            { autoCommit: true }
        )
        await conn.close()

        console.log('Sugestão de música recebida:', musica)
        res.status(200).json({ mensagem: 'Sugestão enviada com sucesso!' })

    } catch (error) {
        console.error('ERRO /playlist-form:', error.message)
        res.status(500).json({ mensagem: error.message })
    }
})

// Assinar plano
app.post('/assinar-plano', async function (req, res) {
    try {
        const { idAluno, plano, diaPgto, formaPgto } = req.body
        if (!idAluno || !plano || !diaPgto || !formaPgto)
            return res.status(400).json({ mensagem: 'Preencha todos os campos' })

        const conn = await getConnection()
        await conn.execute(`DELETE FROM Assinatura WHERE IDALUNO = :id`, { id: idAluno }, { autoCommit: false })
        await conn.execute(
            `INSERT INTO Assinatura (idAluno, plano, formaPgto, diaPgto) VALUES (:idAluno, :plano, :formaPgto, :diaPgto)`,
            { idAluno, plano, formaPgto, diaPgto: parseInt(diaPgto) },
            { autoCommit: true }
        )
        await conn.close()
        res.status(200).json({ mensagem: 'Plano assinado com sucesso!', redirect: '/pages/LOGIN.html' })
    } catch (error) {
        console.error('ERRO /assinar-plano:', error.message)
        res.status(500).json({ mensagem: error.message })
    }
})

// Alterar plano de treino
app.post('/alterar-treino', async function (req, res) {
    try {
        const { idAluno, nivelAcademia, intensidade, diasTreino } = req.body
        if (!idAluno) return res.status(400).json({ mensagem: 'Aluno não identificado' })

        const dias = Array.isArray(diasTreino) ? diasTreino : (diasTreino ? [diasTreino] : [])
        const ficha = new ClasseFicha(idAluno, nivelAcademia, intensidade, dias)
        if (!ficha.validarNivel()) return res.status(400).json({ mensagem: 'Nível inválido' })
        if (!ficha.validarIntensidade()) return res.status(400).json({ mensagem: 'Intensidade inválida' })
        if (!ficha.validarDias()) return res.status(400).json({ mensagem: 'Selecione pelo menos um dia válido' })

        const conn = await getConnection()
        await conn.execute(`DELETE FROM Ficha WHERE IDALUNO = :id`, { id: idAluno }, { autoCommit: true })
        await conn.close()

        const conn2 = await getConnection()
        await conn2.execute(
            `UPDATE Aluno SET diasSemana = :dias WHERE IDALUNO = :id`,
            { dias: dias.join(','), id: idAluno },
            { autoCommit: true }
        )
        await conn2.close()

        const treinosAtrib = await ficha.salvar()
        res.status(200).json({ mensagem: 'Plano de treino atualizado!', diasTreino: dias, treinosAtrib })
    } catch (error) {
        console.error('ERRO /alterar-treino:', error.message)
        res.status(500).json({ mensagem: error.message })
    }
})

app.post('/cadastro-form', async function (req, res) {
    try {
        console.log('BODY RECEBIDO:', JSON.stringify(req.body, null, 2))

        let objUsuario = new ClasseUsuario(
            req.body.nome, req.body.email, req.body.tel,
            req.body.logradouro, req.body.num, req.body.complemento,
            req.body.bairro, req.body.cidade, req.body.uf,
            req.body.nascimento, req.body.senha, req.body.confirmarSenha
        )

        if (!objUsuario.validarNome()) return res.status(400).json({ mensagem: 'Nome inválido' })
        if (!await objUsuario.validarEmail()) return res.status(400).json({ mensagem: 'E-mail inválido ou já cadastrado' })
        if (!await objUsuario.validarTelefone()) return res.status(400).json({ mensagem: 'Telefone inválido ou já cadastrado' })
        if (!objUsuario.validarSenha()) return res.status(400).json({ mensagem: 'Senha inválida. Mínimo 8 caracteres, com letra maiúscula, minúscula, número e caractere especial' })
        if (!objUsuario.validarDataNascimento()) return res.status(400).json({ mensagem: 'Você deve ter pelo menos 18 anos' })
        if (!objUsuario.validarRua()) return res.status(400).json({ mensagem: 'Logradouro inválido' })
        if (!objUsuario.validarNumero()) return res.status(400).json({ mensagem: 'Número inválido' })
        if (!objUsuario.validarBairro()) return res.status(400).json({ mensagem: 'Bairro inválido' })
        if (!objUsuario.validarCidade()) return res.status(400).json({ mensagem: 'Cidade inválida' })
        if (!objUsuario.validarUF()) return res.status(400).json({ mensagem: 'UF inválido' })

        const diasTreino = Array.isArray(req.body.diasTreino)
            ? req.body.diasTreino
            : (req.body.diasTreino ? [req.body.diasTreino] : [])

        const ficha = new ClasseFicha(null, req.body.nivelAcademia, req.body.intensidade, diasTreino)
        if (!ficha.validarNivel()) return res.status(400).json({ mensagem: 'Nível de academia inválido' })
        if (!ficha.validarIntensidade()) return res.status(400).json({ mensagem: 'Intensidade inválida' })
        if (!ficha.validarDias()) return res.status(400).json({ mensagem: 'Selecione pelo menos um dia de treino válido' })

        const novoUsuarioData = {
            nome: objUsuario.nome, email: objUsuario.email, telefone: objUsuario.telefone,
            logradouro: objUsuario.rua, numero: objUsuario.numero, complemento: objUsuario.complemento,
            bairro: objUsuario.bairro, cidade: objUsuario.cidade, uf: objUsuario.uf,
            data_nascimento: req.body.nascimento, senha: objUsuario.getSenha(),
            cpf: req.body.cpf, rg: req.body.rg, cep: req.body.cep,
            altura: req.body.altura || null, peso: req.body.peso || null,
            tempo: req.body.tempo || null, dias: diasTreino.length || null,
            diasSemana: diasTreino.join(',')
        }

        const novoUsuario = await Usuario.create(novoUsuarioData)
        ficha.idAluno = novoUsuario.idAluno
        await ficha.salvar()

        res.status(200).json({
            mensagem: 'Cadastro realizado com sucesso!',
            redirect: '/pages/ASSINATURA.html',
            idAluno: novoUsuario.idAluno,
            nome: objUsuario.nome
        })

    } catch (error) {
        console.error('ERRO /cadastro-form:', error.message)
        res.status(500).json({ mensagem: error.message })
    }
})

app.post('/login-form', async function (req, res) {
    try {
        const { email, cpf, senha } = req.body

        let usuario = null
        if (email) usuario = await Usuario.findOne({ where: { email } })
        else if (cpf) usuario = await Usuario.findOne({ where: { cpf } })

        if (!usuario) return res.status(400).json({ mensagem: 'Usuário não encontrado' })
        if (usuario.SENHA !== senha) return res.status(400).json({ mensagem: 'Senha incorreta' })

        let treinosAtrib = []
        try {
            const conn = await getConnection()
            const fichaResult = await conn.execute(
                `SELECT IDTREINO FROM Ficha WHERE IDALUNO = :id ORDER BY IDTREINO`,
                { id: usuario.IDALUNO },
                { outFormat: oracledb.OUT_FORMAT_OBJECT }
            )
            treinosAtrib = fichaResult.rows.map(r => r.IDTREINO)
            await conn.close()
        } catch (err) {
            console.warn('Erro ao buscar ficha:', err.message)
        }

        let plano = null
        try {
            const conn = await getConnection()
            const planoResult = await conn.execute(
                `SELECT PLANO FROM Assinatura WHERE IDALUNO = :id`,
                { id: usuario.IDALUNO },
                { outFormat: oracledb.OUT_FORMAT_OBJECT }
            )
            if (planoResult.rows.length > 0) plano = planoResult.rows[0].PLANO
            await conn.close()
        } catch (err) {
            console.warn('Erro ao buscar plano:', err.message)
        }

        const diasTreino = usuario.DIASSEMANA ? usuario.DIASSEMANA.split(',') : []

        res.status(200).json({
            mensagem: 'Login realizado com sucesso!',
            redirect: '/pages/ALUNOS.html',
            usuario: {
                NOME: usuario.NOME,
                ALTURA: usuario.ALTURA,
                PESO: usuario.PESO,
                IDALUNO: usuario.IDALUNO,
                PLANO: plano
            },
            diasTreino,
            treinosAtrib
        })

    } catch (error) {
        console.error('ERRO /login-form:', error.message)
        res.status(500).json({ mensagem: error.message })
    }
})

const PORT = process.env.PORT || 3000
app.listen(PORT, function () {
    console.log(`Servidor rodando na porta ${PORT}`)
    console.log(`Acesse: http://localhost:${PORT}`)
})