# Etapa 6 — Avaliação da Experiência do Usuário (UX)

**Disciplina:** CSI606 — Sistemas Web I (UFOP)
**Projeto:** Calculadora KXP — calculadora de custos de software da KXP Tech
**Dupla:** Arthur Quintanilha Duarte e Adryan Martins Batista Dos Santos
**Data da avaliação:** dezembro de 2026

---

## 1. Objetivo e método

A avaliação verificou se a aplicação implementada na Etapa 5 permite concluir as tarefas principais
sem apoio externo, observando facilidade de uso, clareza da interface, organização das informações,
eficiência na execução das tarefas e satisfação geral.

Cada participante recebeu um objetivo em linguagem comum, como "descubra quanto custaria o seu sistema
e peça um orçamento", e usou a aplicação livremente, sem roteiro de cliques e sem ajuda. Foi anotado
o que cada um comentou em voz alta, onde hesitou, onde voltou atrás e o que procurou sem encontrar.
No fim, cada um disse o que mais o incomodou.

A satisfação geral foi observada nas impressões espontâneas durante a sessão e nos comentários ao
final. A avaliação foi qualitativa, sem questionário de satisfação.

Os testes rodaram em `http://localhost:5173`, com os dados iniciais de `npm run db:seed`. Na sessão
de Guilherme a chave da LLM foi desativada de propósito, para testar também o modo manual (RF04).

---

## 2. Perfil dos participantes

Participaram os três sócios fundadores da KXP Tech, empresa para a qual a calculadora foi
desenvolvida. Todos são desenvolvedores e atendem clientes diretamente, por isso conhecem bem tanto
a parte técnica quanto o processo comercial. Cada um usou a aplicação a partir de um ponto de vista
diferente:

| #   | Participante | Ponto de vista adotado                                        | Perfil no sistema | Dispositivo       |
| --- | ------------ | ------------------------------------------------------------- | ----------------- | ----------------- |
| P1  | Lucas        | Cliente sem conhecimento técnico, acessando pela primeira vez | Visitante         | Celular (Android) |
| P2  | Camillo      | Equipe comercial, que vai tratar os leads no painel           | Administrador     | Desktop           |
| P3  | Guilherme    | Cliente técnico, que já sabe quais funcionalidades quer       | Visitante         | Desktop (sem LLM) |

**Sobre a amostra.** Os três participantes são sócios da KXP Tech e desenvolvedores. Lucas e
Guilherme representaram clientes, enquanto Camillo avaliou o fluxo comercial. A rodada identificou
problemas de clareza e de fluxo nesses papéis. A compreensão da estimativa e a confiança na faixa
por parte dos clientes finais ainda precisam ser avaliadas, como propõe S4.

---

## 3. Tarefas realizadas

| T   | Tarefa                                                                                         | Quem fez         |
| --- | ---------------------------------------------------------------------------------------------- | ---------------- |
| T1  | Descrever o projeto em texto livre e receber a sugestão de funcionalidades                     | Lucas            |
| T2  | Revisar a sugestão: tirar uma funcionalidade, adicionar outra e calcular                       | Lucas            |
| T3  | Entender a faixa de custo e o prazo mostrados na tela de resultado                             | Lucas, Guilherme |
| T4  | Pedir o orçamento deixando nome e e-mail                                                       | Lucas, Guilherme |
| T5  | Encontrar o modo manual e montar a simulação escolhendo as funcionalidades                     | Guilherme        |
| T6  | Achar um lead gerado durante a avaliação, abrir o detalhe e mudar a situação para "Em contato" | Camillo          |

---

## 4. Como foi o uso

Lucas chegou à estimativa pelo fluxo guiado e Guilherme pelo modo manual. Os dois consultaram o
resultado e pediram orçamento, embora tenham ficado com dúvidas sobre a faixa. Camillo encontrou um
lead gerado durante a avaliação e mudou a situação no painel.

O uso não foi contínuo, porém. As hesitações apareceram em três momentos.

**No envio da descrição (T1).** Lucas escreveu uma frase curta, clicou para continuar e nada
aconteceu. Só depois notou que havia um mínimo de caracteres.

**Na leitura do resultado (T3).** Foi onde os dois participantes no papel de cliente ficaram mais
tempo parados olhando a tela. Os dois entenderam os números, mas nenhum soube dizer de onde vinham
nem por que o valor era uma faixa. Lucas perguntou em voz alta: _"então vai custar o menor ou o
maior?"_

**No modo manual (T5).** Guilherme demorou a encontrar o atalho para começar sem escrever uma
descrição. Quando a aplicação abriu o modo manual, ele voltou para conferir se havia errado algo.

Camillo foi o único a percorrer todo o seu objetivo sem hesitar, do login até a alteração do lead.

**Impressão geral.** Os três acharam o fluxo fácil de seguir e elogiaram a organização das telas.
Todos souberam identificar em que etapa estavam. Os três apontaram falta de clareza na tela de
resultado, e Lucas e Guilherme concluíram o pedido de orçamento mesmo com dúvidas sobre a estimativa.

---

## 5. Dificuldades encontradas

As dificuldades abaixo descrevem a versão avaliada nas sessões, antes dos ajustes da Seção 7. Elas
envolvem a clareza das informações e a visibilidade dos elementos da interface.

### D1 — O mínimo de caracteres só aparece depois de começar a digitar

