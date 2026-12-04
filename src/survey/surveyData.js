// Customer survey (critical mass study): questions, answer codes and copy.
// There is no p4: that question was dropped and the later codes kept their names.
// The codes are what gets stored and what firestore.rules accepts, in both
// languages. Change them here and in firestore.rules together.

// The one switch for the survey while it is being tested. false: /survey only opens
// with the direct link, stays out of search and nothing on the site points to it.
// true: menu, footer, home page section, search engines and sitemap.
// scripts/spa-fallback.js reads this line at build time.
export const SURVEY_PUBLIC = false;

// One answer per browser (see answered.js). Off for the time being, for testing:
// set back to true before exposing the survey.
export const LIMIT_ONE_ANSWER = false;

export const SURVEY_PATH = "/survey";
export const SURVEY_URL = "https://landing.allercarte.com/survey/";
export const SHARE_SOURCE = "partilha";
// Links from the site itself, so those answers are counted apart.
export const SITE_LINK = `${SURVEY_PATH}?c=site`;
// sessionStorage key for the answers in progress.
export const STORE_KEY = "ac_survey";
export const SHARE_URL = `${SURVEY_URL}?c=${SHARE_SOURCE}`;
export const MAP_URL = "https://www.allercarte.com/mapa";

export const QUESTIONS = [
  { id: "p1", type: "single", options: ["alergia", "intolerancia", "proximo", "nao"] },
  { id: "p2", type: "single", options: ["nunca", "1", "2-3", "4-8", "9+"] },
  {
    id: "p3",
    type: "multi",
    max: 2,
    options: ["lisboa", "lisboa-arredores", "porto", "porto-arredores", "norte-centro", "sul", "ilhas"]
  },
  { id: "p5", type: "single", options: ["decidir", "perguntar", "nao-usaria"] },
  // Green restaurants out of ten, stored as the top of each range in percent
  // (40 is "3 or 4"). It waits for the button so answers can be tried on the map.
  { id: "p6", type: "single", map: true, manual: true, options: [0, 20, 40, 60, 80, 100] },
  // The last question waits for the send button, so a stray tap never submits.
  { id: "p7", type: "single", manual: true, options: ["sempre", "rapido", "recompensa", "nao"] }
];

