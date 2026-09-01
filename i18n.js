const LOCALE_STORAGE_KEY = "wheelof-locale";

const TRANSLATIONS = {
  "en-US": {
    pageTitle: "Path of Exile 2 Build Wheel",
    logoAlt: "Path of Exile 2",
    languageSwitcher: "Language",
    soundMute: "Mute sounds",
    soundUnmute: "Unmute sounds",
    soundOn: "Sound on",
    soundOff: "Sound off",
    langEn: "English",
    langPt: "Portuguese (Brazil)",
    langFr: "French",
    langEs: "Spanish",
    langJa: "Japanese",

    routePicker: {
      title: "How do you want to spin the wheel?",
      subtitle: "Choose a path to get started.",
    },
    playMode: {
      label: "Play mode",
      single: "Individual",
      multi: "Multiple",
      participantsLabel: "Participant names (one per line)",
      participantsPlaceholder: "Alice\nBob\nCharlie",
      participantsHint: "Enter 2 to 4 names to spin multiple wheels at once.",
      participantsError: "Enter at least 2 participant names.",
      participantsErrorMax: "You can add up to {max} participants.",
      spinAll: "Spin All",
      resultsTitle: "Results",
      resultLine: "{name}: {label}",
    },
    route: {
      full: {
        title: "Class + Weapon",
        hint: "Full flow: base class, ascendancy, weapon type, and unique.",
      },
      character: {
        title: "Class Only",
        hint: "Base class and ascendancy, no weapon stage.",
      },
      ascensions: {
        title: "Ascensions Only",
        hint: "Spin the wheel with every ascendancy at once.",
      },
      weapon: {
        title: "Weapons Only",
        hint: "Pick a weapon type and spin the unique wheel.",
      },
    },

    gameHeading: "Path of Exile 2 Build Wheel",
    wheelAriaLabel: "Build wheel",

    stage: {
      baseClass: "1. Base Class",
      baseClassFull: "1. Character Class",
      characterClass: "Character Class",
      ascendancy: "2. Ascendancy",
      ascendancyPlain: "Ascendancy",
      ascendancyWithName: "2. Ascendancy — {name}",
      ascendancyWithNamePlain: "Ascendancy — {name}",
      ascendancyAll: "2. All Ascendancies",
      ascendancyAllPlain: "All Ascendancies",
      ascendancyAllCharacter: "All Ascendancies",
      weaponClass: "3. Weapon Class",
      weaponClassPlain: "Weapon Class",
      unique: "4. Unique Weapon",
      uniquePlain: "Unique Weapon",
      uniqueWithName: "4. Unique — {name}",
      uniqueWithNamePlain: "Unique — {name}",
    },

    selector: {
      ariaLabel: "Selection panel",
      characterTitle: "Character Classes",
      characterHint: "Check or uncheck classes to include on the wheel.",
      ascendancyTitle: "Ascendancies — {name}",
      ascendancyHint: "Check or uncheck ascendancies to include on the wheel.",
      ascendancyNoClassHint: "Choose a base class to filter the wheel.",
      ascendancyAllTitle: "All Ascendancies",
      ascendancyAllHint: "Check or uncheck ascendancies to include on the wheel.",
      weaponClassTitle: "Weapon Types",
      weaponClassHint: "Check or uncheck weapon types to include on the wheel.",
      uniqueTitle: "Uniques — {name}",
      uniqueHint: "Check or uncheck uniques to include on the wheel.",
      uniqueNoClassHint: "Click a weapon type to load its uniques.",
      selectAll: "Select All",
      deselectAll: "Deselect All",
      selected: "Selected",
      notSelected: "Not selected",
    },

    selectionHistory: {
      ariaLabel: "Selected choices",
      title: "Your Picks",
      empty: "Your selections will appear here as you spin.",
      back: "Back",
      backAria: "Go back to {stage} and choose again",
      stageCharacter: "Base Class",
      stageAscendancy: "Ascendancy",
      stageWeaponClass: "Weapon Type",
      stageUnique: "Unique",
    },

    footer: {
      madeWithHeart: "Made with ♥ by",
      basedOnProject: "100% based on the",
      restart: "Restart Path",
    },

    mode: {
      classic: "Classic",
      classicTooltip: "One spin. You get the option you land on.",
      elimination: "Elimination",
      eliminationTooltip: "Each spin removes an option. Continue until only one remains.",
      switchAria: "Switch mode",
      unavailable: "Elimination mode unavailable",
    },

    modal: {
      ok: "OK",
      restart: "Restart",
      reminder: "REMEMBER TO RESPECT THE WHEEL",
      viewNinja: "View on poe.ninja",
      findBuilds: "Find Builds",
      uniqueWheel: "Wheel of {label} Unique",
      continueToUnique: "Continue to Unique",
      downloadPng: "Save Result",
      namePromptTitle: "Sign the pact",
      namePromptLabel: "Your name",
      namePromptPlaceholder: "Enter your name",
      namePromptConfirm: "Download",
      namePromptCancel: "Cancel",
      exportPact: "The wheel told {name}, at {datetime}, that the pact was made.",
      ninjaTooltip: "Open details on poe.ninja",
      eliminated: "Eliminated",
      eliminationRound: "Round {current} of {total}",
      eliminationRemaining: "{count} remaining",
      sacanagem: "Are you kidding me?",
      sorry: "Sorry",
    },

    wheel: {
      selectAtLeastOne: "Select at least one item",
      skipAnimation: "Skip Animation",
    },

    meta: {
      ascendancies: "{count} ascendancies",
      uniques: "{count} uniques",
    },

    league: "League: {name}",

    congrats: {
      play: "CONGRATULATIONS, YOU'LL PLAY {label}",
      useWeapons: "CONGRATULATIONS, YOU'LL USE {label} WEAPONS",
      buildWith: "CONGRATULATIONS, YOU'LL BUILD WITH {label}",
      fullBuild: "CONGRATULATIONS!\n{ascendancy} WITH {unique}",
      fullWeaponClass:
        "CONGRATULATIONS!\n{baseClass} / {ascendancy}\nYOU'LL USE {weaponClass} WEAPONS",
    },

    errors: {
      loadUniques: "Could not load unique weapon data. Run a local server and refresh the page.",
      loadClasses: "Could not load character class data.",
      classesEmpty: "Character class data is empty.",
      uniquesEmpty: "Unique weapon data is empty. Run npm run fetch-uniques.",
      fileProtocol:
        "Open this site through a local server instead of the HTML file directly. Example: python -m http.server 4173",
      initFailed: "Page failed to initialize. Refresh with Ctrl+F5.",
    },
  },

  "pt-BR": {
    pageTitle: "Roleta de Build — Path of Exile 2",
    logoAlt: "Path of Exile 2",
    languageSwitcher: "Idioma",
    soundMute: "Silenciar sons",
    soundUnmute: "Ativar sons",
    soundOn: "Som ligado",
    soundOff: "Som desligado",
    langEn: "Inglês",
    langPt: "Português (Brasil)",
    langFr: "Francês",
    langEs: "Espanhol",
    langJa: "Japonês",

    routePicker: {
      title: "Como você quer girar a roleta?",
      subtitle: "Escolha um caminho para começar.",
    },
    playMode: {
      label: "Modo de jogo",
      single: "Individual",
      multi: "Múltiplo",
      participantsLabel: "Nomes dos participantes (um por linha)",
      participantsPlaceholder: "João\nMaria\nPedro",
      participantsHint: "Digite de 2 a 4 nomes para girar várias roletas ao mesmo tempo.",
      participantsError: "Digite pelo menos 2 nomes de participantes.",
      participantsErrorMax: "É possível adicionar no máximo {max} participantes.",
      spinAll: "Girar Todas",
      resultsTitle: "Resultados",
      resultLine: "{name}: {label}",
    },
    route: {
      full: {
        title: "Classe + Arma",
        hint: "Fluxo completo: classe base, ascendência, tipo de arma e unique.",
      },
      character: {
        title: "Apenas Classe",
        hint: "Classe base e ascendência, sem etapa de arma.",
      },
      ascensions: {
        title: "Apenas Ascendências",
        hint: "Gire a roleta com todas as ascendências de uma vez.",
      },
      weapon: {
        title: "Apenas Armas",
        hint: "Escolha o tipo de arma e gire a roleta de uniques.",
      },
    },

    gameHeading: "Roleta de Build — Path of Exile 2",
    wheelAriaLabel: "Roleta de build",

    stage: {
      baseClass: "1. Classe Base",
      baseClassFull: "1. Classe de Personagem",
      characterClass: "Classe de Personagem",
      ascendancy: "2. Ascendência",
      ascendancyPlain: "Ascendência",
      ascendancyWithName: "2. Ascendência — {name}",
      ascendancyWithNamePlain: "Ascendência — {name}",
      ascendancyAll: "2. Todas as Ascendências",
      ascendancyAllPlain: "Todas as Ascendências",
      ascendancyAllCharacter: "Todas as Ascendências",
      weaponClass: "3. Tipo de Arma",
      weaponClassPlain: "Tipo de Arma",
      unique: "4. Arma Única",
      uniquePlain: "Arma Única",
      uniqueWithName: "4. Unique — {name}",
      uniqueWithNamePlain: "Unique — {name}",
    },

    selector: {
      ariaLabel: "Painel de seleção",
      characterTitle: "Classes de Personagem",
      characterHint: "Marque ou desmarque classes para incluir na roleta.",
      ascendancyTitle: "Ascendências — {name}",
      ascendancyHint: "Marque ou desmarque ascendências para incluir na roleta.",
      ascendancyNoClassHint: "Escolha uma classe base para filtrar a roleta.",
      ascendancyAllTitle: "Todas as Ascendências",
      ascendancyAllHint: "Marque ou desmarque ascendências para incluir na roleta.",
      weaponClassTitle: "Tipos de Arma",
      weaponClassHint: "Marque ou desmarque tipos de arma para incluir na roleta.",
      uniqueTitle: "Uniques — {name}",
      uniqueHint: "Marque ou desmarque uniques para incluir na roleta.",
      uniqueNoClassHint: "Clique em um tipo de arma para carregar seus uniques.",
      selectAll: "Marcar Todas",
      deselectAll: "Desmarcar Todas",
      selected: "Selecionado",
      notSelected: "Não selecionado",
    },

    selectionHistory: {
      ariaLabel: "Escolhas selecionadas",
      title: "Suas Escolhas",
      empty: "Suas seleções aparecerão aqui conforme você gira.",
      back: "Voltar",
      backAria: "Voltar para {stage} e escolher de novo",
      stageCharacter: "Classe Base",
      stageAscendancy: "Ascendência",
      stageWeaponClass: "Tipo de Arma",
      stageUnique: "Unique",
    },

    footer: {
      madeWithHeart: "Feito com ♥ por",
      basedOnProject: "Baseado 100% no projeto",
      restart: "Reiniciar Path",
    },

    mode: {
      classic: "Clássico",
      classicTooltip: "Uma rodada. Você fica com a opção em que parar.",
      elimination: "Eliminação",
      eliminationTooltip: "Cada rodada remove uma opção. Continue até restar apenas uma.",
      switchAria: "Alternar modo",
      unavailable: "Modo eliminação indisponível",
    },

    modal: {
      ok: "OK",
      restart: "Reiniciar",
      reminder: "LEMBRE-SE DE RESPEITAR A ROLETA",
      viewNinja: "Ver no poe.ninja",
      findBuilds: "Buscar Builds",
      uniqueWheel: "Roleta de Unique — {label}",
      continueToUnique: "Continuar para Unique",
      downloadPng: "Salvar resultado",
      namePromptTitle: "Assinar o pacto",
      namePromptLabel: "Seu nome",
      namePromptPlaceholder: "Digite seu nome",
      namePromptConfirm: "Baixar",
      namePromptCancel: "Cancelar",
      exportPact: "A roda disse para {name}, no horário {datetime}, que o pacto foi feito.",
      ninjaTooltip: "Abrir detalhes no poe.ninja",
      eliminated: "Eliminado",
      eliminationRound: "Rodada {current} de {total}",
      eliminationRemaining: "Restam {count}",
      sacanagem: "Tá de sacanagem?",
      sorry: "Desculpa",
    },

    wheel: {
      selectAtLeastOne: "Selecione pelo menos um item",
      skipAnimation: "Pular Animação",
    },

    meta: {
      ascendancies: "{count} ascendências",
      uniques: "{count} uniques",
    },

    league: "Liga: {name}",

    congrats: {
      play: "PARABÉNS, VOCÊ VAI JOGAR DE {label}",
      useWeapons: "PARABÉNS, VOCÊ VAI USAR ARMAS {label}",
      buildWith: "PARABÉNS, SUA BUILD SERÁ COM {label}",
      fullBuild: "PARABÉNS!\n{ascendancy} COM {unique}",
      fullWeaponClass:
        "PARABÉNS!\n{baseClass} / {ascendancy}\nVOCÊ VAI USAR ARMAS {weaponClass}",
    },

    errors: {
      loadUniques:
        "Não foi possível carregar os dados de armas únicas. Inicie um servidor local e atualize a página.",
      loadClasses: "Não foi possível carregar os dados de classes.",
      classesEmpty: "Os dados de classes estão vazios.",
      uniquesEmpty: "Os dados de armas únicas estão vazios. Execute npm run fetch-uniques.",
      fileProtocol:
        "Abra este site por um servidor local em vez do arquivo HTML diretamente. Exemplo: python -m http.server 4173",
      initFailed: "A página falhou ao inicializar. Atualize com Ctrl+F5.",
    },
  },

  "fr-FR": {
    pageTitle: "Roue de build — Path of Exile 2",
    logoAlt: "Path of Exile 2",
    languageSwitcher: "Langue",
    soundMute: "Couper le son",
    soundUnmute: "Activer le son",
    soundOn: "Son activé",
    soundOff: "Son désactivé",
    langEn: "Anglais",
    langPt: "Portugais (Brésil)",
    langFr: "Français",
    langEs: "Espagnol",
    langJa: "Japonais",

    routePicker: {
      title: "Comment voulez-vous faire tourner la roue ?",
      subtitle: "Choisissez un parcours pour commencer.",
    },
    playMode: {
      label: "Mode de jeu",
      single: "Individuel",
      multi: "Multiple",
      participantsLabel: "Noms des participants (un par ligne)",
      participantsPlaceholder: "Alice\nBob\nCharlie",
      participantsHint: "Entrez 2 à 4 noms pour faire tourner plusieurs roues en même temps.",
      participantsError: "Entrez au moins 2 noms de participants.",
      participantsErrorMax: "Vous pouvez ajouter jusqu'à {max} participants.",
      spinAll: "Tout faire tourner",
      resultsTitle: "Résultats",
      resultLine: "{name} : {label}",
    },
    route: {
      full: {
        title: "Classe + Arme",
        hint: "Parcours complet : classe de base, ascendances, type d'arme et unique.",
      },
      character: {
        title: "Classe uniquement",
        hint: "Classe de base et ascendances, sans étape d'arme.",
      },
      ascensions: {
        title: "Ascendances uniquement",
        hint: "Faites tourner la roue avec toutes les ascendances.",
      },
      weapon: {
        title: "Armes uniquement",
        hint: "Choisissez un type d'arme et faites tourner la roue des uniques.",
      },
    },

    gameHeading: "Roue de build — Path of Exile 2",
    wheelAriaLabel: "Roue de build",

    stage: {
      baseClass: "1. Classe de base",
      baseClassFull: "1. Classe de personnage",
      characterClass: "Classe de personnage",
      ascendancy: "2. Ascendance",
      ascendancyPlain: "Ascendance",
      ascendancyWithName: "2. Ascendance — {name}",
      ascendancyWithNamePlain: "Ascendance — {name}",
      ascendancyAll: "2. Toutes les ascendances",
      ascendancyAllPlain: "Toutes les ascendances",
      ascendancyAllCharacter: "Toutes les ascendances",
      weaponClass: "3. Type d'arme",
      weaponClassPlain: "Type d'arme",
      unique: "4. Arme unique",
      uniquePlain: "Arme unique",
      uniqueWithName: "4. Unique — {name}",
      uniqueWithNamePlain: "Unique — {name}",
    },

    selector: {
      ariaLabel: "Panneau de sélection",
      characterTitle: "Classes de personnage",
      characterHint: "Cochez ou décochez les classes à inclure dans la roue.",
      ascendancyTitle: "Ascendances — {name}",
      ascendancyHint: "Cochez ou décochez les ascendances à inclure dans la roue.",
      ascendancyNoClassHint: "Choisissez une classe de base pour filtrer la roue.",
      ascendancyAllTitle: "Toutes les ascendances",
      ascendancyAllHint: "Cochez ou décochez les ascendances à inclure dans la roue.",
      weaponClassTitle: "Types d'arme",
      weaponClassHint: "Cochez ou décochez les types d'arme à inclure dans la roue.",
      uniqueTitle: "Uniques — {name}",
      uniqueHint: "Cochez ou décochez les uniques à inclure dans la roue.",
      uniqueNoClassHint: "Cliquez sur un type d'arme pour charger ses uniques.",
      selectAll: "Tout sélectionner",
      deselectAll: "Tout désélectionner",
      selected: "Sélectionné",
      notSelected: "Non sélectionné",
    },

    selectionHistory: {
      ariaLabel: "Choix sélectionnés",
      title: "Vos choix",
      empty: "Vos sélections apparaîtront ici au fil des tours.",
      back: "Retour",
      backAria: "Revenir à {stage} et choisir à nouveau",
      stageCharacter: "Classe de base",
      stageAscendancy: "Ascendance",
      stageWeaponClass: "Type d'arme",
      stageUnique: "Unique",
    },

    footer: {
      madeWithHeart: "Fait avec ♥ par",
      basedOnProject: "Basé à 100 % sur le projet",
      restart: "Recommencer le parcours",
    },

    mode: {
      classic: "Classique",
      classicTooltip: "Un tour. Vous obtenez l'option sur laquelle vous tombez.",
      elimination: "Élimination",
      eliminationTooltip: "Chaque tour élimine une option. Continuez jusqu'à n'en rester qu'une.",
      switchAria: "Changer de mode",
      unavailable: "Mode élimination indisponible",
    },

    modal: {
      ok: "OK",
      restart: "Recommencer",
      reminder: "N'OUBLIEZ PAS DE RESPECTER LA ROUE",
      viewNinja: "Voir sur poe.ninja",
      findBuilds: "Trouver des builds",
      uniqueWheel: "Roue des uniques — {label}",
      continueToUnique: "Continuer vers l'unique",
      downloadPng: "Enregistrer le résultat",
      namePromptTitle: "Signer le pacte",
      namePromptLabel: "Votre nom",
      namePromptPlaceholder: "Entrez votre nom",
      namePromptConfirm: "Télécharger",
      namePromptCancel: "Annuler",
      exportPact: "La roue a dit à {name}, le {datetime}, que le pacte était scellé.",
      ninjaTooltip: "Ouvrir les détails sur poe.ninja",
      eliminated: "Éliminé",
      eliminationRound: "Tour {current} sur {total}",
      eliminationRemaining: "Il en reste {count}",
      sacanagem: "Tu te fous de moi ?",
      sorry: "Désolé",
    },

    wheel: {
      selectAtLeastOne: "Sélectionnez au moins un élément",
      skipAnimation: "Passer l'animation",
    },

    meta: {
      ascendancies: "{count} ascendances",
      uniques: "{count} uniques",
    },

    league: "Ligue : {name}",

    congrats: {
      play: "FÉLICITATIONS, VOUS ALLEZ JOUER {label}",
      useWeapons: "FÉLICITATIONS, VOUS ALLEZ UTILISER DES ARMES {label}",
      buildWith: "FÉLICITATIONS, VOTRE BUILD SERA AVEC {label}",
      fullBuild: "FÉLICITATIONS !\n{ascendancy} AVEC {unique}",
      fullWeaponClass:
        "FÉLICITATIONS !\n{baseClass} / {ascendancy}\nVOUS ALLEZ UTILISER DES ARMES {weaponClass}",
    },

    errors: {
      loadUniques:
        "Impossible de charger les données des armes uniques. Lancez un serveur local et actualisez la page.",
      loadClasses: "Impossible de charger les données des classes.",
      classesEmpty: "Les données des classes sont vides.",
      uniquesEmpty: "Les données des armes uniques sont vides. Exécutez npm run fetch-uniques.",
      fileProtocol:
        "Ouvrez ce site via un serveur local plutôt que directement le fichier HTML. Exemple : python -m http.server 4173",
      initFailed: "Échec de l'initialisation de la page. Actualisez avec Ctrl+F5.",
    },
  },

  "es-ES": {
    pageTitle: "Ruleta de build — Path of Exile 2",
    logoAlt: "Path of Exile 2",
    languageSwitcher: "Idioma",
    soundMute: "Silenciar sonidos",
    soundUnmute: "Activar sonidos",
    soundOn: "Son activado",
    soundOff: "Son desactivado",
    langEn: "Inglés",
    langPt: "Portugués (Brasil)",
    langFr: "Francés",
    langEs: "Español",
    langJa: "Japonés",

    routePicker: {
      title: "¿Cómo quieres girar la ruleta?",
      subtitle: "Elige un camino para empezar.",
    },
    playMode: {
      label: "Modo de juego",
      single: "Individual",
      multi: "Múltiple",
      participantsLabel: "Nombres de participantes (uno por línea)",
      participantsPlaceholder: "Ana\nLuis\nCarla",
      participantsHint: "Introduce de 2 a 4 nombres para girar varias ruletas a la vez.",
      participantsError: "Introduce al menos 2 nombres de participantes.",
      participantsErrorMax: "Puedes añadir hasta {max} participantes.",
      spinAll: "Girar Todas",
      resultsTitle: "Resultados",
      resultLine: "{name}: {label}",
    },
    route: {
      full: {
        title: "Clase + Arma",
        hint: "Flujo completo: clase base, ascendencia, tipo de arma y unique.",
      },
      character: {
        title: "Solo Clase",
        hint: "Clase base y ascendencia, sin etapa de arma.",
      },
      ascensions: {
        title: "Solo Ascendencias",
        hint: "Gira la ruleta con todas las ascendencias a la vez.",
      },
      weapon: {
        title: "Solo Armas",
        hint: "Elige un tipo de arma y gira la ruleta de uniques.",
      },
    },

    gameHeading: "Ruleta de build — Path of Exile 2",
    wheelAriaLabel: "Ruleta de build",

    stage: {
      baseClass: "1. Clase base",
      baseClassFull: "1. Clase de personaje",
      characterClass: "Clase de personaje",
      ascendancy: "2. Ascendencia",
      ascendancyPlain: "Ascendencia",
      ascendancyWithName: "2. Ascendencia — {name}",
      ascendancyWithNamePlain: "Ascendencia — {name}",
      ascendancyAll: "2. Todas las ascendencias",
      ascendancyAllPlain: "Todas las ascendencias",
      ascendancyAllCharacter: "Todas las ascendencias",
      weaponClass: "3. Tipo de arma",
      weaponClassPlain: "Tipo de arma",
      unique: "4. Arma única",
      uniquePlain: "Arma única",
      uniqueWithName: "4. Unique — {name}",
      uniqueWithNamePlain: "Unique — {name}",
    },

    selector: {
      ariaLabel: "Panel de selección",
      characterTitle: "Clases de personaje",
      characterHint: "Marca o desmarca clases para incluir en la ruleta.",
      ascendancyTitle: "Ascendencias — {name}",
      ascendancyHint: "Marca o desmarca ascendencias para incluir en la ruleta.",
      ascendancyNoClassHint: "Elige una clase base para filtrar la ruleta.",
      ascendancyAllTitle: "Todas las ascendencias",
      ascendancyAllHint: "Marca o desmarca ascendencias para incluir en la ruleta.",
      weaponClassTitle: "Tipos de arma",
      weaponClassHint: "Marca o desmarca tipos de arma para incluir en la ruleta.",
      uniqueTitle: "Uniques — {name}",
      uniqueHint: "Marca o desmarca uniques para incluir en la ruleta.",
      uniqueNoClassHint: "Haz clic en un tipo de arma para cargar sus uniques.",
      selectAll: "Seleccionar todo",
      deselectAll: "Deseleccionar todo",
      selected: "Seleccionado",
      notSelected: "No seleccionado",
    },

    selectionHistory: {
      ariaLabel: "Elecciones seleccionadas",
      title: "Tus elecciones",
      empty: "Tus selecciones aparecerán aquí mientras giras.",
      back: "Volver",
      backAria: "Volver a {stage} y elegir de nuevo",
      stageCharacter: "Clase base",
      stageAscendancy: "Ascendencia",
      stageWeaponClass: "Tipo de arma",
      stageUnique: "Unique",
    },

    footer: {
      madeWithHeart: "Hecho con ♥ por",
      basedOnProject: "Basado al 100 % en el proyecto",
      restart: "Reiniciar Path",
    },

    mode: {
      classic: "Clásico",
      classicTooltip: "Un giro. Te quedas con la opción en la que caigas.",
      elimination: "Eliminación",
      eliminationTooltip: "Cada giro elimina una opción. Continúa hasta que quede solo una.",
      switchAria: "Cambiar modo",
      unavailable: "Modo eliminación no disponible",
    },

    modal: {
      ok: "OK",
      restart: "Reiniciar",
      reminder: "RECUERDA RESPETAR LA RULETA",
      viewNinja: "Ver en poe.ninja",
      findBuilds: "Buscar builds",
      uniqueWheel: "Ruleta de únicos — {label}",
      continueToUnique: "Continuar al unique",
      downloadPng: "Guardar resultado",
      namePromptTitle: "Firmar el pacto",
      namePromptLabel: "Tu nombre",
      namePromptPlaceholder: "Escribe tu nombre",
      namePromptConfirm: "Descargar",
      namePromptCancel: "Cancelar",
      exportPact: "La ruleta le dijo a {name}, a las {datetime}, que el pacto fue sellado.",
      ninjaTooltip: "Abrir detalles en poe.ninja",
      eliminated: "Eliminado",
      eliminationRound: "Ronda {current} de {total}",
      eliminationRemaining: "Quedan {count}",
      sacanagem: "¿Estás de broma?",
      sorry: "Perdón",
    },

    wheel: {
      selectAtLeastOne: "Selecciona al menos un elemento",
      skipAnimation: "Saltar animación",
    },

    meta: {
      ascendancies: "{count} ascendencias",
      uniques: "{count} uniques",
    },

    league: "Liga: {name}",

    congrats: {
      play: "FELICIDADES, JUGARÁS {label}",
      useWeapons: "FELICIDADES, USARÁS ARMAS {label}",
      buildWith: "FELICIDADES, TU BUILD SERÁ CON {label}",
      fullBuild: "¡FELICIDADES!\n{ascendancy} CON {unique}",
      fullWeaponClass:
        "¡FELICIDADES!\n{baseClass} / {ascendancy}\nUSARÁS ARMAS {weaponClass}",
    },

    errors: {
      loadUniques:
        "No se pudieron cargar los datos de armas únicas. Inicia un servidor local y actualiza la página.",
      loadClasses: "No se pudieron cargar los datos de clases.",
      classesEmpty: "Los datos de clases están vacíos.",
      uniquesEmpty: "Los datos de armas únicas están vacíos. Ejecuta npm run fetch-uniques.",
      fileProtocol:
        "Abre este sitio a través de un servidor local en lugar del archivo HTML directamente. Ejemplo: python -m http.server 4173",
      initFailed: "La página no pudo inicializarse. Actualiza con Ctrl+F5.",
    },
  },

  "ja-JP": {
    pageTitle: "Path of Exile 2 ビルドルーレット",
    logoAlt: "Path of Exile 2",
    languageSwitcher: "言語",
    soundMute: "音声をミュート",
    soundUnmute: "音声をオン",
    soundOn: "サウンドオン",
    soundOff: "サウンドオフ",
    langEn: "英語",
    langPt: "ポルトガル語（ブラジル）",
    langFr: "フランス語",
    langEs: "スペイン語",
    langJa: "日本語",

    routePicker: {
      title: "ルーレットをどう回しますか？",
      subtitle: "始めるルートを選んでください。",
    },
    playMode: {
      label: "プレイモード",
      single: "個人",
      multi: "複数",
      participantsLabel: "参加者名（1行に1名）",
      participantsPlaceholder: "太郎\n花子\n次郎",
      participantsHint: "複数のルーレットを同時に回すには、2〜4名入力してください。",
      participantsError: "参加者名を2名以上入力してください。",
      participantsErrorMax: "参加者は最大{max}名までです。",
      spinAll: "すべて回す",
      resultsTitle: "結果",
      resultLine: "{name}: {label}",
    },
    route: {
      full: {
        title: "クラス + 武器",
        hint: "完全ルート：ベースクラス、アセンダンシー、武器タイプ、ユニーク。",
      },
      character: {
        title: "クラスのみ",
        hint: "ベースクラスとアセンダンシー。武器ステージなし。",
      },
      ascensions: {
        title: "アセンダンシーのみ",
        hint: "全アセンダンシーが載ったルーレットを回す。",
      },
      weapon: {
        title: "武器のみ",
        hint: "武器タイプを選び、ユニークのルーレットを回す。",
      },
    },

    gameHeading: "Path of Exile 2 ビルドルーレット",
    wheelAriaLabel: "ビルドルーレット",

    stage: {
      baseClass: "1. ベースクラス",
      baseClassFull: "1. キャラクタークラス",
      characterClass: "キャラクタークラス",
      ascendancy: "2. アセンダンシー",
      ascendancyPlain: "アセンダンシー",
      ascendancyWithName: "2. アセンダンシー — {name}",
      ascendancyWithNamePlain: "アセンダンシー — {name}",
      ascendancyAll: "2. 全アセンダンシー",
      ascendancyAllPlain: "全アセンダンシー",
      ascendancyAllCharacter: "全アセンダンシー",
      weaponClass: "3. 武器タイプ",
      weaponClassPlain: "武器タイプ",
      unique: "4. ユニーク武器",
      uniquePlain: "ユニーク武器",
      uniqueWithName: "4. ユニーク — {name}",
      uniqueWithNamePlain: "ユニーク — {name}",
    },

    selector: {
      ariaLabel: "選択パネル",
      characterTitle: "キャラクタークラス",
      characterHint: "ルーレットに含めるクラスをオン/オフしてください。",
      ascendancyTitle: "アセンダンシー — {name}",
      ascendancyHint: "ルーレットに含めるアセンダンシーをオン/オフしてください。",
      ascendancyNoClassHint: "ベースクラスを選んでルーレットを絞り込んでください。",
      ascendancyAllTitle: "全アセンダンシー",
      ascendancyAllHint: "ルーレットに含めるアセンダンシーをオン/オフしてください。",
      weaponClassTitle: "武器タイプ",
      weaponClassHint: "ルーレットに含める武器タイプをオン/オフしてください。",
      uniqueTitle: "ユニーク — {name}",
      uniqueHint: "ルーレットに含めるユニークをオン/オフしてください。",
      uniqueNoClassHint: "武器タイプをクリックしてユニークを読み込んでください。",
      selectAll: "すべて選択",
      deselectAll: "すべて解除",
      selected: "選択済み",
      notSelected: "未選択",
    },

    selectionHistory: {
      ariaLabel: "選択した項目",
      title: "あなたの選択",
      empty: "ルーレットを回すと、ここに選択が表示されます。",
      back: "戻る",
      backAria: "{stage} に戻って選び直す",
      stageCharacter: "ベースクラス",
      stageAscendancy: "アセンダンシー",
      stageWeaponClass: "武器タイプ",
      stageUnique: "ユニーク",
    },

    footer: {
      madeWithHeart: "♥ を込めて制作：",
      basedOnProject: "100% ベース —",
      restart: "パスをリスタート",
    },

    mode: {
      classic: "クラシック",
      classicTooltip: "1回だけ回す。止まった選択肢が結果。",
      elimination: "エリミネーション",
      eliminationTooltip: "回すたびに1つ削除。1つ残るまで続ける。",
      switchAria: "モード切替",
      unavailable: "エリミネーションモードは利用不可",
    },

    modal: {
      ok: "OK",
      restart: "リスタート",
      reminder: "ルーレットの結果を尊重してください",
      viewNinja: "poe.ninja で見る",
      findBuilds: "ビルドを探す",
      uniqueWheel: "{label} ユニークのルーレット",
      continueToUnique: "ユニークへ進む",
      downloadPng: "結果を保存",
      namePromptTitle: "契約に署名",
      namePromptLabel: "あなたの名前",
      namePromptPlaceholder: "名前を入力",
      namePromptConfirm: "ダウンロード",
      namePromptCancel: "キャンセル",
      exportPact: "ルーレットは {datetime} に {name} へ、契約が成立したと告げた。",
      ninjaTooltip: "poe.ninja で詳細を開く",
      eliminated: "除外",
      eliminationRound: "ラウンド {current} / {total}",
      eliminationRemaining: "残り {count}",
      sacanagem: "ふざけてるの？",
      sorry: "ごめん",
    },

    wheel: {
      selectAtLeastOne: "少なくとも1つ選択してください",
      skipAnimation: "アニメーションをスキップ",
    },

    meta: {
      ascendancies: "アセンダンシー {count} 件",
      uniques: "ユニーク {count} 件",
    },

    league: "リーグ: {name}",

    congrats: {
      play: "おめでとう！{label} でプレイします",
      useWeapons: "おめでとう！{label} 武器を使います",
      buildWith: "おめでとう！{label} でビルドします",
      fullBuild: "おめでとう！\n{ascendancy} + {unique}",
      fullWeaponClass:
        "おめでとう！\n{baseClass} / {ascendancy}\n{weaponClass} 武器を使います",
    },

    errors: {
      loadUniques: "ユニーク武器データを読み込めませんでした。ローカルサーバーで開いてページを更新してください。",
      loadClasses: "クラスデータを読み込めませんでした。",
      classesEmpty: "クラスデータが空です。",
      uniquesEmpty: "ユニーク武器データが空です。npm run fetch-uniques を実行してください。",
      fileProtocol:
        "HTMLファイルを直接開かず、ローカルサーバー経由で開いてください。例: python -m http.server 4173",
      initFailed: "ページの初期化に失敗しました。Ctrl+F5 で更新してください。",
    },
  },
};

