import { createHash } from "node:crypto"
import { spawn } from "node:child_process"
import fs from "node:fs/promises"
import path from "node:path"

const projectRoot = path.resolve(import.meta.dirname, "..")
const csvPath =
  process.env.CERTIFICATES_CSV ??
  "/Users/guille/Downloads/Certificados Cursos/outputs/019da127-dd17-7033-8305-68ce96c86b8f/certificados-cursos.csv"
const xlsxPath = path.join(path.dirname(csvPath), "certificados-cursos.xlsx")
const archiveRoot = "/Users/guille/Documents/Certificados"
const thumbnailDir = path.join(projectRoot, "public/certifications/thumbnails")
const fullDir = path.join(projectRoot, "public/certifications/full")
const dataPath = path.join(projectRoot, "src/data/certifications.ts")
const tempRoot = "/tmp/porfolio-certifications-assets"
const pdftoppm =
  "/Users/guille/.cache/codex-runtimes/codex-primary-runtime/dependencies/bin/override/pdftoppm"
const cwebp = "/opt/homebrew/bin/cwebp"
const sips = "/usr/bin/sips"
const rotatedMicrosoftLearnCertificates = new Set([
  "Microsoft Certified Professional",
  "Microsoft Specialist - Programming in HTML5 with JavaScript and CSS3",
])

const parseCsv = (input) => {
  const rows = []
  let row = []
  let field = ""
  let quoted = false

  for (let index = 0; index < input.length; index += 1) {
    const character = input[index]

    if (quoted) {
      if (character === '"' && input[index + 1] === '"') {
        field += '"'
        index += 1
      } else if (character === '"') {
        quoted = false
      } else {
        field += character
      }
      continue
    }

    if (character === '"') {
      quoted = true
    } else if (character === ",") {
      row.push(field)
      field = ""
    } else if (character === "\n") {
      row.push(field.replace(/\r$/, ""))
      rows.push(row)
      row = []
      field = ""
    } else {
      field += character
    }
  }

  if (field || row.length) {
    row.push(field.replace(/\r$/, ""))
    rows.push(row)
  }

  const [headers, ...dataRows] = rows
  return dataRows
    .filter((values) => values.some(Boolean))
    .map((values) =>
      Object.fromEntries(headers.map((header, index) => [header, values[index] ?? ""])),
    )
}

const normalize = (value) =>
  value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()

const slugify = (value) =>
  normalize(value)
    .replace(/&/g, " and ")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")

const safeSegment = (value) => value.replace(/[/:]/g, "-").trim()

