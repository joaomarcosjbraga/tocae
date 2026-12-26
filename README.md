# Tocaê

Reprodutor multimídia para Windows e Linux. Abra arquivos locais de áudio, vídeo e imagem por meio do seletor de arquivos, arrastando-os para a janela ou pelo menu de contexto do sistema.

![Demonstração do Tocaê](.github/captura.png)

## Recursos

- Reprodução de áudio e vídeo e visualização de imagens.
- Retomada da posição de reprodução por arquivo.
- Seleção de faixas de áudio e legendas em vídeos compatíveis.
- Repetição da mídia atual.
- Marcadores nomeáveis e captura de quadros em JPEG.
- Zoom e movimentação de vídeos e imagens.
- Preparação de vídeos MOV incompatíveis, preservando HDR quando possível.
- Associação a formatos de mídia e opção “Abrir com Tocaê” no sistema.

## Formatos compatíveis

| Categoria | Formatos |
|---|---|
| Vídeos | MP4, M4V, WebM, MKV, AVI, MOV, QT, OGV, MPG e MPEG |
| Áudios | MP3, M4A, AAC, WAV, FLAC, OGG, OGA, Opus e WebA |
| Imagens | JPG, JPEG, PNG, APNG, WebP, GIF, BMP, AVIF e HEIC |

Vídeos MOV são preparados temporariamente para reprodução: H.264 compatível é remuxado sem recodificação; os demais casos usam conversão. Quando há suporte a HEVC Main 10, o HDR é preservado; caso contrário, é convertido para SDR. O arquivo original não é alterado.

## Executar em desenvolvimento

Requisitos: Node.js 24 e npm.

```bash
npm install
npm run dev
```

## Comandos

| Comando | Descrição |
|---|---|
| `npm run dev` | Inicia o aplicativo em desenvolvimento |
| `npm run lint` | Verifica os estilos CSS |
| `npm test` | Executa os testes automatizados |
| `npm run typecheck` | Verifica os tipos TypeScript |
| `npm run build:linux` | Gera pacotes `.deb` e `.rpm` |
| `npm run build:windows` | Gera o instalador NSIS |
| `npm run audit:release` | Verifica o pacote gerado |

## Instalação

Os pacotes Linux são gerados para distribuições Debian/Ubuntu (`.deb`) e Fedora/Red Hat (`.rpm`). O instalador do Windows é NSIS. Os artefatos ficam em `release/`.

Os instaladores registram o Tocaê como opção para abrir formatos de mídia. A escolha do reprodutor padrão continua sob controle do sistema operacional.

## Atualizações

No Windows, o aplicativo baixa atualizações e solicita confirmação para reiniciar e instalá-las. No Linux, ele informa quando há uma versão nova, que deve ser instalada manualmente.

## Autor

Desenvolvido por [João M J Braga](https://github.com/joaomjbraga).

[Repositório no GitHub](https://github.com/joaomjbraga/tocae)