const LOCALE_LABEL_KEYS = {
  "en-US": "langEn",
  "pt-BR": "langPt",
  "fr-FR": "langFr",
  "es-ES": "langEs",
  "ja-JP": "langJa",
};

const HTML_LANG = {
  "en-US": "en",
  "pt-BR": "pt-BR",
  "fr-FR": "fr",
  "es-ES": "es",
  "ja-JP": "ja",
};

const LOCALE_PARAM_ALIASES = {
  en: "en-US",
  "en-us": "en-US",
  pt: "pt-BR",
  "pt-br": "pt-BR",
  fr: "fr-FR",
  "fr-fr": "fr-FR",
  es: "es-ES",
  "es-es": "es-ES",
  ja: "ja-JP",
  "ja-jp": "ja-JP",
};

const SUPPORTED_LOCALES = Object.keys(TRANSLATIONS);

let currentLocale = "en-US";

function normalizeLocale(value) {
  if (!value) {
    return null;
  }

  if (TRANSLATIONS[value]) {
    return value;
  }

  const alias = LOCALE_PARAM_ALIASES[value.toLowerCase()];
  return alias && TRANSLATIONS[alias] ? alias : null;
}

function getNestedValue(object, keyPath) {
  return keyPath.split(".").reduce((value, key) => value?.[key], object);
}

