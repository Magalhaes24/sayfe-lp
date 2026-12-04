# Questionário de clientes

Página: `https://landing.allercarte.com/survey/`

## Escondido ou publicado

Em `src/survey/surveyData.js`, `SURVEY_PUBLIC` decide:

- `false` (fase de testes, valor atual): `/survey` só abre com a ligação direta, não é
  indexado e não aparece no menu, no rodapé, na página inicial nem no sitemap.
- `true`: aparece em todos esses sítios.

Depois de mudar, é preciso publicar o site (push para a `main`).

## Ligações

Cada comunidade recebe a sua ligação, com `?c=` seguido de um nome curto
(letras minúsculas, números e hífenes, até 32 caracteres):

    https://landing.allercarte.com/survey/?c=nome-da-comunidade

O botão de partilha no fim usa `?c=partilha`. A secção da página inicial, o menu e o
rodapé usam `?c=site`. Sem `?c=`, a resposta fica como `direto`.

## Antes de divulgar

Publicar as regras do Firestore (coleção `survey_responses`). Sem isso, o envio falha.

    firebase deploy --only firestore:rules --project <id-do-projeto>

Ou colar `firestore.rules` na consola do Firebase, em Firestore > Rules.

## Uma resposta por navegador

**Desligado temporariamente, para testes** (`LIMIT_ONE_ANSWER = false` em
`src/survey/surveyData.js`). Voltar a `true` antes de expor o questionário. Com o limite
ligado:

Depois de um envio, o navegador fica com a marca `ac_survey_done` (localStorage): quem
volta vê o agradecimento em vez das perguntas, e o convite da página inicial deixa de
aparecer. A marca só diz que houve envio, não o que foi respondido.

Isto evita repetições por engano ou por distração. Não impede quem abrir uma janela
privada, mudar de navegador ou limpar os dados do site: como as respostas são anónimas,
não há forma de o garantir.

Para voltar a responder no mesmo navegador, na consola:
`localStorage.removeItem("ac_survey_done")`.

## Resultados

Com `npm start`, entrar em `/admin` e abrir `/admin/questionario`:

- filtros por data, origem, perfil, zona e língua, aplicados a tudo, exportações incluídas
- resumo por pergunta, curva F(C) e respostas por dia
- lista das respostas, com detalhe e apagamento (definitivo)
- massa crítica: histograma dos restaurantes a verde necessários (P6), curva F(C) observada com regressão cumulativa
  log-logística e, com M, N_pot, S e k, o gráfico dos pontos onde a base estabiliza ou arranca
- criação de ligações por comunidade
- exportação em CSV para Excel (textos), CSV com códigos e JSON

A P6 pergunta quantos de 10 restaurantes teriam de estar a verde. Guarda o topo de
cada intervalo em percentagem (`40` é «3 ou 4»), e é esse o limiar usado nos
cálculos. Respostas à redação anterior (`10`, `25`, `50`, `75`, `90`) ficam fora
dos gráficos e aparecem na lista como «versão antiga».

## Estatísticas do site

A página entra em `/admin/analytics` para quem aceita a medição, com o evento
`survey_start`. Tudo o que estiver dentro de `data-private` fica sem cliques nem
posição do rato: é onde estão as respostas. Não acrescentar eventos que digam o que
alguém respondeu.

## Alterar perguntas

Os textos e os códigos guardados estão em `src/survey/surveyData.js`. Um código
novo ou alterado tem de ser acrescentado também em `firestore.rules`.

## Testar sem gravar

Em desenvolvimento, na consola do navegador: `sessionStorage.setItem("ac_dry", "1")`.
O envio fica só no navegador, mas a marca de «já respondeu» é guardada como num envio
verdadeiro.
