const { bulkCreate } = require('../config/Ficha');

class ClasseFicha {

    constructor(idAluno, nivelAcademia, intensidade, diasTreino) {
        this.idAluno       = idAluno
        this.nivelAcademia = nivelAcademia
        this.intensidade   = intensidade
        this.diasTreino    = Array.isArray(diasTreino)
            ? diasTreino
            : (diasTreino ? diasTreino.split(',') : [])
    }

    validarNivel() {
        const validos = ['iniciante', 'intermediario', 'avancado']
        return !!(this.nivelAcademia && validos.includes(this.nivelAcademia))
    }

    validarIntensidade() {
        const validos = ['leve', 'moderado', 'intenso']
        return !!(this.intensidade && validos.includes(this.intensidade))
    }

    validarDias() {
        const validos = ['Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado', 'Domingo']
        if (!this.diasTreino || this.diasTreino.length === 0) return false
        return this.diasTreino.every(dia => validos.includes(dia))
    }

    escolherTreinos() {
        const qtd = this.diasTreino.length
        if (qtd <= 2) return [5]
        if (qtd === 3) return [1, 2, 3]
        if (qtd === 4) return [1, 2, 3, 4]
        return [1, 2, 3, 4, 5]
    }

    async salvar() {
        const treinosIds = this.escolherTreinos()
        const fichas = treinosIds.map(idTreino => ({
            idAluno: this.idAluno,
            idTreino: idTreino
        }))
        await bulkCreate(fichas)
        return treinosIds
    }
}

module.exports = ClasseFicha