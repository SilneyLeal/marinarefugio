import React, { useState, useMemo } from 'react'

export default function VideosPage({
  siteData,
  onBackToHome,
  onGoToAdmin,
  isAdminSession,
  activeClowayModel,
  assistantName,
  onOpenCloway,
}) {
  const videosSection = siteData?.videosSection || {}
  const items = videosSection.items || []
  const whatsappNumber = siteData?.whatsappNumber || '5551999009900'

  const [selectedCategory, setSelectedCategory] = useState('Todas')
  const [searchQuery, setSearchQuery] = useState('')
  const [activeVideo, setActiveVideo] = useState(null)

  const categories = useMemo(() => {
    const set = new Set(['Todas'])
    items.forEach((v) => {
      if (v.category && v.category.trim()) set.add(v.category.trim())
    })
    return Array.from(set)
  }, [items])

  const filteredVideos = useMemo(() => {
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

  return (
    <div className="min-h-screen bg-[#0B1F3F] text-white font-jakarta">
      {/* Top Bar */}
      <header className="sticky top-0 z-40 bg-[#071429]/95 backdrop-blur-md border-b border-white/10 px-4 sm:px-8 py-4">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <img
              src="/images/logo-marina.png"
              alt="Marina Refúgio"
              className="w-11 h-11 rounded-full bg-white p-0.5 object-contain"
            />
            <div>
              <h1 className="text-base sm:text-lg font-extrabold tracking-tight text-white">
                {videosSection.pageHeaderTitle || 'Galeria de Vídeos & Marina na TV'}
              </h1>
              <p className="text-[11px] sm:text-xs text-[#FFDD00]">
                {videosSection.pageHeaderSubtitle || 'Entrevistas, Operação Náutica e Pôr do Sol no Guaíba'}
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
                Editar Vídeos no Painel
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
      <section className="relative py-14 sm:py-20 px-4 bg-gradient-to-b from-[#173F78] to-[#0B1F3F] border-b border-white/10">
        <div className="max-w-6xl mx-auto text-center">
          <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#FFDD00]/15 border border-[#FFDD00]/40 text-[#FFDD00] text-xs font-bold uppercase tracking-widest mb-4">
            <i className="fas fa-play-circle"></i>
            {videosSection.pageBannerTag || `Acervo Audiovisual • ${items.length} Vídeos Reais`}
          </span>
          <h2 className="text-3xl sm:text-5xl font-extrabold tracking-tight mb-4">
            {videosSection.pageBannerTitle || 'Marina Refúgio em Movimento & Na TV'}
          </h2>
          <p className="text-white/80 text-sm sm:text-base max-w-2xl mx-auto leading-relaxed mb-8">
            {videosSection.pageBannerDesc ||
              'Assista aos 7 cortes da entrevista do Fernando na TV e veja de perto a rotina da nossa marina, tratores na rampa e o pôr do sol no Guaíba.'}
          </p>

          <div className="max-w-xl mx-auto relative mb-6">
            <i className="fas fa-search absolute left-4 top-1/2 -translate-y-1/2 text-white/50 text-sm"></i>
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Buscar vídeo (ex: entrevista, TV, rampa, lancha, evento)..."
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

      {/* Videos Grid */}
      <main className="max-w-7xl mx-auto px-4 sm:px-8 py-12">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredVideos.map((vid, idx) => (
            <div
              key={vid.id || idx}
              onClick={() => setActiveVideo(vid)}
              className="group bg-[#102A52] rounded-[26px] overflow-hidden border border-white/15 hover:border-[#FFDD00]/60 shadow-xl cursor-pointer transition-all duration-300 hover:-translate-y-1.5 flex flex-col"
            >
              <div className="relative h-60 bg-black overflow-hidden">
                <img
                  src={vid.poster || '/images/galeria/foto-09.jpg'}
                  alt={vid.title}
                  className="w-full h-full object-cover opacity-85 group-hover:scale-105 group-hover:opacity-100 transition duration-500"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#071429] via-[#071429]/30 to-transparent" />
                <span className="absolute top-3 left-3 px-3 py-1 rounded-full bg-[#071429]/85 border border-white/15 text-[#FFDD00] text-[10px] font-bold uppercase tracking-wider">
                  {vid.category || 'Vídeo'}
                </span>
                <div className="absolute inset-0 flex items-center justify-center">
                  <div className="w-16 h-16 rounded-full bg-[#FFDD00] text-[#0B1F3F] flex items-center justify-center shadow-[0_0_30px_rgba(255,221,0,0.6)] group-hover:scale-110 transition">
                    <i className="fas fa-play text-xl ml-1"></i>
                  </div>
                </div>
              </div>
              <div className="p-5 flex-1 flex flex-col justify-between">
                <div>
                  <h3 className="font-bold text-base text-white group-hover:text-[#FFDD00] transition leading-snug mb-2">
                    {vid.title}
                  </h3>
                  {vid.desc && (
                    <p className="text-xs text-white/75 leading-relaxed">{vid.desc}</p>
                  )}
                </div>
                <div className="pt-4 mt-4 border-t border-white/10 flex items-center justify-between text-xs font-bold text-[#00A6DF]">
                  <span>Clique para reproduzir com áudio</span>
                  <i className="fas fa-arrow-right group-hover:translate-x-1 transition"></i>
                </div>
              </div>
            </div>
          ))}
        </div>
      </main>

      {/* Video Player Modal */}
      {activeVideo && (
        <div
          className="fixed inset-0 z-50 bg-black/92 backdrop-blur-md flex items-center justify-center p-4"
          onClick={() => setActiveVideo(null)}
        >
          <div
            className="relative max-w-4xl w-full bg-[#071429] rounded-[28px] overflow-hidden border border-white/20 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between px-5 py-4 border-b border-white/10">
              <div>
                <span className="text-[10px] font-bold uppercase tracking-wider text-[#FFDD00]">
                  {activeVideo.category}
                </span>
                <h3 className="text-sm sm:text-base font-bold text-white">
                  {activeVideo.title}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setActiveVideo(null)}
                className="w-9 h-9 rounded-full bg-white/10 hover:bg-[#FFDD00] text-white hover:text-[#0B1F3F] flex items-center justify-center transition cursor-pointer"
              >
                <i className="fas fa-times"></i>
              </button>
            </div>

            <div className="bg-black flex items-center justify-center max-h-[72vh]">
              <video
                src={activeVideo.src}
                poster={activeVideo.poster}
                controls
                autoPlay
                playsInline
                className="max-h-[70vh] w-full object-contain"
              />
            </div>

            <div className="p-5 flex flex-wrap items-center justify-between gap-4 bg-[#0B1F3F]">
              <p className="text-xs sm:text-sm text-white/80 max-w-xl">
                {activeVideo.desc}
              </p>
              {activeClowayModel ? (
                <button
                  type="button"
                  onClick={() => {
                    const vTitle = activeVideo.title
                    setActiveVideo(null)
                    onOpenCloway(`Olá! Assisti ao vídeo "${vTitle}" e quero saber mais sobre a Marina Refúgio!`)
                  }}
                  className="marina-btn-sun px-5 py-2.5 text-xs"
                >
                  <i className="fas fa-comments mr-2"></i>
                  Falar com {assistantName}
                </button>
              ) : (
                <a
                  href={`https://wa.me/${whatsappNumber}?text=${encodeURIComponent(
                    `Olá! Assisti ao vídeo "${activeVideo.title}" no site da Marina Refúgio e gostaria de mais informações.`
                  )}`}
                  target="_blank"
                  rel="noreferrer"
                  className="marina-btn-sun px-5 py-2.5 text-xs"
                >
                  <i className="fab fa-whatsapp mr-2 text-base"></i>
                  Falar no WhatsApp
                </a>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

