import React, { useState } from 'react'
import {
  loadSiteData,
  saveSiteData,
  resetSiteData,
  sha256Hex,
} from './defaultSiteData'

const DEFAULT_PASS_HASH = '5495fc888b009207604d7b5c1d496b8f4ff496d74b6ca9bdcf71167b15f180d9'
const MASTER_RECOVERY_HASH = 'd48617c787edd056e6b67a4c62b21458570dc127f6976cadd2ec330b5f59ac3f'

const SOCIAL_ICON_OPTIONS = [
  { label: 'Instagram', icon: 'fab fa-instagram' },
  { label: 'WhatsApp', icon: 'fab fa-whatsapp' },
  { label: 'Facebook', icon: 'fab fa-facebook' },
  { label: 'YouTube', icon: 'fab fa-youtube' },
  { label: 'TikTok', icon: 'fab fa-tiktok' },
  { label: 'LinkedIn', icon: 'fab fa-linkedin' },
  { label: 'Localização / Mapa', icon: 'fas fa-map-marker-alt' },
  { label: 'Site / Link Externo', icon: 'fas fa-globe' },
]

function handleImageFileUpload(file, callback) {
  if (!file) return
  const reader = new FileReader()
  reader.onload = (e) => {
    const img = new Image()
    img.onload = () => {
      const canvas = document.createElement('canvas')
      const maxDim = 1280
      let w = img.width
      let h = img.height
      if (w > maxDim || h > maxDim) {
        if (w > h) {
          h = Math.round((h * maxDim) / w)
          w = maxDim
        } else {
          w = Math.round((w * maxDim) / h)
          h = maxDim
        }
      }
      canvas.width = w
      canvas.height = h
      const ctx = canvas.getContext('2d')
      ctx.drawImage(img, 0, 0, w, h)
      const dataUrl = canvas.toDataURL('image/jpeg', 0.84)
      callback(dataUrl)
    }
    img.src = e.target.result
  }
  reader.readAsDataURL(file)
}

