import {
  CV_LOCALES,
  isCvLocale,
  type CvLocale,
  type PdfAtsRisk,
  type PdfPalette,
  type PdfTemplate,
  type SectionKey,
} from "@/types/database";

export interface CvLabels {
  localeName: string;
  sections: Record<SectionKey, string>;
  customSection: string;
  openProject: (name: string) => string;
  contacts: string;
  atsPdf: {
    trigger: string;
    preparing: string;
    title: string;
    previewNotice: string;
    template: string;
    colourPalette: string;
    accentColour: string;
    customAccentAria: string;
    invalidHex: (example: string) => string;
    textSize: string;
    points: (value: string) => string;
    showLinks: string;
    includePhoto: string;
    addPhotoFirst: string;
    loadingPhoto: string;
    photoCompatibilityWarning: string;
    cancel: string;
    download: string;
    previewAria: string;
    pagePreview: string;
    pageOf: (page: number, total: number) => string;
    photoRequestFailed: string;
    unsupportedPhoto: string;
    unreadablePhoto: string;
    addPhotoBeforePdf: string;
    photoLoadFailed: string;
    invalidHexError: string;
    saveSettingsFailed: string;
    generationFailed: string;
    image: string;
    untitled: string;
  };
  templateNames: Record<PdfTemplate, string>;
  templateDescriptions: Record<PdfTemplate, string>;
  templateAtsNotices: Record<PdfTemplate, string>;
  paletteNames: Record<PdfPalette, string>;
  paletteDescriptions: Record<PdfPalette, string>;
  atsRiskLabels: Record<PdfAtsRisk, string>;
}