const classify = (title) => {
  const value = normalize(title)

  if (/\b(ingles|english|vocabulary|verbos comunes|verbo to be)\b/.test(value)) {
    return { category: "languages", topic: "english" }
  }
  if (/\b(liderazgo|leadership|comunicacion|communication|gestion de equipos|team management|scrum|agile|kanban)\b/.test(value)) {
    return { category: "professional", topic: "leadership-collaboration" }
  }
  if (/\b(chatgpt|claude|openai|copilot|machine learning|inteligencia artificial|artificial intelligence|generative ai|ia generativa|llm|modelos linguisticos|model context protocol|mcp|agent skills|subagents?|ai fluency)\b/.test(value)) {
    return { category: "ai", topic: "ai-llm" }
  }
  if (/\b(sql|mongodb|mongo db|neo4j|graph database|graph databases|base de datos|database|graphql)\b/.test(value)) {
    return { category: "data", topic: "databases" }
  }
  if (/\b(azure|amazon bedrock|aws|google cloud|docker|kubernetes|devops|jenkins|ci\/cd|terminal|linea de comandos|linux|git|github|bitbucket|octopus)\b/.test(value)) {
    return { category: "cloud", topic: "cloud-devops" }
  }
  if (/(\.net|dotnet|c#|c sharp|asp\.net|entity framework|nhibernate|windows phone|winforms)/.test(value)) {
    return { category: "development", topic: "dotnet-csharp" }
  }
  if (/\b(html|css|javascript|typescript|angular|react|web app|web application|web applications|frontend|front-end|n8n|chatbot|api|apis)\b/.test(value)) {
    return { category: "development", topic: "web-development" }
  }
  if (/\b(python|streamlit|scraping|ocr|automation|automatizacion|command line|cli)\b/.test(value)) {
    return { category: "development", topic: "automation-tools" }
  }
  if (/\b(windows|virtualization|vmware|microsoft certified|microsoft specialist|licensing)\b/.test(value)) {
    return { category: "microsoft", topic: "microsoft-windows" }
  }

  return { category: "development", topic: "software-engineering" }
}

const getDateMetadata = (date) => {
  const year = date.match(/\b(19|20)\d{2}\b/)?.[0] ?? ""
  if (!year) return { year: null, sortDate: "0000-00-00" }

  const completeDate = date.match(/^\d{4}-\d{2}-\d{2}$/)?.[0]
  const yearMonth = date.match(/^\d{4}-\d{2}$/)?.[0]
  return {
    year: Number(year),
    sortDate: completeDate ?? `${yearMonth ?? year}-01${yearMonth ? "" : "-01"}`,
  }
}

const run = (command, args) =>
  new Promise((resolve, reject) => {
    const child = spawn(command, args, { stdio: ["ignore", "ignore", "pipe"] })
    let stderr = ""
    child.stderr.on("data", (chunk) => {
      stderr += chunk
    })
    child.on("error", reject)
    child.on("close", (code) => {
      if (code === 0) resolve()
      else reject(new Error(`${command} exited with ${code}: ${stderr}`))
    })
  })

const mapLimit = async (items, limit, worker) => {
  let nextIndex = 0
  const workers = Array.from({ length: Math.min(limit, items.length) }, async () => {
    while (nextIndex < items.length) {
      const index = nextIndex
      nextIndex += 1
      await worker(items[index], index)
    }
  })
  await Promise.all(workers)
}

const csv = await fs.readFile(csvPath, "utf8")
const excludedCertificateLinks = new Set([
  "https://platzi.com/p/gteijeiro29/curso/2292-course/diploma/detalle/",
])
const excludedCertificateTitles = new Set([
  "A Beginner's Guide to the Microsoft Web Platform",
  "CLR 2 Threading",
  "Introduction to 2D Game Programming with XNA",
  "Introduction to NServiceBus",
  "Orchard Fundamentals",
  "Sample course",
  "Desarrollador Cinco Estrellas 2005 - Programador 2 estrellas",
  "Telerik Reporting Fundamentals",
  "TPL Async",
  "Windows Server AppFabric Cache",
])
const rows = parseCsv(csv.replace(/^\uFEFF/, "")).filter(
  (row) =>
    !excludedCertificateLinks.has(row.Enlace) &&
    !excludedCertificateTitles.has(row.Curso),
)
if (!rows.length) throw new Error("The certificate inventory is empty")

await Promise.all([
  fs.mkdir(archiveRoot, { recursive: true }),
  fs.mkdir(thumbnailDir, { recursive: true }),
  fs.mkdir(fullDir, { recursive: true }),
  fs.mkdir(path.dirname(dataPath), { recursive: true }),
  fs.rm(tempRoot, { recursive: true, force: true }).then(() =>
    fs.mkdir(tempRoot, { recursive: true }),
  ),
])

await Promise.all([
  fs.copyFile(csvPath, path.join(archiveRoot, "inventario-certificados.csv")),
  fs.copyFile(xlsxPath, path.join(archiveRoot, "inventario-certificados.xlsx")),
])

const seenLinks = new Set()
const seenIds = new Set()
const certifications = []

for (const row of rows) {
  const sourcePath = row["Ruta local"]
  const source = await fs.stat(sourcePath).catch(() => null)
  if (!source?.isFile()) throw new Error(`Missing certificate: ${sourcePath}`)
  if (seenLinks.has(row.Enlace)) throw new Error(`Duplicate certificate link: ${row.Enlace}`)
  seenLinks.add(row.Enlace)

  const digest = createHash("sha256").update(row.Enlace).digest("hex").slice(0, 8)
  const baseSlug = slugify(row.Curso).slice(0, 64) || "certificate"
  const id = `${baseSlug}-${digest}`
  if (seenIds.has(id)) throw new Error(`Duplicate generated id: ${id}`)
  seenIds.add(id)

  const provider = row.Plataforma
  const archiveDirectory = path.join(archiveRoot, safeSegment(provider))
  const archivePath = path.join(archiveDirectory, row["Nombre del certificado"])
  await fs.mkdir(archiveDirectory, { recursive: true })
  await fs.copyFile(sourcePath, archivePath)

  const { category, topic } = classify(row.Curso)
  const { year, sortDate } = getDateMetadata(row["Fecha de expedicion"] ?? row["Fecha de expedici\u00f3n"])
  certifications.push({
    id,
    title: row.Curso,
    provider,
    category,
    topic,
    date: row["Fecha de expedicion"] ?? row["Fecha de expedici\u00f3n"],
    year,
    sortDate,
    verificationUrl: row.Enlace.startsWith("http") ? row.Enlace : "",
    thumbnail: `/certifications/thumbnails/${id}.webp`,
    image: `/certifications/full/${id}.webp`,
  })
}

let completed = 0
await mapLimit(certifications, 4, async (certificate) => {
  const sourcePath = rows.find((row) => row.Curso === certificate.title && row.Enlace.endsWith(certificate.verificationUrl || row.Enlace))?.["Ruta local"]
  const fallbackRow = rows.find((row) => {
    const digest = createHash("sha256").update(row.Enlace).digest("hex").slice(0, 8)
    return certificate.id.endsWith(digest)
  })
  const pdfPath = sourcePath ?? fallbackRow?.["Ruta local"]
  if (!pdfPath) throw new Error(`Unable to resolve source PDF for ${certificate.title}`)

  const pngPrefix = path.join(tempRoot, certificate.id)
  const pngPath = `${pngPrefix}.png`
  const thumbnailPath = path.join(thumbnailDir, `${certificate.id}.webp`)
  const fullPath = path.join(fullDir, `${certificate.id}.webp`)

  await run(pdftoppm, [
    "-png",
    "-f",
    "1",
    "-singlefile",
    "-scale-to",
    "1800",
    pdfPath,
    pngPrefix,
  ])
  if (rotatedMicrosoftLearnCertificates.has(certificate.title)) {
    await run(sips, ["-r", "90", pngPath])
    await run(sips, ["-c", "906", "1642", "--cropOffset", "79", "79", pngPath])
  }
  await Promise.all([
    run(cwebp, [
      "-quiet",
      "-q",
      "68",
      "-m",
      "6",
      "-mt",
      "-sharp_yuv",
      "-resize",
      "360",
      "0",
      "-metadata",
      "none",
      pngPath,
      "-o",
      thumbnailPath,
    ]),
    run(cwebp, [
      "-quiet",
      "-q",
      "84",
      "-m",
      "6",
      "-mt",
      "-sharp_yuv",
      "-metadata",
      "none",
      pngPath,
      "-o",
      fullPath,
    ]),
  ])
  await fs.rm(pngPath, { force: true })
  completed += 1
  if (completed % 10 === 0 || completed === certifications.length) {
    console.log(`Generated ${completed}/${certifications.length} certificate images`)
  }
})

certifications.sort((left, right) =>
  right.sortDate.localeCompare(left.sortDate) || left.title.localeCompare(right.title),
)

const dataFile = `// Generated by scripts/build-certifications.mjs. Do not edit manually.\n\nexport type CertificationCategory =\n  | "ai"\n  | "cloud"\n  | "data"\n  | "development"\n  | "languages"\n  | "microsoft"\n  | "professional"\n\nexport type CertificationTopic =\n  | "ai-llm"\n  | "automation-tools"\n  | "cloud-devops"\n  | "databases"\n  | "dotnet-csharp"\n  | "english"\n  | "leadership-collaboration"\n  | "microsoft-windows"\n  | "software-engineering"\n  | "web-development"\n\nexport interface Certification {\n  id: string\n  title: string\n  provider: string\n  category: CertificationCategory\n  topic: CertificationTopic\n  date: string\n  year: number | null\n  sortDate: string\n  verificationUrl: string\n  thumbnail: string\n  image: string\n}\n\nexport const certifications: Certification[] = ${JSON.stringify(certifications, null, 2)}\n`

await fs.writeFile(dataPath, dataFile, "utf8")
await fs.rm(tempRoot, { recursive: true, force: true })

const thumbnailBytes = await Promise.all(
  certifications.map((certificate) =>
    fs.stat(path.join(projectRoot, `public${certificate.thumbnail}`)).then((stat) => stat.size),
  ),
)
const fullBytes = await Promise.all(
  certifications.map((certificate) =>
    fs.stat(path.join(projectRoot, `public${certificate.image}`)).then((stat) => stat.size),
  ),
)

console.log(
  JSON.stringify(
    {
      certificates: certifications.length,
      archiveRoot,
      dataPath,
      thumbnailMegabytes: Number((thumbnailBytes.reduce((sum, size) => sum + size, 0) / 1024 / 1024).toFixed(2)),
      fullMegabytes: Number((fullBytes.reduce((sum, size) => sum + size, 0) / 1024 / 1024).toFixed(2)),
    },
    null,
    2,
  ),
)
