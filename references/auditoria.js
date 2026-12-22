// @step Auditando o projeto
// Somente leitura. Passe o conteúdo inteiro como `program` do read_only_exec.
// Devolve fatos com IDs; o julgamento (vale ou não neste projeto) é do SKILL.md.
const { tree } = api
const out = { paginas: [], componentes: [], templates: [], estilosTexto: [], raiz: null, achados: {} }
const add = (ponto, item) => {
  const l = (out.achados[ponto] ||= { total: 0, exemplos: [] })
  l.total++
  if (l.exemplos.length < 15) l.exemplos.push(item)
}
const transicoes = {}
const pos = { relative: 0, absolute: 0, fixed: 0, sticky: 0 }
const px = v => (typeof v === "string" && v.endsWith("px") ? parseFloat(v) : 0)

function visitar(n, ctx) {
  if (!n || n.$isReplica) return
  const ref = { id: n.id, nome: n.name, onde: ctx.onde }
  const filhos = n.children || []
  const interativo = ctx.interativo || !!(n.onTap || n.link?.href || n.htmlTag === "button")

  if (n.type === "FrameNode") {
    if (filhos.length && !n.layout) add("E2 frame sem stack/grid", ref)
    if (n.position) pos[n.position] = (pos[n.position] || 0) + 1
    else if (ctx.pai?.layout) pos.relative++
    if (ctx.pai?.layout && px(n.width) > 390) add("E6 frame com largura fixa maior que 390px", { ...ref, width: n.width })
    if (filhos.length && px(n.height) > 100) add("E4 container com altura fixa", { ...ref, height: n.height })
    if (typeof n.fill === "string" && /asset-reference|framerusercontent/.test(n.fill) && !n.altText)
      add("P1 imagem sem texto alternativo", ref)
  }
  if (n.type === "RichTextNode") {
    const tag = n.tag || n.children?.[0]?.tag
    if (!tag || tag === "div") add("T5 texto sem tag semântica", { ...ref, tag })
    if (tag === "h1") ctx.h1.push(n.id)
    if (!n.textStylePreset) add("T3 texto sem estilo de texto", ref)
    if (px(n.width) > 390) add("T1 texto largo com largura fixa", { ...ref, width: n.width })
    if (interativo && n.userSelect !== "none") add("A2 texto interativo sem User Select None", ref)
  }
  for (const k of ["blur", "backgroundBlur"]) if (px(n[k]) > 20) add("P3 blur acima de 20px", { ...ref, [k]: n[k] })

  const efeitos = ["appearEffect", "hoverEffect", "tapEffect", "loopEffect", "textEffect", "styleTransformEffect", "parallaxEffect"].filter(k => n[k])
  if (efeitos.length) add("A1 camadas com efeito", { ...ref, efeitos })
  if (n.styleTransformEffect?.trigger === "onScroll") add("A5 Scroll Transform sem Section in View", ref)
  for (const t of [n.transition, n.appearEffect?.enter?.transition, n.hoverEffect?.transition])
    if (t && t.type) { const c = JSON.stringify(t); (transicoes[c] ||= []).length < 5 && transicoes[c].push(n.id) }

  if (n.type === "ComponentInstanceNode") {
    const nome = n.$componentDisplayName || n.name || ""
    ctx.instancias.push({
      id: n.id, nome, component: n.component, paiId: ctx.pai?.id,
      controles: Object.fromEntries(Object.entries(n).filter(([k]) => k.startsWith("$control__") && typeof n[k] !== "object")),
      scrollVariant: n.scrollVariantEffect || null,
      navOuRodape: /nav|header|footer|menu|rodap|cabe[cç]/i.test(nome),
    })
  }
  const tagTexto = n.type === "RichTextNode" && (n.tag || n.children?.[0]?.tag)
  if (/^h[1-6]$/.test(tagTexto)) ctx.titulos?.push(tagTexto)
  if (n.type === "RichTextNode") {
    const texto = tree.getInnerText(n.id)
    if (/lorem|ipsum|dolor sit|your text|type something|escreva aqui/i.test(texto)) add("S8 texto de exemplo", { ...ref, texto: texto.slice(0, 60) })
  }
  if (n.link && typeof n.link.href !== "object") {
    const href = n.link.href
    if (!href || href === "#") add("S4 link vazio", ref)
    else if (/^https?:/.test(href) && !n.link.openInNewTab) add("S4 link externo na mesma aba", { ...ref, href })
  }
  for (const k of ["fill", "textColor", "border"])
    if (typeof n[k] === "string" && /rgb|#[0-9a-f]{3}|\bwhite\b|\bblack\b/i.test(n[k]) && !/var\(--token|asset-reference|framerusercontent/.test(n[k]) && !n.textStylePreset && n.type !== "SVGNode")
      add("S6 cor solta", { ...ref, [k]: n[k] })
  if (/^(frame|stack|text|group|container|image)?\s*\d*$/i.test(n.name || "") && n.type === "FrameNode" && !n.$isPrimary && ctx.pai)
    add("S7 camada sem nome claro", ref)
  if (n.htmlTag) ctx.tags.push({ id: n.id, nome: n.name, tag: n.htmlTag })
  filhos.forEach(f => visitar(f, { ...ctx, pai: n, interativo }))
}

const novoCtx = onde => ({ onde, pai: null, interativo: false, h1: [], titulos: [], instancias: [], tags: [] })

for (const { id } of tree.getNodesOfTypes("WebPageNode")) {
  const p = await tree.serialize(id)
  const ctx = novoCtx(p.path || p.name)
  const bps = (p.children || []).filter(c => c.$isPrimary || c.$isReplica)
  const base = bps.find(c => c.$isPrimary)
  visitar(base, ctx)
  const main = (base?.children || []).find(c => c.htmlTag === "main")
  out.paginas.push({
    id, nome: p.name, path: p.path, metadata: p.metadata || null,
    breakpoints: bps.map(b => ({ id: b.id, nome: b.name, largura: b.width, altura: b.height })),
    layoutTemplate: base?.$layoutTemplateId || null,
    main: main ? main.id : null,
    secoes: (main?.children || []).map(s => ({
      id: s.id, nome: s.name, tag: s.htmlTag, height: s.height, minHeight: s.minHeight, padding: s.padding,
      conteudo: (s.children || []).map(c => ({ id: c.id, nome: c.name, maxWidth: c.maxWidth, padding: c.padding })),
    })),
    // Largura máxima por breakpoint: diferenças ficam nas réplicas.
    maxWidthPorBreakpoint: bps.map(b => {
      const achou = []
      const ler = n => { if (n.maxWidth) achou.push({ nome: n.name, maxWidth: n.maxWidth }); (n.children || []).forEach(ler) }
      ler(b)
      return { breakpoint: b.name, valores: achou.slice(0, 8) }
    }),
    h1: ctx.h1.length, titulos: ctx.titulos, instancias: ctx.instancias, tags: ctx.tags.slice(0, 40),
  })
}

for (const tipo of ["ComponentNode", "LayoutTemplateNode"]) {
  for (const { id } of tree.getNodesOfTypes(tipo)) {
    const c = await tree.serialize(id)
    if (!c) continue
    const ctx = novoCtx(`${tipo === "ComponentNode" ? "componente" : "template"}: ${c.name}`)
    ;(c.children || []).forEach(f => visitar(f, ctx))
    const lista = tipo === "ComponentNode" ? out.componentes : out.templates
    lista.push({ id, nome: c.name, variantes: (c.children || []).map(v => v.name || v.gesture), h1: ctx.h1.length, instancias: ctx.instancias, tags: ctx.tags.slice(0, 20) })
  }
}

for (const { id } of tree.getNodesOfTypes("TextStylePresetNode")) {
  const s = await tree.serialize(id)
  out.estilosTexto.push({ id, nome: s.name, tag: s.tag, tamanhos: Object.values(s.breakpoint || {}).map(b => b.fontSize) })
}

out.raiz = tree.root.metadata || null
out.tem404 = out.paginas.some(p => p.path === "/404")
// S7: componentes sem nenhuma instância em páginas, templates ou outros componentes.
const usados = new Set([...out.paginas, ...out.componentes, ...out.templates].flatMap(x => x.instancias.map(i => i.component)))
out.componentesSemUso = out.componentes.filter(c => !usados.has(c.id)).map(c => ({ id: c.id, nome: c.name || c.nome }))
out.posicoes = pos
out.transicoes = Object.entries(transicoes).map(([t, ids]) => ({ transicao: JSON.parse(t), ids }))
return out
