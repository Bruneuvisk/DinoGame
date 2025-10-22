# T‑Rex Runner (Electron)

Clone do jogo do dinossauro do Chrome, empacotado como **aplicativo desktop** com Electron.
> Sem usar sprites do Google: todo visual é desenhado por **canvas** (formas vetoriais).

## Como rodar

1. **Instale o Node.js** (recomendado 18+).
2. Abra um terminal na pasta do projeto e rode:
   ```bash
   npm install
   npm start
   ```

O jogo abrirá em uma janela 800×300.

## Controles
- **Espaço** ou **Seta ↑**: pular / iniciar
- **Seta ↓**: abaixar (agachar)
- **P**: pausar
- **R**: reiniciar

## Recursos implementados
- Física de pulo e gravidade fiel ao estilo do T‑Rex Runner
- Cactos e pterodáctilos (com alturas variadas)
- Aceleração progressiva, limite de velocidade
- Parallax simples de chão e ciclo **dia/noite** suave
- **Pontuação** e **HI SCORE** salvos em `localStorage`
- Sons `beep` (WebAudio) sem arquivos externos
- Tela de **Game Over** e reinício rápido
- Botão de Pausa na HUD

## Empacotar executável (opcional)
Já deixei scripts com `electron-packager`:
```bash
npm run build-win   # gera em dist/ para Windows x64
npm run build-linux # Linux x64
npm run build-mac   # macOS x64
```

> Obs.: Se der aviso de antivírus ao abrir um app sem assinatura, isso é esperado em builds locais.
