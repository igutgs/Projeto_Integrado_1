// Formulário de Dúvidas/Solicitações
document.getElementById('formContato').addEventListener('submit', async function(e) {
    e.preventDefault();

    const data = {
        nome:     document.getElementById('nome').value.trim(),
        email:    document.getElementById('email').value.trim(),
        cpf:      document.getElementById('cpf').value.trim(),
        unidade:  document.getElementById('unidade').value.trim(),
        mensagem: document.getElementById('mensagem').value.trim()
    };

    if (!data.nome || !data.email || !data.mensagem) {
        alert('Preencha os campos obrigatórios!');
        return;
    }

    try {
        const response = await fetch('/contato-form', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(data)
        });

        const result = await response.json();

        if (response.ok) {
            alert('Solicitação enviada com sucesso!');
            document.getElementById('formContato').reset();
        } else {
            alert('Erro: ' + result.mensagem);
        }
    } catch (error) {
        alert('Erro ao enviar: ' + error.message);
    }
});

// Formulário de Sugestão de Playlist
document.getElementById('formPlaylist').addEventListener('submit', async function(e) {
    e.preventDefault();

    const data = {
        musica:   document.getElementById('musica').value.trim(),
        unidade:  document.getElementById('unidadePlaylist').value.trim()
    };

    if (!data.musica) {
        alert('Informe o nome da música!');
        return;
    }

    try {
        const response = await fetch('/playlist-form', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(data)
        });

        const result = await response.json();

        if (response.ok) {
            alert('Sugestão enviada com sucesso!');
            document.getElementById('formPlaylist').reset();
        } else {
            alert('Erro: ' + result.mensagem);
        }
    } catch (error) {
        alert('Erro ao enviar: ' + error.message);
    }
});