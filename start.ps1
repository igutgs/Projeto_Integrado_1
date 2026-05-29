#!/usr/bin/env pwsh
# Script para iniciar Projeto_Integrado_1

Write-Host "🚀 Iniciando Projeto_Integrado_1..." -ForegroundColor Green

# Verificar se Node.js está instalado
$nodeCheck = node -v
if ($null -eq $nodeCheck) {
    Write-Host "❌ Node.js não encontrado! Instale Node.js antes." -ForegroundColor Red
    exit 1
}

Write-Host "✅ Node.js versão: $nodeCheck" -ForegroundColor Green

# Path do projeto
$projPath = "c:\Users\MASTER\Documents\GitHub\Projeto_Integrado_1"

# Verificar se .env existe
if (-not (Test-Path "$projPath\.env")) {
    Write-Host "⚠️  Arquivo .env não encontrado" -ForegroundColor Yellow
    Write-Host "Criando .env a partir de .env.example..." -ForegroundColor Yellow
    if (Test-Path "$projPath\.env.example") {
        Copy-Item "$projPath\.env.example" "$projPath\.env"
        Write-Host "✅ .env criado. EDITE COM SUAS CREDENCIAIS ORACLE!" -ForegroundColor Red
        Write-Host "Arquivo: $projPath\.env" -ForegroundColor Cyan
    }
}

# Instalar dependências se não existirem
Write-Host "`n📦 Verificando dependências..." -ForegroundColor Cyan

if (-not (Test-Path "$projPath\node_modules")) {
    Write-Host "Instalando dependências..." -ForegroundColor Cyan
    Set-Location $projPath
    npm install
}

# Iniciar o projeto
Write-Host "`n🎯 Iniciando servidor..." -ForegroundColor Green
Write-Host "Pressione Ctrl+C para parar`n" -ForegroundColor Yellow

Set-Location $projPath
npm start

Write-Host "`n✅ Servidor iniciado!" -ForegroundColor Green
Write-Host "📍 Acesse: http://localhost:3000" -ForegroundColor Cyan

