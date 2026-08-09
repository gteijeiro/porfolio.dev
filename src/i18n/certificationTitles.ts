type CertificationLanguage = "es" | "en"

const titleOverrides: Record<CertificationLanguage, Record<string, string>> = {
  es: {
    "liderazgo-y-gestion-de-equipos-certificacion-3849fef6":
      "Liderazgo y Gestión de equipos",
    "curso-de-construccion-de-oraciones-en-ingles-fa807191":
      "Construcción de Oraciones en Inglés",
    "curso-basico-de-vocabulario-y-expresiones-en-ingles-424a1082":
      "Vocabulario y Expresiones Básicas en Inglés",
    "curso-de-ingles-basico-a1-fechas-horas-y-expresiones-simples-8ad7fb69":
      "Inglés Básico A1: Fechas, Horas y Expresiones Simples",
    "curso-de-ingles-basico-a1-verbos-comunes-4e563221":
      "Inglés Básico A1: Verbos Comunes",
    "curso-de-ingles-basico-a1-presente-simple-9edbf301":
      "Inglés Básico A1: Presente Simple",
    "curso-de-desarrollo-de-chatbots-con-azureopenai-5c5e4f6f":
      "Desarrollo de Chatbots con Azure OpenAI",
    "curso-de-ingles-basico-a1-verbo-to-be-ef139fa0":
      "Inglés Básico A1: Verbo To Be",
    "curso-de-desarrollo-de-chatbots-con-openai-6b71af76":
      "Desarrollo de Chatbots con OpenAI",
    "curso-de-introduccion-a-la-terminal-y-linea-de-comandos-0fc08211":
      "Introducción a la Terminal y Línea de Comandos",
    "curso-de-fundamentos-de-ingenieria-de-software-e0074599":
      "Fundamentos de Ingeniería de Software",
    "curso-basico-de-computadores-e-informatica-fa341381":
      "Fundamentos de Computadores e Informática",
    "curso-de-n8n-48cc21e4": "n8n",
    "curso-de-ingles-basico-a1-para-principiantes-d5b7cf45":
      "Inglés Básico A1 para Principiantes",
  },
  en: {
    "liderazgo-y-gestion-de-equipos-certificacion-3849fef6":
      "Leadership and Team Management",
    "habilidades-comunicativas-mejora-tu-comunicacion-3f9748b0":
      "Communication Skills: Improve Your Communication",
    "introduccion-a-los-modelos-claude-91f4b343": "Introduction to Claude Models",
    "etica-de-la-ia-6152d617": "AI Ethics",
    "conceptos-de-la-ia-generativa-f74cdc1c": "Generative AI Concepts",
    "conceptos-de-grandes-modelos-linguisticos-llm-d3d2f0c2":
      "Large Language Models (LLMs) Concepts",
    "comprender-chatgpt-862ce4cd": "Understanding ChatGPT",
    "comprender-la-inteligencia-artificial-d461c484":
      "Understanding Artificial Intelligence",
    "curso-de-construccion-de-oraciones-en-ingles-fa807191":
      "English Sentence Building",
    "desarrollo-de-software-con-github-copilot-3d3701bb":
      "Software Development with GitHub Copilot",
    "curso-basico-de-vocabulario-y-expresiones-en-ingles-424a1082":
      "Basic English Vocabulary and Expressions",
    "curso-de-ingles-basico-a1-fechas-horas-y-expresiones-simples-8ad7fb69":
      "A1 Basic English: Dates, Time, and Simple Expressions",
    "curso-de-ingles-basico-a1-verbos-comunes-4e563221":
      "A1 Basic English: Common Verbs",
    "curso-de-ingles-basico-a1-presente-simple-9edbf301":
      "A1 Basic English: Simple Present",
    "curso-de-desarrollo-de-chatbots-con-azureopenai-5c5e4f6f":
      "Chatbot Development with Azure OpenAI",
    "curso-de-ingles-basico-a1-verbo-to-be-ef139fa0":
      "A1 Basic English: The Verb To Be",
    "curso-de-desarrollo-de-chatbots-con-openai-6b71af76":
      "Chatbot Development with OpenAI",
    "curso-de-introduccion-a-la-terminal-y-linea-de-comandos-0fc08211":
      "Introduction to the Terminal and Command Line",
    "curso-de-fundamentos-de-ingenieria-de-software-e0074599":
      "Software Engineering Fundamentals",
    "curso-basico-de-computadores-e-informatica-fa341381":
      "Computer and IT Basics",
    "curso-de-n8n-48cc21e4": "n8n",
    "curso-de-ingles-basico-a1-para-principiantes-d5b7cf45":
      "A1 Basic English for Beginners",
    "desarrollo-basado-en-conceptos-de-ingenieria-de-software-e50d2685":
      "Development Based on Software Engineering Concepts",
    "ms-virtualization-para-profesionales-vmware-vdi-17a0df9b":
      "MS Virtualization for Professionals - VMware - VDI",
    "windows-8-vista-previa-e0bb7016": "Windows 8 - Preview",
    "windows-7-segunda-fase-1c3f4f4b": "Windows 7 - Second Phase",
    "administrador-de-base-de-datos-sql-server-2005-6f62ae84":
      "SQL Server 2005 Database Administrator",
    "windows-8-emprendedor-5-estrellas-estrella-bronce-122eb624":
      "Windows 8 - Five-Star Entrepreneur - Bronze Star",
    "windows-8-emprendedor-5-estrellas-estrella-oro-08765a02":
      "Windows 8 - Five-Star Entrepreneur - Gold Star",
    "windows-8-emprendedor-5-estrellas-estrella-plata-03b5cea6":
      "Windows 8 - Five-Star Entrepreneur - Silver Star",
  },
}

export const getCertificationTitle = (
  lang: CertificationLanguage,
  id: string,
  fallback: string,
) => titleOverrides[lang][id] ?? fallback
