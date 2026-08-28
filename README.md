# Routes Extension

Uma extensão simples para Chrome e navegadores baseados em Chromium que permite salvar seus sites favoritos como rotas e abrir rapidamente apenas aqueles que ainda não estão abertos.

## Recursos

- Salve URLs como rotas rápidas
- Abra somente rotas que ainda não possuem uma aba correspondente aberta
- Remova rotas individualmente
- Normalização automática de URLs
- Proteção contra rotas duplicadas
- Idiomas disponíveis: Português, English e Español
- Preferência de idioma salva localmente
- Dados armazenados localmente com `chrome.storage.local`

## Instalação local

1. Baixe ou clone este repositório
2. Extraia os arquivos, caso tenha baixado um ZIP
3. Abra `chrome://extensions`
4. Ative o **Modo do desenvolvedor**
5. Clique em **Carregar sem compactação**
6. Selecione a pasta que contém `manifest.json`

A extensão será carregada e poderá ser fixada na barra do navegador.

## Estrutura

```text
routes-extension/
├── manifest.json
├── popup.html
├── popup.js
└── README.md
```

## Download

Para instalação manual, o GitHub permite baixar o código completo pelo botão **Code → Download ZIP**. Isso é preferível ao link de um ZIP anexado diretamente ao README, porque o download acompanha a versão atual do projeto.

## Permissões

- `tabs`: verifica as abas abertas para evitar abrir rotas duplicadas
- `storage`: salva as rotas e a preferência de idioma localmente

## Desenvolvimento

O projeto utiliza Manifest V3 e não depende de backend ou serviços externos para armazenar as rotas.

## Licença

Ainda não definida.