function interpolate(template, vars = {}) {
  return template.replace(/\{(\w+)\}/g, (_, key) => vars[key] ?? `{${key}}`);
}

function t(key, vars) {
  const strings = TRANSLATIONS[currentLocale] || TRANSLATIONS["en-US"];
  const template = getNestedValue(strings, key);

  if (typeof template !== "string") {
    return key;
  }

  return vars ? interpolate(template, vars) : template;
}

function getLocale() {
  return currentLocale;
}

function matchBrowserLanguage(tag) {
  const normalized = normalizeLocale(tag);
  if (normalized) {
    return normalized;
  }

  const baseLanguage = tag.toLowerCase().split("-")[0];
  return normalizeLocale(baseLanguage);
}

function detectBrowserLocale() {
  const candidates = [...(navigator.languages || []), navigator.language].filter(Boolean);

  for (const candidate of candidates) {
    const locale = matchBrowserLanguage(candidate);
    if (locale) {
      return locale;
    }
  }

  return "en-US";
}

function resolveInitialLocale() {
  const params = new URLSearchParams(window.location.search);
  const paramLocale = normalizeLocale(params.get("lang"));

  if (paramLocale) {
    return paramLocale;
  }

  const stored = localStorage.getItem(LOCALE_STORAGE_KEY);
  const storedLocale = normalizeLocale(stored);

  if (storedLocale) {
    return storedLocale;
  }

  return detectBrowserLocale();
}