const labels = {
  pt: {
    localeName: "Português",
    sections: { about: "Sobre", languages: "Idiomas", experience: "Experiência", skills: "Competências", projects: "Projetos", education: "Formação" },
    customSection: "Secção personalizada",
    openProject: (name: string): string => `Abrir projeto ${name}`,
    contacts: "Contactos",
    atsPdf: {
      trigger: "PDF ATS", preparing: "A preparar…", title: "Descarregar PDF ATS",
      previewNotice: "A pré-visualização é aproximada, a paginação final pode variar e os sistemas de análise podem interpretar as colunas por ordens diferentes.",
      template: "Modelo", colourPalette: "Paleta de cores", accentColour: "Cor de destaque",
      customAccentAria: "Valor hexadecimal da cor de destaque personalizada",
      invalidHex: (example: string): string => `Introduza uma cor hexadecimal válida de 6 dígitos, por exemplo ${example}.`,
      textSize: "Tamanho do texto", points: (value: string): string => `${value} pontos`, showLinks: "Mostrar ligações",
      includePhoto: "Incluir fotografia de perfil", addPhotoFirst: "Adicione ou recorte primeiro uma fotografia na secção Perfil.",
      loadingPhoto: "A carregar fotografia de perfil…", photoCompatibilityWarning: "As fotografias podem reduzir a compatibilidade com ATS e ser inadequadas em algumas regiões.",
      cancel: "Cancelar", download: "Descarregar PDF", previewAria: "Pré-visualização do PDF ATS", pagePreview: "Pré-visualização da página 1",
      pageOf: (page: number, total: number): string => `Página ${page} de ${total}`,
      photoRequestFailed: "O pedido da fotografia de perfil falhou.", unsupportedPhoto: "A fotografia de perfil não é uma imagem suportada.",
      unreadablePhoto: "Não foi possível ler a fotografia de perfil.", addPhotoBeforePdf: "Adicione uma fotografia de perfil antes de a incluir no PDF.",
      photoLoadFailed: "Não foi possível carregar a fotografia de perfil. Desative-a ou tente novamente.",
      invalidHexError: "Introduza uma cor hexadecimal válida de 6 dígitos (por exemplo, #587184).",
      saveSettingsFailed: "Não foi possível guardar as definições do PDF.", generationFailed: "Não foi possível gerar o PDF. Tente novamente.",
      image: "Imagem", untitled: "sem título",
    },
    templateNames: { classic: "Clássico", modern: "Moderno", minimal: "Minimalista", executive: "Executivo", editorial: "Editorial", boxed: "Em caixas", "compact-grid": "Grelha compacta", timeline: "Cronologia", "studio-rail": "Faixa de estúdio", sidebar: "Barra lateral" },
    templateDescriptions: { classic: "Clareza estruturada azul-acinzentada", modern: "Geometria cobalto ousada", minimal: "Monocromático silencioso e espaçoso", executive: "Azul-marinho formal e dourado suave", editorial: "Disposição borgonha guiada por serifa", boxed: "Cartões verde-azulado e agrupamento claro", "compact-grid": "Disposição completa azul-petróleo com pares compactos", timeline: "Linha cronológica de metadados terracota e grafite", "studio-rail": "Faixa introdutória roxa e índigo", sidebar: "Disposição profissional 30/70 azul-marinho e sálvia" },
    templateAtsNotices: { classic: "A estrutura de coluna única mantém a ordem de leitura simples para a maioria dos analisadores ATS.", modern: "A geometria decorativa não interrompe o fluxo de texto de coluna única.", minimal: "Uma hierarquia de coluna única contida é amigável para a maioria dos analisadores ATS.", executive: "O cabeçalho formal mantém uma estrutura de documento linear e selecionável.", editorial: "O estilo editorial é aplicado sobre uma ordem de leitura convencional de coluna única.", boxed: "As caixas de secção preservam uma sequência simples de conteúdo de cima para baixo.", "compact-grid": "Apenas contactos curtos, competências e idiomas usam pares compactos; as secções substantivas permanecem em largura total.", timeline: "Metadados e conteúdo usam colunas adjacentes, que alguns analisadores ATS podem ler fora de sequência.", "studio-rail": "A faixa introdutória curta pode ser interpretada antes ou depois da secção Sobre por alguns analisadores ATS.", sidebar: "A barra lateral 30/70 cria percursos de leitura paralelos que podem ser interpretados em ordens diferentes entre analisadores ATS." },
    paletteNames: { original: "Original", ocean: "Oceano", forest: "Floresta", plum: "Ameixa", ember: "Brasa", custom: "Personalizada" },
    paletteDescriptions: { original: "Cores do modelo", ocean: "Azul profundo", forest: "Verde natural", plum: "Violeta rico", ember: "Ferrugem quente", custom: "Escolher um destaque" },
    atsRiskLabels: { low: "Mais seguro para ATS", moderate: "Visual", higher: "Maior risco ATS" },
  },
  en: {
    localeName: "English",
    sections: { about: "About", languages: "Languages", experience: "Experience", skills: "Skills", projects: "Projects", education: "Education" },
    customSection: "Custom section", openProject: (name: string): string => `Open project ${name}`, contacts: "Contacts",
    atsPdf: {
      trigger: "ATS PDF", preparing: "Preparing…", title: "Download ATS PDF",
      previewNotice: "The preview is approximate, final pagination may vary, and parsers may interpret columns in different orders.",
      template: "Template", colourPalette: "Colour palette", accentColour: "Accent colour", customAccentAria: "Custom accent colour hex value",
      invalidHex: (example: string): string => `Enter a valid 6-digit hex colour, e.g. ${example}.`, textSize: "Text size",
      points: (value: string): string => `${value} points`, showLinks: "Show links", includePhoto: "Include profile photo",
      addPhotoFirst: "Add or crop a photo in the Profile section first.", loadingPhoto: "Loading profile photo…",
      photoCompatibilityWarning: "Photos can reduce ATS compatibility and may be inappropriate in some regions.", cancel: "Cancel", download: "Download PDF",
      previewAria: "ATS PDF preview", pagePreview: "Page 1 preview", pageOf: (page: number, total: number): string => `Page ${page} of ${total}`,
      photoRequestFailed: "Profile photo request failed.", unsupportedPhoto: "Profile photo is not a supported image.", unreadablePhoto: "Profile photo could not be read.",
      addPhotoBeforePdf: "Add a profile photo before including it in the PDF.", photoLoadFailed: "The profile photo could not be loaded. Disable it or try again.",
      invalidHexError: "Enter a valid 6-digit hex colour (e.g. #587184).", saveSettingsFailed: "Could not save PDF settings.",
      generationFailed: "Unable to generate the PDF. Please try again.",
      image: "Image", untitled: "untitled",
    },
    templateNames: { classic: "Classic", modern: "Modern", minimal: "Minimal", executive: "Executive", editorial: "Editorial", boxed: "Boxed", "compact-grid": "Compact Grid", timeline: "Timeline", "studio-rail": "Studio Rail", sidebar: "Sidebar" },
    templateDescriptions: { classic: "Structured blue-grey clarity", modern: "Bold cobalt geometry", minimal: "Quiet, spacious monochrome", executive: "Formal navy and muted gold", editorial: "Serif-led burgundy layout", boxed: "Teal cards and clear grouping", "compact-grid": "Petrol-blue full-width layout with compact pairs", timeline: "Terracotta and graphite metadata timeline", "studio-rail": "Purple and indigo introductory rail", sidebar: "Navy and sage 30/70 professional layout" },
    templateAtsNotices: { classic: "Single-column structure keeps reading order straightforward for most ATS parsers.", modern: "Decorative geometry does not interrupt the single-column text flow.", minimal: "A restrained single-column hierarchy is friendly to most ATS parsers.", executive: "The formal header retains a linear, selectable document structure.", editorial: "Editorial styling is applied over a conventional single-column reading order.", boxed: "Section boxes preserve a simple top-to-bottom content sequence.", "compact-grid": "Only short contacts, skills, and languages use compact pairs; substantive sections remain full width.", timeline: "Metadata and content use adjacent columns, which some ATS parsers may read out of sequence.", "studio-rail": "The short introductory rail may be interpreted before or after About by some ATS parsers.", sidebar: "The 30/70 sidebar creates parallel reading paths that may be interpreted in different orders across ATS parsers." },
    paletteNames: { original: "Original", ocean: "Ocean", forest: "Forest", plum: "Plum", ember: "Ember", custom: "Custom" },
    paletteDescriptions: { original: "Template colours", ocean: "Deep blue", forest: "Natural green", plum: "Rich violet", ember: "Warm rust", custom: "Choose an accent" },
    atsRiskLabels: { low: "ATS safer", moderate: "Visual", higher: "Higher ATS risk" },
  },
  es: {
    localeName: "Español",
    sections: { about: "Perfil", languages: "Idiomas", experience: "Experiencia", skills: "Competencias", projects: "Proyectos", education: "Formación" },
    customSection: "Sección personalizada", openProject: (name: string): string => `Abrir proyecto ${name}`, contacts: "Contacto",
    atsPdf: {
      trigger: "PDF ATS", preparing: "Preparando…", title: "Descargar PDF ATS",
      previewNotice: "La vista previa es aproximada, la paginación final puede variar y los analizadores pueden interpretar las columnas en órdenes distintos.",
      template: "Plantilla", colourPalette: "Paleta de colores", accentColour: "Color de acento", customAccentAria: "Valor hexadecimal del color de acento personalizado",
      invalidHex: (example: string): string => `Introduce un color hexadecimal válido de 6 dígitos, por ejemplo ${example}.`, textSize: "Tamaño del texto",
      points: (value: string): string => `${value} puntos`, showLinks: "Mostrar enlaces", includePhoto: "Incluir foto de perfil",
      addPhotoFirst: "Añade o recorta primero una foto en la sección Perfil.", loadingPhoto: "Cargando foto de perfil…",
      photoCompatibilityWarning: "Las fotos pueden reducir la compatibilidad con ATS y no ser apropiadas en algunas regiones.", cancel: "Cancelar", download: "Descargar PDF",
      previewAria: "Vista previa del PDF ATS", pagePreview: "Vista previa de la página 1", pageOf: (page: number, total: number): string => `Página ${page} de ${total}`,
      photoRequestFailed: "La solicitud de la foto de perfil ha fallado.", unsupportedPhoto: "La foto de perfil no es una imagen compatible.", unreadablePhoto: "No se ha podido leer la foto de perfil.",
      addPhotoBeforePdf: "Añade una foto de perfil antes de incluirla en el PDF.", photoLoadFailed: "No se ha podido cargar la foto de perfil. Desactívala o inténtalo de nuevo.",
      invalidHexError: "Introduce un color hexadecimal válido de 6 dígitos (por ejemplo, #587184).", saveSettingsFailed: "No se han podido guardar los ajustes del PDF.",
      generationFailed: "No se ha podido generar el PDF. Inténtalo de nuevo.",
      image: "Imagen", untitled: "sin título",
    },
    templateNames: { classic: "Clásica", modern: "Moderna", minimal: "Minimalista", executive: "Ejecutiva", editorial: "Editorial", boxed: "En recuadros", "compact-grid": "Cuadrícula compacta", timeline: "Cronología", "studio-rail": "Franja de estudio", sidebar: "Barra lateral" },
    templateDescriptions: { classic: "Claridad estructurada azul-grisácea", modern: "Geometría cobalto audaz", minimal: "Monocromático silencioso y espacioso", executive: "Azul marino formal y dorado apagado", editorial: "Disposición burdeos guiada por serifa", boxed: "Tarjetas verde azulado y agrupación clara", "compact-grid": "Disposición a ancho completo azul petróleo con pares compactos", timeline: "Línea cronológica de metadatos terracota y grafito", "studio-rail": "Banda introductoria púrpura e índigo", sidebar: "Disposición profesional 30/70 azul marino y salvia" },
    templateAtsNotices: { classic: "La estructura de una sola columna mantiene el orden de lectura simple para la mayoría de analizadores ATS.", modern: "La geometría decorativa no interrumpe el flujo de texto de una sola columna.", minimal: "Una jerarquía de una sola columna contenida es amigable para la mayoría de analizadores ATS.", executive: "El encabezado formal mantiene una estructura de documento lineal y seleccionable.", editorial: "El estilo editorial se aplica sobre un orden de lectura convencional de una sola columna.", boxed: "Los recuadros de sección preservan una secuencia simple de contenido de arriba a abajo.", "compact-grid": "Solo contactos breves, habilidades e idiomas usan pares compactos; las secciones sustanciales permanecen a ancho completo.", timeline: "Metadatos y contenido usan columnas adyacentes, que algunos analizadores ATS pueden leer fuera de secuencia.", "studio-rail": "La banda introductoria corta puede interpretarse antes o después de la sección Perfil en algunos analizadores ATS.", sidebar: "La barra lateral 30/70 crea rutas de lectura paralelas que pueden interpretarse en distintos órdenes entre analizadores ATS." },
    paletteNames: { original: "Original", ocean: "Océano", forest: "Bosque", plum: "Ciruela", ember: "Brasa", custom: "Personalizada" },
    paletteDescriptions: { original: "Colores de la plantilla", ocean: "Azul profundo", forest: "Verde natural", plum: "Violeta rico", ember: "Óxido cálido", custom: "Elegir un acento" },
    atsRiskLabels: { low: "Más segura para ATS", moderate: "Visual", higher: "Mayor riesgo ATS" },
  },
  fr: {
    localeName: "Français",
    sections: { about: "Profil", languages: "Langues", experience: "Expérience", skills: "Compétences", projects: "Projets", education: "Formation" },
    customSection: "Section personnalisée", openProject: (name: string): string => `Ouvrir le projet ${name}`, contacts: "Coordonnées",
    atsPdf: {
      trigger: "PDF ATS", preparing: "Préparation…", title: "Télécharger le PDF ATS",
      previewNotice: "L’aperçu est approximatif, la pagination finale peut varier et les analyseurs peuvent interpréter les colonnes dans des ordres différents.",
      template: "Modèle", colourPalette: "Palette de couleurs", accentColour: "Couleur d’accent", customAccentAria: "Valeur hexadécimale de la couleur d’accent personnalisée",
      invalidHex: (example: string): string => `Saisissez une couleur hexadécimale valide à 6 chiffres, par exemple ${example}.`, textSize: "Taille du texte",
      points: (value: string): string => `${value} points`, showLinks: "Afficher les liens", includePhoto: "Inclure la photo de profil",
      addPhotoFirst: "Ajoutez ou recadrez d’abord une photo dans la section Profil.", loadingPhoto: "Chargement de la photo de profil…",
      photoCompatibilityWarning: "Les photos peuvent réduire la compatibilité ATS et être inappropriées dans certaines régions.", cancel: "Annuler", download: "Télécharger le PDF",
      previewAria: "Aperçu du PDF ATS", pagePreview: "Aperçu de la page 1", pageOf: (page: number, total: number): string => `Page ${page} sur ${total}`,
      photoRequestFailed: "La demande de photo de profil a échoué.", unsupportedPhoto: "La photo de profil n’est pas une image prise en charge.", unreadablePhoto: "La photo de profil n’a pas pu être lue.",
      addPhotoBeforePdf: "Ajoutez une photo de profil avant de l’inclure dans le PDF.", photoLoadFailed: "La photo de profil n’a pas pu être chargée. Désactivez-la ou réessayez.",
      invalidHexError: "Saisissez une couleur hexadécimale valide à 6 chiffres (par exemple #587184).", saveSettingsFailed: "Impossible d’enregistrer les paramètres du PDF.",
      generationFailed: "Impossible de générer le PDF. Veuillez réessayer.",
      image: "Image", untitled: "sans titre",
    },
    templateNames: { classic: "Classique", modern: "Moderne", minimal: "Minimaliste", executive: "Direction", editorial: "Éditorial", boxed: "Encadré", "compact-grid": "Grille compacte", timeline: "Chronologie", "studio-rail": "Bandeau studio", sidebar: "Barre latérale" },
    templateDescriptions: { classic: "Clarté structurée bleu-gris", modern: "Géométrie cobalt audacieuse", minimal: "Monochrome silencieux et aéré", executive: "Bleu marine formel et or atténué", editorial: "Mise en page bourgogne guidée par empattement", boxed: "Cartes sarcelle et regroupement clair", "compact-grid": "Disposition pleine largeur bleu pétrole avec paires compactes", timeline: "Chronologie de métadonnées terre cuite et graphite", "studio-rail": "Bandeau introductif pourpre et indigo", sidebar: "Mise en page professionnelle 30/70 bleu marine et sauge" },
    templateAtsNotices: { classic: "La structure à une colonne maintient un ordre de lecture direct pour la plupart des analyseurs ATS.", modern: "La géométrie décorative n'interrompt pas le flux de texte à une colonne.", minimal: "Une hiérarchie à une colonne sobre est favorable à la plupart des analyseurs ATS.", executive: "L'en-tête formel conserve une structure de document linéaire et sélectionnable.", editorial: "Le style éditorial est appliqué sur un ordre de lecture conventionnel à une colonne.", boxed: "Les encadrés de section préservent une séquence simple de contenu de haut en bas.", "compact-grid": "Seuls les contacts courts, compétences et langues utilisent des paires compactes ; les sections substantielles restent en pleine largeur.", timeline: "Les métadonnées et le contenu utilisent des colonnes adjacentes, que certains analyseurs ATS peuvent lire hors séquence.", "studio-rail": "Le bandeau introductif court peut être interprété avant ou après la section À propos par certains analyseurs ATS.", sidebar: "La barre latérale 30/70 crée des parcours de lecture parallèles qui peuvent être interprétés dans des ordres différents selon les analyseurs ATS." },
    paletteNames: { original: "Originale", ocean: "Océan", forest: "Forêt", plum: "Prune", ember: "Braise", custom: "Personnalisée" },
    paletteDescriptions: { original: "Couleurs du modèle", ocean: "Bleu profond", forest: "Vert naturel", plum: "Violet riche", ember: "Rouille chaude", custom: "Choisir un accent" },
    atsRiskLabels: { low: "Plus sûr pour les ATS", moderate: "Visuel", higher: "Risque ATS accru" },
  },
  de: {
    localeName: "Deutsch",
    sections: { about: "Profil", languages: "Sprachen", experience: "Berufserfahrung", skills: "Kenntnisse", projects: "Projekte", education: "Ausbildung" },
    customSection: "Benutzerdefinierter Abschnitt", openProject: (name: string): string => `Projekt ${name} öffnen`, contacts: "Kontaktdaten",
    atsPdf: {
      trigger: "ATS-PDF", preparing: "Wird vorbereitet…", title: "ATS-PDF herunterladen",
      previewNotice: "Die Vorschau ist ungefähr, die endgültige Seiteneinteilung kann abweichen und Parser können Spalten in unterschiedlicher Reihenfolge interpretieren.",
      template: "Vorlage", colourPalette: "Farbpalette", accentColour: "Akzentfarbe", customAccentAria: "Hexadezimalwert der benutzerdefinierten Akzentfarbe",
      invalidHex: (example: string): string => `Geben Sie eine gültige 6-stellige Hexadezimalfarbe ein, z. B. ${example}.`, textSize: "Textgröße",
      points: (value: string): string => `${value} Punkte`, showLinks: "Links anzeigen", includePhoto: "Profilfoto einfügen",
      addPhotoFirst: "Fügen Sie zuerst im Abschnitt Profil ein Foto hinzu oder schneiden Sie es zu.", loadingPhoto: "Profilfoto wird geladen…",
      photoCompatibilityWarning: "Fotos können die ATS-Kompatibilität verringern und in einigen Regionen ungeeignet sein.", cancel: "Abbrechen", download: "PDF herunterladen",
      previewAria: "ATS-PDF-Vorschau", pagePreview: "Vorschau Seite 1", pageOf: (page: number, total: number): string => `Seite ${page} von ${total}`,
      photoRequestFailed: "Die Anfrage für das Profilfoto ist fehlgeschlagen.", unsupportedPhoto: "Das Profilfoto ist kein unterstütztes Bild.", unreadablePhoto: "Das Profilfoto konnte nicht gelesen werden.",
      addPhotoBeforePdf: "Fügen Sie ein Profilfoto hinzu, bevor Sie es in das PDF aufnehmen.", photoLoadFailed: "Das Profilfoto konnte nicht geladen werden. Deaktivieren Sie es oder versuchen Sie es erneut.",
      invalidHexError: "Geben Sie eine gültige 6-stellige Hexadezimalfarbe ein (z. B. #587184).", saveSettingsFailed: "Die PDF-Einstellungen konnten nicht gespeichert werden.",
      generationFailed: "Das PDF konnte nicht erstellt werden. Bitte versuchen Sie es erneut.",
      image: "Bild", untitled: "unbenannt",
    },
    templateNames: { classic: "Klassisch", modern: "Modern", minimal: "Minimalistisch", executive: "Executive", editorial: "Redaktionell", boxed: "Gerahmt", "compact-grid": "Kompaktes Raster", timeline: "Zeitleiste", "studio-rail": "Studioleiste", sidebar: "Seitenleiste" },
    templateDescriptions: { classic: "Strukturierte blau-graue Klarheit", modern: "Kühne kobaltblaue Geometrie", minimal: "Ruhiges, geräumiges Monochrom", executive: "Formales Marineblau und gedämpftes Gold", editorial: "Serifengeführtes burgunderrotes Layout", boxed: "Türkisfarbene Karten und klare Gruppierung", "compact-grid": "Petrolblaues Vollbreiten-Layout mit kompakten Paaren", timeline: "Terrakotta- und Graphit-Metadaten-Zeitachse", "studio-rail": "Lila und indigo Intro-Leiste", sidebar: "Marineblaues und salbeigrünes 30/70 Profi-Layout" },
    templateAtsNotices: { classic: "Die einschichtige Struktur hält die Lesereihenfolge für die meisten ATS-Parser einfach.", modern: "Die dekorative Geometrie unterbricht den ein-spaltigen Textfluss nicht.", minimal: "Eine zurückhaltende ein-spaltige Hierarchie ist für die meisten ATS-Parser freundlich.", executive: "Der formale Kopfbereich behält eine lineare, auswählbare Dokumentstruktur bei.", editorial: "Der redaktionelle Stil wird über eine konventionelle ein-spaltige Lesereihenfolge gelegt.", boxed: "Abschnittskästen bewahren eine einfache Top-Down-Inhaltssequenz.", "compact-grid": "Nur kurze Kontakte, Fähigkeiten und Sprachen verwenden kompakte Paare; inhaltliche Abschnitte bleiben volle Breite.", timeline: "Metadaten und Inhalte nutzen benachbarte Spalten, die einige ATS-Parser möglicherweise außer Reihenfolge lesen.", "studio-rail": "Die kurze Einführungsleiste kann von manchen ATS-Parsern vor oder nach Über mich interpretiert werden.", sidebar: "Die 30/70-Seitenleiste erzeugt parallele Lesepfade, die von verschiedenen ATS-Parsern in unterschiedlicher Reihenfolge interpretiert werden können." },
    paletteNames: { original: "Original", ocean: "Ozean", forest: "Wald", plum: "Pflaume", ember: "Glut", custom: "Benutzerdefiniert" },
    paletteDescriptions: { original: "Vorlagenfarben", ocean: "Tiefblau", forest: "Naturgrau", plum: "Reiches Violett", ember: "Warmes Rost", custom: "Akzent wählen" },
    atsRiskLabels: { low: "ATS-freundlicher", moderate: "Visuell", higher: "Höheres ATS-Risiko" },
  },
} satisfies Record<CvLocale, CvLabels>;

