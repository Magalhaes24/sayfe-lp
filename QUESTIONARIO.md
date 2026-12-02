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

## Resultados

Com `npm start`, entrar em `/admin` e abrir `/admin/questionario`:

- filtros por data, origem, perfil, zona e língua, aplicados a tudo, exportações incluídas
- resumo por pergunta, curva F(C) e respostas por dia
- lista das respostas, com detalhe e apagamento (definitivo)
- calculadora da massa crítica (M, N_pot, S, k)
- criação de ligações por comunidade
- exportação em CSV para Excel (textos), CSV com códigos e JSON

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
