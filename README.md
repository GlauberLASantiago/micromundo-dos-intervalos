# 🐢 Tartaruga Musical — Micromundo dos Intervalos

**Crie melodias por intervalos ou conduza a tartaruga pela partitura em 210 desafios de leitura.**

[Acesse o aplicativo](https://glauberlasantiago.github.io/micromundo-dos-intervalos/)

## Sobre o aplicativo

O Tartaruga Musical é um recurso educacional para o ensino e a aprendizagem de música por meio da experimentação e da criação melódica. Inspirado nos micromundos de Seymour Papert e na linguagem LOGO, permite construir sequências musicais com comandos de intervalos.

Na **Criação livre**, a tartaruga percorre um gráfico de altura e tempo. No **Desafio de leitura**, ela se move sobre as notas de uma partitura em clave de sol. Os dois modos usam os mesmos comandos de intervalo e compartilham o instrumento escolhido. A partitura aparece apenas no desafio.

## Como utilizar

Em um computador ou celular, [abra o aplicativo](https://glauberlasantiago.github.io/micromundo-dos-intervalos/) e escolha um modo. Para uso local, baixe e extraia o projeto completo e abra `index.html`, mantendo os arquivos de apoio nas respectivas pastas. O primeiro carregamento de cada instrumento requer internet.

### Criação livre

1. Escolha uma música de demonstração, um contorno ou uma nota inicial para criar sua própria melodia.
2. Na caixa **Escreva os intervalos**, digite os comandos separados por espaços.
3. Observe as notas, os pontos e a linha do gráfico. Cada comando completo atualiza a sequência e toca a nota acrescentada.
4. Use **Tocar melodia** para ouvir toda a sequência ou **Próxima nota** para avançar passo a passo.
5. Experimente outro ritmo, ajuste o andamento e a reverberação ou selecione uma missão musical.
6. Para registrar a atividade, preencha o nome do aluno abaixo da caixa de intervalos e gere o relatório em PDF.

### Desafio de leitura

A coleção **Pílulas de Leitura Musical — Clave de sol** tem três séries de 70 trechos. A sequência de **Próxima** é A1 a A70, B1 a B70 e C1 a C70. Os seletores **Série** e **Trecho** permitem ir direto a qualquer dia.

1. Ouça a nota inicial. A tartaruga já começa nela. Leia o intervalo até o próximo ataque.
2. Digite um código e confirme com **espaço** ou **Enter**. Considere a direção, a distância entre os nomes das notas, a armadura e os acidentes.
3. A cada acerto, a tartaruga avança e acompanha as subidas e descidas da melodia. Ela fica próxima à nota, deixando espaço para hastes, barras e sinais. O círculo indica a nota atual. Um erro mantém a última posição correta e seleciona o comando para substituição. Corrija-o e confirme de novo.
4. Use **Tocar meu percurso** para escutar a parte já resolvida com o ritmo da partitura. A reprodução inclui a duração completa da última nota alcançada. Em telas estreitas, deslize a pauta horizontalmente.
5. Ajuste **Andamento (BPM)** pelo campo numérico ou pela barra. O controle da leitura vai de 40 a 220 BPM e começa em 120. Você pode alterá-lo durante a reprodução, sem recomeçar o percurso. O valor permanece ao trocar de trecho e é independente da criação livre.
6. Para guardar o percurso, use **Exportar resultado em PDF** a qualquer momento. **Recomeçar** limpa a resposta da pílula. Trocar de trecho também inicia uma resposta nova. Alternar os modos preserva o trabalho de cada um enquanto a página estiver aberta. Recarregar a página reinicia a sessão.

As pausas e as pequenas notas de ornamento não exigem comandos. Uma nota ligada por prolongamento continua o som anterior e a tartaruga atravessa a ligadura automaticamente. Para um novo ataque na mesma nota, use `1j`.

O pulso corresponde à semínima. A 60 BPM, cada nota e pausa dura o dobro do tempo que dura a 120 BPM. O percurso preserva as proporções do MusicXML, incluindo pontos de aumento, quiálteras e ligaduras. Nos nove trechos marcados com *swing*, a primeira colcheia de cada par ocupa dois terços do pulso. As pequenas notas de ornamento não têm duração definida nos arquivos. Elas usam até um terço do tempo da nota principal, mantendo o próximo ataque no lugar.

## Comandos de intervalos

Cada comando parte da nota anterior. Por exemplo, começando em **Dó4**:

```text
a2ma a2ma a2me
```

Produz **Dó4 → Ré4 → Mi4 → Fá4**.

| Código | Significado |
| --- | --- |
| `1j` | Primeira justa: repete a nota |
| `a2ma` | Segunda maior ascendente |
| `a2me` | Segunda menor ascendente |
| `d3me` | Terça menor descendente |
| `a5j` | Quinta justa ascendente |
| `a1aum` | Primeira aumentada ascendente |
| `d1aum` | Primeira aumentada descendente |

`a` indica movimento ascendente e `d`, descendente. As qualidades são `ma` (maior), `me` (menor), `j` (justo), `aum` (aumentado) e `dim` (diminuto). São aceitos intervalos simples e compostos até a 22ª, incluindo `a9ma`, `d10me` e `a15j`.

Os atalhos `u`, `=` e as formas `a1j` e `d1j` são convertidos para `1j` no campo de texto. As primeiras aumentadas mantêm seus comandos direcionais.

O aplicativo preserva a grafia musical: Ré♯ e Mi♭ podem ter o mesmo som no temperamento igual, mas continuam sendo notas escritas de formas diferentes. Quando notas consecutivas têm a mesma altura e o mesmo nome, o gráfico identifica apenas a primeira delas.

## Músicas de demonstração

| Música | Nota inicial | Observações |
| --- | --- | --- |
| Marcha Soldado | Sol4 | Música inicial do aplicativo |
| O Cravo Brigou com a Rosa | Fá4 | Si♭ maior, um tom abaixo do MusicXML de referência |
| Ode à Alegria | Fá♯4 | Tema da Nona Sinfonia de Beethoven |

Ao carregar uma dessas músicas, seu **ritmo original** é selecionado automaticamente. Marcha Soldado e O Cravo Brigou com a Rosa preservam as durações e pausas dos arquivos MusicXML fornecidos. Ode à Alegria mantém o ritmo original da demonstração.

A opção **Ritmo original da música** recupera essas durações após experimentar outros padrões. As referências a Ode à Alegria aparecem apenas quando essa melodia está sendo exibida. O arquivo `o-cravo-brigou-com-a-rosa.musicxml` permanece na tonalidade original como referência.

## Contornos de paisagens e objetos

O seletor de demonstrações inclui **Montanhas, Vale entre montanhas, Ilha, Prédios, Castelo, Dunas, Ponte em arco e Veleiro**, com prévia da silhueta usada para gerar cada melodia.

Há contornos diatônicos em Dó maior e contornos cromáticos. As silhuetas são amostradas e convertidas em alturas. Amostras consecutivas na mesma altura são reunidas em uma única nota mais longa, preservando a largura do trecho. O ritmo escolhido ajusta essas durações.

## Ritmos e andamento na criação livre

Há **30 padrões rítmicos gerais**, além dos seguintes espaçamentos:

- **Uniforme:** meio pulso por nota.
- **Quadrática:** espaçamentos crescentes de 0,25 a 1,25 pulsos.
- **Logarítmica:** espaçamentos crescentes entre os mesmos limites, com outro perfil de crescimento.
- **Cossenoidal:** variação suave entre 0,25 e 1,25 pulsos.
- **Fibonacci (intervalos):** ciclo 1, 1, 2, 3, 5, 8, 13, 21, dividido por 8.
- **Aleatória (exemplo fixo):** sequência determinística, igual a cada aplicação.

A mudança de ritmo altera os tempos e preserva as notas, os comandos e a nota inicial. Nos contornos, as durações também consideram a largura dos trechos agrupados. O painel de ritmo pode ser expandido para consultar os espaçamentos em pulsos.

O andamento é ajustável entre **40 e 220 BPM**. A **reverberação** varia de 0% a 100%, começa em 25% e pode ser ajustada durante a reprodução.

## Instrumentos e som

Escolha um dos **128 programas General MIDI** em **Instrumento**. O padrão é o piano de cauda. Para estudar alturas, experimente também flauta, clarinete ou violino. Os programas de efeitos sonoros podem dificultar a identificação da altura.

O aplicativo usa amostras MP3 do [FluidR3_GM](https://github.com/gleitz/midi-js-soundfonts) pela Web Audio API. Só baixa o arquivo do instrumento selecionado ou tocado e só decodifica as notas necessárias. Ao trocar durante uma melodia, o novo som entra nas próximas notas depois do carregamento. Um timbre usado recentemente pode ser reaproveitado da memória.

Se o áudio falhar, confira a conexão e pressione o botão de reprodução de novo. Se uma troca falhar, o seletor retorna ao timbre anterior. A síntese FM foi removida. O aviso de erro é um ruído curto gerado separadamente. A leitura e a edição continuam disponíveis mesmo sem áudio.

## Missões musicais

Os controles **Armadura / tonalidade** e **Missão** aparecem um abaixo do outro.

As atividades incluem exploração diatônica, construção de exatamente **4 ou 8 notas**, contando a inicial, e criação de **8 notas com retorno à inicial**. No retorno, a última nota deve coincidir com a primeira em altura, grafia e oitava.

Também estão disponíveis:

- Escala maior ascendente e descendente.
- Escala menor natural ascendente e descendente.
- **X7M ou Xmaj7**.
- **X7**.
- **Xm7**.
- **Xm7(b5)**.
- **Xdim7**.
- **Xm(7M) ou Xm(maj7)**.
- **X6**.

**X representa a nota inicial escolhida.** As escalas incluem a oitava final. Os acordes são construídos como arpejos ascendentes: fundamental, terça, quinta e sétima ou sexta. A avaliação confere quantidade de notas, alturas e grafia dos graus. **Começar novo desafio** preserva a nota inicial nas missões de escalas e acordes.

### Restrição pela armadura de clave

Nas missões de exploração, contagem e retorno, **Começar novo desafio** ativa a restrição pela armadura. Nas missões de escalas e acordes, esse botão desativa a restrição e preserva a nota inicial. Alguns acordes exigem alterações fora da armadura escolhida. Com a restrição ativada, a grafia deve corresponder à coleção diatônica. Uma nota enarmônica escrita de outra forma não é aceita.

Comandos completos são validados imediatamente; prefixos ainda em edição aguardam sua conclusão. Com a restrição ativada, comandos inválidos digitados ou colados são removidos, e os demais são reavaliados. O aplicativo mostra o erro e emite um aviso sonoro uma vez por tentativa recusada.

Alterar a armadura ou a nota inicial revalida o texto existente, permitindo corrigir a composição. A reprodução completa e o avanço por notas verificam a validade dos comandos antes de tocar.

## Registros em PDF

### Desafio de leitura

Abaixo dos intervalos, preencha o nome do aluno se desejar. Clique em **Exportar resultado em PDF** e selecione **Salvar como PDF** na impressão do navegador. É possível exportar antes da primeira resposta, durante a atividade ou depois da conclusão.

O PDF mostra o trecho, a série, o dia, a data, o horário de São Paulo, a nota inicial, o instrumento, o andamento e o progresso. A partitura aparece inteira, com a tartaruga e o caminho identificado. A mensagem da atividade e os intervalos digitados incluem tentativas incorretas e comandos em edição. Se a reprodução estiver em andamento, ela para para mostrar todo o percurso já resolvido. Exportar preserva a resposta.

### Criação livre

Na **Criação livre**, abaixo da caixa de intervalos, preencha **Nome do aluno**, clique em **Gerar relatório em PDF** e selecione **Salvar como PDF** na janela de impressão do navegador. O relatório não inclui os comandos nem o progresso nas pílulas.

O relatório contém apenas:

- Título **Micromundo dos intervalos** e subtítulo **Relatório da atividade musical**.
- Aluno e data e horário, no fuso **America/Sao_Paulo**.
- Melodia e nota inicial.
- Restrição pela armadura e armadura / tonalidade.
- Missão.
- Gráfico da melodia.
- Rodapé com **Desenvolvido com o app Micromundo dos intervalos** e o link do aplicativo.

O layout é preparado para uma página A4, com o rodapé na parte inferior. O relatório é montado no navegador, sem enviar o nome do aluno a um servidor.

## Tutorial pedagógico

Uma atividade em dupla para aproximar leitura e composição está disponível em **Tutorial pedagógico**, abaixo das áreas de trabalho dos dois modos.

1. Na série A, dia 1, cante as três primeiras notas, **Mi4 – Mi4 – Sol4**. Confirme `1j` e depois `a3me`. Use **Tocar meu percurso** e confira se cada Mi dura um pulso e o Sol dura dois. Peça à dupla que antecipe a nota seguinte antes de digitar.
2. Em **Criação livre**, desligue a restrição pela armadura, escolha **Mi4** e substitua a demonstração por `1j a3me`. Troque o segundo intervalo por `a3ma`. Como explicar o Sol♯4?
3. Mantenha os intervalos e altere somente o timbre. Depois, experimente outro ritmo. Conversem sobre o que mudou e o que permaneceu.
4. Na leitura, exporte uma tentativa parcial, diminua o andamento e ouça novamente. Depois da revisão, salve outro PDF. Peça à dupla que compare os dois percursos e explique o que mudou.

## Fundamentação pedagógica

O painel **Fundamentação pedagógica** está disponível nos dois modos. Na criação, o estudante escolhe relações entre alturas e observa o que produziu. Na leitura, parte da notação, antecipa o som e testa as relações que identificou. Levar um motivo da partitura para a criação e propor outro final conecta as duas experiências.

O ambiente inspira-se no construcionismo de Seymour Papert: o estudante constrói um objeto musical, escuta e observa seus resultados, modifica os comandos e investiga relações. O erro pode apoiar a reflexão sobre intervalos, notas e regras musicais.

O aplicativo pode apoiar atividades de percepção, teoria musical, criação melódica, composição e formação de professores. A mediação docente, as perguntas propostas e as oportunidades de compartilhar e discutir as produções são importantes para a aprendizagem.

## Desenvolvimento e verificação

O aplicativo é estático e dispensa compilação. Para publicá-lo, mantenha a estrutura do repositório.

| Arquivo | Função |
| --- | --- |
| `index.html` | Interface, criação livre, cálculo musical, reprodução, relatório e textos pedagógicos |
| `soundfont.js` | Classe `SoundFontEngine`, amostras, vozes e cache |
| `instruments.js` | Nomes de arquivo e rótulos em português dos 128 programas, agrupados por família |
| `reading.js` | Navegação, comparação de intervalos e animação na partitura |
| `trechos-musicais/banco.js` | Posições, alturas, grafias, ligaduras e tempos das 210 pílulas |
| `tools/ritmos.py` | Extração e conferência do ritmo e das hastes dos 70 arquivos MusicXML |
| `trechos-musicais/partituras/` e `tartaruga.png` | Imagens da edição impressa e da tartaruga |

Os dois MusicXML da raiz e os arquivos `trechos-musicais/01.mxl` a `70.mxl` são referências para conferência. O navegador exibe a imagem de cada trecho selecionado. A pílula **B65**, no compasso 11, segue a edição impressa, em que o segundo Sol3 prolonga o primeiro. O arquivo MusicXML original registra Sol♯3 no segundo ponto e foi mantido intacto.

### Integração de áudio

O seletor chama `soundFont.setInstrument('flute')`, por exemplo. Para usar outro programa no código, passe o identificador do [catálogo do FluidR3_GM](https://gleitz.github.io/midi-js-soundfonts/FluidR3_GM/names.json), como `violin` ou `clarinet`. Para incluir um timbre adicional disponibilizado pelo banco, adicione o par de identificador e rótulo à família correspondente em `instruments.js`, mantendo a ordem dos programas.

- `loadInstrument(nome)` lê o arquivo `<nome>-mp3.js` como dados, sem executar código remoto.
- `ensureNote(midi)` decodifica uma altura. `preloadNotes(lista)` prepara as notas distintas antes da reprodução. O cache em memória mantém até quatro arquivos de instrumento e 96 amostras decodificadas.
- `playNote(midi, segundos, volume)` cria uma voz independente com ataque e liberação. `stopNote(voz)`, `stopAll()` e `setVolume(valor)` controlam a reprodução. O volume varia de 0 a 1. Inicie o áudio em resposta a uma interação do usuário.

### Testes

Com Node.js instalado, execute:

```sh
node tests/challenges.cjs
node tests/soundfont.cjs
node tests/reading.cjs
node tests/songs.cjs
node tests/contours.cjs
node tests/spacing.cjs
node tests/missions-report.cjs
```

Com Python 3.9 ou superior, `python tools/ritmos.py` confere as 4.118 figuras com altura, as hastes, as pausas e as durações a partir dos arquivos MusicXML, incluindo a exceção documentada de B65. Cada semínima vale 24 unidades. Os tempos de início incluem as pausas escritas e descartam preenchimentos invisíveis do editor. O relógio da Web Audio API guia tanto a reprodução quanto a posição da tartaruga.

Para recalcular os tempos e a altura da tartaruga após alterar as fontes, use `python tools/ritmos.py --atualizar`. Só essa etapa requer a biblioteca Pillow, usada para medir o espaço livre acima das notas na edição impressa. O aplicativo e os testes funcionam sem ela.

Os testes Node verificam os 3.694 intervalos das pílulas, a navegação, a criação, o relatório e o áudio em ambiente simulado. No navegador, confira a reprodução, a troca de instrumento, o percurso nas duas pautas, a impressão e a aparência em telas estreitas.

## Créditos

**Pílulas de Leitura Musical — Clave de sol** de Glauber Santiago, com editoração de Larissa Amurov Korsokovas, SEaD/UFSCar, 2015.

**Som** do banco FluidR3_GM, disponibilizado pelo projeto [MIDI.js Soundfonts](https://github.com/gleitz/midi-js-soundfonts) sob [CC BY 3.0](https://creativecommons.org/licenses/by/3.0/).

**Desenvolvimento:** Professor Dr. Glauber Santiago — Departamento de Artes e Comunicação (DAC/UFSCar).

**Apoio:** [Grupo de Pesquisa Horizonte](https://grupohorizonte.ufscar.br/).

**Website do docente:** [Glauber Santiago](https://servidores.ufscar.br/glauber/).

**Aplicativo:** [Micromundo dos intervalos](https://glauberlasantiago.github.io/micromundo-dos-intervalos/).