// A label is either a string or [label, detail].
export const COPY = {
  pt: {
    seoTitle: "Questionário: comer fora com alergias",
    seoDescription: "6 perguntas sobre comer fora com alergias ou intolerâncias. Respostas anónimas.",
    kicker: "Comer fora com alergias ou intolerâncias",
    lead: "São 6 perguntas, cerca de 3 minutos. Não pedimos nome nem contacto.",
    privacy: "Como guardamos as respostas",
    progress: (n, total) => `Pergunta ${n} de ${total}`,
    back: "Voltar",
    next: "Continuar",
    send: "Enviar respostas",
    finish: "Terminar",
    sending: "A enviar",
    error: "Não foi possível enviar. Verifique a ligação e tente outra vez. As suas respostas continuam aqui.",
    questions: {
      p1: {
        q: "Tem alguma alergia, intolerância alimentar, ou come habitualmente com alguém que tenha?",
        o: {
          alergia: "Sim, alergia",
          intolerancia: "Sim, intolerância",
          proximo: ["Não, mas alguém próximo tem", "Filho, companheiro, amigo"],
          nao: "Não"
        }
      },
      p2: {
        q: "Em média, quantas vezes por mês costuma comer fora?",
        o: { nunca: "Nunca ou quase nunca", 1: "1 vez", "2-3": "2 a 3 vezes", "4-8": "4 a 8 vezes", "9+": "9 vezes ou mais" }
      },
      p3: {
        q: "Onde costuma comer fora?",
        hint: "Escolha até 2.",
        full: "Já escolheu 2. Para trocar, retire uma.",
        o: {
          lisboa: "Cidade de Lisboa",
          "lisboa-arredores": ["Arredores de Lisboa", "Sintra, Cascais, Oeiras, Almada, Setúbal"],
          porto: "Cidade do Porto",
          "porto-arredores": ["Arredores do Porto", "Gaia, Matosinhos, Maia, Gondomar"],
          "norte-centro": ["Outras cidades do Norte e Centro", "Braga, Guimarães, Coimbra, Aveiro, Leiria"],
          sul: ["Sul", "Algarve, Évora, Beja"],
          ilhas: ["Ilhas", "Madeira e Açores"]
        }
      },
      p5: {
        q: "Se a app estimasse os alergénios a partir da ementa e os marcasse como «não confirmado pelo restaurante», como usaria essa informação?",
        o: {
          decidir: "Para decidir onde comer",
          perguntar: "Só para escolher onde ir perguntar",
          "nao-usaria": "Não usaria, porque só confio em informação confirmada pelo restaurante"
        }
      },
      p6: {
        intro: "Imagine um mapa de restaurantes em que cada um tem uma cor:",
        legend: { green: ["Verde", "já tem informação sobre alergénios"], grey: ["Cinzento", "ainda não tem"] },
        q: "Imagine que, na zona onde costuma comer fora, vê 10 restaurantes nesse mapa. Quantos teriam de estar a verde para o usar?",
        map: {
          example: (n) => `Exemplo: ${n} em 10 a verde. Toque numa resposta para mudar o mapa.`,
          none: "Nenhum restaurante a verde.",
          some: (n) => `No mapa: ${n} em 10 a verde.`
        },
        o: {
          0: ["Nenhum", "Experimentava na mesma, tirando uma fotografia à ementa para obter automaticamente os possíveis alergénios"],
          20: "1 ou 2",
          40: "3 ou 4",
          60: "5 ou 6",
          80: "7 ou 8",
          100: "9 ou 10"
        }
      },
      p7: {
        q: "Estaria disposto a contribuir para a app, adicionando fotografias das ementas dos restaurantes onde vai? O que pesaria mais na sua decisão?",
        o: {
          sempre: "Faria sempre que pudesse, para ajudar outras pessoas com alergias",
          rapido: "Faria, desde que fosse rápido e simples",
          recompensa: "Faria, se ganhasse algo em troca: conquistas, níveis de contribuidor ou destaque na comunidade",
          nao: "Provavelmente não faria"
        }
      }
    },
    endsHere: "Com esta resposta, o questionário termina aqui.",
    done: {
      title: "Obrigado pelas suas respostas!",
      body: "Elas ajudam-nos a tornar o AllerCarte mais útil para quem vive com alergias e intolerâncias.",
      about: "O AllerCarte é um mapa gratuito de restaurantes: escolhe os alergénios que evita e vê, prato a prato, onde aparecem. Funciona no navegador.",
      map: "Experimentar o mapa",
      share: "Partilhar o questionário"
    },
    out: {
      title: "Obrigado!",
      body: "Este questionário é para quem tem alergias ou intolerâncias alimentares, ou come com alguém que tenha. Se conhece alguém nessa situação, partilhe-o com essa pessoa: ajuda-nos muito.",
      about: "E se quiser espreitar, o mapa está aqui.",
      map: "Ver o mapa",
      share: "Partilhar o questionário"
    },
    shareText: "6 perguntas sobre comer fora com alergias ou intolerâncias.",
    site: "Voltar ao site",
    copied: "Ligação copiada.",
    copyFailed: "Copie a ligação:"
  },
  en: {
    seoTitle: "Survey: eating out with food allergies",
    seoDescription: "6 questions about eating out with food allergies or intolerances. Anonymous answers.",
    kicker: "Eating out with allergies or intolerances",
    lead: "6 questions, about 3 minutes. We don't ask for your name or contact details.",
    privacy: "How we store answers",
    progress: (n, total) => `Question ${n} of ${total}`,
    back: "Back",
    next: "Continue",
    send: "Send answers",
    finish: "Finish",
    sending: "Sending",
    error: "We couldn't send your answers. Check your connection and try again. They're still here.",
    questions: {
      p1: {
        q: "Do you have a food allergy, an intolerance, or regularly eat with someone who does?",
        o: {
          alergia: "Yes, an allergy",
          intolerancia: "Yes, an intolerance",
          proximo: ["No, but someone close to me does", "Child, partner, friend"],
          nao: "No"
        }
      },
      p2: {
        q: "On average, how many times a month do you eat out?",
        o: { nunca: "Never or hardly ever", 1: "Once", "2-3": "2 to 3 times", "4-8": "4 to 8 times", "9+": "9 times or more" }
      },
      p3: {
        q: "Where do you usually eat out?",
        hint: "Choose up to 2.",
        full: "You've chosen 2. Remove one to swap.",
        o: {
          lisboa: "Lisbon city",
          "lisboa-arredores": ["Lisbon outskirts", "Sintra, Cascais, Oeiras, Almada, Setúbal"],
          porto: "Porto city",
          "porto-arredores": ["Porto outskirts", "Gaia, Matosinhos, Maia, Gondomar"],
          "norte-centro": ["Other northern and central cities", "Braga, Guimarães, Coimbra, Aveiro, Leiria"],
          sul: ["South", "Algarve, Évora, Beja"],
          ilhas: ["Islands", "Madeira and the Azores"]
        }
      },
      p5: {
        q: "If the app estimated allergens from the menu and tagged them with “not confirmed by the restaurant”, how would you use that information?",
        o: {
          decidir: "To decide where to eat",
          perguntar: "Only to choose where to go and ask",
          "nao-usaria": "I wouldn't use it, I only trust in information confirmed by the restaurant"
        }
      },
      p6: {
        intro: "Imagine a map of restaurants where each one has a colour:",
        legend: { green: ["Green", "already has allergen information"], grey: ["Grey", "doesn't have it yet"] },
        q: "Imagine that, in the area where you usually eat out, you see 10 restaurants on that map. How many would have to be green for you to use it?",
        map: {
          example: (n) => `Example: ${n} out of 10 in green. Tap an answer to change the map.`,
          none: "No restaurants in green.",
          some: (n) => `On the map: ${n} out of 10 in green.`
        },
        o: {
          0: ["None", "I'd try it anyway, taking a photo of the menu to get the possible allergens automatically"],
          20: "1 or 2",
          40: "3 or 4",
          60: "5 or 6",
          80: "7 or 8",
          100: "9 or 10"
        }
      },
      p7: {
        q: "Would you be willing to add photos of menus from the restaurants you visit? What would weigh most in your decision?",
        o: {
          sempre: "I'd do it whenever I could, to help other people with allergies",
          rapido: "I'd do it if it were quick and simple",
          recompensa: "I'd do it if I got something back: achievements, contributor levels or a community highlight",
          nao: "I probably wouldn't"
        }
      }
    },
    endsHere: "With this answer, the survey ends here.",
    done: {
      title: "Thank you for your answers!",
      body: "They help us make AllerCarte more useful for people living with allergies and intolerances.",
      about: "AllerCarte is a free restaurant map: pick the allergens you avoid and see, dish by dish, where they show up. It works in your browser.",
      map: "Try the map",
      share: "Share the survey"
    },
    out: {
      title: "Thank you!",
      body: "This survey is for people with food allergies or intolerances, or who eat with someone who has them. If you know someone like that, please pass it on. It helps us a lot.",
      about: "And if you'd like a look, the map is here.",
      map: "See the map",
      share: "Share the survey"
    },
    shareText: "6 questions about eating out with food allergies or intolerances.",
    site: "Back to the site",
    copied: "Link copied.",
    copyFailed: "Copy the link:"
  }
};