export function getCvLabels(locale: unknown): CvLabels {
  return labels[isCvLocale(locale) ? locale : "pt"];
}

export function getCvLocaleName(locale: CvLocale, displayLocale: unknown = locale): string {
  const activeLocale = isCvLocale(displayLocale) ? displayLocale : "pt";
  return labels[activeLocale].localeName === labels[locale].localeName
    ? labels[locale].localeName
    : getCvLanguageName(locale, labels[locale].localeName, activeLocale);
}

export function getCvLanguageName(code: unknown, name: string, locale: unknown): string {
  const fallback = name.trim();
  if (typeof code !== "string" || !code.trim()) return fallback;
  const normalizedCode = code.trim().toLowerCase().split(/[-_]/)[0];
  const activeLocale = isCvLocale(locale) ? locale : "pt";
  const candidates: readonly string[] = [activeLocale, "en"];
  for (const candidate of candidates) {
    try {
      if (typeof Intl.DisplayNames !== "function") break;
      const displayNames = new Intl.DisplayNames([candidate], { type: "language", fallback: "none" });
      const translated = displayNames.of(normalizedCode);
      if (translated) return translated;
    } catch {
      // Invalid or unsupported language codes fall back to the stored free-text name.
    }
  }
  return fallback || code;
}

export const CV_LOCALE_OPTIONS: readonly { id: CvLocale; name: string }[] = CV_LOCALES.map(
  (locale: CvLocale) => ({ id: locale, name: labels[locale].localeName })
);