function updateLanguageSwitcher() {
  document.querySelectorAll(".lang-flag").forEach((button) => {
    const locale = button.dataset.locale;
    const isActive = locale === currentLocale;
    button.classList.toggle("is-active", isActive);
    button.setAttribute("aria-pressed", String(isActive));

    const labelKey = LOCALE_LABEL_KEYS[locale];
    if (labelKey) {
      button.setAttribute("aria-label", t(labelKey));
      button.setAttribute("title", t(labelKey));
    }
  });

  const switcher = document.querySelector(".language-switcher");
  if (switcher) {
    switcher.setAttribute("aria-label", t("languageSwitcher"));
  }
}

function applyStaticTranslations() {
  document.title = t("pageTitle");
  document.documentElement.lang = HTML_LANG[currentLocale] || "en";

  document.querySelectorAll("[data-i18n]").forEach((element) => {
    element.textContent = t(element.dataset.i18n);
  });

  document.querySelectorAll("[data-i18n-aria]").forEach((element) => {
    element.setAttribute("aria-label", t(element.dataset.i18nAria));
  });

  document.querySelectorAll("[data-i18n-alt]").forEach((element) => {
    element.setAttribute("alt", t(element.dataset.i18nAlt));
  });

  document.querySelectorAll("[data-i18n-placeholder]").forEach((element) => {
    element.setAttribute("placeholder", t(element.dataset.i18nPlaceholder));
  });

  updateLanguageSwitcher();
}

function setLocale(locale) {
  if (!TRANSLATIONS[locale]) {
    return;
  }

  currentLocale = locale;
  localStorage.setItem(LOCALE_STORAGE_KEY, locale);
  applyStaticTranslations();
  window.dispatchEvent(new CustomEvent("localechange", { detail: { locale } }));
}

function initI18n() {
  currentLocale = resolveInitialLocale();
  applyStaticTranslations();

  document.querySelectorAll(".lang-flag").forEach((button) => {
    button.addEventListener("click", () => {
      const locale = button.dataset.locale;
      if (locale && locale !== currentLocale) {
        setLocale(locale);
      }
    });
  });
}

window.t = t;
window.getLocale = getLocale;
window.setLocale = setLocale;
window.applyStaticTranslations = applyStaticTranslations;

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", initI18n);
} else {
  initI18n();
}
