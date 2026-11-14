import React, { useState, useMemo } from 'react'

export default function BlogPage({
  siteData,
  onBackToHome,
  onGoToAdmin,
  isAdminSession,
  activeClowayModel,
  assistantName,
  onOpenCloway,
}) {
  const blogSection = siteData?.blogSection || {}
  const posts = blogSection.posts || []
  const whatsappNumber = siteData?.whatsappNumber || '5551999009900'
  const perPage = Number(blogSection.postsPerPage) > 0 ? Number(blogSection.postsPerPage) : 6

  const [searchQuery, setSearchQuery] = useState('')
  const [selectedCategory, setSelectedCategory] = useState('Todas')
  const [visibleCount, setVisibleCount] = useState(perPage)
  const [activePost, setActivePost] = useState(null)

  const categories = useMemo(() => {
    const set = new Set(['Todas'])
    posts.forEach((p) => {
      if (p.category && p.category.trim()) set.add(p.category.trim())
    })
    return Array.from(set)
  }, [posts])

  const filteredPosts = useMemo(() => {
    return posts.filter((post) => {
      const matchesCategory =
        selectedCategory === 'Todas' ||
        (post.category || '').trim().toLowerCase() === selectedCategory.toLowerCase()
      const q = searchQuery.trim().toLowerCase()
      if (!q) return matchesCategory
      return (
        matchesCategory &&
        ((post.title || '').toLowerCase().includes(q) ||
          (post.excerpt || '').toLowerCase().includes(q) ||
          (post.content || '').toLowerCase().includes(q) ||
          (post.category || '').toLowerCase().includes(q))
      )
    })
  }, [posts, selectedCategory, searchQuery])

  const visiblePosts = filteredPosts.slice(0, visibleCount)

  if (activePost) {
    const authorText =
      activePost.author || blogSection.defaultAuthor || 'Equipe Marina Refúgio (Cláudia & Fernando)'

    return (
      <div className="min-h-screen bg-[#F6F5F0] text-[#0B1F3F] font-jakarta">
        <header className="sticky top-0 z-40 bg-[#0B1F3F]/95 backdrop-blur-md border-b border-white/10 px-4 sm:px-8 py-4 text-white">
          <div className="max-w-5xl mx-auto flex flex-wrap items-center justify-between gap-4">
            <button
              type="button"
              onClick={() => {
                setActivePost(null)
                window.scrollTo({ top: 0, behavior: 'smooth' })
              }}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/10 hover:bg-[#FFDD00] text-white hover:text-[#0B1F3F] text-xs font-bold transition cursor-pointer"
            >
              <i className="fas fa-arrow-left"></i>
              Voltar para Todos os Artigos
            </button>
            <button
              type="button"
              onClick={onBackToHome}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#00A6DF] text-white text-xs font-bold transition cursor-pointer"
            >
              <i className="fas fa-home"></i>
              Ir para o Site Principal
            </button>
          </div>
        </header>

        <article className="max-w-4xl mx-auto px-4 sm:px-8 py-10 sm:py-14">
          <div className="rounded-[28px] overflow-hidden shadow-xl mb-8 bg-[#0B1F3F] h-64 sm:h-96 relative">
            <img
              src={activePost.image}
              alt={activePost.title}
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#0B1F3F]/90 via-[#0B1F3F]/20 to-transparent" />
            <div className="absolute bottom-6 left-6 right-6 text-white">
              <span className="inline-block px-3.5 py-1 rounded-full bg-[#FFDD00] text-[#0B1F3F] text-xs font-extrabold uppercase tracking-wider mb-3">
                {activePost.category}
              </span>
              <h1 className="text-2xl sm:text-4xl font-extrabold leading-tight">
                {activePost.title}
              </h1>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-4 text-xs text-slate-600 font-semibold mb-8 pb-6 border-b border-slate-300">
            <span>
              <i className="far fa-calendar-alt text-[#00A6DF] mr-1.5"></i>
              {activePost.date}
            </span>
            <span>•</span>
            <span>
              <i className="far fa-clock text-[#00A6DF] mr-1.5"></i>
              {activePost.readTime}
            </span>
            <span>•</span>
            <span>
              <i className="far fa-user text-[#00A6DF] mr-1.5"></i>
              {authorText}
            </span>
          </div>

          <div className="bg-white rounded-[28px] p-6 sm:p-10 shadow-md border border-slate-200/80 space-y-5 text-slate-700 leading-relaxed text-base">
            {(activePost.content || '').split('\n\n').map((p, idx) => (
              <p key={idx} className="whitespace-pre-line">
                {p}
              </p>
            ))}
          </div>

          <div className="mt-10 rounded-[28px] bg-gradient-to-r from-[#0B1F3F] to-[#173F78] p-8 text-white flex flex-col sm:flex-row items-center justify-between gap-6 shadow-xl">
            <div>
              <h3 className="text-xl font-extrabold text-[#FFDD00] mb-1">
                {blogSection.articleCtaTitle || 'Quer viver essa experiência na Marina Refúgio?'}
              </h3>
              <p className="text-sm text-white/85">
                {blogSection.articleCtaDesc ||
                  'Fale com a Cláudia e o Fernando pelo WhatsApp para consultar vagas náuticas, diárias ou locação para eventos!'}
              </p>
            </div>
            {activeClowayModel ? (
              <button
                type="button"
                onClick={() =>
                  onOpenCloway(`Olá! Li o artigo "${activePost.title}" e gostaria de saber mais!`)
                }
                className="marina-btn-sun px-6 py-3.5 text-sm shrink-0"
              >
                <i className="fas fa-comments mr-2"></i>
                Falar com {assistantName}
              </button>
            ) : (
              <a
                href={`https://wa.me/${whatsappNumber}?text=${encodeURIComponent(
                  `Olá! Li o artigo "${activePost.title}" no Blog da Marina Refúgio e gostaria de mais informações.`
                )}`}
                target="_blank"
                rel="noreferrer"
                className="marina-btn-sun px-6 py-3.5 text-sm shrink-0"
              >
                <i className="fab fa-whatsapp mr-2 text-lg"></i>
                Chamar no WhatsApp
              </a>
            )}
          </div>
        </article>
      </div>
    )
  }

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
                {blogSection.pageHeaderTitle || 'Blog da Marina Refúgio'}
              </h1>
              <p className="text-[11px] sm:text-xs text-[#00A6DF]">
                {blogSection.pageHeaderSubtitle || 'Vida Náutica, Eventos à Beira-Rio & Natureza no Guaíba'}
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
                Editar Blog no Painel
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

      {/* Banner */}
      <section className="py-14 sm:py-20 px-4 bg-gradient-to-br from-[#0B1F3F] via-[#173F78] to-[#0B1F3F] text-white text-center">
        <div className="max-w-4xl mx-auto">
          <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#FFDD00]/15 border border-[#FFDD00]/40 text-[#FFDD00] text-xs font-bold uppercase tracking-widest mb-4">
            <i className="fas fa-anchor"></i>
            {blogSection.pageBannerTag || 'Conteúdos & Lifestyle Náutico'}
          </span>
          <h2 className="text-3xl sm:text-5xl font-extrabold tracking-tight mb-4">
            {blogSection.pageBannerTitle || 'Blog Oficial Marina Refúgio'}
          </h2>
          <p className="text-white/80 text-sm sm:text-base max-w-2xl mx-auto mb-8">
            {blogSection.pageBannerDesc}
          </p>

          <div className="max-w-xl mx-auto relative mb-6">
            <i className="fas fa-search absolute left-4 top-1/2 -translate-y-1/2 text-white/50 text-sm"></i>
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={
                blogSection.searchPlaceholder || 'Pesquisar artigo por assunto ou palavra-chave...'
              }
              className="w-full pl-11 pr-4 py-3.5 rounded-full bg-white/10 border border-white/20 text-sm text-white placeholder-white/50 focus:outline-none focus:border-[#FFDD00]"
            />
          </div>

          <div className="flex flex-wrap items-center justify-center gap-2">
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`px-4 py-2 rounded-full text-xs font-bold transition cursor-pointer ${
                  selectedCategory === cat
                    ? 'bg-[#FFDD00] text-[#0B1F3F]'
                    : 'bg-white/10 text-white/85 hover:bg-white/20 border border-white/15'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Posts List */}
      <main className="max-w-7xl mx-auto px-4 sm:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
          {visiblePosts.map((post, idx) => (
            <article
              key={post.id || idx}
              onClick={() => {
                setActivePost(post)
                window.scrollTo({ top: 0, behavior: 'smooth' })
              }}
              className="group bg-white rounded-[28px] overflow-hidden shadow-md hover:shadow-xl border border-slate-200/80 cursor-pointer transition-all duration-300 hover:-translate-y-1.5 flex flex-col"
            >
              <div className="relative h-56 overflow-hidden">
                <img
                  src={post.image}
                  alt={post.title}
                  className="w-full h-full object-cover group-hover:scale-105 transition duration-500"
                />
                <span className="absolute top-4 left-4 px-3.5 py-1 rounded-full bg-[#0B1F3F]/90 text-[#FFDD00] text-[10px] font-bold uppercase tracking-wider">
                  {post.category}
                </span>
              </div>
              <div className="p-6 flex-1 flex flex-col justify-between">
                <div>
                  <div className="flex items-center gap-3 text-[11px] text-slate-500 font-semibold mb-2">
                    <span>{post.date}</span>
                    <span>•</span>
                    <span>{post.readTime}</span>
                  </div>
                  <h3 className="text-lg font-extrabold text-[#0B1F3F] group-hover:text-[#00A6DF] transition leading-snug mb-2">
                    {post.title}
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-600 leading-relaxed line-clamp-3">
                    {post.excerpt}
                  </p>
                </div>
                <div className="pt-4 mt-4 border-t border-slate-100 flex items-center justify-between text-xs font-extrabold text-[#173F78]">
                  <span>Ler artigo completo</span>
                  <i className="fas fa-arrow-right group-hover:translate-x-1 transition"></i>
                </div>
              </div>
            </article>
          ))}
        </div>

        {visibleCount < filteredPosts.length && (
          <div className="mt-10 text-center">
            <button
              type="button"
              onClick={() => setVisibleCount((prev) => prev + perPage)}
              className="marina-btn-ocean px-7 py-3.5 text-xs"
            >
              Carregar Mais Artigos
            </button>
          </div>
        )}
      </main>
    </div>
  )
}

