# 🔧 Erro de Autenticação Oracle - Solução

## ❌ Erro: "ORA-01017: senha/nome do usuário inválido"

Isso significa que as **credenciais (usuário/senha) estão erradas** ou o **Oracle não está rodando**.

---

## ✅ Passo 1: Verificar se Oracle Está Rodando

### Windows - Verificar Serviço Oracle

1. Pressione **Windows + R**
2. Digite: `services.msc`
3. Procure por:
   - `OracleServiceXE` (se tiver Oracle XE)
   - `OracleServiceORCL` (se tiver Oracle standard)
   - `OracleOraDB21c` ou similar (outras versões)

4. Status deve ser: **Running** (em verde)
5. Se estiver **parado**, clique com botão direito → **Start**

**Aguarde 30 segundos** para o Oracle iniciar completamente.

---

## ✅ Passo 2: Encontrar Credenciais Corretas

### Opção A: Você Instalou Oracle Recentemente

✅ **Credenciais encontradas:**
- **Usuário:** `system`
- **Senha:** `Walle`

Use estas credenciais em todos os passos abaixo.

### Opção B: Oracle Já Estava Instalado

Tente estas credenciais padrão:

```
Usuário: system
Senha: oracle  (ou system, manager, password)

OU

Usuário: sys (precisa de "as sysdba")
Senha: oracle (ou a que você definiu)
```

---

## ✅ Passo 3: Testar Conexão no Terminal

### Usando PowerShell (Teste Rápido)

```powershell
# Use as credenciais encontradas:
sqlplus system/Walle@localhost:1521/XE

# Ou simplesmente:
sqlplus system/Walle
```

Se aparecer `SQL>` = **Funcionou! ✅**

Type `exit` para sair.

---

## ✅ Passo 4: Configurar SQL Developer com Credenciais Corretas

### Se descobriu a senha correta:

1. Abra **SQL Developer**
2. Vá em **Connections** → `+` (Novo)
3. Preencha com as credenciais:
   - **Connection Name**: `Academia`
   - **Username**: `system`
   - **Password**: `Walle`
   - **Hostname**: `localhost`
   - **Port**: `1521`
   - **SID**: `XE` (ou `ORCL` se for Oracle standard)

4. Clique em **Test** (deve dizer "Status: Success")

---

## 🆘 Passo 5: Resetar Senha do `system` (Se Não Lembra)

### Windows - Resetar via Command Prompt

⚠️ Isso precisa de **acesso de administrador**.

1. Abra **Command Prompt (cmd)** como **Administrador**
2. Execute:

```cmd
sqlplus / as sysdba
```

Se aparecer `SQL>`:
```sql
ALTER USER system IDENTIFIED BY nova_senha;
COMMIT;
EXIT;
```

Agora tente conectar com:
```
Usuário: system
Senha: nova_senha
```

---

## 🎯 Checklist de Diagnóstico

- [ ] Oracle está **rodando** (Services mostra "Running")?
- [ ] Você **sabe a senha** do `system`?
- [ ] Testou **sqlplus** no terminal com as credenciais?
- [ ] SQL Developer consegue **testar a conexão** com sucesso?
- [ ] Consegue ver `SQL>` quando conecta?

Se respondeu **SIM** a tudo → Pode rodar o Node.js!

---

## 📝 Configurar `.env` do Node.js

Após conseguir conectar no SQL Developer, edite o arquivo `.env`:

```
DB_USER=system
DB_PASS=SUA_SENHA_CORRETA
DB_CONNECT=localhost/XE
PORT=3000
```

Salve e tente rodar:
```powershell
cd c:\Users\MASTER\Documents\GitHub\Projeto_Integrado_1
node index.js
```

---

## 💬 Próximos Passos

1. **Qual é a mensagem exata no terminal quando conecta no SQL*Plus?**
2. **Qual é a versão do Oracle que você tem?** (XE, 19c, 21c?)
3. **Conseguiu resetar a senha com sucesso?**

Responda essas perguntas que resolvo! 🚀