export default function AdminPanel({
  onBackToSite,
  onGoToBlog,
  onGoToPhotos,
  onGoToVideos,
}) {
  const [isLogged, setIsLogged] = useState(() => {
    try {
      return sessionStorage.getItem('marina_admin_logged') === 'true'
    } catch {
      return false
    }
  })
  const [loginUser, setLoginUser] = useState('admin')
  const [loginPass, setLoginPass] = useState('')
  const [loginError, setLoginError] = useState(false)

  const [siteData, setSiteData] = useState(() => loadSiteData())
  const [activeSection, setActiveSection] = useState('hero')
  const [saveMessage, setSaveMessage] = useState('')
  const [newPassInput, setNewPassInput] = useState('')
  const [passChangeMsg, setPassChangeMsg] = useState('')
  const [agencyUnlocked, setAgencyUnlocked] = useState(() => {
    try {
      return sessionStorage.getItem('marina_agency_master') === 'true'
    } catch {
      return false
    }
  })
  const [agencyKeyInput, setAgencyKeyInput] = useState('')
  const [agencyKeyError, setAgencyKeyError] = useState(false)

  const handleLogin = async (e) => {
    e.preventDefault()
    const typedPass = loginPass.trim().toLowerCase()
    const typedUser = loginUser.trim().toLowerCase()
    if (!typedPass) {
      setLoginError(true)
      return
    }

    const typedHash = await sha256Hex(typedPass)
    let authenticated = false
    let isMaster = false
    let handledByServer = false

    // 1. Tenta autenticar via servidor PHP (produção Apache/FileZilla)
    try {
      const res = await fetch('/api-cms.php', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'login', user: typedUser, pass: typedPass }),
      })
      const text = await res.text()
      if (text && !text.trim().startsWith('<?php') && !text.trim().startsWith('<')) {
        const json = JSON.parse(text)
        if (typeof json?.ok === 'boolean') {
          handledByServer = true
          authenticated = json.ok === true
          isMaster = json.isMaster === true
        }
      }
    } catch {
      // Fallback para validação local por hash SHA-256 (Vercel/estático)
    }

    // 2. Fallback estático (Vercel) via hash SHA-256 sem senha em texto puro
    if (!handledByServer) {
      const configuredUser = (siteData.security?.adminUser || 'admin').trim().toLowerCase()
      const configuredHash = siteData.security?.adminPassHash || DEFAULT_PASS_HASH
      isMaster = typedHash === MASTER_RECOVERY_HASH
      const isValidCustom =
        typedHash === configuredHash && (!configuredUser || typedUser === configuredUser)
      authenticated = isValidCustom || isMaster
    }

    if (authenticated) {
      setIsLogged(true)
      setLoginError(false)
      if (isMaster) {
        setAgencyUnlocked(true)
      }
      try {
        sessionStorage.setItem('marina_admin_logged', 'true')
        sessionStorage.setItem('marina_homolog_unlocked', 'true')
        sessionStorage.setItem('marina_cms_auth_token', typedHash)
        if (isMaster) {
          sessionStorage.setItem('marina_agency_master', 'true')
        }
      } catch {
        // ignore
      }
    } else {
      setLoginError(true)
    }
  }

  const handleLogout = () => {
    setIsLogged(false)
    try {
      sessionStorage.removeItem('marina_admin_logged')
    } catch {
      // ignore
    }
  }

  const handleSave = () => {
    const ok = saveSiteData(siteData)
    if (ok) {
      setSaveMessage('✅ Alterações salvas com sucesso! O site já está atualizado.')
    } else {
      setSaveMessage('⚠️ Erro ao salvar (limite de armazenamento atingido).')
    }
    setTimeout(() => setSaveMessage(''), 4000)
  }

  const handleReset = () => {
    if (
      window.confirm(
        'Tem certeza que deseja restaurar todos os textos, fotos e vídeos para o padrão original da Marina Refúgio?'
      )
    ) {
      const fresh = resetSiteData()
      setSiteData(fresh)
      setSaveMessage('🔄 Padrão original restaurado com sucesso!')
      setTimeout(() => setSaveMessage(''), 4000)
    }
  }

  if (!isLogged) {
    return (
      <div className="min-h-screen bg-[#071429] text-white flex items-center justify-center p-4 font-jakarta">
        <div className="w-full max-w-md bg-[#0B1F3F] border border-white/15 rounded-[28px] p-8 shadow-2xl">
          <div className="flex flex-col items-center text-center mb-6">
            <img
              src="/images/logo-marina.png"
              alt="Marina Refúgio"
              className="w-20 h-20 rounded-full bg-white p-1 object-contain mb-3 shadow-lg"
            />
            <span className="px-3 py-1 rounded-full bg-[#FFDD00]/15 text-[#FFDD00] text-[10px] font-extrabold uppercase tracking-widest mb-2">
              Painel Administrativo CMS
            </span>
            <h1 className="text-2xl font-extrabold text-white">Marina Refúgio</h1>
            <p className="text-xs text-white/70 mt-1">
              Gerencie textos, planos, guarda náutica, eventos, fotos, vídeos e blog sem código.
            </p>
          </div>

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-white/80 mb-1.5">Usuário</label>
              <input
                type="text"
                value={loginUser}
                onChange={(e) => setLoginUser(e.target.value)}
                className="w-full px-4 py-3 rounded-xl bg-[#071429] border border-white/15 text-sm text-white focus:outline-none focus:border-[#FFDD00]"
                placeholder="admin"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-white/80 mb-1.5">
                Senha de Acesso
              </label>
              <input
                type="password"
                value={loginPass}
                onChange={(e) => setLoginPass(e.target.value)}
                className="w-full px-4 py-3 rounded-xl bg-[#071429] border border-white/15 text-sm text-white focus:outline-none focus:border-[#FFDD00]"
                placeholder="Digite sua senha"
              />
            </div>

            {loginError && (
              <p className="text-xs text-red-400 bg-red-500/10 border border-red-500/30 rounded-xl p-3">
                Usuário ou senha incorretos. Tente novamente.
              </p>
            )}

            <button
              type="submit"
              className="w-full py-3.5 rounded-full bg-[#FFDD00] hover:bg-[#facc15] text-[#0B1F3F] font-extrabold text-sm transition cursor-pointer shadow-lg"
            >
              Entrar na Gestão do Site
            </button>
          </form>

          <div className="mt-6 pt-5 border-t border-white/10 text-center">
            <button
              type="button"
              onClick={onBackToSite}
              className="text-xs text-[#00A6DF] hover:text-[#FFDD00] font-bold cursor-pointer"
            >
              ← Voltar para o Site da Marina Refúgio
            </button>
          </div>
        </div>
      </div>
    )
  }

  const sections = [
    { id: 'hero', label: '1. Topo, Menu & Hero', icon: 'fas fa-home' },
    { id: 'services', label: '2. Passeios, Oficina & Loja', icon: 'fas fa-ship' },
    { id: 'about', label: '3. Sobre a Marina (Cards)', icon: 'fas fa-water' },
    { id: 'nautical', label: '4. Guarda Náutica (70%)', icon: 'fas fa-anchor' },
    { id: 'events', label: '5. Espaço Eventos (30%)', icon: 'fas fa-glass-cheers' },
    { id: 'plans', label: '6. Modalidades & Planos', icon: 'fas fa-tags' },
    { id: 'photos', label: '7. Aba Fotos (/fotos)', icon: 'fas fa-images' },
    { id: 'videos', label: '8. Aba Vídeos & TV (/videos)', icon: 'fas fa-video' },
    { id: 'blog', label: '9. Aba Blog (/blog)', icon: 'fas fa-newspaper' },
    { id: 'testimonials', label: '10. Depoimentos & Mapa', icon: 'fas fa-comments' },
    { id: 'footer', label: '11. Rodapé & Efeito Areia', icon: 'fas fa-shoe-prints' },
    { id: 'security', label: '12. Senhas & Agente Clô', icon: 'fas fa-shield-alt' },
  ]

  return (
    <div className="min-h-screen bg-[#071429] text-white font-jakarta flex flex-col">
      {/* Sticky Top Header */}
      <header className="sticky top-0 z-40 bg-[#0B1F3F]/95 backdrop-blur-md border-b border-white/15 px-4 sm:px-8 py-3.5">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <img
              src="/images/logo-marina.png"
              alt="Marina Refúgio"
              className="w-10 h-10 rounded-full bg-white p-0.5 object-contain"
            />
            <div>
              <h1 className="text-sm sm:text-base font-extrabold text-white flex items-center gap-2">
                Painel CMS — Marina Refúgio
                <span className="px-2.5 py-0.5 rounded-full bg-[#FFDD00] text-[#0B1F3F] text-[10px] font-black uppercase">
                  Editável
                </span>
              </h1>
              <p className="text-[11px] text-white/70">
                Salva automaticamente no navegador e em <code className="text-[#FFDD00]">dados-site.json</code> no servidor
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleSave}
              className="px-4 py-2 rounded-full bg-[#FFDD00] hover:bg-[#facc15] text-[#0B1F3F] font-extrabold text-xs transition cursor-pointer shadow-md"
            >
              <i className="fas fa-save mr-1.5"></i>
              Salvar Alterações
            </button>
            <button
              type="button"
              onClick={onBackToSite}
              className="px-3.5 py-2 rounded-full bg-[#00A6DF] hover:bg-[#0284c7] text-white font-bold text-xs transition cursor-pointer"
            >
              <i className="fas fa-external-link-alt mr-1.5"></i>
              Ver Site
            </button>
            <button
              type="button"
              onClick={onGoToPhotos}
              className="px-3 py-2 rounded-full bg-white/10 hover:bg-white/20 text-white font-semibold text-xs transition cursor-pointer"
            >
              /fotos
            </button>
            <button
              type="button"
              onClick={onGoToVideos}
              className="px-3 py-2 rounded-full bg-white/10 hover:bg-white/20 text-white font-semibold text-xs transition cursor-pointer"
            >
              /videos
            </button>
            <button
              type="button"
              onClick={onGoToBlog}
              className="px-3 py-2 rounded-full bg-white/10 hover:bg-white/20 text-white font-semibold text-xs transition cursor-pointer"
            >
              /blog
            </button>
            <button
              type="button"
              onClick={handleReset}
              className="px-3 py-2 rounded-full bg-red-500/15 hover:bg-red-500/30 text-red-300 text-xs font-semibold transition cursor-pointer"
            >
              Restaurar Padrão
            </button>
            <button
              type="button"
              onClick={handleLogout}
              className="px-3 py-2 rounded-full bg-white/10 hover:bg-white/20 text-white/80 text-xs transition cursor-pointer"
            >
              Sair
            </button>
          </div>
        </div>

        {saveMessage && (
          <div className="max-w-7xl mx-auto mt-3 px-4 py-2.5 rounded-xl bg-emerald-500/20 border border-emerald-400/40 text-emerald-200 text-xs font-bold">
            {saveMessage}
          </div>
        )}
      </header>

      {/* Main Content Layout */}
      <div className="max-w-7xl w-full mx-auto flex-1 grid grid-cols-1 lg:grid-cols-12 gap-6 p-4 sm:p-8">
        {/* Sidebar Tabs */}
        <aside className="lg:col-span-3 space-y-1.5">
          {sections.map((s) => (
            <button
              key={s.id}
              type="button"
              onClick={() => setActiveSection(s.id)}
              className={`w-full text-left px-4 py-3 rounded-2xl text-xs font-bold flex items-center gap-3 transition cursor-pointer ${
                activeSection === s.id
                  ? 'bg-[#FFDD00] text-[#0B1F3F] shadow-lg'
                  : 'bg-[#0B1F3F] text-white/80 hover:bg-[#173F78] border border-white/10'
              }`}
            >
              <i className={`${s.icon} w-4 text-center`}></i>
              <span>{s.label}</span>
            </button>
          ))}
        </aside>

        {/* Active Tab Editor */}
        <section className="lg:col-span-9 bg-[#0B1F3F] border border-white/15 rounded-[28px] p-5 sm:p-8 space-y-6">
          {/* 1. HERO & HEADER */}
          {activeSection === 'hero' && (
            <div className="space-y-6">
              <h2 className="text-xl font-extrabold text-[#FFDD00] border-b border-white/10 pb-3">
                1. WhatsApp Oficial, Menu do Topo & Banner Principal (Hero)
              </h2>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-white/80 mb-1">
                    Número do WhatsApp (somente números com DDI 55 e DDD)
                  </label>
                  <input
                    type="text"
                    value={siteData.whatsappNumber || ''}
                    onChange={(e) =>
                      setSiteData({ ...siteData, whatsappNumber: e.target.value })
                    }
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#071429] border border-white/15 text-sm text-white"
                    placeholder="5551999009900"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-white/80 mb-1">
                    Texto do Botão do Topo
                  </label>
                  <input
                    type="text"
                    value={siteData.header?.ctaText || ''}
                    onChange={(e) =>
                      setSiteData({
                        ...siteData,
                        header: { ...siteData.header, ctaText: e.target.value },
                      })
                    }
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#071429] border border-white/15 text-sm text-white"
                  />
                </div>
              </div>

              {/* Links do Menu */}
              <div className="p-4 rounded-2xl bg-[#071429] border border-white/10 space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-bold text-[#00A6DF]">Itens do Menu Superior</h3>
                  <button
                    type="button"
                    onClick={() =>
                      setSiteData({
                        ...siteData,
                        header: {
                          ...siteData.header,
                          navLinks: [
                            ...(siteData.header?.navLinks || []),
                            { label: 'Novo Link', href: '#sobre' },
                          ],
                        },
                      })
                    }
                    className="px-3 py-1.5 rounded-full bg-[#FFDD00] text-[#0B1F3F] text-xs font-bold cursor-pointer"
                  >
                    + Adicionar Item no Menu
                  </button>
                </div>
                {(siteData.header?.navLinks || []).map((link, idx) => (
                  <div key={idx} className="flex items-center gap-2">
                    <input
                      type="text"
                      value={link.label}
                      onChange={(e) => {
                        const next = [...siteData.header.navLinks]
                        next[idx] = { ...next[idx], label: e.target.value }
                        setSiteData({
                          ...siteData,
                          header: { ...siteData.header, navLinks: next },
                        })
                      }}
                      className="flex-1 px-3 py-2 rounded-xl bg-[#0B1F3F] border border-white/15 text-xs text-white"
                      placeholder="Nome do Link"
                    />
                    <input
                      type="text"
                      value={link.href}
                      onChange={(e) => {
                        const next = [...siteData.header.navLinks]
                        next[idx] = { ...next[idx], href: e.target.value }
                        setSiteData({
                          ...siteData,
                          header: { ...siteData.header, navLinks: next },
                        })
                      }}
                      className="w-44 px-3 py-2 rounded-xl bg-[#0B1F3F] border border-white/15 text-xs text-white"
                      placeholder="#secao ou /fotos"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        const next = siteData.header.navLinks.filter((_, i) => i !== idx)
                        setSiteData({
                          ...siteData,
                          header: { ...siteData.header, navLinks: next },
                        })
                      }}
                      className="px-3 py-2 rounded-xl bg-red-500/20 text-red-300 text-xs cursor-pointer"
                    >
                      Excluir
                    </button>
                  </div>
                ))}
              </div>

              {/* Hero Texts */}
              <div className="space-y-4">
                <div>
                  <label className="block text-xs font-bold text-white/80 mb-1">
                    Selo Superior (Badge)
                  </label>
                  <input
                    type="text"
                    value={siteData.hero?.badgeTop || ''}
                    onChange={(e) =>
                      setSiteData({
                        ...siteData,
                        hero: { ...siteData.hero, badgeTop: e.target.value },
                      })
                    }
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#071429] border border-white/15 text-sm text-white"
                  />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-white/80 mb-1">
                      Título Principal — Linha 1
                    </label>
                    <input
                      type="text"
                      value={siteData.hero?.titleLine1 || ''}
                      onChange={(e) =>
                        setSiteData({
                          ...siteData,
                          hero: { ...siteData.hero, titleLine1: e.target.value },
                        })
                      }
                      className="w-full px-3.5 py-2.5 rounded-xl bg-[#071429] border border-white/15 text-sm text-white"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-white/80 mb-1">
                      Título Principal — Linha 2 (Destaque Pôr do Sol)
                    </label>
                    <input
                      type="text"
                      value={siteData.hero?.titleLine2 || ''}
                      onChange={(e) =>
                        setSiteData({
                          ...siteData,
                          hero: { ...siteData.hero, titleLine2: e.target.value },
                        })
                      }
                      className="w-full px-3.5 py-2.5 rounded-xl bg-[#071429] border border-white/15 text-sm text-white"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-bold text-white/80 mb-1">
                    Descrição Principal do Hero
                  </label>
                  <textarea
                    rows={3}
                    value={siteData.hero?.description || ''}
                    onChange={(e) =>
                      setSiteData({
                        ...siteData,
                        hero: { ...siteData.hero, description: e.target.value },
                      })
                    }
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#071429] border border-white/15 text-sm text-white"
                  />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-white/80 mb-1">
                      Botão Principal (Guarda/Diária)
                    </label>
                    <input
                      type="text"
                      value={siteData.hero?.ctaText || ''}
                      onChange={(e) =>
                        setSiteData({
                          ...siteData,
                          hero: { ...siteData.hero, ctaText: e.target.value },
                        })
                      }
                      className="w-full px-3.5 py-2.5 rounded-xl bg-[#071429] border border-white/15 text-sm text-white"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-white/80 mb-1">
                      Botão Secundário (Eventos)
                    </label>
                    <input
                      type="text"
                      value={siteData.hero?.secondaryCtaText || ''}
                      onChange={(e) =>
                        setSiteData({
                          ...siteData,
                          hero: { ...siteData.hero, secondaryCtaText: e.target.value },
                        })
                      }
                      className="w-full px-3.5 py-2.5 rounded-xl bg-[#071429] border border-white/15 text-sm text-white"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-bold text-white/80 mb-1">
                    Imagem de Fundo do Hero (URL ou Upload)
                  </label>
                  <div className="flex flex-wrap items-center gap-3">
                    <input
                      type="text"
                      value={siteData.hero?.bgImage || ''}
                      onChange={(e) =>
                        setSiteData({
                          ...siteData,
                          hero: { ...siteData.hero, bgImage: e.target.value },
                        })
                      }
                      className="flex-1 px-3.5 py-2.5 rounded-xl bg-[#071429] border border-white/15 text-sm text-white"
                    />
                    <label className="px-4 py-2.5 rounded-xl bg-[#00A6DF] text-white text-xs font-bold cursor-pointer">
                      Enviar Foto do Computador
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={(e) =>
                          handleImageFileUpload(e.target.files?.[0], (dataUrl) =>
                            setSiteData({
                              ...siteData,
                              hero: { ...siteData.hero, bgImage: dataUrl },
                            })
                          )
                        }
                      />
                    </label>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* 2. PASSEIOS, OFICINA & LOJA */}
          {activeSection === 'services' && (
            <div className="space-y-6">
              <div className="flex items-center justify-between border-b border-white/10 pb-3">
                <h2 className="text-xl font-extrabold text-[#FFDD00]">
                  2. Vitrine Comercial (Passeio, Eventos, Oficina & Loja)
                </h2>
                <button
                  type="button"
                  onClick={() =>
                    setSiteData({
                      ...siteData,
                      servicesShowcase: {
                        ...siteData.servicesShowcase,
                        items: [
                          ...(siteData.servicesShowcase?.items || []),
                          {
                            id: 'srv-' + Date.now(),
                            badge: 'NOVO SERVIÇO',
                            title: 'Novo Serviço Marina',
                            desc: 'Descrição comercial do serviço.',
                            img: '/images/galeria/foto-25.jpg',
                            ctaText: 'Consultar no WhatsApp',
                            whatsappMsg: 'Olá! Gostaria de saber mais sobre este serviço.',
                          },
                        ],
                      },
                    })
                  }
                  className="px-4 py-2 rounded-full bg-[#FFDD00] text-[#0B1F3F] text-xs font-extrabold cursor-pointer"
                >
                  + Adicionar Card na Vitrine
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-white/80 mb-1">Subtítulo da Vitrine</label>
                  <input
                    type="text"
                    value={siteData.servicesShowcase?.subtitleTop || ''}
                    onChange={(e) =>
                      setSiteData({
                        ...siteData,
                        servicesShowcase: {
                          ...siteData.servicesShowcase,
                          subtitleTop: e.target.value,
                        },
                      })
                    }
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#071429] border border-white/15 text-sm text-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-white/80 mb-1">Título da Vitrine</label>
                  <input
                    type="text"
                    value={siteData.servicesShowcase?.titleMain || ''}
                    onChange={(e) =>
                      setSiteData({
                        ...siteData,
                        servicesShowcase: {
                          ...siteData.servicesShowcase,
                          titleMain: e.target.value,
                        },
                      })
                    }
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#071429] border border-white/15 text-sm text-white"
                  />
                </div>
              </div>

              <div className="space-y-4">
                {(siteData.servicesShowcase?.items || []).map((srv, idx) => (
                  <div
                    key={srv.id || idx}
                    className="p-4 rounded-2xl bg-[#071429] border border-white/10 space-y-3"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-[#FFDD00]">
                        Card #{idx + 1}: {srv.title}
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          const next = siteData.servicesShowcase.items.filter((_, i) => i !== idx)
                          setSiteData({
                            ...siteData,
                            servicesShowcase: { ...siteData.servicesShowcase, items: next },
                          })
                        }}
                        className="text-xs text-red-400 hover:underline cursor-pointer"
                      >
                        Remover
                      </button>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      <input
                        type="text"
                        value={srv.badge}
                        onChange={(e) => {
                          const next = [...siteData.servicesShowcase.items]
                          next[idx] = { ...next[idx], badge: e.target.value }
                          setSiteData({
                            ...siteData,
                            servicesShowcase: { ...siteData.servicesShowcase, items: next },
                          })
                        }}
                        className="px-3 py-2 rounded-xl bg-[#0B1F3F] border border-white/15 text-xs text-white"
                        placeholder="Selo (ex: PASSEIO NO GUAÍBA)"
                      />
                      <input
                        type="text"
                        value={srv.title}
                        onChange={(e) => {
                          const next = [...siteData.servicesShowcase.items]
                          next[idx] = { ...next[idx], title: e.target.value }
                          setSiteData({
                            ...siteData,
                            servicesShowcase: { ...siteData.servicesShowcase, items: next },
                          })
                        }}
                        className="px-3 py-2 rounded-xl bg-[#0B1F3F] border border-white/15 text-xs text-white"
                        placeholder="Título"
                      />
                      <input
                        type="text"
                        value={srv.ctaText}
                        onChange={(e) => {
                          const next = [...siteData.servicesShowcase.items]
                          next[idx] = { ...next[idx], ctaText: e.target.value }
                          setSiteData({
                            ...siteData,
                            servicesShowcase: { ...siteData.servicesShowcase, items: next },
                          })
                        }}
                        className="px-3 py-2 rounded-xl bg-[#0B1F3F] border border-white/15 text-xs text-white"
                        placeholder="Texto do Botão"
                      />
                    </div>
                    <textarea
                      rows={2}
                      value={srv.desc}
                      onChange={(e) => {
                        const next = [...siteData.servicesShowcase.items]
                        next[idx] = { ...next[idx], desc: e.target.value }
                        setSiteData({
                          ...siteData,
                          servicesShowcase: { ...siteData.servicesShowcase, items: next },
                        })
                      }}
                      className="w-full px-3 py-2 rounded-xl bg-[#0B1F3F] border border-white/15 text-xs text-white"
                      placeholder="Descrição comercial"
                    />
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div className="flex gap-2">
                        <input
                          type="text"
                          value={srv.img || ''}
                          onChange={(e) => {
                            const next = [...siteData.servicesShowcase.items]
                            next[idx] = { ...next[idx], img: e.target.value }
                            setSiteData({
                              ...siteData,
                              servicesShowcase: { ...siteData.servicesShowcase, items: next },
                            })
                          }}
                          className="flex-1 px-3 py-2 rounded-xl bg-[#0B1F3F] border border-white/15 text-xs text-white"
                          placeholder="URL da Foto"
                        />
                        <label className="px-3 py-2 rounded-xl bg-[#00A6DF] text-white text-xs font-bold cursor-pointer shrink-0">
                          Foto
                          <input
                            type="file"
                            accept="image/*"
                            className="hidden"
                            onChange={(e) =>
                              handleImageFileUpload(e.target.files?.[0], (dataUrl) => {
                                const next = [...siteData.servicesShowcase.items]
                                next[idx] = { ...next[idx], img: dataUrl }
                                setSiteData({
                                  ...siteData,
                                  servicesShowcase: { ...siteData.servicesShowcase, items: next },
                                })
                              })
                            }
                          />
                        </label>
                      </div>
                      <input
                        type="text"
                        value={srv.whatsappMsg || ''}
                        onChange={(e) => {
                          const next = [...siteData.servicesShowcase.items]
                          next[idx] = { ...next[idx], whatsappMsg: e.target.value }
                          setSiteData({
                            ...siteData,
                            servicesShowcase: { ...siteData.servicesShowcase, items: next },
                          })
                        }}
                        className="px-3 py-2 rounded-xl bg-[#0B1F3F] border border-white/15 text-xs text-white"
                        placeholder="Mensagem pré-preenchida no WhatsApp"
                      />
                    </div>
                  </div>
                ))}
              </div>

              {/* Oficina Náutica */}
              <div className="p-4 rounded-2xl bg-[#071429] border border-[#00A6DF]/30 space-y-3">
                <h3 className="text-sm font-extrabold text-[#00A6DF]">
                  Oficina Náutica (Manutenção de Barcos)
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <input
                    type="text"
                    value={siteData.workshopAndStoreSection?.workshop?.badge || ''}
                    onChange={(e) =>
                      setSiteData({
                        ...siteData,
                        workshopAndStoreSection: {
                          ...siteData.workshopAndStoreSection,
                          workshop: {
                            ...siteData.workshopAndStoreSection?.workshop,
                            badge: e.target.value,
                          },
                        },
                      })
                    }
                    className="px-3 py-2 rounded-xl bg-[#0B1F3F] border border-white/15 text-xs text-white"
                    placeholder="Selo (OFICINA NÁUTICA)"
                  />
                  <input
                    type="text"
                    value={siteData.workshopAndStoreSection?.workshop?.title || ''}
                    onChange={(e) =>
                      setSiteData({
                        ...siteData,
                        workshopAndStoreSection: {
                          ...siteData.workshopAndStoreSection,
                          workshop: {
                            ...siteData.workshopAndStoreSection?.workshop,
                            title: e.target.value,
                          },
                        },
                      })
                    }
                    className="px-3 py-2 rounded-xl bg-[#0B1F3F] border border-white/15 text-xs text-white"
                    placeholder="Título"
                  />
                  <input
                    type="text"
                    value={siteData.workshopAndStoreSection?.workshop?.ctaText || ''}
                    onChange={(e) =>
                      setSiteData({
                        ...siteData,
                        workshopAndStoreSection: {
                          ...siteData.workshopAndStoreSection,
                          workshop: {
                            ...siteData.workshopAndStoreSection?.workshop,
                            ctaText: e.target.value,
                          },
                        },
                      })
                    }
                    className="px-3 py-2 rounded-xl bg-[#0B1F3F] border border-white/15 text-xs text-white"
                    placeholder="Texto do Botão"
                  />
                </div>
                <textarea
                  rows={2}
                  value={siteData.workshopAndStoreSection?.workshop?.desc || ''}
                  onChange={(e) =>
                    setSiteData({
                      ...siteData,
                      workshopAndStoreSection: {
                        ...siteData.workshopAndStoreSection,
                        workshop: {
                          ...siteData.workshopAndStoreSection?.workshop,
                          desc: e.target.value,
                        },
                      },
                    })
                  }
                  className="w-full px-3 py-2 rounded-xl bg-[#0B1F3F] border border-white/15 text-xs text-white"
                  placeholder="Descrição da Oficina"
                />
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={siteData.workshopAndStoreSection?.workshop?.img || ''}
                    onChange={(e) =>
                      setSiteData({
                        ...siteData,
                        workshopAndStoreSection: {
                          ...siteData.workshopAndStoreSection,
                          workshop: {
                            ...siteData.workshopAndStoreSection?.workshop,
                            img: e.target.value,
                          },
                        },
                      })
                    }
                    className="flex-1 px-3 py-2 rounded-xl bg-[#0B1F3F] border border-white/15 text-xs text-white"
                    placeholder="Foto da Oficina"
                  />
                  <label className="px-3 py-2 rounded-xl bg-[#00A6DF] text-white text-xs font-bold cursor-pointer shrink-0">
                    Upload Foto
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) =>
                        handleImageFileUpload(e.target.files?.[0], (dataUrl) =>
                          setSiteData({
                            ...siteData,
                            workshopAndStoreSection: {
                              ...siteData.workshopAndStoreSection,
                              workshop: {
                                ...siteData.workshopAndStoreSection?.workshop,
                                img: dataUrl,
                              },
                            },
                          })
                        )
                      }
                    />
                  </label>
                </div>
              </div>

              {/* Loja Náutica (Foto + Categorias + Itens) */}
              <div className="p-4 rounded-2xl bg-[#071429] border border-[#00A6DF]/30 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="text-sm font-extrabold text-[#00A6DF]">
                    Loja Náutica — Foto, Categorias e Produtos
                  </h3>
                  <button
                    type="button"
                    onClick={() =>
                      setSiteData({
                        ...siteData,
                        workshopAndStoreSection: {
                          ...siteData.workshopAndStoreSection,
                          store: {
                            ...siteData.workshopAndStoreSection?.store,
                            categories: [
                              ...(siteData.workshopAndStoreSection?.store?.categories || []),
                              { name: 'Nova Categoria', items: ['Novo Produto'] },
                            ],
                          },
                        },
                      })
                    }
                    className="px-3 py-1.5 rounded-full bg-[#FFDD00] text-[#0B1F3F] text-xs font-extrabold cursor-pointer"
                  >
                    + Adicionar Categoria
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={siteData.workshopAndStoreSection?.store?.img || ''}
                      onChange={(e) =>
                        setSiteData({
                          ...siteData,
                          workshopAndStoreSection: {
                            ...siteData.workshopAndStoreSection,
                            store: {
                              ...siteData.workshopAndStoreSection?.store,
                              img: e.target.value,
                            },
                          },
                        })
                      }
                      className="flex-1 px-3 py-2 rounded-xl bg-[#0B1F3F] border border-white/15 text-xs text-white"
                      placeholder="Foto da Loja"
                    />
                    <label className="px-3 py-2 rounded-xl bg-[#00A6DF] text-white text-xs font-bold cursor-pointer shrink-0">
                      Upload Foto
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={(e) =>
                          handleImageFileUpload(e.target.files?.[0], (dataUrl) =>
                            setSiteData({
                              ...siteData,
                              workshopAndStoreSection: {
                                ...siteData.workshopAndStoreSection,
                                store: {
                                  ...siteData.workshopAndStoreSection?.store,
                                  img: dataUrl,
                                },
                              },
                            })
                          )
                        }
                      />
                    </label>
                  </div>
                  <input
                    type="text"
                    value={siteData.workshopAndStoreSection?.store?.ctaText || ''}
                    onChange={(e) =>
                      setSiteData({
                        ...siteData,
                        workshopAndStoreSection: {
                          ...siteData.workshopAndStoreSection,
                          store: {
                            ...siteData.workshopAndStoreSection?.store,
                            ctaText: e.target.value,
                          },
                        },
                      })
                    }
                    className="px-3 py-2 rounded-xl bg-[#0B1F3F] border border-white/15 text-xs text-white"
                    placeholder="Texto do Botão da Loja"
                  />
                </div>

                <textarea
                  rows={2}
                  value={siteData.workshopAndStoreSection?.store?.desc || ''}
                  onChange={(e) =>
                    setSiteData({
                      ...siteData,
                      workshopAndStoreSection: {
                        ...siteData.workshopAndStoreSection,
                        store: {
                          ...siteData.workshopAndStoreSection?.store,
                          desc: e.target.value,
                        },
                      },
                    })
                  }
                  className="w-full px-3 py-2 rounded-xl bg-[#0B1F3F] border border-white/15 text-xs text-white"
                  placeholder="Descrição da Loja Náutica"
                />

                <div className="space-y-3">
                  {(siteData.workshopAndStoreSection?.store?.categories || []).map((cat, cIdx) => (
                    <div
                      key={cIdx}
                      className="p-3.5 rounded-xl bg-[#0B1F3F] border border-white/10 space-y-2"
                    >
                      <div className="flex items-center gap-2">
                        <input
                          type="text"
                          value={cat.name}
                          onChange={(e) => {
                            const next = [...siteData.workshopAndStoreSection.store.categories]
                            next[cIdx] = { ...next[cIdx], name: e.target.value }
                            setSiteData({
                              ...siteData,
                              workshopAndStoreSection: {
                                ...siteData.workshopAndStoreSection,
                                store: {
                                  ...siteData.workshopAndStoreSection.store,
                                  categories: next,
                                },
                              },
                            })
                          }}
                          className="flex-1 px-3 py-1.5 rounded-lg bg-[#071429] border border-white/15 text-xs font-bold text-[#FFDD00]"
                          placeholder="Nome da Categoria"
                        />
                        <button
                          type="button"
                          onClick={() => {
                            const next = siteData.workshopAndStoreSection.store.categories.filter(
                              (_, i) => i !== cIdx
                            )
                            setSiteData({
                              ...siteData,
                              workshopAndStoreSection: {
                                ...siteData.workshopAndStoreSection,
                                store: {
                                  ...siteData.workshopAndStoreSection.store,
                                  categories: next,
                                },
                              },
                            })
                          }}
                          className="px-2.5 py-1.5 rounded-lg bg-red-500/20 text-red-300 text-xs cursor-pointer"
                        >
                          Remover
                        </button>
                      </div>
                      <textarea
                        rows={3}
                        value={(cat.items || []).join('\n')}
                        onChange={(e) => {
                          const next = [...siteData.workshopAndStoreSection.store.categories]
                          next[cIdx] = {
                            ...next[cIdx],
                            items: e.target.value.split('\n'),
                          }
                          setSiteData({
                            ...siteData,
                            workshopAndStoreSection: {
                              ...siteData.workshopAndStoreSection,
                              store: {
                                ...siteData.workshopAndStoreSection.store,
                                categories: next,
                              },
                            },
                          })
                        }}
                        className="w-full px-3 py-2 rounded-lg bg-[#071429] border border-white/15 text-xs text-white"
                        placeholder="1 produto por linha"
                      />
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* SOBRE A MARINA */}
          {activeSection === 'about' && (
            <div className="space-y-6">
              <div className="flex items-center justify-between border-b border-white/10 pb-3">
                <h2 className="text-xl font-extrabold text-[#FFDD00]">
                  2. Sobre a Marina Refúgio & Bento Cards
                </h2>
                <button
                  type="button"
                  onClick={() =>
                    setSiteData({
                      ...siteData,
                      about: {
                        ...siteData.about,
                        cards: [
                          ...(siteData.about?.cards || []),
                          {
                            img: '/images/galeria/foto-01.jpg',
                            pos: 'object-center',
                            colClass: 'lg:w-[31.5%] min-h-[300px]',
                            title: 'Novo Diferencial da Marina',
                            desc: 'Descrição do diferencial.',
                          },
                        ],
                      },
                    })
                  }
                  className="px-4 py-2 rounded-full bg-[#FFDD00] text-[#0B1F3F] text-xs font-extrabold cursor-pointer"
                >
                  + Adicionar Card
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-white/80 mb-1">Subtítulo</label>
                  <input
                    type="text"
                    value={siteData.about?.subtitleTop || ''}
                    onChange={(e) =>
                      setSiteData({
                        ...siteData,
                        about: { ...siteData.about, subtitleTop: e.target.value },
                      })
                    }
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#071429] border border-white/15 text-sm text-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-white/80 mb-1">Título</label>
                  <input
                    type="text"
                    value={siteData.about?.titleMain || ''}
                    onChange={(e) =>
                      setSiteData({
                        ...siteData,
                        about: { ...siteData.about, titleMain: e.target.value },
                      })
                    }
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#071429] border border-white/15 text-sm text-white"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-bold text-white/80 mb-1">Descrição</label>
                <textarea
                  rows={2}
                  value={siteData.about?.description || ''}
                  onChange={(e) =>
                    setSiteData({
                      ...siteData,
                      about: { ...siteData.about, description: e.target.value },
                    })
                  }
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#071429] border border-white/15 text-sm text-white"
                />
              </div>

              <div className="space-y-4">
                {(siteData.about?.cards || []).map((card, idx) => (
                  <div
                    key={idx}
                    className="p-4 rounded-2xl bg-[#071429] border border-white/10 space-y-3"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-[#FFDD00]">Card #{idx + 1}</span>
                      <button
                        type="button"
                        onClick={() => {
                          const next = siteData.about.cards.filter((_, i) => i !== idx)
                          setSiteData({
                            ...siteData,
                            about: { ...siteData.about, cards: next },
                          })
                        }}
                        className="text-xs text-red-400 hover:underline cursor-pointer"
                      >
                        Remover Card
                      </button>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <input
                        type="text"
                        value={card.title}
                        onChange={(e) => {
                          const next = [...siteData.about.cards]
                          next[idx] = { ...next[idx], title: e.target.value }
                          setSiteData({
                            ...siteData,
                            about: { ...siteData.about, cards: next },
                          })
                        }}
                        className="px-3 py-2 rounded-xl bg-[#0B1F3F] border border-white/15 text-xs text-white"
                        placeholder="Título do Card"
                      />
                      <div className="flex gap-2">
                        <input
                          type="text"
                          value={card.img}
                          onChange={(e) => {
                            const next = [...siteData.about.cards]
                            next[idx] = { ...next[idx], img: e.target.value }
                            setSiteData({
                              ...siteData,
                              about: { ...siteData.about, cards: next },
                            })
                          }}
                          className="flex-1 px-3 py-2 rounded-xl bg-[#0B1F3F] border border-white/15 text-xs text-white"
                          placeholder="URL da Foto"
                        />
                        <label className="px-3 py-2 rounded-xl bg-[#00A6DF] text-white text-xs font-bold cursor-pointer shrink-0">
                          Upload
                          <input
                            type="file"
                            accept="image/*"
                            className="hidden"
                            onChange={(e) =>
                              handleImageFileUpload(e.target.files?.[0], (dataUrl) => {
                                const next = [...siteData.about.cards]
                                next[idx] = { ...next[idx], img: dataUrl }
                                setSiteData({
                                  ...siteData,
                                  about: { ...siteData.about, cards: next },
                                })
                              })
                            }
                          />
                        </label>
                      </div>
                    </div>
                    <textarea
                      rows={2}
                      value={card.desc}
                      onChange={(e) => {
                        const next = [...siteData.about.cards]
                        next[idx] = { ...next[idx], desc: e.target.value }
                        setSiteData({
                          ...siteData,
                          about: { ...siteData.about, cards: next },
                        })
                      }}
                      className="w-full px-3 py-2 rounded-xl bg-[#0B1F3F] border border-white/15 text-xs text-white"
                    />
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* 3. GUARDA NÁUTICA */}
          {activeSection === 'nautical' && (
            <div className="space-y-6">
              <h2 className="text-xl font-extrabold text-[#FFDD00] border-b border-white/10 pb-3">
                3. Guarda Náutica & Apoio (Lanchas, Jet Skis e Motorhomes)
              </h2>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-white/80 mb-1">Subtítulo</label>
                  <input
                    type="text"
                    value={siteData.nauticalSection?.subtitleTop || ''}
                    onChange={(e) =>
                      setSiteData({
                        ...siteData,
                        nauticalSection: {
                          ...siteData.nauticalSection,
                          subtitleTop: e.target.value,
                        },
                      })
                    }
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#071429] border border-white/15 text-sm text-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-white/80 mb-1">Título</label>
                  <input
                    type="text"
                    value={siteData.nauticalSection?.titleMain || ''}
                    onChange={(e) =>
                      setSiteData({
                        ...siteData,
                        nauticalSection: {
                          ...siteData.nauticalSection,
                          titleMain: e.target.value,
                        },
                      })
                    }
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#071429] border border-white/15 text-sm text-white"
                  />
                </div>
              </div>

              <div className="p-4 rounded-2xl bg-[#071429] border border-white/10 space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-bold text-[#00A6DF]">
                    Itens da Estrutura Náutica
                  </h3>
                  <button
                    type="button"
                    onClick={() =>
                      setSiteData({
                        ...siteData,
                        nauticalSection: {
                          ...siteData.nauticalSection,
                          items: [
                            ...(siteData.nauticalSection?.items || []),
                            'Novo Serviço Náutico',
                          ],
                        },
                      })
                    }
                    className="px-3 py-1.5 rounded-full bg-[#FFDD00] text-[#0B1F3F] text-xs font-bold cursor-pointer"
                  >
                    + Adicionar Serviço
                  </button>
                </div>
                {(siteData.nauticalSection?.items || []).map((it, idx) => (
                  <div key={idx} className="flex items-center gap-2">
                    <input
                      type="text"
                      value={it}
                      onChange={(e) => {
                        const next = [...siteData.nauticalSection.items]
                        next[idx] = e.target.value
                        setSiteData({
                          ...siteData,
                          nauticalSection: { ...siteData.nauticalSection, items: next },
                        })
                      }}
                      className="flex-1 px-3 py-2 rounded-xl bg-[#0B1F3F] border border-white/15 text-xs text-white"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        const next = siteData.nauticalSection.items.filter((_, i) => i !== idx)
                        setSiteData({
                          ...siteData,
                          nauticalSection: { ...siteData.nauticalSection, items: next },
                        })
                      }}
                      className="px-3 py-2 rounded-xl bg-red-500/20 text-red-300 text-xs cursor-pointer"
                    >
                      Excluir
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* 4. ESPAÇO EVENTOS */}
          {activeSection === 'events' && (
            <div className="space-y-6">
              <div className="flex items-center justify-between border-b border-white/10 pb-3">
                <h2 className="text-xl font-extrabold text-[#FFDD00]">
                  4. Locação de Espaço para Eventos (30%)
                </h2>
                <button
                  type="button"
                  onClick={() =>
                    setSiteData({
                      ...siteData,
                      eventsSection: {
                        ...siteData.eventsSection,
                        items: [
                          ...(siteData.eventsSection?.items || []),
                          {
                            title: 'Novo Formato de Evento',
                            tag: 'De frente para o Guaíba',
                            img: '/images/galeria/foto-35.jpg',
                            desc: 'Descrição do formato de evento.',
                          },
                        ],
                      },
                    })
                  }
                  className="px-4 py-2 rounded-full bg-[#FFDD00] text-[#0B1F3F] text-xs font-extrabold cursor-pointer"
                >
                  + Adicionar Tipo de Evento
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-white/80 mb-1">Subtítulo</label>
                  <input
                    type="text"
                    value={siteData.eventsSection?.subtitleTop || ''}
                    onChange={(e) =>
                      setSiteData({
                        ...siteData,
                        eventsSection: {
                          ...siteData.eventsSection,
                          subtitleTop: e.target.value,
                        },
                      })
                    }
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#071429] border border-white/15 text-sm text-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-white/80 mb-1">Título</label>
                  <input
                    type="text"
                    value={siteData.eventsSection?.titleMain || ''}
                    onChange={(e) =>
                      setSiteData({
                        ...siteData,
                        eventsSection: {
                          ...siteData.eventsSection,
                          titleMain: e.target.value,
                        },
                      })
                    }
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#071429] border border-white/15 text-sm text-white"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-white/80 mb-1">
                  Aviso de Escopo (Área Externa + Estacionamento + Banheiros)
                </label>
                <textarea
                  rows={2}
                  value={siteData.eventsSection?.scopeNote || ''}
                  onChange={(e) =>
                    setSiteData({
                      ...siteData,
                      eventsSection: {
                        ...siteData.eventsSection,
                        scopeNote: e.target.value,
                      },
                    })
                  }
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#071429] border border-white/15 text-sm text-white"
                />
              </div>

              <div className="space-y-4">
                {(siteData.eventsSection?.items || []).map((ev, idx) => (
                  <div
                    key={idx}
                    className="p-4 rounded-2xl bg-[#071429] border border-white/10 space-y-3"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-[#FFDD00]">
                        Evento #{idx + 1}: {ev.title}
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          const next = siteData.eventsSection.items.filter((_, i) => i !== idx)
                          setSiteData({
                            ...siteData,
                            eventsSection: { ...siteData.eventsSection, items: next },
                          })
                        }}
                        className="text-xs text-red-400 hover:underline cursor-pointer"
                      >
                        Remover
                      </button>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      <input
                        type="text"
                        value={ev.title}
                        onChange={(e) => {
                          const next = [...siteData.eventsSection.items]
                          next[idx] = { ...next[idx], title: e.target.value }
                          setSiteData({
                            ...siteData,
                            eventsSection: { ...siteData.eventsSection, items: next },
                          })
                        }}
                        className="px-3 py-2 rounded-xl bg-[#0B1F3F] border border-white/15 text-xs text-white"
                        placeholder="Título"
                      />
                      <input
                        type="text"
                        value={ev.tag}
                        onChange={(e) => {
                          const next = [...siteData.eventsSection.items]
                          next[idx] = { ...next[idx], tag: e.target.value }
                          setSiteData({
                            ...siteData,
                            eventsSection: { ...siteData.eventsSection, items: next },
                          })
                        }}
                        className="px-3 py-2 rounded-xl bg-[#0B1F3F] border border-white/15 text-xs text-white"
                        placeholder="Selo / Tag"
                      />
                      <input
                        type="text"
                        value={ev.img}
                        onChange={(e) => {
                          const next = [...siteData.eventsSection.items]
                          next[idx] = { ...next[idx], img: e.target.value }
                          setSiteData({
                            ...siteData,
                            eventsSection: { ...siteData.eventsSection, items: next },
                          })
                        }}
                        className="px-3 py-2 rounded-xl bg-[#0B1F3F] border border-white/15 text-xs text-white"
                        placeholder="URL da Imagem"
                      />
                    </div>
                    <textarea
                      rows={2}
                      value={ev.desc}
                      onChange={(e) => {
                        const next = [...siteData.eventsSection.items]
                        next[idx] = { ...next[idx], desc: e.target.value }
                        setSiteData({
                          ...siteData,
                          eventsSection: { ...siteData.eventsSection, items: next },
                        })
                      }}
                      className="w-full px-3 py-2 rounded-xl bg-[#0B1F3F] border border-white/15 text-xs text-white"
                    />
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* 5. PLANOS & MODALIDADES */}
          {activeSection === 'plans' && (
            <div className="space-y-6">
              <div className="flex items-center justify-between border-b border-white/10 pb-3">
                <h2 className="text-xl font-extrabold text-[#FFDD00]">
                  5. Planos & Modalidades (Mensalista, Diarista, Day Use, Eventos)
                </h2>
                <button
                  type="button"
                  onClick={() =>
                    setSiteData({
                      ...siteData,
                      plansSection: {
                        ...siteData.plansSection,
                        plansList: [
                          ...(siteData.plansSection?.plansList || []),
                          {
                            id: 'plano-' + Date.now(),
                            label: 'Nova Modalidade',
                            title: 'Novo Plano Marina',
                            subtitle: 'a partir de',
                            price: 'Sob Consulta',
                            note: 'consulte pelo WhatsApp',
                            features: ['ACESSO À ESTRUTURA COMPLETA DA MARINA'],
                          },
                        ],
                      },
                    })
                  }
                  className="px-4 py-2 rounded-full bg-[#FFDD00] text-[#0B1F3F] text-xs font-extrabold cursor-pointer"
                >
                  + Adicionar Modalidade
                </button>
              </div>

              <div className="space-y-4">
                {(siteData.plansSection?.plansList || []).map((plan, idx) => (
                  <div
                    key={plan.id || idx}
                    className="p-4 rounded-2xl bg-[#071429] border border-white/10 space-y-3"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-[#FFDD00]">
                        Modalidade #{idx + 1}: {plan.label}
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          const next = siteData.plansSection.plansList.filter((_, i) => i !== idx)
                          setSiteData({
                            ...siteData,
                            plansSection: { ...siteData.plansSection, plansList: next },
                          })
                        }}
                        className="text-xs text-red-400 hover:underline cursor-pointer"
                      >
                        Excluir Modalidade
                      </button>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                      <input
                        type="text"
                        value={plan.label}
                        onChange={(e) => {
                          const next = [...siteData.plansSection.plansList]
                          next[idx] = { ...next[idx], label: e.target.value }
                          setSiteData({
                            ...siteData,
                            plansSection: { ...siteData.plansSection, plansList: next },
                          })
                        }}
                        className="px-3 py-2 rounded-xl bg-[#0B1F3F] border border-white/15 text-xs text-white"
                        placeholder="Nome da Aba"
                      />
                      <input
                        type="text"
                        value={plan.title}
                        onChange={(e) => {
                          const next = [...siteData.plansSection.plansList]
                          next[idx] = { ...next[idx], title: e.target.value }
                          setSiteData({
                            ...siteData,
                            plansSection: { ...siteData.plansSection, plansList: next },
                          })
                        }}
                        className="px-3 py-2 rounded-xl bg-[#0B1F3F] border border-white/15 text-xs text-white"
                        placeholder="Título do Plano"
                      />
                      <input
                        type="text"
                        value={plan.price}
                        onChange={(e) => {
                          const next = [...siteData.plansSection.plansList]
                          next[idx] = { ...next[idx], price: e.target.value }
                          setSiteData({
                            ...siteData,
                            plansSection: { ...siteData.plansSection, plansList: next },
                          })
                        }}
                        className="px-3 py-2 rounded-xl bg-[#0B1F3F] border border-white/15 text-xs text-white"
                        placeholder="Valor ou Sob Consulta"
                      />
                      <input
                        type="text"
                        value={plan.note}
                        onChange={(e) => {
                          const next = [...siteData.plansSection.plansList]
                          next[idx] = { ...next[idx], note: e.target.value }
                          setSiteData({
                            ...siteData,
                            plansSection: { ...siteData.plansSection, plansList: next },
                          })
                        }}
                        className="px-3 py-2 rounded-xl bg-[#0B1F3F] border border-white/15 text-xs text-white"
                        placeholder="Observação"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] text-white/60 mb-1">
                        Itens Inclusos (1 por linha)
                      </label>
                      <textarea
                        rows={4}
                        value={(plan.features || []).join('\n')}
                        onChange={(e) => {
                          const next = [...siteData.plansSection.plansList]
                          next[idx] = {
                            ...next[idx],
                            features: e.target.value.split('\n'),
                          }
                          setSiteData({
                            ...siteData,
                            plansSection: { ...siteData.plansSection, plansList: next },
                          })
                        }}
                        className="w-full px-3 py-2 rounded-xl bg-[#0B1F3F] border border-white/15 text-xs text-white"
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* 6. ABA FOTOS (/fotos) */}
          {activeSection === 'photos' && (
            <div className="space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-3">
                <div>
                  <h2 className="text-xl font-extrabold text-[#FFDD00]">
                    6. Galeria de Fotos Exclusiva (/fotos)
                  </h2>
                  <p className="text-xs text-white/70">
                    Gerencie as {siteData.photosSection?.items?.length || 0} fotos da galeria e quantas aparecem na página inicial.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    setSiteData({
                      ...siteData,
                      photosSection: {
                        ...siteData.photosSection,
                        items: [
                          {
                            id: 'foto-' + Date.now(),
                            src: '/images/galeria/foto-01.jpg',
                            title: 'Nova Foto da Marina Refúgio',
                            category: 'Natureza & Convivência',
                            desc: 'Legenda da foto.',
                          },
                          ...(siteData.photosSection?.items || []),
                        ],
                      },
                    })
                  }
                  className="px-4 py-2 rounded-full bg-[#FFDD00] text-[#0B1F3F] text-xs font-extrabold cursor-pointer"
                >
                  + Adicionar Nova Foto
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-bold text-white/80 mb-1">
                    Título na Home
                  </label>
                  <input
                    type="text"
                    value={siteData.photosSection?.titleMain || ''}
                    onChange={(e) =>
                      setSiteData({
                        ...siteData,
                        photosSection: {
                          ...siteData.photosSection,
                          titleMain: e.target.value,
                        },
                      })
                    }
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#071429] border border-white/15 text-xs text-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-white/80 mb-1">
                    Qtd. Fotos na Home (Preview)
                  </label>
                  <input
                    type="number"
                    value={siteData.photosSection?.homePreviewCount || 8}
                    onChange={(e) =>
                      setSiteData({
                        ...siteData,
                        photosSection: {
                          ...siteData.photosSection,
                          homePreviewCount: Number(e.target.value) || 8,
                        },
                      })
                    }
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#071429] border border-white/15 text-xs text-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-white/80 mb-1">
                    Texto do Botão para Abrir /fotos
                  </label>
                  <input
                    type="text"
                    value={siteData.photosSection?.homeButtonText || ''}
                    onChange={(e) =>
                      setSiteData({
                        ...siteData,
                        photosSection: {
                          ...siteData.photosSection,
                          homeButtonText: e.target.value,
                        },
                      })
                    }
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#071429] border border-white/15 text-xs text-white"
                  />
                </div>
              </div>

              <div className="space-y-3 max-h-[540px] overflow-y-auto pr-2">
                {(siteData.photosSection?.items || []).map((photo, idx) => (
                  <div
                    key={photo.id || idx}
                    className="p-3.5 rounded-2xl bg-[#071429] border border-white/10 flex flex-col sm:flex-row items-start sm:items-center gap-3"
                  >
                    <img
                      src={photo.src}
                      alt={photo.title}
                      className="w-20 h-16 rounded-xl object-cover shrink-0 border border-white/15"
                    />
                    <div className="flex-1 grid grid-cols-1 sm:grid-cols-3 gap-2 w-full">
                      <input
                        type="text"
                        value={photo.title}
                        onChange={(e) => {
                          const next = [...siteData.photosSection.items]
                          next[idx] = { ...next[idx], title: e.target.value }
                          setSiteData({
                            ...siteData,
                            photosSection: { ...siteData.photosSection, items: next },
                          })
                        }}
                        className="px-3 py-1.5 rounded-lg bg-[#0B1F3F] border border-white/15 text-xs text-white"
                        placeholder="Título"
                      />
                      <input
                        type="text"
                        value={photo.category}
                        onChange={(e) => {
                          const next = [...siteData.photosSection.items]
                          next[idx] = { ...next[idx], category: e.target.value }
                          setSiteData({
                            ...siteData,
                            photosSection: { ...siteData.photosSection, items: next },
                          })
                        }}
                        className="px-3 py-1.5 rounded-lg bg-[#0B1F3F] border border-white/15 text-xs text-white"
                        placeholder="Categoria"
                      />
                      <div className="flex items-center gap-1.5">
                        <input
                          type="text"
                          value={photo.src}
                          onChange={(e) => {
                            const next = [...siteData.photosSection.items]
                            next[idx] = { ...next[idx], src: e.target.value }
                            setSiteData({
                              ...siteData,
                              photosSection: { ...siteData.photosSection, items: next },
                            })
                          }}
                          className="flex-1 px-2.5 py-1.5 rounded-lg bg-[#0B1F3F] border border-white/15 text-xs text-white"
                        />
                        <label className="px-2.5 py-1.5 rounded-lg bg-[#00A6DF] text-white text-[11px] font-bold cursor-pointer">
                          Foto
                          <input
                            type="file"
                            accept="image/*"
                            className="hidden"
                            onChange={(e) =>
                              handleImageFileUpload(e.target.files?.[0], (dataUrl) => {
                                const next = [...siteData.photosSection.items]
                                next[idx] = { ...next[idx], src: dataUrl }
                                setSiteData({
                                  ...siteData,
                                  photosSection: { ...siteData.photosSection, items: next },
                                })
                              })
                            }
                          />
                        </label>
                        <button
                          type="button"
                          onClick={() => {
                            const next = siteData.photosSection.items.filter((_, i) => i !== idx)
                            setSiteData({
                              ...siteData,
                              photosSection: { ...siteData.photosSection, items: next },
                            })
                          }}
                          className="px-2.5 py-1.5 rounded-lg bg-red-500/20 text-red-300 text-[11px] cursor-pointer"
                        >
                          ×
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* 7. ABA VÍDEOS (/videos) */}
          {activeSection === 'videos' && (
            <div className="space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-3">
                <div>
                  <h2 className="text-xl font-extrabold text-[#FFDD00]">
                    7. Galeria de Vídeos & Entrevista na TV (/videos)
                  </h2>
                  <p className="text-xs text-white/70">
                    Gerencie os {siteData.videosSection?.items?.length || 0} vídeos (Fernando na TV + vídeos da Marina).
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    setSiteData({
                      ...siteData,
                      videosSection: {
                        ...siteData.videosSection,
                        items: [
                          {
                            id: 'vid-' + Date.now(),
                            src: '/videos/tv-fernando-01.mp4',
                            poster: '/images/galeria/foto-09.jpg',
                            title: 'Novo Vídeo da Marina Refúgio',
                            category: 'Fernando na TV (Entrevista)',
                            desc: 'Descrição do vídeo.',
                          },
                          ...(siteData.videosSection?.items || []),
                        ],
                      },
                    })
                  }
                  className="px-4 py-2 rounded-full bg-[#FFDD00] text-[#0B1F3F] text-xs font-extrabold cursor-pointer"
                >
                  + Adicionar Novo Vídeo
                </button>
              </div>

              <div className="space-y-3 max-h-[540px] overflow-y-auto pr-2">
                {(siteData.videosSection?.items || []).map((vid, idx) => (
                  <div
                    key={vid.id || idx}
                    className="p-4 rounded-2xl bg-[#071429] border border-white/10 space-y-2"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-[#FFDD00]">
                        Vídeo #{idx + 1}: {vid.title}
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          const next = siteData.videosSection.items.filter((_, i) => i !== idx)
                          setSiteData({
                            ...siteData,
                            videosSection: { ...siteData.videosSection, items: next },
                          })
                        }}
                        className="text-xs text-red-400 hover:underline cursor-pointer"
                      >
                        Remover Vídeo
                      </button>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                      <input
                        type="text"
                        value={vid.title}
                        onChange={(e) => {
                          const next = [...siteData.videosSection.items]
                          next[idx] = { ...next[idx], title: e.target.value }
                          setSiteData({
                            ...siteData,
                            videosSection: { ...siteData.videosSection, items: next },
                          })
                        }}
                        className="px-3 py-2 rounded-xl bg-[#0B1F3F] border border-white/15 text-xs text-white"
                        placeholder="Título do Vídeo"
                      />
                      <input
                        type="text"
                        value={vid.category}
                        onChange={(e) => {
                          const next = [...siteData.videosSection.items]
                          next[idx] = { ...next[idx], category: e.target.value }
                          setSiteData({
                            ...siteData,
                            videosSection: { ...siteData.videosSection, items: next },
                          })
                        }}
                        className="px-3 py-2 rounded-xl bg-[#0B1F3F] border border-white/15 text-xs text-white"
                        placeholder="Categoria"
                      />
                      <input
                        type="text"
                        value={vid.src}
                        onChange={(e) => {
                          const next = [...siteData.videosSection.items]
                          next[idx] = { ...next[idx], src: e.target.value }
                          setSiteData({
                            ...siteData,
                            videosSection: { ...siteData.videosSection, items: next },
                          })
                        }}
                        className="px-3 py-2 rounded-xl bg-[#0B1F3F] border border-white/15 text-xs text-white"
                        placeholder="Arquivo MP4 (/videos/...)"
                      />
                    </div>
                    <input
                      type="text"
                      value={vid.desc || ''}
                      onChange={(e) => {
                        const next = [...siteData.videosSection.items]
                        next[idx] = { ...next[idx], desc: e.target.value }
                        setSiteData({
                          ...siteData,
                          videosSection: { ...siteData.videosSection, items: next },
                        })
                      }}
                      className="w-full px-3 py-2 rounded-xl bg-[#0B1F3F] border border-white/15 text-xs text-white"
                      placeholder="Descrição curta"
                    />
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* 8. ABA BLOG (/blog) */}
          {activeSection === 'blog' && (
            <div className="space-y-6">
              <div className="flex items-center justify-between border-b border-white/10 pb-3">
                <h2 className="text-xl font-extrabold text-[#FFDD00]">
                  8. Artigos do Blog (/blog)
                </h2>
                <button
                  type="button"
                  onClick={() =>
                    setSiteData({
                      ...siteData,
                      blogSection: {
                        ...siteData.blogSection,
                        posts: [
                          {
                            id: 'post-' + Date.now(),
                            title: 'Novo Artigo da Marina Refúgio',
                            category: 'Vida Náutica',
                            date: '14 Nov 2026',
                            readTime: '3 min de leitura',
                            image: '/images/galeria/foto-09.jpg',
                            excerpt: 'Resumo do novo artigo.',
                            content: 'Conteúdo completo do artigo.',
                          },
                          ...(siteData.blogSection?.posts || []),
                        ],
                      },
                    })
                  }
                  className="px-4 py-2 rounded-full bg-[#FFDD00] text-[#0B1F3F] text-xs font-extrabold cursor-pointer"
                >
                  + Novo Artigo
                </button>
              </div>

              <div className="space-y-4">
                {(siteData.blogSection?.posts || []).map((post, idx) => (
                  <div
                    key={post.id || idx}
                    className="p-4 rounded-2xl bg-[#071429] border border-white/10 space-y-3"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-[#FFDD00]">
                        Artigo #{idx + 1}: {post.title}
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          const next = siteData.blogSection.posts.filter((_, i) => i !== idx)
                          setSiteData({
                            ...siteData,
                            blogSection: { ...siteData.blogSection, posts: next },
                          })
                        }}
                        className="text-xs text-red-400 hover:underline cursor-pointer"
                      >
                        Excluir Artigo
                      </button>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      <input
                        type="text"
                        value={post.title}
                        onChange={(e) => {
                          const next = [...siteData.blogSection.posts]
                          next[idx] = { ...next[idx], title: e.target.value }
                          setSiteData({
                            ...siteData,
                            blogSection: { ...siteData.blogSection, posts: next },
                          })
                        }}
                        className="sm:col-span-2 px-3 py-2 rounded-xl bg-[#0B1F3F] border border-white/15 text-xs text-white"
                      />
                      <input
                        type="text"
                        value={post.category}
                        onChange={(e) => {
                          const next = [...siteData.blogSection.posts]
                          next[idx] = { ...next[idx], category: e.target.value }
                          setSiteData({
                            ...siteData,
                            blogSection: { ...siteData.blogSection, posts: next },
                          })
                        }}
                        className="px-3 py-2 rounded-xl bg-[#0B1F3F] border border-white/15 text-xs text-white"
                      />
                    </div>
                    <textarea
                      rows={2}
                      value={post.excerpt}
                      onChange={(e) => {
                        const next = [...siteData.blogSection.posts]
                        next[idx] = { ...next[idx], excerpt: e.target.value }
                        setSiteData({
                          ...siteData,
                          blogSection: { ...siteData.blogSection, posts: next },
                        })
                      }}
                      className="w-full px-3 py-2 rounded-xl bg-[#0B1F3F] border border-white/15 text-xs text-white"
                      placeholder="Resumo"
                    />
                    <textarea
                      rows={4}
                      value={post.content}
                      onChange={(e) => {
                        const next = [...siteData.blogSection.posts]
                        next[idx] = { ...next[idx], content: e.target.value }
                        setSiteData({
                          ...siteData,
                          blogSection: { ...siteData.blogSection, posts: next },
                        })
                      }}
                      className="w-full px-3 py-2 rounded-xl bg-[#0B1F3F] border border-white/15 text-xs text-white"
                      placeholder="Texto Completo"
                    />
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* 9. DEPOIMENTOS & LOCALIZAÇÃO */}
          {activeSection === 'testimonials' && (
            <div className="space-y-6">
              <div className="flex items-center justify-between border-b border-white/10 pb-3">
                <h2 className="text-xl font-extrabold text-[#FFDD00]">
                  9. Depoimentos de Frequentadores & Mapa
                </h2>
                <button
                  type="button"
                  onClick={() =>
                    setSiteData({
                      ...siteData,
                      testimonials: [
                        ...(siteData.testimonials || []),
                        {
                          name: 'Novo Frequentador',
                          role: 'Mensalista / Eventos',
                          avatar: '/images/cliente1.webp',
                          text: 'Depoimento sobre a Marina Refúgio.',
                        },
                      ],
                    })
                  }
                  className="px-4 py-2 rounded-full bg-[#FFDD00] text-[#0B1F3F] text-xs font-extrabold cursor-pointer"
                >
                  + Adicionar Depoimento
                </button>
              </div>

              {(siteData.testimonials || []).map((t, idx) => (
                <div
                  key={idx}
                  className="p-4 rounded-2xl bg-[#071429] border border-white/10 space-y-3"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-[#FFDD00]">
                      Depoimento #{idx + 1}
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        const next = siteData.testimonials.filter((_, i) => i !== idx)
                        setSiteData({ ...siteData, testimonials: next })
                      }}
                      className="text-xs text-red-400 hover:underline cursor-pointer"
                    >
                      Remover
                    </button>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <input
                      type="text"
                      value={t.name}
                      onChange={(e) => {
                        const next = [...siteData.testimonials]
                        next[idx] = { ...next[idx], name: e.target.value }
                        setSiteData({ ...siteData, testimonials: next })
                      }}
                      className="px-3 py-2 rounded-xl bg-[#0B1F3F] border border-white/15 text-xs text-white"
                      placeholder="Nome"
                    />
                    <input
                      type="text"
                      value={t.role || ''}
                      onChange={(e) => {
                        const next = [...siteData.testimonials]
                        next[idx] = { ...next[idx], role: e.target.value }
                        setSiteData({ ...siteData, testimonials: next })
                      }}
                      className="px-3 py-2 rounded-xl bg-[#0B1F3F] border border-white/15 text-xs text-white"
                      placeholder="Modalidade (ex: Mensalista — Lancha)"
                    />
                  </div>
                  <textarea
                    rows={2}
                    value={t.text}
                    onChange={(e) => {
                      const next = [...siteData.testimonials]
                      next[idx] = { ...next[idx], text: e.target.value }
                      setSiteData({ ...siteData, testimonials: next })
                    }}
                    className="w-full px-3 py-2 rounded-xl bg-[#0B1F3F] border border-white/15 text-xs text-white"
                  />
                </div>
              ))}

              {/* Localização e Google Maps */}
              <div className="p-4 rounded-2xl bg-[#071429] border border-[#00A6DF]/30 space-y-3">
                <h3 className="text-sm font-extrabold text-[#00A6DF]">
                  Localização & Mapa do Google Maps
                </h3>
                {(siteData.locationSection?.items || []).map((loc, idx) => (
                  <div key={idx} className="space-y-3">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <input
                        type="text"
                        value={loc.address || ''}
                        onChange={(e) => {
                          const next = [...siteData.locationSection.items]
                          next[idx] = { ...next[idx], address: e.target.value }
                          setSiteData({
                            ...siteData,
                            locationSection: { ...siteData.locationSection, items: next },
                          })
                        }}
                        className="px-3 py-2 rounded-xl bg-[#0B1F3F] border border-white/15 text-xs text-white"
                        placeholder="Endereço exibido no card"
                      />
                      <input
                        type="text"
                        value={loc.mapQuery || ''}
                        onChange={(e) => {
                          const next = [...siteData.locationSection.items]
                          next[idx] = { ...next[idx], mapQuery: e.target.value }
                          setSiteData({
                            ...siteData,
                            locationSection: { ...siteData.locationSection, items: next },
                          })
                        }}
                        className="px-3 py-2 rounded-xl bg-[#0B1F3F] border border-white/15 text-xs text-white"
                        placeholder="Busca exata do pino no Google Maps"
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* 10. RODAPÉ & EFEITO AREIA */}
          {activeSection === 'footer' && (
            <div className="space-y-6">
              <h2 className="text-xl font-extrabold text-[#FFDD00] border-b border-white/10 pb-3">
                10. Rodapé, Redes Sociais & Efeito Interativo de Areia (United Carriers)
              </h2>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-[#FFDD00] mb-1">
                    Texto Gigante de Areia Interativa no Rodapé
                  </label>
                  <input
                    type="text"
                    value={siteData.footer?.sandBannerText || 'MARINA REFÚGIO'}
                    onChange={(e) =>
                      setSiteData({
                        ...siteData,
                        footer: { ...siteData.footer, sandBannerText: e.target.value },
                      })
                    }
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#071429] border border-[#FFDD00]/40 text-sm text-white font-bold"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-white/80 mb-1">
                    Legenda Acima do Efeito de Areia
                  </label>
                  <input
                    type="text"
                    value={siteData.footer?.sandBannerSubtitle || ''}
                    onChange={(e) =>
                      setSiteData({
                        ...siteData,
                        footer: { ...siteData.footer, sandBannerSubtitle: e.target.value },
                      })
                    }
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#071429] border border-white/15 text-sm text-white"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-white/80 mb-1">
                    Nome Oficial no Rodapé
                  </label>
                  <input
                    type="text"
                    value={siteData.footer?.companyName || ''}
                    onChange={(e) =>
                      setSiteData({
                        ...siteData,
                        footer: { ...siteData.footer, companyName: e.target.value },
                      })
                    }
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#071429] border border-white/15 text-sm text-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-white/80 mb-1">
                    Localização no Rodapé
                  </label>
                  <input
                    type="text"
                    value={siteData.footer?.companyLocation || ''}
                    onChange={(e) =>
                      setSiteData({
                        ...siteData,
                        footer: { ...siteData.footer, companyLocation: e.target.value },
                      })
                    }
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#071429] border border-white/15 text-sm text-white"
                  />
                </div>
              </div>

              {/* Redes Sociais */}
              <div className="p-4 rounded-2xl bg-[#071429] border border-white/10 space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-bold text-[#00A6DF]">Redes Sociais</h3>
                  <button
                    type="button"
                    onClick={() =>
                      setSiteData({
                        ...siteData,
                        footer: {
                          ...siteData.footer,
                          socialLinks: [
                            ...(siteData.footer?.socialLinks || []),
                            {
                              platform: 'Instagram',
                              icon: 'fab fa-instagram',
                              url: 'https://www.instagram.com/',
                            },
                          ],
                        },
                      })
                    }
                    className="px-3 py-1.5 rounded-full bg-[#FFDD00] text-[#0B1F3F] text-xs font-bold cursor-pointer"
                  >
                    + Adicionar Rede Social
                  </button>
                </div>
                {(siteData.footer?.socialLinks || []).map((soc, idx) => (
                  <div key={idx} className="grid grid-cols-1 sm:grid-cols-3 gap-2 items-center">
                    <select
                      value={soc.icon}
                      onChange={(e) => {
                        const found = SOCIAL_ICON_OPTIONS.find((o) => o.icon === e.target.value)
                        const next = [...siteData.footer.socialLinks]
                        next[idx] = {
                          ...next[idx],
                          icon: e.target.value,
                          platform: found ? found.label : soc.platform,
                        }
                        setSiteData({
                          ...siteData,
                          footer: { ...siteData.footer, socialLinks: next },
                        })
                      }}
                      className="px-3 py-2 rounded-xl bg-[#0B1F3F] border border-white/15 text-xs text-white"
                    >
                      {SOCIAL_ICON_OPTIONS.map((opt) => (
                        <option key={opt.icon} value={opt.icon}>
                          {opt.label}
                        </option>
                      ))}
                    </select>
                    <input
                      type="text"
                      value={soc.url}
                      onChange={(e) => {
                        const next = [...siteData.footer.socialLinks]
                        next[idx] = { ...next[idx], url: e.target.value }
                        setSiteData({
                          ...siteData,
                          footer: { ...siteData.footer, socialLinks: next },
                        })
                      }}
                      className="px-3 py-2 rounded-xl bg-[#0B1F3F] border border-white/15 text-xs text-white"
                      placeholder="https://..."
                    />
                    <button
                      type="button"
                      onClick={() => {
                        const next = siteData.footer.socialLinks.filter((_, i) => i !== idx)
                        setSiteData({
                          ...siteData,
                          footer: { ...siteData.footer, socialLinks: next },
                        })
                      }}
                      className="px-3 py-2 rounded-xl bg-red-500/20 text-red-300 text-xs cursor-pointer"
                    >
                      Excluir
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* 12. SEGURANÇA & CLOWAY */}
          {activeSection === 'security' && (
            <div className="space-y-6">
              <h2 className="text-xl font-extrabold text-[#FFDD00] border-b border-white/10 pb-3">
                12. Senhas de Acesso & Configuração do Agente Virtual (Cloway)
              </h2>

              <div className="p-5 rounded-2xl bg-[#071429] border border-white/10 space-y-4">
                <h3 className="text-sm font-bold text-[#00A6DF]">
                  Credenciais do Gestor (/gestao-refugio) e Acesso Restrito
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-xs text-white/75 mb-1">Usuário do Gestor</label>
                    <input
                      type="text"
                      value={siteData.security?.adminUser || 'admin'}
                      onChange={(e) =>
                        setSiteData({
                          ...siteData,
                          security: { ...siteData.security, adminUser: e.target.value },
                        })
                      }
                      className="w-full px-3 py-2 rounded-xl bg-[#0B1F3F] border border-white/15 text-xs text-white"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-white/75 mb-1">
                      Definir Nova Senha (opcional)
                    </label>
                    <div className="flex gap-1.5">
                      <input
                        type="password"
                        value={newPassInput}
                        onChange={(e) => setNewPassInput(e.target.value)}
                        placeholder="Nova senha..."
                        className="flex-1 px-3 py-2 rounded-xl bg-[#0B1F3F] border border-white/15 text-xs text-white"
                      />
                      <button
                        type="button"
                        onClick={async () => {
                          if (!newPassInput.trim()) return
                          const nextHash = await sha256Hex(newPassInput)
                          const updated = {
                            ...siteData,
                            security: {
                              ...siteData.security,
                              adminPassHash: nextHash,
                              gatePassHash: nextHash,
                            },
                          }
                          setSiteData(updated)
                          saveSiteData(updated)
                          try {
                            sessionStorage.setItem('marina_cms_auth_token', nextHash)
                          } catch {
                            // ignore
                          }
                          setNewPassInput('')
                          setPassChangeMsg('✅ Nova senha aplicada com hash SHA-256!')
                          setTimeout(() => setPassChangeMsg(''), 3500)
                        }}
                        className="px-3 rounded-xl bg-[#FFDD00] text-[#0B1F3F] font-bold text-xs cursor-pointer"
                      >
                        Aplicar
                      </button>
                    </div>
                    {passChangeMsg && (
                      <p className="text-[11px] text-emerald-300 mt-1">{passChangeMsg}</p>
                    )}
                  </div>
                  <div>
                    <label className="block text-xs text-white/75 mb-1">
                      Tela de Senha no Site Público?
                    </label>
                    <select
                      value={siteData.security?.gateEnabled === true ? 'true' : 'false'}
                      onChange={(e) =>
                        setSiteData({
                          ...siteData,
                          security: {
                            ...siteData.security,
                            gateEnabled: e.target.value === 'true',
                          },
                        })
                      }
                      className="w-full px-3 py-2 rounded-xl bg-[#0B1F3F] border border-white/15 text-xs text-white"
                    >
                      <option value="false">Desativada (Site Público Aberto)</option>
                      <option value="true">Ativada (Pede senha ao abrir o site)</option>
                    </select>
                  </div>
                </div>
              </div>

              {/* Cloway Config (Locked behind Master Hash) */}
              <div className="p-5 rounded-2xl bg-[#071429] border border-[#FFDD00]/30 space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-sm font-extrabold text-[#FFDD00]">
                      Configuração Exclusiva da Agência — Agente Virtual Cloway (/cloway)
                    </h3>
                    <p className="text-xs text-white/70">
                      Alterne entre apenas WhatsApp Direto ou Agente Virtual Refúgio Virtual.
                    </p>
                  </div>
                </div>

                {!agencyUnlocked ? (
                  <div className="flex flex-wrap items-center gap-2 pt-2">
                    <input
                      type="password"
                      value={agencyKeyInput}
                      onChange={(e) => setAgencyKeyInput(e.target.value)}
                      placeholder="Chave mestre da agência"
                      className="px-3.5 py-2 rounded-xl bg-[#0B1F3F] border border-white/15 text-xs text-white"
                    />
                    <button
                      type="button"
                      onClick={async () => {
                        const hash = await sha256Hex(agencyKeyInput)
                        if (hash === MASTER_RECOVERY_HASH) {
                          setAgencyUnlocked(true)
                          setAgencyKeyError(false)
                        } else {
                          setAgencyKeyError(true)
                        }
                      }}
                      className="px-4 py-2 rounded-xl bg-[#FFDD00] text-[#0B1F3F] text-xs font-extrabold cursor-pointer"
                    >
                      Desbloquear Configuração Cloway
                    </button>
                    {agencyKeyError && (
                      <span className="text-xs text-red-400">Chave incorreta.</span>
                    )}
                  </div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
                    <div>
                      <label className="block text-xs text-white/75 mb-1">
                        Nome da Assistente no Site
                      </label>
                      <input
                        type="text"
                        value={siteData.clowayConfig?.assistantName || 'Refúgio Virtual'}
                        onChange={(e) =>
                          setSiteData({
                            ...siteData,
                            clowayConfig: {
                              ...siteData.clowayConfig,
                              assistantName: e.target.value,
                            },
                          })
                        }
                        className="w-full px-3 py-2 rounded-xl bg-[#0B1F3F] border border-white/15 text-xs text-white"
                      />
                    </div>
                    <div>
                      <label className="block text-xs text-white/75 mb-1">
                        Modo de Operação Cloway
                      </label>
                      <select
                        value={siteData.clowayConfig?.mode || 'DEMO_COMERCIAL'}
                        onChange={(e) =>
                          setSiteData({
                            ...siteData,
                            clowayConfig: {
                              ...siteData.clowayConfig,
                              mode: e.target.value,
                            },
                          })
                        }
                        className="w-full px-3 py-2 rounded-xl bg-[#0B1F3F] border border-white/15 text-xs text-white"
                      >
                        <option value="DEMO_COMERCIAL">
                          DEMO_COMERCIAL (Exibe Chaveador Modelo 1 vs Modelo 2)
                        </option>
                        <option value="PRODUCAO_API">PRODUCAO_API (Conectado ao CRM Cloway)</option>
                        <option value="DESATIVADO">DESATIVADO (Apenas WhatsApp Direto)</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs text-white/75 mb-1">
                        Mostrar Barra Modelo 1 / Modelo 2 no Topo?
                      </label>
                      <select
                        value={siteData.clowayConfig?.showModelSwitcher !== false ? 'true' : 'false'}
                        onChange={(e) =>
                          setSiteData({
                            ...siteData,
                            clowayConfig: {
                              ...siteData.clowayConfig,
                              showModelSwitcher: e.target.value === 'true',
                            },
                          })
                        }
                        className="w-full px-3 py-2 rounded-xl bg-[#0B1F3F] border border-white/15 text-xs text-white"
                      >
                        <option value="true">Sim (Mostrar barra comparativa)</option>
                        <option value="false">Não (Ocultar barra)</option>
                      </select>
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}
        </section>
      </div>
    </div>
  )
}

