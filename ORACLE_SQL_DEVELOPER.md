# 🗄️ Configurar Oracle SQL Developer para Rodar o Banco

## 📥 Passo 1: Baixar e Instalar Oracle SQL Developer e abrir as tabelas

### 1.1 - Download
- Acesse: https://www.oracle.com/tools/downloads/sqldev-downloads.html
- Baixe a versão **Windows** (não precisa instalação, é um ZIP)
- Descompacte em uma pasta (ex: `C:\sqldev`)

### 1.2 - Iniciar SQL Developer
- Vá para a pasta descompactada
- Execute: `sqldev.exe` ou `sqldeveloper.exe`
- Na primeira execução, escolha a pasta Java (aparecerá um diálogo)

---

## 🔌 Passo 2: Criar Conexão com Oracle

### 2.1 - Novo Banco de Dados Local (Recomendado)

Se **ainda não tem Oracle instalado**, instale:
- **Oracle Database 21c XE** (grátis): https://www.oracle.com/database/technologies/xe-downloads.html
- Ou **Oracle 19c** 
- Instale com usuário `system` e senha que você escolher

### 2.2 - Conectar no SQL Developer

1. **Abra SQL Developer**
2. No painel esquerdo, clique em: **Connections** → `+` (Novo)
3. Preencha com estas credenciais:
   - **Connection Name**: `Academia`
   - **Username**: `system`
   - **Password**: `sua_senha`
   - **Hostname**: `localhost`
   - **Port**: `1521`
   - **SID**: `XE`
   - **Service name**: deixe em branco

4. Clique em **Test** (deve dizer "Status: Success")
5. Clique em **Save** e depois **Connect**

---

## ✅ Passo 3: Executar o Script SQL

### Abrir e Executar o arquivo `.sql`

1. Em SQL Developer, vá para: **File** → **Open**
2. Selecione: CAMINHO DA SUA TABELA (bancoS.sql)
3. Clique em **Open**
4. O arquivo aparecerá na aba
5. Pressione **Ctrl + Enter** ou clique no botão ▶️ (Execute)
6. Veja a execução no painel de output

---

## 🎯 Verificar se o Banco foi Criado

Após executar o script, veja se as tabelas foram criadas:

### No SQL Developer:

1. Na aba **Connections**, expanda sua conexão
2. Procure por **Tables**
3. Você deve ver:
   - `Aluno`
   - `Treinador`
   - `exercicio`
   - `treino`
   - `protTreino`
   - `ficha`

Se vê as tabelas = **SUCESSO! ✅**

---

## 🔍 Ver Dados das Tabelas

Para visualizar os dados inseridos:

1. Expanda **Tables** → Clique com botão direito em `Aluno`
2. Escolha **Select Rows**
3. Verá todas as linhas da tabela `Aluno`

Ou escreva uma query:
```sql
SELECT * FROM Aluno;
SELECT * FROM Treinador;
SELECT COUNT(*) as total FROM exercicio;
```

---

**Pronto! Seu banco está criado! 🎉**

Agora pode rodar o Node.js normalmente:
```powershell
cd c:\Users\MASTER\Documents\GitHub\Projeto_Integrado_1
npm install
node index.js
```
