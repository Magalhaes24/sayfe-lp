# Questionário de clientes

Página: `https://landing.allercarte.com/form/`

## Ligações

Cada comunidade recebe a sua ligação, com `?c=` seguido de um nome curto
(letras minúsculas, números e hífenes, até 32 caracteres):

    https://landing.allercarte.com/form/?c=nome-da-comunidade

O botão de partilha no fim usa `?c=partilha`. Sem `?c=`, a resposta fica como `direto`.

## Antes de divulgar

Publicar as regras do Firestore (coleção `survey_responses`). Sem isso, o envio falha.

    firebase deploy --only firestore:rules --project <id-do-projeto>

Ou colar `firestore.rules` na consola do Firebase, em Firestore > Rules.

## Resultados

Com `npm start`, entrar em `/admin` e abrir `/admin/questionario`: respostas por
origem, contagens por pergunta, curva F(C) por zona e exportação CSV.

## Alterar perguntas

Os textos e os códigos guardados estão em `src/survey/surveyData.js`. Um código
novo ou alterado tem de ser acrescentado também em `firestore.rules`.

## Testar sem gravar

Em desenvolvimento, na consola do navegador: `sessionStorage.setItem("ac_dry", "1")`.
