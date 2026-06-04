
const NOMES_TREINO = {
    1: 'Treino A — Peito',
    2: 'Treino B — Costas',
    3: 'Treino C — Pernas',
    4: 'Treino D — Ombro / Glúteo',
    5: 'Treino E — Full Body'
}
const NOMES_PLANO = {
    basico: 'Plano Básico',
    intermediario: 'Plano Intermediário',
    premium: 'Plano Premium'
}
const ORDEM_DIAS = ['Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado', 'Domingo']

document.addEventListener('DOMContentLoaded', () => {

    const nome = sessionStorage.getItem('alunoNome')
    if (!nome) { window.location.href = 'LOGIN.html'; return }

    const altura = sessionStorage.getItem('alunoAltura') || ''
    const peso = sessionStorage.getItem('alunoPeso') || ''
    const plano = sessionStorage.getItem('alunoPlano') || ''

    // Nome
    const h1 = document.querySelector('.UserText h1')
    if (h1) h1.textContent = `BEM VINDO, ${nome.split(' ')[0].toUpperCase()}`

    // Plano
    const planoEl = document.querySelector('.UserText p strong')
    if (planoEl) planoEl.textContent = plano ? NOMES_PLANO[plano] || plano.toUpperCase() : 'Sem plano'

    // Altura e peso
    const estaticBoxes = document.querySelectorAll('.imcInputs .EstaticBox')
    if (estaticBoxes[0]) estaticBoxes[0].textContent = altura ? altura + ' m' : '--'
    if (estaticBoxes[1]) estaticBoxes[1].textContent = peso ? peso + ' kg' : '--'

    preencherTreinos()

    document.querySelector('.BtnAlter').addEventListener('click', () => {
        document.getElementById('modalAlterarTreino').style.display = 'flex'
    })

    document.querySelector('.BtnCalc').addEventListener('click', calcularIMC)
    document.getElementById('btnRecalcularImc').addEventListener('click', recalcularIMC)
})

function preencherTreinos() {
    const dias = JSON.parse(sessionStorage.getItem('diasTreino') || '[]')
    const treinos = JSON.parse(sessionStorage.getItem('treinosAtrib') || '[]')

    const dayItems = document.querySelectorAll('.DayItem')
    ORDEM_DIAS.forEach((dia, idx) => {
        const box = dayItems[idx]?.querySelector('.EstaticBox')
        if (!box) return

        if (dias.includes(dia)) {
            const idTreino = treinos[dias.indexOf(dia) % treinos.length]
            box.textContent = NOMES_TREINO[idTreino] || `Treino ${idTreino}`
            box.style.color = '#e63946'
            box.style.cursor = 'pointer'
            box.style.opacity = '1'
            box.title = 'Clique para ver os exercícios'
            box.onclick = () => abrirModalTreino(idTreino, NOMES_TREINO[idTreino])
        } else {
            box.textContent = 'Descanso'
            box.style.color = ''
            box.style.cursor = ''
            box.style.opacity = '0.5'
            box.onclick = null
        }
    })
}

// ── Modal Exercícios ──
async function abrirModalTreino(idTreino, nomeTreino) {
    document.getElementById('modalTitulo').textContent = nomeTreino
    document.getElementById('modalCorpo').innerHTML = '<p>Carregando...</p>'
    document.getElementById('modalTreino').style.display = 'flex'

    try {
        const response = await fetch(`/treino/${idTreino}`)
        const data = await response.json()

        if (!data.exercicios || data.exercicios.length === 0) {
            document.getElementById('modalCorpo').innerHTML = '<p>Nenhum exercício encontrado.</p>'
            return
        }

        document.getElementById('modalCorpo').innerHTML = `
            <table class="TreinoTabela">
                <thead>
                    <tr>
                        <th>Exercício</th>
                        <th>Grupo Muscular</th>
                        <th>Séries</th>
                        <th>Reps</th>
                        <th>Descanso</th>
                    </tr>
                </thead>
                <tbody>
                    ${data.exercicios.map(e => `
                        <tr>
                            <td>${e.EXERCICIO}</td>
                            <td>${e.GRUPOMUSC}</td>
                            <td>${e.SERIES}</td>
                            <td>${e.REP}</td>
                            <td>${e.DESCANSO}</td>
                        </tr>`).join('')}
                </tbody>
            </table>`
    } catch (error) {
        document.getElementById('modalCorpo').innerHTML = '<p>Erro ao carregar exercícios.</p>'
    }
}

function fecharModal() {
    document.getElementById('modalTreino').style.display = 'none'
}

// ── Modal IMC ──
function abrirModalImc() {
    document.getElementById('modalImc').style.display = 'flex'
}

function fecharModalImc() {
    document.getElementById('modalImc').style.display = 'none'
}

function calcularIMC() {
    const altura = parseFloat(sessionStorage.getItem('alunoAltura'))
    const peso = parseFloat(sessionStorage.getItem('alunoPeso'))

    if (!altura || !peso) { abrirModalImc(); return }

    const imc = (peso / (altura * altura)).toFixed(2)
    document.getElementById('ResultadoImc').textContent = `${imc} — ${classificarIMC(imc)}`
}

function recalcularIMC() {
    const a = parseFloat(document.getElementById('imcAlturaInput').value)
    const p = parseFloat(document.getElementById('imcPesoInput').value)

    if (!a || !p) { alert('Preencha altura e peso!'); return }

    sessionStorage.setItem('alunoAltura', a)
    sessionStorage.setItem('alunoPeso', p)

    const estaticBoxes = document.querySelectorAll('.imcInputs .EstaticBox')
    if (estaticBoxes[0]) estaticBoxes[0].textContent = a + ' m'
    if (estaticBoxes[1]) estaticBoxes[1].textContent = p + ' kg'

    const imc = (p / (a * a)).toFixed(2)
    const resultado = `${imc} — ${classificarIMC(imc)}`
    document.getElementById('ResultadoImc').textContent = resultado
    document.getElementById('imcResultadoModal').textContent = 'Seu IMC: ' + resultado

    fecharModalImc()
}

function classificarIMC(imc) {
    if (imc < 18.5) return 'Abaixo do peso'
    if (imc < 25) return 'Peso normal'
    if (imc < 30) return 'Sobrepeso'
    return 'Obesidade'
}

// ── Modal Alterar Treino ──
function fecharModalAlterarTreino() {
    document.getElementById('modalAlterarTreino').style.display = 'none'
}

async function salvarNovoTreino() {
    const nivelAcademia = document.getElementById('novoNivel').value
    const intensidade = document.getElementById('novaIntensidade').value
    const diasTreino = Array.from(document.querySelectorAll('input[name="novosDias"]:checked')).map(cb => cb.value)
    const idAluno = sessionStorage.getItem('alunoId')

    if (!nivelAcademia || !intensidade) { alert('Preencha nível e intensidade!'); return }
    if (diasTreino.length === 0) { alert('Selecione pelo menos um dia!'); return }

    try {
        const response = await fetch('/alterar-treino', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ idAluno, nivelAcademia, intensidade, diasTreino })
        })

        const result = await response.json()

        if (response.ok) {
            sessionStorage.setItem('diasTreino', JSON.stringify(result.diasTreino))
            sessionStorage.setItem('treinosAtrib', JSON.stringify(result.treinosAtrib))
            preencherTreinos()
            fecharModalAlterarTreino()
            alert('Plano de treino atualizado!')
        } else {
            alert('Erro: ' + result.mensagem)
        }
    } catch (error) {
        alert('Erro ao salvar: ' + error.message)
    }
}