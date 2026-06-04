
document.querySelector('form').addEventListener('submit', async function(e) {
    e.preventDefault();

    const usuario = document.getElementById('usuario').value.trim();
    const senha = document.getElementById('senha').value.trim();

    const isEmail = usuario.includes('@');
    const data = {
        email: isEmail ? usuario : null,
        cpf: !isEmail ? usuario : null,
        senha: senha
    };

    try {
        const response = await fetch('/login-form', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(data)
        });

        const result = await response.json();

        if (response.ok) {
            sessionStorage.setItem('alunoNome',    result.usuario.NOME);
            sessionStorage.setItem('alunoAltura',  result.usuario.ALTURA || '');
            sessionStorage.setItem('alunoPeso',    result.usuario.PESO || '');
            sessionStorage.setItem('alunoId',      result.usuario.IDALUNO);
            sessionStorage.setItem('diasTreino',   JSON.stringify(result.diasTreino || []));
            sessionStorage.setItem('treinosAtrib', JSON.stringify(result.treinosAtrib || []));

            window.location.href = result.redirect;
        } else {
            alert('Erro: ' + result.mensagem);
        }
    } catch (error) {
        alert('Erro ao fazer login: ' + error.message);
    }
});