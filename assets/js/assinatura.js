
const INFO_PLANOS = {
    basico: '✔ Leve 1 amigo por 15 dias para treinar | ✔ Área de musculação | ✔ Cadeira de massagem — <strong>R$ 49,99/mês</strong>',
    intermediario: '✔ Leve 3 amigos por 20 dias | ✔ Área de musculação e 2 aulas coletivas/mês | ✔ Cadeira de massagem — <strong>R$ 79,99/mês</strong>',
    premium: '✔ Acesso ilimitado a todas as academias | ✔ Aulas coletivas ilimitadas | ✔ Leve 5 amigos/mês | ✔ Cadeira de massagem — <strong>R$ 99,99/mês</strong>'
}

function atualizarInfo() {
    const plano = document.getElementById('plano').value
    const info = document.getElementById('planoInfo')
    info.innerHTML = plano ? INFO_PLANOS[plano] : 'Selecione um plano para ver os detalhes.'
}

async function assinarPlano() {
    const plano = document.getElementById('plano').value
    const diaPgto = document.getElementById('diaPgto').value
    const formaPgto = document.getElementById('formaPgto').value
    const idAluno = sessionStorage.getItem('alunoId')

    if (!plano || !diaPgto || !formaPgto) {
        alert('Preencha todos os campos!')
        return
    }
    if (!idAluno) {
        alert('Sessão expirada. Faça login novamente.')
        window.location.href = 'LOGIN.html'
        return
    }

    try {
        const response = await fetch('/assinar-plano', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ idAluno, plano, diaPgto, formaPgto })
        })

        const result = await response.json()

        if (response.ok) {
            sessionStorage.setItem('alunoPlano', plano)
            alert('Plano assinado com sucesso!')
            window.location.href = '/pages/LOGIN.html';
        } else {
            alert('Erro: ' + result.mensagem)
        }
    } catch (error) {
        alert('Erro ao assinar: ' + error.message)
    }
}
