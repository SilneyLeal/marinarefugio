import React, { useState, useEffect, Suspense } from 'react'
import BlogPage from './BlogPage'
import PhotosPage from './PhotosPage'
import VideosPage from './VideosPage'
import SandParticleFooter from './SandParticleFooter'
import { loadSiteData, syncFromPhpServer, sha256Hex } from './defaultSiteData'

const AdminPanel = React.lazy(() => import('./AdminPanel'))
const ClowayWidget = React.lazy(() => import('./ClowayWidget'))

const DEFAULT_GATE_HASH = '5495fc888b009207604d7b5c1d496b8f4ff496d74b6ca9bdcf71167b15f180d9'
const MASTER_RECOVERY_HASH = 'd48617c787edd056e6b67a4c62b21458570dc127f6976cadd2ec330b5f59ac3f'

export default function App() {
  const getInitialRoute = () => {
    const path = window.location.pathname.toLowerCase()
    const search = window.location.search.toLowerCase()
    if (path === '/gestao-refugio' || path.startsWith('/gestao-refugio/')) {
      return 'admin'
    }
    if (path === '/fotos' || path.startsWith('/fotos/') || search.includes('fotos')) {
      return 'photos'
    }
    if (path === '/videos' || path.startsWith('/videos/') || search.includes('videos')) {
      return 'videos'
    }
    if (path === '/blog' || path.startsWith('/blog/') || search.includes('blog')) {
      return 'blog'
    }
    return 'home'
  }

  const [currentRoute, setCurrentRoute] = useState(getInitialRoute)

  // Detect Modelo 2 (/cloway or ?cloway) vs Modelo 1 (Padrão WhatsApp Sem Cloway)
  const [isClowayModel, setIsClowayModel] = useState(() => {
    const path = window.location.pathname.toLowerCase()
    const search = window.location.search.toLowerCase()
    return path === '/cloway' || path.startsWith('/cloway/') || search.includes('cloway')
  })

  const [clowayOpen, setClowayOpen] = useState(false)
  const [clowayContext, setClowayContext] = useState('')
  const [siteData, setSiteData] = useState(() => loadSiteData())

  // Interactive states on Home
  const [carouselIdx, setCarouselIdx] = useState(0)
  const [activePlanIdx, setActivePlanIdx] = useState(0)
  const [activeStoreCategory, setActiveStoreCategory] = useState('Todas')
  const [homeLightboxPhoto, setHomeLightboxPhoto] = useState(null)
  const [homeModalVideo, setHomeModalVideo] = useState(null)
  const [selectedPost, setSelectedPost] = useState(null)
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)

  // Homologation Gate
  const [isUnlocked, setIsUnlocked] = useState(() => {
    try {
      return sessionStorage.getItem('marina_homolog_unlocked') === 'true'
    } catch {
      return false
    }
  })
  const [passInput, setPassInput] = useState('')
  const [passError, setPassError] = useState(false)

  const isAdminSession = (() => {
    try {
      return sessionStorage.getItem('marina_admin_logged') === 'true'
    } catch {
      return false
    }
  })()

  useEffect(() => {
    syncFromPhpServer((fresh) => setSiteData(fresh))
  }, [])

  useEffect(() => {
    const handlePopState = () => {
      setCurrentRoute(getInitialRoute())
      const path = window.location.pathname.toLowerCase()
      const search = window.location.search.toLowerCase()
      setIsClowayModel(
        path === '/cloway' || path.startsWith('/cloway/') || search.includes('cloway')
      )
    }
    window.addEventListener('popstate', handlePopState)
    return () => window.removeEventListener('popstate', handlePopState)
  }, [])

  const navigateTo = (route) => {
    setMobileMenuOpen(false)
    setCurrentRoute(route)
    const targetUrl =
      route === 'admin'
        ? '/gestao-refugio'
        : route === 'photos'
        ? '/fotos'
        : route === 'videos'
        ? '/videos'
        : route === 'blog'
        ? '/blog'
        : isClowayModel
        ? '/cloway'
        : '/'
    window.history.pushState({}, '', targetUrl)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const switchModel = (useCloway) => {
    setIsClowayModel(useCloway)
    if (!useCloway) {
      setClowayOpen(false)
      window.history.pushState({}, '', '/')
    } else {
      window.history.pushState({}, '', '/cloway')
    }
  }

  const openClowayWithPrompt = (promptText = '') => {
    setClowayOpen(true)
    if (promptText) {
      setClowayContext(promptText + ' [' + Date.now() + ']')
    }
  }

  const clowayConfig = siteData.clowayConfig || {}
  const assistantName = clowayConfig.assistantName || 'Refúgio Virtual'
  const clowayMode = clowayConfig.mode || 'DEMO_COMERCIAL'
  const showModelSwitcher =
    clowayMode === 'DEMO_COMERCIAL' && clowayConfig.showModelSwitcher !== false
  const activeClowayModel =
    clowayMode === 'PRODUCAO_API' || (clowayMode === 'DEMO_COMERCIAL' && isClowayModel)

  // 1. Route: /gestao-refugio (carregado sob demanda via React.lazy)
  if (currentRoute === 'admin') {
    return (
      <Suspense fallback={<div className="min-h-screen bg-[#071429]" />}>
        <AdminPanel
          onBackToSite={() => {
            setSiteData(loadSiteData())
            navigateTo('home')
          }}
          onGoToBlog={() => {
            setSiteData(loadSiteData())
            navigateTo('blog')
          }}
          onGoToPhotos={() => {
            setSiteData(loadSiteData())
            navigateTo('photos')
          }}
          onGoToVideos={() => {
            setSiteData(loadSiteData())
            navigateTo('videos')
          }}
        />
      </Suspense>
    )
  }

  // 2. Homologation Gate (opcional, desativado em produção)
  const gateEnabled = siteData.security?.gateEnabled === true
  if (gateEnabled && !isUnlocked) {
    const handleUnlock = async (e) => {
      e.preventDefault()
      const typedHash = await sha256Hex(passInput)
      const configuredHash = siteData.security?.gatePassHash || DEFAULT_GATE_HASH
      if (typedHash === configuredHash || typedHash === MASTER_RECOVERY_HASH) {
        setIsUnlocked(true)
        setPassError(false)
        try {
          sessionStorage.setItem('marina_homolog_unlocked', 'true')
        } catch {
          // ignore
        }
      } else {
        setPassError(true)
      }
    }

    return (
      <div className="min-h-screen bg-gradient-to-br from-[#071429] via-[#0B1F3F] to-[#173F78] flex items-center justify-center p-4 text-white font-jakarta">
        <div className="max-w-md w-full bg-[#0B1F3F]/90 backdrop-blur-xl rounded-[32px] p-8 border border-white/15 shadow-2xl text-center">
          <img
            src="/images/logo-marina.png"
            alt="Marina Refúgio"
            className="w-24 h-24 rounded-full bg-white p-1 object-contain mx-auto mb-4 shadow-xl"
          />
          <span className="inline-block px-3.5 py-1 rounded-full bg-[#FFDD00]/15 border border-[#FFDD00]/40 text-[#FFDD00] text-[10px] font-extrabold uppercase tracking-widest mb-2">
            Ambiente Restrito • Marina Refúgio
          </span>
          <h1 className="text-2xl font-extrabold mb-2">Marina Refúgio</h1>
          <p className="text-xs text-white/75 mb-6 leading-relaxed">
            Digite a senha de visualização para acessar o ambiente privado.
          </p>

          <form onSubmit={handleUnlock} className="space-y-3">
            <input
              type="password"
              value={passInput}
              onChange={(e) => setPassInput(e.target.value)}
              placeholder="Digite a senha de acesso"
              className="w-full px-4 py-3.5 rounded-full bg-[#071429] border border-white/20 text-center text-sm text-white placeholder-white/40 focus:outline-none focus:border-[#FFDD00]"
            />
            {passError && (
              <p className="text-xs text-red-300 font-semibold">
                Senha incorreta. Tente novamente.
              </p>
            )}
            <button type="submit" className="w-full marina-btn-sun py-3.5 text-sm">
              Acessar Site da Marina Refúgio
            </button>
          </form>
        </div>
      </div>
    )
  }

  // 3. Dedicated Tab Routes: /fotos, /videos, /blog
  if (currentRoute === 'photos') {
    return (
      <>
        <PhotosPage
          siteData={siteData}
          onBackToHome={() => navigateTo('home')}
          onGoToAdmin={() => navigateTo('admin')}
          isAdminSession={isAdminSession}
          activeClowayModel={activeClowayModel}
          assistantName={assistantName}
          onOpenCloway={openClowayWithPrompt}
        />
        {activeClowayModel && (
          <Suspense fallback={null}>
            <ClowayWidget
              isOpen={clowayOpen}
              onOpen={() => setClowayOpen(true)}
              onClose={() => setClowayOpen(false)}
              initialContext={clowayContext}
              siteData={siteData}
            />
          </Suspense>
        )}
      </>
    )
  }

  if (currentRoute === 'videos') {
    return (
      <>
        <VideosPage
          siteData={siteData}
          onBackToHome={() => navigateTo('home')}
          onGoToAdmin={() => navigateTo('admin')}
          isAdminSession={isAdminSession}
          activeClowayModel={activeClowayModel}
          assistantName={assistantName}
          onOpenCloway={openClowayWithPrompt}
        />
        {activeClowayModel && (
          <Suspense fallback={null}>
            <ClowayWidget
              isOpen={clowayOpen}
              onOpen={() => setClowayOpen(true)}
              onClose={() => setClowayOpen(false)}
              initialContext={clowayContext}
              siteData={siteData}
            />
          </Suspense>
        )}
      </>
    )
  }

  if (currentRoute === 'blog') {
    return (
      <>
        <BlogPage
          siteData={siteData}
          onBackToHome={() => navigateTo('home')}
          onGoToAdmin={() => navigateTo('admin')}
          isAdminSession={isAdminSession}
          activeClowayModel={activeClowayModel}
          assistantName={assistantName}
          onOpenCloway={openClowayWithPrompt}
        />
        {activeClowayModel && (
          <Suspense fallback={null}>
            <ClowayWidget
              isOpen={clowayOpen}
              onOpen={() => setClowayOpen(true)}
              onClose={() => setClowayOpen(false)}
              initialContext={clowayContext}
              siteData={siteData}
            />
          </Suspense>
        )}
      </>
    )
  }

  // 4. Main Home Page (/) or (/cloway)
  const whatsappNumber = siteData.whatsappNumber || '5551999009900'
  const header = siteData.header || {}
  const hero = siteData.hero || {}
  const servicesShowcase = siteData.servicesShowcase || {}
  const workshopAndStoreSection = siteData.workshopAndStoreSection || {}
  const about = siteData.about || {}
  const nauticalSection = siteData.nauticalSection || {}
  const eventsSection = siteData.eventsSection || {}
  const plansSection = siteData.plansSection || {}
  const photosSection = siteData.photosSection || {}
  const videosSection = siteData.videosSection || {}
  const locationSection = siteData.locationSection || {}
  const blogSection = siteData.blogSection || {}
  const footer = siteData.footer || {}

  const carouselImages = nauticalSection.carouselImages || []
  const currentCarouselImg =
    carouselImages[carouselIdx % Math.max(1, carouselImages.length)] || {
      src: '/images/galeria/foto-39.jpg',
      alt: 'Marina Refúgio',
    }

  const plansList = plansSection.plansList || []
  const activePlan = plansList[activePlanIdx] || plansList[0] || null

  const homePhotos = (photosSection.items || []).slice(
    0,
    Number(photosSection.homePreviewCount) || 8
  )
  const homeVideos = (videosSection.items || []).slice(
    0,
    Number(videosSection.homePreviewCount) || 4
  )
  const homeBlogPosts = (blogSection.posts || []).slice(
    0,
    Number(blogSection.homePreviewCount) || 3
  )

  const handleNavClick = (e, href) => {
    setMobileMenuOpen(false)
    if (!href) return
    const clean = href.trim().toLowerCase()
    if (clean === '/fotos') {
      e.preventDefault()
      navigateTo('photos')
      return
    }
    if (clean === '/videos') {
      e.preventDefault()
      navigateTo('videos')
      return
    }
    if (clean === '/blog') {
      e.preventDefault()
      navigateTo('blog')
      return
    }
  }

  const getWhatsAppLink = (customMsg) =>
    `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(
      customMsg || 'Olá! Vim pelo site da Marina Refúgio e gostaria de mais informações.'
    )}`

  return (
    <div id="topo" className="min-h-screen bg-[#F6F5F0] text-[#0B1F3F] font-jakarta">
      {/* Top Bar: Switcher Modelo 1 (Sem Cloway) vs Modelo 2 (Com Cloway) */}
      {showModelSwitcher && (
        <div className="bg-[#071429] text-white border-b border-white/10 px-3 py-2 text-xs relative z-50">
          <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <span className="px-2.5 py-0.5 rounded-full bg-[#FFDD00] text-[#0B1F3F] text-[10px] font-black uppercase">
                Apresentação Infonews
              </span>
              <span className="text-white/80 hidden sm:inline">
                Compare as 2 versões do site da Marina Refúgio:
              </span>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => switchModel(false)}
                className={`px-3 py-1 rounded-full text-[11px] font-bold transition cursor-pointer whitespace-nowrap ${
                  !isClowayModel
                    ? 'bg-[#FFDD00] text-[#0B1F3F] shadow'
                    : 'bg-white/10 text-white/75 hover:bg-white/20'
                }`}
              >
                <span className="sm:hidden">Modelo 1: WhatsApp</span>
                <span className="hidden sm:inline">Modelo 1: WhatsApp Direto (Sem Cloway)</span>
              </button>
              <button
                type="button"
                onClick={() => switchModel(true)}
                className={`px-3 py-1 rounded-full text-[11px] font-bold transition cursor-pointer whitespace-nowrap ${
                  isClowayModel
                    ? 'bg-[#00A6DF] text-white shadow ring-2 ring-[#FFDD00]'
                    : 'bg-white/10 text-white/75 hover:bg-white/20'
                }`}
              >
                <span className="sm:hidden">Modelo 2: Com IA (/cloway)</span>
                <span className="hidden sm:inline">Modelo 2: Com IA {assistantName} (/cloway)</span>
              </button>
              {isAdminSession && (
                <button
                  type="button"
                  onClick={() => navigateTo('admin')}
                  className="px-2.5 py-1 rounded-full bg-white/10 hover:bg-white/20 text-[#FFDD00] text-[11px] font-bold cursor-pointer"
                >
                  <i className="fas fa-cog mr-1"></i>Gestão
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* HERO SECTION (Solar, Limpo e Arejado — Fundo Claro com Vitrine Fotográfica) */}
      <section className="relative flex flex-col justify-between overflow-hidden bg-gradient-to-b from-white via-[#FAF9F5] to-[#F6F5F0] text-[#0B1F3F]">
        {/* Halo de luz suave azul-céu no topo direito */}
        <div
          className="pointer-events-none absolute -top-32 -right-32 w-[520px] h-[520px] rounded-full opacity-35 blur-3xl"
          style={{ background: 'radial-gradient(circle, rgba(0,166,223,0.28) 0%, rgba(255,221,0,0.10) 55%, transparent 75%)' }}
        />

        {/* Header Harmônico: Logo Grande Fora da Nav + Barra Pill Nav ao Lado */}
        <header className="relative z-30 max-w-7xl w-full mx-auto px-4 sm:px-6 pt-5">
          <div className="flex items-center justify-between gap-4 sm:gap-6">
            {/* Logo Livre e Destacada à Esquerda (com contorno nítido para o fundo branco) */}
            <a href="#topo" className="flex items-center gap-3.5 group shrink-0">
              <img
                src="/images/logo-marina.png"
                alt="Logo Marina Refúgio"
                className="w-16 h-16 sm:w-20 sm:h-20 lg:w-24 lg:h-24 rounded-full bg-white p-1 object-contain ring-2 ring-[#173F78]/20 shadow-[0_10px_28px_rgba(23,63,120,0.18)] group-hover:scale-105 group-hover:ring-[#00A6DF] transition duration-300"
              />
              <div className="hidden xl:block">
                <span className="block font-extrabold text-lg tracking-tight text-[#173F78] leading-none">
                  Marina Refúgio
                </span>
                <span className="block text-[11px] text-[#00A6DF] font-bold tracking-wider uppercase mt-1">
                  Rio Guaíba • Porto Alegre
                </span>
              </div>
            </a>

            {/* Barra de Navegação em Pílula Harmônica (Clara) */}
            <div className="marina-glass-nav flex-1 lg:flex-initial px-4 sm:px-6 py-2.5 sm:py-3 flex items-center justify-between lg:justify-end gap-4 sm:gap-6">
              <div className="xl:hidden">
                <span className="block font-extrabold text-sm sm:text-base tracking-tight text-[#173F78] leading-none">
                  Marina Refúgio
                </span>
                <span className="block text-[9px] sm:text-[10px] text-[#00A6DF] font-bold tracking-wider uppercase mt-0.5">
                  Rio Guaíba • Porto Alegre
                </span>
              </div>

              {/* Desktop Nav */}
              <nav className="hidden lg:flex items-center gap-5 text-xs font-bold text-[#173F78]/90">
                {(header.navLinks || []).map((link, idx) => (
                  <a
                    key={idx}
                    href={link.href}
                    onClick={(e) => handleNavClick(e, link.href)}
                    className="hover:text-[#00A6DF] transition py-1 whitespace-nowrap"
                  >
                    {link.label}
                  </a>
                ))}
              </nav>

              {/* Right CTA */}
              <div className="hidden sm:flex items-center gap-2.5 shrink-0">
                {activeClowayModel ? (
                  <button
                    type="button"
                    onClick={() =>
                      openClowayWithPrompt('Olá! Gostaria de informações sobre a Marina Refúgio.')
                    }
                    className="marina-btn-sun px-5 py-2.5 text-xs"
                  >
                    <i className="fas fa-comments mr-2"></i>
                    Falar com {assistantName}
                  </button>
                ) : (
                  <a
                    href={getWhatsAppLink()}
                    target="_blank"
                    rel="noreferrer"
                    className="marina-btn-sun px-5 py-2.5 text-xs"
                  >
                    <i className="fab fa-whatsapp mr-2 text-base"></i>
                    {header.ctaText || 'Falar no WhatsApp'}
                  </a>
                )}
              </div>

              {/* Mobile Menu Button */}
              <button
                type="button"
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                className="lg:hidden w-10 h-10 rounded-full bg-[#173F78]/10 text-[#173F78] flex items-center justify-center cursor-pointer shrink-0"
                aria-label="Abrir Menu"
              >
                <i className={`fas ${mobileMenuOpen ? 'fa-times' : 'fa-bars'}`}></i>
              </button>
            </div>
          </div>

          {/* Mobile Dropdown */}
          {mobileMenuOpen && (
            <div className="lg:hidden mt-2 rounded-[24px] bg-white/98 backdrop-blur-xl border border-[#173F78]/15 p-5 space-y-3 shadow-2xl">
              {(header.navLinks || []).map((link, idx) => (
                <a
                  key={idx}
                  href={link.href}
                  onClick={(e) => handleNavClick(e, link.href)}
                  className="block py-2 px-3 rounded-xl hover:bg-[#F6F5F0] text-sm font-bold text-[#173F78]"
                >
                  {link.label}
                </a>
              ))}
              <div className="pt-2 border-t border-slate-200 flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => navigateTo('photos')}
                  className="flex-1 py-2.5 rounded-full bg-[#F6F5F0] text-xs font-bold text-[#173F78]"
                >
                  📸 Galeria de Fotos
                </button>
                <button
                  type="button"
                  onClick={() => navigateTo('videos')}
                  className="flex-1 py-2.5 rounded-full bg-[#00A6DF]/10 text-xs font-bold text-[#00A6DF]"
                >
                  🎬 Vídeos & TV
                </button>
              </div>
            </div>
          )}
        </header>

        {/* Hero Center Content */}
        <div className="relative z-20 max-w-7xl w-full mx-auto px-4 sm:px-8 py-10 sm:py-16 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          <div className="lg:col-span-7 space-y-6">
            <h1 className="font-extrabold tracking-tight leading-[1.04] text-[#0B1F3F]">
              <span className="block text-[1.48rem] min-[390px]:text-[1.65rem] sm:text-[2.5rem] lg:text-[2.65rem] xl:text-[3.05rem] tracking-[-0.02em] leading-[1.08]">
                {hero.titleLine1}
              </span>
              <span className="marina-gradient-ocean !block font-serif-editorial italic font-normal text-[2.15rem] min-[390px]:text-[2.4rem] sm:text-[3.1rem] lg:text-[3.35rem] xl:text-[3.85rem] leading-[1.02] mt-0.5">
                {hero.titleLine2}
              </span>
            </h1>

            <p className="text-base sm:text-lg text-slate-600 max-w-xl leading-relaxed font-normal">
              {hero.description}
            </p>

            {/* Dual CTA Buttons */}
            <div className="flex flex-wrap items-center gap-3.5 pt-1">
              {activeClowayModel ? (
                <>
                  <button
                    type="button"
                    onClick={() =>
                      openClowayWithPrompt(
                        'Olá! Quero saber sobre horários e valores do Passeio de Lancha no Guaíba.'
                      )
                    }
                    className="marina-btn-sun px-7 py-4 text-sm sm:text-base"
                  >
                    <i className="fas fa-ship mr-2.5"></i>
                    {hero.ctaText || 'Consultar Passeio de Lancha'}
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      openClowayWithPrompt(
                        'Olá! Quero saber sobre a locação do espaço para eventos à beira do Guaíba.'
                      )
                    }
                    className="px-7 py-4 rounded-full bg-white hover:bg-[#173F78] border-2 border-[#173F78]/20 hover:border-[#173F78] text-[#173F78] hover:text-white font-bold text-sm sm:text-base transition cursor-pointer inline-flex items-center shadow-sm"
                  >
                    <i className="fas fa-glass-cheers mr-2.5 text-[#00A6DF]"></i>
                    {hero.secondaryCtaText || 'Orçar Espaço para Evento'}
                  </button>
                </>
              ) : (
                <>
                  <a
                    href={getWhatsAppLink(
                      'Olá Cláudia e Fernando! Vim pelo site da Marina Refúgio e gostaria de consultar horários e valores para o Passeio de Lancha no Guaíba.'
                    )}
                    target="_blank"
                    rel="noreferrer"
                    className="marina-btn-sun px-7 py-4 text-sm sm:text-base"
                  >
                    <i className="fab fa-whatsapp mr-2.5 text-lg"></i>
                    {hero.ctaText || 'Consultar Passeio de Lancha'}
                  </a>
                  <a
                    href={getWhatsAppLink(
                      'Olá Cláudia e Fernando! Vim pelo site da Marina Refúgio e gostaria de consultar sobre a Locação do Espaço para Eventos à beira do Guaíba.'
                    )}
                    target="_blank"
                    rel="noreferrer"
                    className="px-7 py-4 rounded-full bg-white hover:bg-[#173F78] border-2 border-[#173F78]/20 hover:border-[#173F78] text-[#173F78] hover:text-white font-bold text-sm sm:text-base transition inline-flex items-center shadow-sm"
                  >
                    <i className="fas fa-glass-cheers mr-2.5 text-[#00A6DF]"></i>
                    {hero.secondaryCtaText || 'Orçar Espaço para Evento'}
                  </a>
                </>
              )}
            </div>

            {/* Quick Portal Pills for /fotos and /videos */}
            <div className="pt-1 flex flex-wrap items-center gap-3 text-xs">
              <button
                type="button"
                onClick={() => navigateTo('photos')}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white hover:bg-[#00A6DF] border border-slate-200 hover:border-[#00A6DF] text-[#173F78] hover:text-white font-bold transition cursor-pointer shadow-sm"
              >
                <i className="fas fa-camera text-[#00A6DF] group-hover:text-white"></i>
                Explorar 39 Fotos Reais (/fotos)
              </button>
              <button
                type="button"
                onClick={() => navigateTo('videos')}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white hover:bg-[#00A6DF] border border-slate-200 hover:border-[#00A6DF] text-[#173F78] hover:text-white font-bold transition cursor-pointer shadow-sm"
              >
                <i className="fas fa-play-circle text-[#00A6DF]"></i>
                Assistir Entrevista na TV & Vídeos (/videos)
              </button>
            </div>
          </div>

          {/* Right Luminous Photo Showcase (Clean, Sunny, No Heavy Dark Overlay) */}
          <div className="lg:col-span-5">
            <div className="relative rounded-[32px] overflow-hidden shadow-[0_24px_60px_rgba(23,63,120,0.16)] border-4 border-white bg-white">
              <div className="relative h-[340px] sm:h-[420px] overflow-hidden">
                <img
                  src={hero.bgImage || '/images/galeria/foto-25.jpg'}
                  alt="Passeio de lancha no Rio Guaíba — Marina Refúgio"
                  className="w-full h-full object-cover object-center"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#0B1F3F]/65 via-transparent to-transparent" />
              </div>

              {/* Clean Floating Info Strip inside showcase */}
              <div className="p-5 sm:p-6 bg-white space-y-3">
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2.5">
                    <div className="flex -space-x-2">
                      {(hero.avatars || []).map((av, i) => (
                        <img
                          key={i}
                          src={av}
                          alt="Frequentador Marina Refúgio"
                          className="w-8 h-8 rounded-full border-2 border-white shadow object-cover"
                        />
                      ))}
                    </div>
                    <div className="flex text-[#F59E0B] text-xs">
                      <i className="fas fa-star"></i>
                      <i className="fas fa-star"></i>
                      <i className="fas fa-star"></i>
                      <i className="fas fa-star"></i>
                      <i className="fas fa-star"></i>
                    </div>
                  </div>
                  <span className="text-[11px] font-bold text-[#00A6DF]">
                    Natureza • Good Vibes
                  </span>
                </div>

                <p className="text-xs sm:text-sm text-slate-600 italic leading-snug">
                  “{hero.quoteLine1}”
                </p>

                <div className="grid grid-cols-3 gap-2 pt-2 border-t border-slate-100 text-center">
                  <div className="p-2 rounded-xl bg-[#F6F5F0]">
                    <span className="block text-xs font-extrabold text-[#173F78]">Passeios</span>
                    <span className="text-[10px] text-slate-500">de Lancha</span>
                  </div>
                  <div className="p-2 rounded-xl bg-[#F6F5F0]">
                    <span className="block text-xs font-extrabold text-[#00A6DF]">Oficina</span>
                    <span className="text-[10px] text-slate-500">& Loja Náutica</span>
                  </div>
                  <div className="p-2 rounded-xl bg-[#F6F5F0]">
                    <span className="block text-xs font-extrabold text-[#173F78]">Eventos</span>
                    <span className="text-[10px] text-slate-500">Beira-Rio</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 0.5: VITRINE COMERCIAL IMEDIATA — O QUE A MARINA OFERECE */}
      <section id="servicos" className="py-16 sm:py-20 px-4 sm:px-8 bg-[#071429] text-white border-t border-white/10">
        <div className="max-w-7xl mx-auto">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
            <div>
              <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#FFDD00]/15 border border-[#FFDD00]/40 text-[#FFDD00] text-xs font-extrabold uppercase tracking-widest mb-3">
                <span className="w-1.5 h-1.5 rounded-full bg-[#FFDD00]" />
                {servicesShowcase.subtitleTop || 'Tudo em um só lugar à beira do Rio Guaíba'}
              </span>
              <h2 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-white">
                {servicesShowcase.titleMain || 'O que a Marina Refúgio oferece'}
              </h2>
              <p className="text-white/75 text-sm sm:text-base mt-2 max-w-2xl">
                {servicesShowcase.description}
              </p>
            </div>
            <a
              href="#nautica"
              className="inline-flex items-center gap-2 px-5 py-3 rounded-full border border-[#00A6DF]/50 text-[#00A6DF] hover:bg-[#00A6DF] hover:text-white text-xs font-extrabold transition shrink-0"
            >
              <i className="fas fa-anchor"></i>
              Ver também Guarda Náutica & Rampa
            </a>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {(servicesShowcase.items || []).map((srv, idx) => (
              <div
                key={srv.id || idx}
                className="group bg-[#0B1F3F] rounded-[28px] overflow-hidden border border-[#00A6DF]/25 hover:border-[#FFDD00] shadow-xl flex flex-col justify-between transition duration-300 hover:-translate-y-1.5"
              >
                <div>
                  <div className="relative h-52 overflow-hidden bg-slate-900">
                    <img
                      src={srv.img}
                      alt={srv.title}
                      loading="lazy"
                      className="w-full h-full object-cover group-hover:scale-105 transition duration-500"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#0B1F3F] via-transparent to-transparent" />
                    <span className="absolute top-3.5 left-3.5 inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#071429]/90 border border-[#FFDD00]/40 text-[#FFDD00] text-[10px] font-extrabold uppercase tracking-wider">
                      <span className="w-1.5 h-1.5 rounded-full bg-[#FFDD00]" />
                      {srv.badge}
                    </span>
                  </div>
                  <div className="p-5 sm:p-6">
                    <h3 className="text-lg sm:text-xl font-extrabold text-white group-hover:text-[#FFDD00] transition mb-2">
                      {srv.title}
                    </h3>
                    <p className="text-xs sm:text-sm text-white/75 leading-relaxed">
                      {srv.desc}
                    </p>
                  </div>
                </div>

                <div className="px-5 sm:px-6 pb-6">
                  {activeClowayModel ? (
                    <button
                      type="button"
                      onClick={() => openClowayWithPrompt(srv.whatsappMsg || srv.title)}
                      className="w-full py-3 rounded-full bg-[#FFDD00] hover:bg-[#facc15] text-[#0B1F3F] text-xs font-extrabold transition cursor-pointer shadow"
                    >
                      <i className="fas fa-comments mr-1.5"></i>
                      {srv.ctaText || 'Consultar Agora'}
                    </button>
                  ) : (
                    <a
                      href={getWhatsAppLink(srv.whatsappMsg)}
                      target="_blank"
                      rel="noreferrer"
                      className="w-full py-3 rounded-full bg-[#FFDD00] hover:bg-[#facc15] text-[#0B1F3F] text-xs font-extrabold transition inline-flex items-center justify-center gap-2 shadow"
                    >
                      <i className="fab fa-whatsapp text-sm"></i>
                      {srv.ctaText || 'Consultar no WhatsApp'}
                    </a>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* SECTION 1: SOBRE A MARINA & BENTO GRID (Creme Orgânico #F6F5F0) */}
      <section id="sobre" className="py-20 sm:py-24 px-4 sm:px-8 bg-[#F6F5F0]">
        <div className="max-w-7xl mx-auto">
          <div className="text-center max-w-3xl mx-auto mb-14">
            <span className="inline-block px-4 py-1.5 rounded-full bg-[#173F78]/10 text-[#173F78] text-xs font-extrabold uppercase tracking-widest mb-3">
              {about.subtitleTop || 'Natureza, Tranquilidade & Good Vibes'}
            </span>
            <h2 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-[#0B1F3F] mb-4">
              Bem-vindo à <span className="marina-gradient-ocean">{about.titleMain || 'Marina Refúgio'}</span>
            </h2>
            <p className="text-slate-600 text-sm sm:text-base leading-relaxed">
              {about.description}
            </p>
          </div>

          {/* Bento Grid of Cards */}
          <div className="flex flex-wrap gap-6 justify-between">
            {(about.cards || []).map((card, idx) => (
              <div
                key={idx}
                className={`w-full ${
                  card.colClass || 'lg:w-[31.5%] min-h-[310px]'
                } marina-squircle-card relative overflow-hidden shadow-lg group bg-[#0B1F3F] flex flex-col justify-end p-6 sm:p-8`}
              >
                <img
                  src={card.img}
                  alt={card.title}
                  loading="lazy"
                  className={`absolute inset-0 w-full h-full object-cover ${
                    card.pos || 'object-center'
                  } group-hover:scale-105 transition-transform duration-700`}
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#071429]/95 via-[#071429]/45 to-transparent" />
                <div className="relative z-10 text-white">
                  <span className="inline-block w-8 h-1 rounded-full bg-[#FFDD00] mb-3" />
                  <h3 className="text-xl sm:text-2xl font-extrabold mb-2 text-white group-hover:text-[#FFDD00] transition">
                    {card.title}
                  </h3>
                  <p className="text-xs sm:text-sm text-white/85 leading-relaxed">
                    {card.desc}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* SECTION 2: GUARDA NÁUTICA & APOIO (70% Carro-Chefe — Azul Marinho Profundo) */}
      <section
        id="nautica"
        className="py-20 sm:py-24 px-4 sm:px-8 bg-gradient-to-b from-[#0B1F3F] via-[#173F78] to-[#0B1F3F] text-white"
      >
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            {/* Left Column: Carousel of Real Nautical Operations */}
            <div className="lg:col-span-6">
              <div className="relative rounded-[32px] overflow-hidden border-2 border-white/15 shadow-2xl bg-[#071429] h-[360px] sm:h-[460px]">
                <img
                  src={currentCarouselImg.src}
                  alt={currentCarouselImg.alt}
                  className="w-full h-full object-cover transition-all duration-500"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#071429]/90 via-transparent to-transparent" />

                <div className="absolute bottom-5 left-5 right-5 flex items-center justify-between gap-4">
                  <p className="text-xs sm:text-sm font-bold text-white bg-[#071429]/80 backdrop-blur-md px-4 py-2 rounded-full border border-white/15">
                    {currentCarouselImg.alt}
                  </p>
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() =>
                        setCarouselIdx(
                          (prev) =>
                            (prev - 1 + carouselImages.length) % Math.max(1, carouselImages.length)
                        )
                      }
                      className="w-10 h-10 rounded-full bg-white/15 hover:bg-[#FFDD00] text-white hover:text-[#0B1F3F] flex items-center justify-center transition cursor-pointer"
                      aria-label="Foto anterior"
                    >
                      <i className="fas fa-chevron-left text-xs"></i>
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setCarouselIdx((prev) => (prev + 1) % Math.max(1, carouselImages.length))
                      }
                      className="w-10 h-10 rounded-full bg-[#FFDD00] text-[#0B1F3F] flex items-center justify-center transition cursor-pointer shadow"
                      aria-label="Próxima foto"
                    >
                      <i className="fas fa-chevron-right text-xs"></i>
                    </button>
                  </div>
                </div>
              </div>

              {/* Thumbnails Strip */}
              <div className="flex items-center gap-2.5 mt-4 overflow-x-auto pb-2">
                {carouselImages.map((img, i) => (
                  <button
                    key={i}
                    type="button"
                    onClick={() => setCarouselIdx(i)}
                    className={`w-16 h-12 rounded-xl overflow-hidden shrink-0 border-2 transition cursor-pointer ${
                      i === carouselIdx ? 'border-[#FFDD00] scale-105' : 'border-white/20 opacity-60'
                    }`}
                  >
                    <img src={img.src} alt={img.alt} className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
            </div>

            {/* Right Column: Nautical Services Checklist */}
            <div className="lg:col-span-6 space-y-6">
              <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#FFDD00]/15 border border-[#FFDD00]/40 text-[#FFDD00] text-xs font-extrabold uppercase tracking-widest">
                <i className="fas fa-ship"></i>
                {nauticalSection.subtitleTop || 'Sua embarcação merece o melhor cuidado'}
              </span>

              <h2 className="text-3xl sm:text-5xl font-extrabold tracking-tight leading-tight">
                {nauticalSection.titleMain || 'Guarda Náutica & Apoio'}
              </h2>

              <p className="text-white/80 text-sm sm:text-base leading-relaxed">
                {nauticalSection.description}
              </p>

              <div className="space-y-3 pt-2">
                {(nauticalSection.items || []).map((item, idx) => (
                  <div
                    key={idx}
                    className="flex items-center gap-3.5 p-3.5 rounded-2xl bg-white/8 hover:bg-white/12 border border-white/10 transition"
                  >
                    <span className="w-8 h-8 rounded-full bg-[#FFDD00] text-[#0B1F3F] flex items-center justify-center font-extrabold text-xs shrink-0">
                      <i className="fas fa-check"></i>
                    </span>
                    <span className="text-sm sm:text-base font-bold text-white">{item}</span>
                  </div>
                ))}
              </div>

              <div className="pt-4">
                {activeClowayModel ? (
                  <button
                    type="button"
                    onClick={() =>
                      openClowayWithPrompt(
                        'Olá! Gostaria de solicitar um orçamento de vaga para minha embarcação / motorhome.'
                      )
                    }
                    className="marina-btn-sun px-8 py-4 text-sm sm:text-base"
                  >
                    <i className="fas fa-anchor mr-2"></i>
                    {nauticalSection.ctaText || 'Solicitar Orçamento de Vaga Náutica'}
                  </button>
                ) : (
                  <a
                    href={getWhatsAppLink(
                      'Olá! Vim pelo site da Marina Refúgio e quero solicitar orçamento de Guarda Náutica (Lancha / Jet Ski / Motorhome).'
                    )}
                    target="_blank"
                    rel="noreferrer"
                    className="marina-btn-sun px-8 py-4 text-sm sm:text-base"
                  >
                    <i className="fab fa-whatsapp mr-2 text-lg"></i>
                    {nauticalSection.ctaText || 'Solicitar Orçamento de Vaga Náutica'}
                  </a>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 2.5: OFICINA NÁUTICA & LOJA DE ACESSÓRIOS (Visual fiel aos cards da campanha) */}
      <section id="oficina-loja" className="py-20 sm:py-24 px-4 sm:px-8 bg-[#071429] text-white border-t border-white/10">
        <div className="max-w-7xl mx-auto">
          <div className="text-center max-w-3xl mx-auto mb-14">
            <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#00A6DF]/15 border border-[#00A6DF]/40 text-[#00A6DF] text-xs font-extrabold uppercase tracking-widest mb-3">
              <i className="fas fa-tools"></i>
              {workshopAndStoreSection.subtitleTop || 'Estrutura completa para quem navega'}
            </span>
            <h2 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-white mb-3">
              {workshopAndStoreSection.titleMain || 'Oficina & Loja Náutica'}
            </h2>
            <p className="text-white/75 text-sm sm:text-base leading-relaxed">
              {workshopAndStoreSection.description}
            </p>
          </div>

          <div className="space-y-8">
            {/* Bloco 1: Oficina Náutica — Layout Horizontal Independente (sem espaço vazio) */}
            <div className="bg-[#0B1F3F] rounded-[32px] border border-[#00A6DF]/30 overflow-hidden shadow-2xl grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-center p-6 sm:p-8">
              <div className="lg:col-span-5">
                <div className="relative h-60 sm:h-64 rounded-[22px] overflow-hidden border border-white/15">
                  <img
                    src={workshopAndStoreSection.workshop?.img || '/images/galeria/foto-19.jpg'}
                    alt={workshopAndStoreSection.workshop?.title || 'Oficina Náutica'}
                    loading="lazy"
                    className="w-full h-full object-cover"
                  />
                </div>
              </div>

              <div className="lg:col-span-7 space-y-4">
                <span className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-white/5 border border-[#FFDD00]/40 text-[#FFDD00] text-[10px] font-extrabold uppercase tracking-wider">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#FFDD00]" />
                  {workshopAndStoreSection.workshop?.badge || 'OFICINA NÁUTICA'}
                </span>
                <h3 className="text-2xl sm:text-3xl font-extrabold text-white">
                  {workshopAndStoreSection.workshop?.title || 'Manutenção de barcos'}
                </h3>
                <p className="text-sm sm:text-base text-white/80 leading-relaxed max-w-2xl">
                  {workshopAndStoreSection.workshop?.desc}
                </p>
                <div className="pt-2">
                  {activeClowayModel ? (
                    <button
                      type="button"
                      onClick={() =>
                        openClowayWithPrompt(
                          workshopAndStoreSection.workshop?.whatsappMsg ||
                            'Olá! Preciso de orçamento na Oficina Náutica.'
                        )
                      }
                      className="px-7 py-3.5 rounded-full border-2 border-[#00A6DF] hover:bg-[#00A6DF] text-white text-xs sm:text-sm font-extrabold transition cursor-pointer"
                    >
                      {workshopAndStoreSection.workshop?.ctaText || 'Solicite um orçamento'}
                    </button>
                  ) : (
                    <a
                      href={getWhatsAppLink(workshopAndStoreSection.workshop?.whatsappMsg)}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-2 px-7 py-3.5 rounded-full border-2 border-[#00A6DF] hover:bg-[#00A6DF] text-white text-xs sm:text-sm font-extrabold transition"
                    >
                      <i className="fab fa-whatsapp text-base"></i>
                      {workshopAndStoreSection.workshop?.ctaText || 'Solicite um orçamento'}
                    </a>
                  )}
                </div>
              </div>
            </div>

            {/* Bloco 2: Loja Náutica — Layout Horizontal Amplo com Foto Combinada + Catálogo */}
            <div className="bg-[#0B1F3F] rounded-[32px] border border-[#00A6DF]/30 overflow-hidden shadow-2xl grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start p-6 sm:p-8">
              <div className="lg:col-span-5 space-y-5">
                <div
                  onClick={() =>
                    setHomeLightboxPhoto({
                      src: workshopAndStoreSection.store?.img || '/images/loja/loja-combinado.jpg',
                      title: 'Loja Náutica — Estoque Real Marina Refúgio',
                      category: 'Loja Náutica',
                      desc: 'Salvatagem, boias, coletes, hélices, filtros, velas, eletrônicos e acessórios na própria Marina.',
                    })
                  }
                  className="relative h-64 sm:h-72 rounded-[22px] overflow-hidden border border-white/15 cursor-pointer group"
                >
                  <img
                    src={workshopAndStoreSection.store?.img || '/images/loja/loja-combinado.jpg'}
                    alt={workshopAndStoreSection.store?.title || 'Loja Náutica'}
                    loading="lazy"
                    className="w-full h-full object-cover group-hover:scale-105 transition duration-500"
                  />
                  <span className="absolute bottom-3 right-3 px-3 py-1 rounded-full bg-[#071429]/85 backdrop-blur-sm border border-white/20 text-white text-[10px] font-bold flex items-center gap-1.5">
                    <i className="fas fa-expand-alt text-[#FFDD00]"></i>
                    Estoque real na Marina
                  </span>
                </div>

                <div>
                  <span className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-white/5 border border-[#FFDD00]/40 text-[#FFDD00] text-[10px] font-extrabold uppercase tracking-wider mb-3">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#FFDD00]" />
                    {workshopAndStoreSection.store?.badge || 'LOJA NÁUTICA — MARINA REFÚGIO'}
                  </span>
                  <h3 className="text-2xl sm:text-3xl font-extrabold text-white mb-2">
                    Equipe seu barco{' '}
                    <span className="text-[#FFDD00]">antes de navegar</span>
                  </h3>
                  <p className="text-sm text-white/80 leading-relaxed mb-5">
                    {workshopAndStoreSection.store?.desc}
                  </p>

                  {activeClowayModel ? (
                    <button
                      type="button"
                      onClick={() =>
                        openClowayWithPrompt(
                          workshopAndStoreSection.store?.whatsappMsg ||
                            'Olá! Quero consultar itens e estoque da Loja Náutica.'
                        )
                      }
                      className="marina-btn-sun px-7 py-3.5 text-xs sm:text-sm"
                    >
                      <i className="fas fa-shopping-bag mr-2"></i>
                      {workshopAndStoreSection.store?.ctaText || 'Consulte itens e estoque'}
                    </button>
                  ) : (
                    <a
                      href={getWhatsAppLink(workshopAndStoreSection.store?.whatsappMsg)}
                      target="_blank"
                      rel="noreferrer"
                      className="marina-btn-sun px-7 py-3.5 text-xs sm:text-sm"
                    >
                      <i className="fab fa-whatsapp mr-2 text-base"></i>
                      {workshopAndStoreSection.store?.ctaText || 'Consulte itens e estoque'}
                    </a>
                  )}
                </div>
              </div>

              <div className="lg:col-span-7">
                {/* Filtros por Categoria de Produto */}
                {Array.isArray(workshopAndStoreSection.store?.categories) &&
                workshopAndStoreSection.store.categories.length > 0 ? (
                  <div className="space-y-4">
                    <div className="flex flex-wrap gap-1.5">
                      {['Todas', ...workshopAndStoreSection.store.categories.map((c) => c.name)].map(
                        (catName) => {
                          const isActive = activeStoreCategory === catName
                          return (
                            <button
                              key={catName}
                              type="button"
                              onClick={() => setActiveStoreCategory(catName)}
                              className={`px-3 py-1.5 rounded-full text-[11px] font-bold transition cursor-pointer ${
                                isActive
                                  ? 'bg-[#FFDD00] text-[#0B1F3F] shadow'
                                  : 'bg-[#0E264D] text-white/80 hover:bg-[#173F78] border border-white/10'
                              }`}
                            >
                              {catName}
                            </button>
                          )
                        }
                      )}
                    </div>

                    <div className="space-y-4">
                      {workshopAndStoreSection.store.categories
                        .filter(
                          (cat) =>
                            activeStoreCategory === 'Todas' || cat.name === activeStoreCategory
                        )
                        .map((cat) => (
                          <div key={cat.name} className="space-y-2">
                            <h4 className="text-[11px] font-extrabold uppercase tracking-wider text-[#00A6DF] flex items-center gap-2">
                              <span className="w-1.5 h-1.5 rounded-full bg-[#00A6DF]" />
                              {cat.name}
                            </h4>
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                              {(cat.items || []).map((item, i) =>
                                activeClowayModel ? (
                                  <button
                                    key={i}
                                    type="button"
                                    onClick={() =>
                                      openClowayWithPrompt(
                                        `Olá! Gostaria de consultar preço e estoque na Loja Náutica para: ${item}.`
                                      )
                                    }
                                    className="flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-xl bg-[#0E264D] hover:bg-[#173F78] border border-[#00A6DF]/30 hover:border-[#FFDD00]/60 text-xs font-bold text-white transition cursor-pointer text-left"
                                  >
                                    <span className="flex items-center gap-2">
                                      <span className="w-1.5 h-1.5 rounded-full bg-[#FFDD00] shrink-0" />
                                      {item}
                                    </span>
                                    <i className="fas fa-chevron-right text-[10px] text-[#00A6DF]"></i>
                                  </button>
                                ) : (
                                  <a
                                    key={i}
                                    href={getWhatsAppLink(
                                      `Olá! Vi no site da Marina Refúgio e gostaria de consultar preço e estoque na Loja Náutica para: ${item}.`
                                    )}
                                    target="_blank"
                                    rel="noreferrer"
                                    className="flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-xl bg-[#0E264D] hover:bg-[#173F78] border border-[#00A6DF]/30 hover:border-[#FFDD00]/60 text-xs font-bold text-white transition"
                                  >
                                    <span className="flex items-center gap-2">
                                      <span className="w-1.5 h-1.5 rounded-full bg-[#FFDD00] shrink-0" />
                                      {item}
                                    </span>
                                    <i className="fab fa-whatsapp text-xs text-emerald-400"></i>
                                  </a>
                                )
                              )}
                            </div>
                          </div>
                        ))}
                    </div>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {(workshopAndStoreSection.store?.items || []).map((item, i) => (
                      <div
                        key={i}
                        className="flex items-center gap-2.5 px-4 py-3 rounded-xl bg-[#0E264D] border border-[#00A6DF]/35 text-xs sm:text-sm font-bold text-white"
                      >
                        <span className="w-2 h-2 rounded-full bg-[#FFDD00] shrink-0" />
                        <span>{item}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 3: LOCAÇÃO DE ESPAÇO PARA EVENTOS (30% Expansão — Creme Orgânico #F6F5F0) */}
      <section id="eventos" className="py-20 sm:py-24 px-4 sm:px-8 bg-[#F6F5F0]">
        <div className="max-w-7xl mx-auto">
          <div className="text-center max-w-3xl mx-auto mb-12">
            <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#00A6DF]/15 text-[#173F78] text-xs font-extrabold uppercase tracking-widest mb-3">
              <i className="fas fa-glass-cheers text-[#00A6DF]"></i>
              {eventsSection.subtitleTop || 'Celebre de frente para o Rio Guaíba'}
            </span>
            <h2 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-[#0B1F3F] mb-4">
              {eventsSection.titleMain || 'Locação de Espaço para Eventos'}
            </h2>
            <p className="text-slate-600 text-sm sm:text-base leading-relaxed">
              {eventsSection.description}
            </p>
          </div>

          {/* 3 Event Cards (Casamentos, Aniversários/15 Anos, Corporativo) */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-7 mb-10">
            {(eventsSection.items || []).map((ev, idx) => (
              <div
                key={idx}
                className="marina-squircle-card bg-white overflow-hidden shadow-lg border border-slate-200/80 flex flex-col justify-between group"
              >
                <div>
                  <div className="relative h-64 overflow-hidden bg-slate-900">
                    <img
                      src={ev.img}
                      alt={ev.title}
                      loading="lazy"
                      className="w-full h-full object-cover group-hover:scale-105 transition duration-500"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#0B1F3F]/80 via-transparent to-transparent" />
                    <span className="absolute top-4 left-4 px-3.5 py-1 rounded-full bg-[#0B1F3F]/90 text-[#FFDD00] text-[10px] font-extrabold uppercase tracking-wider">
                      {ev.tag}
                    </span>
                  </div>
                  <div className="p-6">
                    <h3 className="text-xl font-extrabold text-[#0B1F3F] mb-2">{ev.title}</h3>
                    <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">{ev.desc}</p>
                  </div>
                </div>
                <div className="px-6 pb-6">
                  {activeClowayModel ? (
                    <button
                      type="button"
                      onClick={() =>
                        openClowayWithPrompt(
                          `Olá! Tenho interesse em alugar o espaço da Marina Refúgio para "${ev.title}".`
                        )
                      }
                      className="w-full py-3 rounded-full bg-[#173F78] hover:bg-[#00A6DF] text-white text-xs font-extrabold transition cursor-pointer"
                    >
                      Consultar Disponibilidade de Data
                    </button>
                  ) : (
                    <a
                      href={getWhatsAppLink(
                        `Olá! Tenho interesse na locação do espaço da Marina Refúgio para ${ev.title}.`
                      )}
                      target="_blank"
                      rel="noreferrer"
                      className="w-full py-3 rounded-full bg-[#173F78] hover:bg-[#00A6DF] text-white text-xs font-extrabold transition inline-flex items-center justify-center gap-2"
                    >
                      <i className="fab fa-whatsapp text-sm"></i>
                      Consultar Data no WhatsApp
                    </a>
                  )}
                </div>
              </div>
            ))}
          </div>

          {/* Transparent Scope Box (Area Externa + Estacionamento + Banheiros) */}
          <div className="rounded-[28px] bg-gradient-to-r from-[#0B1F3F] via-[#173F78] to-[#0B1F3F] p-6 sm:p-9 text-white shadow-xl flex flex-col lg:flex-row items-center justify-between gap-6">
            <div className="space-y-2 max-w-3xl">
              <span className="inline-block px-3 py-1 rounded-full bg-[#FFDD00] text-[#0B1F3F] text-[10px] font-black uppercase tracking-wider">
                {eventsSection.scopeBadge || 'LIBERDADE TOTAL PARA PERSONALIZAR SUA FESTA'}
              </span>
              <p className="text-sm sm:text-base text-white/90 leading-relaxed">
                {eventsSection.scopeNote}
              </p>
            </div>
            <div className="shrink-0">
              {activeClowayModel ? (
                <button
                  type="button"
                  onClick={() =>
                    openClowayWithPrompt(
                      'Olá! Quero agendar uma visita para conhecer o espaço de eventos da Marina Refúgio.'
                    )
                  }
                  className="marina-btn-sun px-7 py-4 text-xs sm:text-sm"
                >
                  <i className="fas fa-calendar-check mr-2"></i>
                  {eventsSection.ctaText || 'Consultar Data para Meu Evento'}
                </button>
              ) : (
                <a
                  href={getWhatsAppLink(
                    'Olá! Gostaria de agendar uma visita para conhecer o espaço de eventos da Marina Refúgio.'
                  )}
                  target="_blank"
                  rel="noreferrer"
                  className="marina-btn-sun px-7 py-4 text-xs sm:text-sm"
                >
                  <i className="fab fa-whatsapp mr-2 text-base"></i>
                  {eventsSection.ctaText || 'Consultar Data para Meu Evento'}
                </a>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 4: PLANOS E MODALIDADES (Abas Interativas) */}
      <section
        id="planos"
        className="py-20 sm:py-24 px-4 sm:px-8 bg-[#0B1F3F] text-white relative overflow-hidden"
      >
        <div className="max-w-5xl mx-auto text-center">
          <span className="inline-block px-4 py-1.5 rounded-full bg-[#FFDD00]/15 border border-[#FFDD00]/40 text-[#FFDD00] text-xs font-extrabold uppercase tracking-widest mb-3">
            {plansSection.subtitleTop || 'Curta o rio do seu jeito e sem burocracia'}
          </span>
          <h2 className="text-3xl sm:text-5xl font-extrabold tracking-tight mb-8">
            {plansSection.titleMain || 'Modalidades & Planos'}
          </h2>

          {/* Interactive Tabs */}
          <div className="inline-flex flex-wrap items-center justify-center gap-2 p-2 rounded-full bg-[#071429] border border-white/15 mb-10">
            {plansList.map((p, idx) => (
              <button
                key={p.id || idx}
                type="button"
                onClick={() => setActivePlanIdx(idx)}
                className={`px-5 py-2.5 rounded-full text-xs sm:text-sm font-extrabold transition cursor-pointer ${
                  activePlanIdx === idx
                    ? 'bg-[#FFDD00] text-[#0B1F3F] shadow-lg'
                    : 'text-white/80 hover:text-white'
                }`}
              >
                {p.label}
              </button>
            ))}
          </div>

          {/* Active Plan Showcase Card */}
          {activePlan && (
            <div className="bg-gradient-to-br from-[#173F78] to-[#071429] rounded-[32px] p-8 sm:p-12 border-2 border-[#FFDD00]/50 shadow-2xl text-left grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
              <div className="lg:col-span-5 space-y-3 border-b lg:border-b-0 lg:border-r border-white/15 pb-6 lg:pb-0 lg:pr-8">
                <span className="text-xs font-extrabold uppercase tracking-widest text-[#00A6DF]">
                  {activePlan.subtitle}
                </span>
                <h3 className="text-2xl sm:text-3xl font-extrabold text-white">
                  {activePlan.title}
                </h3>
                <div className="text-3xl sm:text-4xl font-black text-[#FFDD00] pt-1">
                  {activePlan.price}
                </div>
                <p className="text-xs text-white/75">{activePlan.note}</p>
              </div>

              <div className="lg:col-span-7 space-y-5">
                <ul className="space-y-3">
                  {(activePlan.features || []).map((feat, i) => (
                    <li key={i} className="flex items-start gap-3 text-xs sm:text-sm font-bold">
                      <span className="w-5 h-5 rounded-full bg-[#FFDD00] text-[#0B1F3F] flex items-center justify-center text-[10px] shrink-0 mt-0.5">
                        ✓
                      </span>
                      <span>{feat}</span>
                    </li>
                  ))}
                </ul>

                <div className="pt-2">
                  {activeClowayModel ? (
                    <button
                      type="button"
                      onClick={() =>
                        openClowayWithPrompt(
                          `Olá! Quero saber valores e detalhes sobre a modalidade "${activePlan.title}".`
                        )
                      }
                      className="marina-btn-sun px-8 py-3.5 text-xs sm:text-sm"
                    >
                      <i className="fas fa-comments mr-2"></i>
                      Consultar {activePlan.title} com {assistantName}
                    </button>
                  ) : (
                    <a
                      href={getWhatsAppLink(
                        `Olá! Gostaria de consultar valores e disponibilidade para a modalidade: ${activePlan.title}.`
                      )}
                      target="_blank"
                      rel="noreferrer"
                      className="marina-btn-sun px-8 py-3.5 text-xs sm:text-sm"
                    >
                      <i className="fab fa-whatsapp mr-2 text-base"></i>
                      Solicitar Valores de {activePlan.title}
                    </a>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* SECTION 5: VITRINE DA GALERIA DE FOTOS (#fotos -> abre /fotos) */}
      <section id="fotos" className="py-20 sm:py-24 px-4 sm:px-8 bg-[#F6F5F0]">
        <div className="max-w-7xl mx-auto">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
            <div>
              <span className="inline-block px-4 py-1.5 rounded-full bg-[#173F78]/10 text-[#173F78] text-xs font-extrabold uppercase tracking-widest mb-3">
                {photosSection.subtitleTop || 'Registros reais do nosso paraíso no Guaíba'}
              </span>
              <h2 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-[#0B1F3F]">
                {photosSection.titleMain || 'Galeria de Fotos'}
              </h2>
              <p className="text-slate-600 text-sm sm:text-base mt-2 max-w-2xl">
                {photosSection.description}
              </p>
            </div>
            <button
              type="button"
              onClick={() => navigateTo('photos')}
              className="marina-btn-ocean px-6 py-3.5 text-xs sm:text-sm shrink-0"
            >
              <i className="fas fa-images mr-2"></i>
              {photosSection.homeButtonText || 'Abrir Galeria Completa de Fotos (39 Fotos)'}
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-5">
            {homePhotos.map((photo, idx) => (
              <div
                key={photo.id || idx}
                onClick={() => setHomeLightboxPhoto(photo)}
                className="group relative h-64 rounded-[24px] overflow-hidden shadow-md hover:shadow-xl cursor-pointer bg-slate-900"
              >
                <img
                  src={photo.src}
                  alt={photo.title}
                  loading="lazy"
                  className="w-full h-full object-cover group-hover:scale-105 transition duration-500"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#071429]/90 via-transparent to-transparent" />
                <span className="absolute top-3 left-3 px-3 py-1 rounded-full bg-[#0B1F3F]/85 text-[#FFDD00] text-[10px] font-bold uppercase">
                  {photo.category}
                </span>
                <div className="absolute bottom-3 left-3 right-3 text-white">
                  <h3 className="text-xs sm:text-sm font-bold leading-snug">{photo.title}</h3>
                </div>
              </div>
            ))}
          </div>

          <div className="mt-10 text-center">
            <button
              type="button"
              onClick={() => navigateTo('photos')}
              className="marina-btn-ocean px-8 py-4 text-sm"
            >
              <i className="fas fa-camera-retro mr-2.5"></i>
              {photosSection.homeButtonText || 'Abrir Galeria Completa de Fotos (39 Fotos)'}
            </button>
          </div>
        </div>
      </section>

      {/* SECTION 6: VITRINE DE VÍDEOS & FERNANDO NA TV (#videos -> abre /videos) */}
      <section
        id="videos"
        className="py-20 sm:py-24 px-4 sm:px-8 bg-gradient-to-b from-[#071429] to-[#0B1F3F] text-white"
      >
        <div className="max-w-7xl mx-auto">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
            <div>
              <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#FFDD00]/15 border border-[#FFDD00]/40 text-[#FFDD00] text-xs font-extrabold uppercase tracking-widest mb-3">
                <i className="fas fa-tv"></i>
                {videosSection.subtitleTop || 'Assista à Marina em movimento e nossa entrevista na TV'}
              </span>
              <h2 className="text-3xl sm:text-5xl font-extrabold tracking-tight">
                {videosSection.titleMain || 'Galeria de Vídeos & TV'}
              </h2>
              <p className="text-white/75 text-sm sm:text-base mt-2 max-w-2xl">
                {videosSection.description}
              </p>
            </div>
            <button
              type="button"
              onClick={() => navigateTo('videos')}
              className="marina-btn-sun px-6 py-3.5 text-xs sm:text-sm shrink-0"
            >
              <i className="fas fa-play-circle mr-2"></i>
              {videosSection.homeButtonText || 'Ver Todos os 21 Vídeos na Galeria (/videos)'}
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {homeVideos.map((vid, idx) => (
              <div
                key={vid.id || idx}
                onClick={() => setHomeModalVideo(vid)}
                className="group bg-[#102A52] rounded-[24px] overflow-hidden border border-white/15 hover:border-[#FFDD00] shadow-xl cursor-pointer transition hover:-translate-y-1.5 flex flex-col"
              >
                <div className="relative h-56 bg-black overflow-hidden">
                  <img
                    src={vid.poster || '/images/galeria/foto-09.jpg'}
                    alt={vid.title}
                    loading="lazy"
                    className="w-full h-full object-cover opacity-85 group-hover:scale-105 transition duration-500"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#071429] via-transparent to-transparent" />
                  <span className="absolute top-3 left-3 px-2.5 py-1 rounded-full bg-[#071429]/85 text-[#FFDD00] text-[10px] font-bold">
                    {vid.category}
                  </span>
                  <div className="absolute inset-0 flex items-center justify-center">
                    <div className="w-14 h-14 rounded-full bg-[#FFDD00] text-[#0B1F3F] flex items-center justify-center shadow-lg group-hover:scale-110 transition">
                      <i className="fas fa-play text-lg ml-0.5"></i>
                    </div>
                  </div>
                </div>
                <div className="p-4 flex-1 flex flex-col justify-between">
                  <h3 className="font-bold text-sm text-white group-hover:text-[#FFDD00] transition leading-snug">
                    {vid.title}
                  </h3>
                  <span className="text-[11px] text-[#00A6DF] font-bold mt-3 inline-flex items-center gap-1">
                    Assistir vídeo <i className="fas fa-arrow-right text-[10px]"></i>
                  </span>
                </div>
              </div>
            ))}
          </div>

          <div className="mt-10 text-center">
            <button
              type="button"
              onClick={() => navigateTo('videos')}
              className="marina-btn-sun px-8 py-4 text-sm"
            >
              <i className="fas fa-video mr-2.5"></i>
              {videosSection.homeButtonText || 'Ver Todos os 21 Vídeos na Galeria (/videos)'}
            </button>
          </div>
        </div>
      </section>

      {/* SECTION 7: DEPOIMENTOS & LOCALIZAÇÃO (#localizacao) */}
      <section id="localizacao" className="py-20 sm:py-24 px-4 sm:px-8 bg-[#F6F5F0]">
        <div className="max-w-7xl mx-auto space-y-20">
          {/* Testimonials */}
          <div>
            <div className="text-center max-w-2xl mx-auto mb-12">
              <span className="inline-block px-4 py-1.5 rounded-full bg-[#173F78]/10 text-[#173F78] text-xs font-extrabold uppercase tracking-widest mb-3">
                Comunidade & Prova Social
              </span>
              <h2 className="text-3xl sm:text-4xl font-extrabold text-[#0B1F3F]">
                Quem frequenta chama de segunda casa
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {(siteData.testimonials || []).map((t, idx) => (
                <div
                  key={idx}
                  className="bg-white rounded-[28px] p-6 sm:p-8 shadow-md border border-slate-200/80 flex flex-col justify-between"
                >
                  <div>
                    <div className="flex text-[#F59E0B] text-xs mb-4">
                      <i className="fas fa-star"></i>
                      <i className="fas fa-star"></i>
                      <i className="fas fa-star"></i>
                      <i className="fas fa-star"></i>
                      <i className="fas fa-star"></i>
                    </div>
                    <p className="text-sm text-slate-700 italic leading-relaxed mb-6">
                      “{t.text}”
                    </p>
                  </div>
                  <div className="flex items-center gap-3 pt-4 border-t border-slate-100">
                    <img
                      src={t.avatar || '/images/cliente1.webp'}
                      alt={t.name}
                      className="w-11 h-11 rounded-full object-cover border-2 border-[#00A6DF]"
                    />
                    <div>
                      <h4 className="font-extrabold text-sm text-[#0B1F3F]">{t.name}</h4>
                      {t.role && (
                        <span className="text-[11px] text-[#00A6DF] font-bold">{t.role}</span>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Location & Google Maps */}
          <div>
            <div className="text-center max-w-2xl mx-auto mb-10">
              <span className="inline-block px-4 py-1.5 rounded-full bg-[#00A6DF]/15 text-[#173F78] text-xs font-extrabold uppercase tracking-widest mb-3">
                {locationSection.subtitleTop || 'Venha tomar um chimarrão e conhecer de perto'}
              </span>
              <h2 className="text-3xl sm:text-4xl font-extrabold text-[#0B1F3F] mb-2">
                {locationSection.titleMain || 'Localização & Visitas'}
              </h2>
              <p className="text-sm text-slate-600">{locationSection.description}</p>
            </div>

            {(locationSection.items || []).map((loc, idx) => (
              <div
                key={idx}
                className="bg-white rounded-[32px] overflow-hidden shadow-xl border border-slate-200 grid grid-cols-1 lg:grid-cols-12"
              >
                <div className="lg:col-span-5 p-6 sm:p-10 flex flex-col justify-between bg-gradient-to-br from-[#0B1F3F] to-[#173F78] text-white">
                  <div className="space-y-4">
                    <img
                      src={loc.img || '/images/galeria/foto-01.jpg'}
                      alt={loc.name}
                      className="w-full h-48 rounded-2xl object-cover border border-white/15"
                    />
                    <span className="inline-block px-3 py-1 rounded-full bg-[#FFDD00] text-[#0B1F3F] text-[10px] font-black uppercase">
                      Porto Alegre • RS
                    </span>
                    <h3 className="text-2xl font-extrabold whitespace-pre-line">{loc.name}</h3>
                    <p className="text-xs sm:text-sm text-white/80 flex items-start gap-2">
                      <i className="fas fa-map-marker-alt text-[#FFDD00] mt-1"></i>
                      <span>{loc.address}</span>
                    </p>
                  </div>

                  <div className="pt-6">
                    {activeClowayModel ? (
                      <button
                        type="button"
                        onClick={() =>
                          openClowayWithPrompt('Olá! Quero agendar uma visita presencial à Marina Refúgio.')
                        }
                        className="w-full marina-btn-sun py-3.5 text-xs sm:text-sm"
                      >
                        <i className="fas fa-calendar-alt mr-2"></i>
                        {loc.ctaText || 'Agendar Visita Presencial'}
                      </button>
                    ) : (
                      <a
                        href={getWhatsAppLink(
                          'Olá Cláudia e Fernando! Gostaria de agendar uma visita presencial para conhecer a Marina Refúgio.'
                        )}
                        target="_blank"
                        rel="noreferrer"
                        className="w-full marina-btn-sun py-3.5 text-xs sm:text-sm"
                      >
                        <i className="fab fa-whatsapp mr-2 text-base"></i>
                        {loc.ctaText || 'Agendar Visita Presencial'}
                      </a>
                    )}
                  </div>
                </div>

                <div className="lg:col-span-7 min-h-[340px] bg-slate-200">
                  <iframe
                    title={loc.mapTitle || 'Mapa Marina Refúgio'}
                    src={`https://www.google.com/maps?q=${encodeURIComponent(
                      loc.mapQuery || 'Orla do Guaíba Porto Alegre RS'
                    )}&output=embed`}
                    className="w-full h-full min-h-[340px] border-0"
                    loading="lazy"
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* SECTION 8: BLOG PREVIEW (#blog -> abre /blog) */}
      <section id="blog" className="py-20 sm:py-24 px-4 sm:px-8 bg-[#EFECE4]">
        <div className="max-w-7xl mx-auto">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
            <div>
              <span className="inline-block px-4 py-1.5 rounded-full bg-[#173F78]/10 text-[#173F78] text-xs font-extrabold uppercase tracking-widest mb-3">
                {blogSection.subtitleTop || 'Conteúdos, Dicas Náuticas & Eventos'}
              </span>
              <h2 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-[#0B1F3F]">
                {blogSection.titleMain || 'Blog da Marina Refúgio'}
              </h2>
              <p className="text-slate-600 text-sm sm:text-base mt-2 max-w-2xl">
                {blogSection.description}
              </p>
            </div>
            <button
              type="button"
              onClick={() => navigateTo('blog')}
              className="marina-btn-ocean px-6 py-3.5 text-xs sm:text-sm shrink-0"
            >
              <i className="fas fa-newspaper mr-2"></i>
              {blogSection.homeButtonText || 'Ver Todos os Artigos no Blog (/blog)'}
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-7">
            {homeBlogPosts.map((post, idx) => (
              <article
                key={post.id || idx}
                onClick={() => setSelectedPost(post)}
                className="group bg-white rounded-[28px] overflow-hidden shadow-md hover:shadow-xl border border-slate-200/80 cursor-pointer transition hover:-translate-y-1.5 flex flex-col"
              >
                <div className="relative h-52 overflow-hidden">
                  <img
                    src={post.image}
                    alt={post.title}
                    loading="lazy"
                    className="w-full h-full object-cover group-hover:scale-105 transition duration-500"
                  />
                  <span className="absolute top-4 left-4 px-3 py-1 rounded-full bg-[#0B1F3F]/90 text-[#FFDD00] text-[10px] font-bold uppercase">
                    {post.category}
                  </span>
                </div>
                <div className="p-6 flex-1 flex flex-col justify-between">
                  <div>
                    <div className="text-[11px] text-slate-400 font-semibold mb-2">
                      {post.date} • {post.readTime}
                    </div>
                    <h3 className="text-base sm:text-lg font-extrabold text-[#0B1F3F] group-hover:text-[#00A6DF] transition leading-snug mb-2">
                      {post.title}
                    </h3>
                    <p className="text-xs text-slate-600 line-clamp-3 leading-relaxed">
                      {post.excerpt}
                    </p>
                  </div>
                  <div className="pt-4 mt-4 border-t border-slate-100 flex items-center justify-between text-xs font-extrabold text-[#173F78]">
                    <span>Ler artigo</span>
                    <i className="fas fa-arrow-right group-hover:translate-x-1 transition"></i>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* FOOTER + UNITED CARRIERS SAND PARTICLE SCATTER EFFECT */}
      <footer className="bg-[#071429] text-white pt-16 pb-6 border-t border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-8">
          {/* Top CTA Banner inside Footer */}
          <div className="rounded-[28px] bg-gradient-to-r from-[#173F78] to-[#00A6DF] p-6 sm:p-10 mb-14 flex flex-col lg:flex-row items-center justify-between gap-6 shadow-2xl">
            <div className="space-y-1 text-center lg:text-left">
              <span className="text-xs font-extrabold uppercase tracking-widest text-[#FFDD00]">
                Pronto para viver o melhor do Guaíba?
              </span>
              <h3 className="text-xl sm:text-2xl font-extrabold text-white">
                {footer.onlineBannerDesc}
              </h3>
            </div>
            {activeClowayModel ? (
              <button
                type="button"
                onClick={() =>
                  openClowayWithPrompt('Olá! Quero falar sobre vagas náuticas ou eventos na Marina Refúgio.')
                }
                className="marina-btn-sun px-7 py-4 text-xs sm:text-sm shrink-0"
              >
                <i className="fas fa-comments mr-2"></i>
                Atendimento Imediato com {assistantName}
              </button>
            ) : (
              <a
                href={getWhatsAppLink()}
                target="_blank"
                rel="noreferrer"
                className="marina-btn-sun px-7 py-4 text-xs sm:text-sm shrink-0"
              >
                <i className="fab fa-whatsapp mr-2 text-lg"></i>
                Chamar no WhatsApp Agora
              </a>
            )}
          </div>

          {/* Footer Columns */}
          <div className="grid grid-cols-1 md:grid-cols-12 gap-10 pb-12">
            <div className="md:col-span-5 space-y-4">
              <div className="flex items-center gap-3">
                <img
                  src="/images/logo-marina.png"
                  alt="Marina Refúgio"
                  className="w-14 h-14 rounded-full bg-white p-0.5 object-contain"
                />
                <div>
                  <h4 className="font-extrabold text-lg text-white">Marina Refúgio</h4>
                  <p className="text-xs text-[#FFDD00]">{footer.companyLocation}</p>
                </div>
              </div>
              <p className="text-xs sm:text-sm text-white/75 leading-relaxed max-w-md">
                {footer.brandDescription}
              </p>
            </div>

            <div className="md:col-span-4 space-y-3">
              <h5 className="text-xs font-extrabold uppercase tracking-wider text-[#FFDD00]">
                {footer.usefulLinksTitle || 'Navegação rápida'}
              </h5>
              <ul className="grid grid-cols-2 gap-2 text-xs text-white/80">
                {(footer.usefulLinks || []).map((u, idx) => (
                  <li key={idx}>
                    <a
                      href={u.href}
                      onClick={(e) => handleNavClick(e, u.href)}
                      className="hover:text-[#FFDD00] transition"
                    >
                      {u.label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>

            <div className="md:col-span-3 space-y-3">
              <h5 className="text-xs font-extrabold uppercase tracking-wider text-[#FFDD00]">
                {footer.socialTitle || 'Canais oficiais'}
              </h5>
              <div className="flex flex-wrap gap-2.5">
                {(footer.socialLinks || []).map((soc, idx) => (
                  <a
                    key={idx}
                    href={soc.url}
                    target="_blank"
                    rel="noreferrer"
                    aria-label={soc.platform}
                    className="w-10 h-10 rounded-full bg-white/10 hover:bg-[#FFDD00] text-white hover:text-[#0B1F3F] flex items-center justify-center transition"
                  >
                    <i className={soc.icon}></i>
                  </a>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* INTERACTIVE SAND PARTICLE FOOTER (United Carriers Style) */}
        <SandParticleFooter
          text={footer.sandBannerText || 'MARINA REFÚGIO'}
          subtitle={footer.sandBannerSubtitle || 'PASSE O MOUSE OU TOQUE NAS AREIAS DO GUAÍBA'}
        />

        <div className="max-w-7xl mx-auto px-4 sm:px-8 pt-4 pb-16 sm:pb-4 sm:pr-60 lg:pr-64 flex flex-col sm:flex-row flex-wrap items-center justify-between gap-2 sm:gap-4 text-[11px] text-white/45 text-center sm:text-left">
          <span>
            © {new Date().getFullYear()} {footer.companyName} — Todos os direitos reservados.
          </span>
          <span className="text-white/40">
            Desenvolvido por{' '}
            <a
              href="https://infonewscomunicacao.com.br/"
              target="_blank"
              rel="noreferrer"
              className="text-white/55 hover:text-white/90 transition-colors underline decoration-white/20 underline-offset-2"
            >
              Info News Comunicação
            </a>
          </span>
        </div>
      </footer>

      {/* Floating WhatsApp Button (when in Modelo 1 — Sem Cloway) */}
      {!activeClowayModel && (
        <a
          href={getWhatsAppLink()}
          target="_blank"
          rel="noreferrer"
          className="fixed bottom-5 right-5 z-40 flex items-center gap-2.5 px-5 py-3.5 rounded-full bg-emerald-500 hover:bg-emerald-400 text-white font-extrabold text-xs sm:text-sm shadow-[0_12px_30px_rgba(16,185,129,0.5)] hover:scale-105 transition"
        >
          <i className="fab fa-whatsapp text-xl"></i>
          <span>WhatsApp Marina</span>
        </a>
      )}

      {/* Floating Cloway AI Widget (when in Modelo 2 — /cloway) */}
      {activeClowayModel && (
        <Suspense fallback={null}>
          <ClowayWidget
            isOpen={clowayOpen}
            onOpen={() => setClowayOpen(true)}
            onClose={() => setClowayOpen(false)}
            initialContext={clowayContext}
            siteData={siteData}
          />
        </Suspense>
      )}

      {/* Home Photo Lightbox Modal */}
      {homeLightboxPhoto && (
        <div
          className="fixed inset-0 z-50 bg-black/90 backdrop-blur-md flex items-center justify-center p-4"
          onClick={() => setHomeLightboxPhoto(null)}
        >
          <div
            className="max-w-4xl w-full bg-[#0B1F3F] rounded-[28px] overflow-hidden border border-white/20 text-white"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="bg-black flex items-center justify-center max-h-[72vh] relative">
              <img
                src={homeLightboxPhoto.src}
                alt={homeLightboxPhoto.title}
                className="max-h-[72vh] w-auto object-contain"
              />
              <button
                type="button"
                onClick={() => setHomeLightboxPhoto(null)}
                className="absolute top-4 right-4 w-10 h-10 rounded-full bg-black/70 hover:bg-[#FFDD00] text-white hover:text-[#0B1F3F] flex items-center justify-center cursor-pointer"
              >
                <i className="fas fa-times"></i>
              </button>
            </div>
            <div className="p-5 flex flex-wrap items-center justify-between gap-4">
              <div>
                <span className="text-[10px] font-bold uppercase text-[#FFDD00]">
                  {homeLightboxPhoto.category}
                </span>
                <h3 className="text-lg font-bold">{homeLightboxPhoto.title}</h3>
                <p className="text-xs text-white/75">{homeLightboxPhoto.desc}</p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setHomeLightboxPhoto(null)
                  navigateTo('photos')
                }}
                className="marina-btn-sun px-5 py-2.5 text-xs"
              >
                Ver Todas as 39 Fotos (/fotos)
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Home Video Player Modal */}
      {homeModalVideo && (
        <div
          className="fixed inset-0 z-50 bg-black/90 backdrop-blur-md flex items-center justify-center p-4"
          onClick={() => setHomeModalVideo(null)}
        >
          <div
            className="max-w-4xl w-full bg-[#071429] rounded-[28px] overflow-hidden border border-white/20 text-white"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-5 py-4 border-b border-white/10 flex items-center justify-between">
              <h3 className="text-sm sm:text-base font-bold">{homeModalVideo.title}</h3>
              <button
                type="button"
                onClick={() => setHomeModalVideo(null)}
                className="w-9 h-9 rounded-full bg-white/10 hover:bg-[#FFDD00] text-white hover:text-[#0B1F3F] flex items-center justify-center cursor-pointer"
              >
                <i className="fas fa-times"></i>
              </button>
            </div>
            <div className="bg-black flex items-center justify-center max-h-[70vh]">
              <video
                src={homeModalVideo.src}
                poster={homeModalVideo.poster}
                controls
                autoPlay
                playsInline
                className="max-h-[70vh] w-full object-contain"
              />
            </div>
            <div className="p-4 flex items-center justify-between gap-4 bg-[#0B1F3F]">
              <p className="text-xs text-white/80">{homeModalVideo.desc}</p>
              <button
                type="button"
                onClick={() => {
                  setHomeModalVideo(null)
                  navigateTo('videos')
                }}
                className="marina-btn-sun px-4 py-2 text-xs shrink-0"
              >
                Ver Todos os Vídeos (/videos)
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Home Blog Article Reader Modal */}
      {selectedPost && (
        <div
          className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-4 overflow-y-auto"
          onClick={() => setSelectedPost(null)}
        >
          <div
            className="max-w-3xl w-full bg-white text-[#0B1F3F] rounded-[28px] overflow-hidden shadow-2xl my-8"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="relative h-60 bg-[#0B1F3F]">
              <img
                src={selectedPost.image}
                alt={selectedPost.title}
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#0B1F3F] via-transparent to-transparent" />
              <button
                type="button"
                onClick={() => setSelectedPost(null)}
                className="absolute top-4 right-4 w-10 h-10 rounded-full bg-black/70 text-white flex items-center justify-center cursor-pointer"
              >
                <i className="fas fa-times"></i>
              </button>
              <div className="absolute bottom-4 left-6 right-6 text-white">
                <span className="px-3 py-1 rounded-full bg-[#FFDD00] text-[#0B1F3F] text-[10px] font-black uppercase">
                  {selectedPost.category}
                </span>
                <h3 className="text-xl sm:text-2xl font-extrabold mt-2">{selectedPost.title}</h3>
              </div>
            </div>
            <div className="p-6 sm:p-8 max-h-[60vh] overflow-y-auto space-y-4 text-sm text-slate-700 leading-relaxed">
              {(selectedPost.content || '').split('\n\n').map((p, i) => (
                <p key={i} className="whitespace-pre-line">
                  {p}
                </p>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

