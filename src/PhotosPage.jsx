import React, { useState, useMemo } from 'react'

export default function PhotosPage({
  siteData,
  onBackToHome,
  onGoToAdmin,
  isAdminSession,
  activeClowayModel,
  assistantName,
  onOpenCloway,
}) {
  const photosSection = siteData?.photosSection || {}
  const items = photosSection.items || []
  const whatsappNumber = siteData?.whatsappNumber || '5551999009900'

  const [selectedCategory, setSelectedCategory] = useState('Todas')
  const [searchQuery, setSearchQuery] = useState('')
  const [lightboxIndex, setLightboxIndex] = useState(null)

  const categories = useMemo(() => {
    const set = new Set(['Todas'])
    items.forEach((p) => {
      if (p.category && p.category.trim()) set.add(p.category.trim())
    })
    return Array.from(set)
  }, [items])

  const filteredPhotos = useMemo(() => {
    return items.filter((item) => {
      const matchesCat =
        selectedCategory === 'Todas' ||
        (item.category || '').trim().toLowerCase() === selectedCategory.toLowerCase()
      const q = searchQuery.trim().toLowerCase()
      if (!q) return matchesCat
      return (
        matchesCat &&
        ((item.title || '').toLowerCase().includes(q) ||
          (item.desc || '').toLowerCase().includes(q) ||
          (item.category || '').toLowerCase().includes(q))
      )
    })
  }, [items, selectedCategory, searchQuery])

  const activePhoto = lightboxIndex !== null ? filteredPhotos[lightboxIndex] : null

  return (
    <div className="min-h-screen bg-[#F6F5F0] text-[#0B1F3F] font-jakarta">
      {/* Top Bar */}
      <header className="sticky top-0 z-40 bg-[#0B1F3F]/95 backdrop-blur-md border-b border-white/10 px-4 sm:px-8 py-4 text-white">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <img
              src="/images/logo-marina.png"
              alt="Marina Refúgio"
              className="w-11 h-11 rounded-full bg-white p-0.5 object-contain"
            />
            <div>
              <h1 className="text-base sm:text-lg font-extrabold tracking-tight text-white">
                {photosSection.pageHeaderTitle || 'Galeria de Fotos — Marina Refúgio'}
              </h1>
              <p className="text-[11px] sm:text-xs text-[#00A6DF]">
                {photosSection.pageHeaderSubtitle || 'Natureza, Estrutura Náutica & Eventos no Guaíba'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            {isAdminSession && (
              <button
                type="button"
                onClick={onGoToAdmin}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-[#FFDD00]/15 border border-[#FFDD00]/40 text-[#FFDD00] hover:bg-[#FFDD00] hover:text-[#0B1F3F] text-xs font-bold transition cursor-pointer"
              >
                <i className="fas fa-sliders-h"></i>
                Editar Fotos no Painel
              </button>
            )}
            <button
              type="button"
              onClick={onBackToHome}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#FFDD00] hover:bg-[#facc15] text-[#0B1F3F] text-xs font-extrabold transition cursor-pointer shadow-md"
            >
              <i className="fas fa-arrow-left"></i>
              Voltar para o Site Principal
            </button>
          </div>
        </div>
      </header>

      {/* Hero Banner */}
      <section className="relative py-14 sm:py-20 px-4 bg-gradient-to-br from-[#0B1F3F] via-[#173F78] to-[#0B1F3F] text-white overflow-hidden">
        <div className="max-w-6xl mx-auto text-center relative z-10">
          <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#FFDD00]/15 border border-[#FFDD00]/40 text-[#FFDD00] text-xs font-bold uppercase tracking-widest mb-4">
            <i className="fas fa-camera-retro"></i>
            {photosSection.pageBannerTag || `Acervo Oficial • ${items.length} Fotos Reais`}
          </span>
          <h2 className="text-3xl sm:text-5xl font-extrabold tracking-tight mb-4">
            {photosSection.pageBannerTitle || 'Momentos & Estrutura da Marina Refúgio'}
          </h2>
          <p className="text-white/80 text-sm sm:text-base max-w-2xl mx-auto leading-relaxed mb-8">
            {photosSection.pageBannerDesc ||
              'Clique em qualquer imagem para abrir em tela cheia. Filtre abaixo entre Pôr do Sol, Guarda Náutica, Natureza e Eventos.'}
          </p>

          {/* Search & Category Filters */}
          <div className="max-w-xl mx-auto relative mb-6">
            <i className="fas fa-search absolute left-4 top-1/2 -translate-y-1/2 text-white/50 text-sm"></i>
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Buscar foto (ex: trator, pôr do sol, tenda, lancha, jet ski)..."
              className="w-full pl-11 pr-4 py-3.5 rounded-full bg-white/10 border border-white/20 text-sm text-white placeholder-white/50 focus:outline-none focus:border-[#FFDD00]"
            />
          </div>

          <div className="flex flex-wrap items-center justify-center gap-2">
            {categories.map((cat) => {
              const active = selectedCategory === cat
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setSelectedCategory(cat)}
                  className={`px-4 py-2 rounded-full text-xs font-bold transition cursor-pointer ${
                    active
                      ? 'bg-[#FFDD00] text-[#0B1F3F] shadow-lg'
                      : 'bg-white/10 text-white/85 hover:bg-white/20 border border-white/15'
                  }`}
                >
                  {cat}
                </button>
              )
            })}
          </div>
        </div>
      </section>

      {/* Photo Grid */}
      <main className="max-w-7xl mx-auto px-4 sm:px-8 py-12">
        <div className="flex items-center justify-between mb-6 text-xs text-slate-600 font-semibold">
          <span>
            Exibindo <strong className="text-[#173F78]">{filteredPhotos.length}</strong> de{' '}
            {items.length} fotos
          </span>
          <span>Clique na foto para ampliar</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5">
          {filteredPhotos.map((item, idx) => (
            <div
              key={item.id || idx}
              onClick={() => setLightboxIndex(idx)}
              className="group bg-white rounded-[24px] overflow-hidden shadow-md hover:shadow-xl border border-slate-200/80 cursor-pointer transition-all duration-300 hover:-translate-y-1 flex flex-col"
            >
              <div className="relative h-56 overflow-hidden bg-slate-900">
                <img
                  src={item.src}
                  alt={item.title || 'Marina Refúgio'}
                  loading="lazy"
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#0B1F3F]/80 via-transparent to-transparent opacity-60 group-hover:opacity-80 transition" />
                {item.category && (
                  <span className="absolute top-3 left-3 px-3 py-1 rounded-full bg-[#0B1F3F]/85 backdrop-blur-sm text-[#FFDD00] text-[10px] font-bold uppercase tracking-wider">
                    {item.category}
                  </span>
                )}
                <span className="absolute bottom-3 right-3 w-9 h-9 rounded-full bg-white/90 text-[#0B1F3F] flex items-center justify-center shadow group-hover:bg-[#FFDD00] transition">
                  <i className="fas fa-expand-alt text-xs"></i>
                </span>
              </div>
              <div className="p-4 flex-1 flex flex-col justify-between">
                <div>
                  <h3 className="font-bold text-sm text-[#0B1F3F] leading-snug mb-1">
                    {item.title}
                  </h3>
                  {item.desc && (
                    <p className="text-xs text-slate-600 leading-relaxed">{item.desc}</p>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      </main>

      {/* Lightbox Modal */}
      {activePhoto && (
        <div
          className="fixed inset-0 z-50 bg-black/92 backdrop-blur-md flex items-center justify-center p-4"
          onClick={() => setLightboxIndex(null)}
        >
          <div
            className="relative max-w-5xl w-full bg-[#0B1F3F] rounded-[28px] overflow-hidden border border-white/15 shadow-2xl text-white"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="relative bg-black flex items-center justify-center max-h-[72vh]">
              <img
                src={activePhoto.src}
                alt={activePhoto.title}
                className="max-h-[72vh] w-auto object-contain"
              />
              <button
                type="button"
                onClick={() => setLightboxIndex(null)}
                className="absolute top-4 right-4 w-10 h-10 rounded-full bg-black/70 hover:bg-[#FFDD00] text-white hover:text-[#0B1F3F] flex items-center justify-center transition cursor-pointer"
              >
                <i className="fas fa-times"></i>
              </button>
              {filteredPhotos.length > 1 && (
                <>
                  <button
                    type="button"
                    onClick={() =>
                      setLightboxIndex(
                        (lightboxIndex - 1 + filteredPhotos.length) % filteredPhotos.length
                      )
                    }
                    className="absolute left-3 top-1/2 -translate-y-1/2 w-11 h-11 rounded-full bg-black/70 hover:bg-[#FFDD00] text-white hover:text-[#0B1F3F] flex items-center justify-center transition cursor-pointer"
                  >
                    <i className="fas fa-chevron-left"></i>
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setLightboxIndex((lightboxIndex + 1) % filteredPhotos.length)
                    }
                    className="absolute right-3 top-1/2 -translate-y-1/2 w-11 h-11 rounded-full bg-black/70 hover:bg-[#FFDD00] text-white hover:text-[#0B1F3F] flex items-center justify-center transition cursor-pointer"
                  >
                    <i className="fas fa-chevron-right"></i>
                  </button>
                </>
              )}
            </div>
            <div className="p-5 sm:p-6 flex flex-wrap items-center justify-between gap-4">
              <div>
                <span className="text-[11px] font-bold uppercase tracking-wider text-[#FFDD00]">
                  {activePhoto.category} • Foto {lightboxIndex + 1} de {filteredPhotos.length}
                </span>
                <h3 className="text-lg sm:text-xl font-bold text-white mt-0.5">
                  {activePhoto.title}
                </h3>
                {activePhoto.desc && (
                  <p className="text-xs sm:text-sm text-white/75 mt-1">{activePhoto.desc}</p>
                )}
              </div>
              {activeClowayModel ? (
                <button
                  type="button"
                  onClick={() => {
                    setLightboxIndex(null)
                    onOpenCloway(`Olá! Vi a foto "${activePhoto.title}" na galeria e gostaria de mais informações!`)
                  }}
                  className="marina-btn-sun px-5 py-2.5 text-xs"
                >
                  <i className="fas fa-comments mr-2"></i>
                  Perguntar para {assistantName}
                </button>
              ) : (
                <a
                  href={`https://wa.me/${whatsappNumber}?text=${encodeURIComponent(
                    `Olá! Vi a foto "${activePhoto.title}" no site da Marina Refúgio e gostaria de mais informações.`
                  )}`}
                  target="_blank"
                  rel="noreferrer"
                  className="marina-btn-sun px-5 py-2.5 text-xs"
                >
                  <i className="fab fa-whatsapp mr-2 text-base"></i>
                  Consultar no WhatsApp
                </a>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