**Quem:** Lucas · **Tarefa:** T1
Com o campo vazio, o contador mostra "0 / 1.000" e o botão fica desativado. O aviso "Faltam N
caracteres" aparece depois que a pessoa começa a digitar e pode ficar encoberto pelo teclado no
celular. Lucas comentou: _"não falou em nenhum lugar que tinha um tamanho mínimo, achei que tinha
travado."_

### D2 — A tela de resultado mostra a complexidade sem explicar o motivo

**Quem:** Lucas, Guilherme · **Tarefa:** T3
É a dificuldade mais importante da avaliação. A tela mostrava "complexidade alta" e a faixa de preço.
A justificativa da complexidade ficava na etapa anterior. A relação entre a faixa e o detalhamento do
escopo também precisava ficar mais explícita junto aos valores.
Guilherme, que havia marcado "Outro", observou: _"a tela anterior me explicou isso, essa aqui
esqueceu."_

A simulação guardava a justificativa da interpretação automática quando ela existia, mas o resultado
não recebia esse campo. A frase exibida na revisão ao selecionar "Outro" podia diferir do texto
guardado. No fluxo manual, a justificativa podia ficar sem registro.

### D3 — O atalho para o modo manual passa despercebido

**Quem:** Guilherme · **Tarefa:** T5
Na página inicial, o link "Prefiro escolher manualmente" fica pequeno ao lado do botão principal.
Guilherme passou por ele e comentou: _"eu já sei o que eu quero, por que preciso escrever uma
redação?"_

### D4 — O aviso da troca para o modo manual não evitou a dúvida sobre o que aconteceu

**Quem:** Guilherme · **Tarefa:** T5
Quando a interpretação automática falha, o sistema abre o modo manual. O aviso informa que a
interpretação está indisponível e orienta a escolher o tipo de projeto e as funcionalidades.
Guilherme achou que havia errado o preenchimento e voltou para conferir a descrição.

### D5 — Termos técnicos sem explicação

**Quem:** Lucas · **Tarefas:** T2, T3
Os rótulos "Complexidade", "Tipo de projeto" e "Outro" são familiares à equipe da KXP. Na interface,
faltava explicar o que esses termos significam para a estimativa.

### Painel administrativo

Camillo usou o painel sem nenhuma dificuldade. Os nomes das situações ("Novo", "Em contato", "Proposta
enviada", "Ganho", "Perdido") são os mesmos que a equipe já usa no comercial.

### O que funcionou bem

- **Fluxo em três etapas com indicador de progresso:** os três sempre souberam em que passo estavam.
  Foi o ponto mais elogiado.
- **Descrever o projeto em linguagem natural** foi apontado como o diferencial da ferramenta frente a
  um formulário comum de orçamento.
- **Exemplos prontos de descrição** na tela inicial resolveram a dúvida de como começar.
- **Formulário de orçamento curto**, com só nome e e-mail obrigatórios, foi a etapa mais fluida do
  teste.

---

## 6. Sugestões de melhoria

| #   | Sugestão                                                                                                                                                                                                       | Dificuldade                           | Situação         |
| --- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------- | ---------------- |
| S1  | Mostrar no resultado a justificativa da complexidade e explicar por que o valor é apresentado como faixa                                                                                                       | D2 e a parte de D5 sobre complexidade | Implementado     |
| S2  | Informar desde o início o mínimo de 30 caracteres no campo de descrição                                                                                                                                        | D1                                    | Implementado     |
| S3  | Dar mais destaque ao link existente e trocar o rótulo para "Já sei o que preciso". Explicitar no aviso que a simulação passou para o modo manual e que a pessoa pode continuar pela seleção de funcionalidades | D3, D4                                | Melhoria futura  |
| S4  | Repetir a avaliação com dois ou três clientes reais da KXP sem formação técnica. Observar como interpretam a faixa e quais dúvidas têm antes de pedir orçamento                                                | Limite da amostra                     | Avaliação futura |

D5 ainda pede duas explicações curtas junto aos campos da revisão e do modo manual. "Tipo de
projeto" indica a categoria usada como ponto de partida da estimativa. "Outro" cobre uma
funcionalidade fora da lista, eleva a complexidade e torna a estimativa preliminar.

---

## 7. Ajustes implementados após os testes

- **S1 — Tela de resultado.** A confirmação passou a salvar a justificativa correspondente à
  seleção final. O resultado mostra essa justificativa junto à complexidade, incluindo a explicação
  específica para “Outro” quando aplicável. Abaixo dos valores, aparece “Esta faixa é uma estimativa.
  O preço final depende do detalhamento do escopo.” A gravação e a exibição foram verificadas nos
  fluxos guiado e manual, com e sem “Outro”.
- **S2 — Página inicial.** O texto “Mínimo de 30 caracteres” fica abaixo do rótulo, visível antes de
  digitar e durante o preenchimento. Em uma tela estreita simulada no Chrome, o aviso permaneceu
  visível e o botão foi habilitado ao atingir 30 caracteres.

---

## 8. Conclusão

Os participantes concluíram os pedidos de orçamento e o tratamento do lead. A principal dificuldade
foi entender o que a estimativa comunica. Nenhum participante apontou erro no cálculo. A pergunta de
Lucas sobre qual extremo da faixa seria cobrado motivou a prioridade de S1. S2 tratou a barreira
encontrada no preenchimento da descrição.

Para uma próxima rodada, ficaram o destaque do atalho e a clareza da transição para o modo manual
(S3), além das explicações de “Tipo de projeto” e “Outro” junto aos campos. A compreensão e a
confiança na estimativa ainda precisam ser avaliadas com clientes reais da KXP (S4).
