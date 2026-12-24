# Compasso

Jogo de ritmo para o navegador, com quatro setas e um editor para criar as próprias músicas.

## O que tem

- **Jogo:** acerte as setas no tempo para manter o instrumento tocando. Quatro dificuldades, treino e recordes.
- **Extremo:** a quarta dificuldade analisa a música, compõe notas novas dentro do tom e dos acordes, varia os trechos repetidos e acelera.
- **Editor:** grade estilo piano, acordes, modelos de ritmo, todos os tipos de compasso, tercinas e notas rápidas.
- **139 instrumentos:** os 128 do padrão General MIDI, mais baterias e percussões.
- **Toque ao lado:** segure a nota comprida e, sem soltar, dê um toque na nota do círculo, na coluna vizinha.
- **Velocidade variável:** quando o MIDI acelera ou desacelera, o som, as setas e a corrida da pista mudam juntos.
- **Setas automáticas:** criadas a partir do som, juntando instrumentos da mesma família (todas as guitarras e violões, por exemplo) em uma escolha só.
- **Instrumentos da fase:** quem cria escolhe quais dá para tocar, e o escolhido soa mais alto que os outros.
- **Importar partitura:** lê MusicXML (.musicxml, .xml, .mxl) e MIDI (.mid), com as mudanças de velocidade da música.
- **Aparência:** cores, tamanho, direção e formato das notas, posição da pista, e cada informação da partida no lugar que você quiser.

## Como rodar

Não precisa instalar nem compilar nada. Como o jogo carrega sons, ele precisa de um servidor simples, não basta abrir o arquivo:

```
python3 -m http.server 8000
```

Depois abra http://localhost:8000.

## Catálogo

No Claude, o catálogo usa o banco de dados de lá. No site, as músicas publicadas ficam em issues deste repositório, com o título começando em `[música]` e o código de uma ou mais músicas no texto: qualquer pessoa joga sem conta, e quem publica precisa de uma conta do GitHub. Quem publicou vê o botão **Tirar do catálogo**: ele abre uma issue com o título começando em `[remover]`, que só vale se vier da mesma conta. Fechar a issue da música também tira. Para pôr uma em destaque, dê a ela a etiqueta `destaque`.

Dá para trocar isso por um projeto do Supabase, em que ninguém precisa de conta:

1. Crie um projeto e rode `servidor/banco.sql` no SQL Editor.
2. Em `nuvem.js`, preencha `REDE` com o endereço do projeto e a chave **pública** (publishable). Nunca use a chave secreta.

Enquanto `REDE` estiver vazio, vale o catálogo pelas issues.

## Arquivos

| Arquivo | O que faz |
| --- | --- |
| `som.js`, `instrumentos.js` | sons, instrumentos e tempo |
| `musicas.js` | formato das músicas e códigos |
| `pista.js`, `jogo.js` | desenho da pista e o jogo |
| `mexe.js` | informações da partida e o modo de mover cada uma |
| `remix.js` | modo Extremo |
| `icone.svg`, `icone.js` | ícone da aba e a animação dele |
| `editor.js`, `desenho.js` | editor, ícones e painéis |
| `importa.js` | leitura de MusicXML e MIDI |
| `menu.js`, `telas.js` | menu, Jogar, Catálogo e Opções |
| `nuvem.js`, `servidor/banco.sql` | catálogo e músicas salvas |

## Créditos

- Pianos de cauda, forte e suave: Salamander Grand Piano, de Alexander Holm (CC BY 3.0), adaptado.
- Saxofone: tonejs-instruments, de Nicholaus Brosowsky (CC BY 3.0), adaptado.
- Elétrico anos 80: MusyngKite (CC BY-SA 3.0), adaptado.
- Guitarras e baixo: Black And Green Guitars e Black And Blue Basses, de Karoryfer Samples (CC0), com amplificador simulado no próprio jogo.
- Outros instrumentos e baterias: FluidR3 GM, de Frank Wen (MIT, veja `licencas.txt`).
- Ícones de piano, guitarra, violão, sintetizador, bateria e outros: Lucide (ISC).
