import React, { useState, useEffect, useRef } from 'react'

const QUICK_REPLIES = [
  '🛥️ Passeio de Lancha no Guaíba',
  '🛒 Loja Náutica e Acessórios',
  '🔧 Manutenção / Oficina Náutica',
  '🥂 Espaço para Casamento ou Evento',
  '⚓ Guarda Náutica / Diarista',
]

const INTEREST_OPTIONS = [
  { id: 'Passeio de Lancha no Guaíba', label: '🛥️ Passeio de Lancha no Guaíba' },
  { id: 'Loja Náutica (Acessórios)', label: '🛒 Loja Náutica (Coletes, Boias, Âncoras...)' },
  { id: 'Oficina / Manutenção de Barco', label: '🔧 Oficina / Manutenção de Barcos' },
  { id: 'Locação para Evento', label: '🥂 Locação para Evento (Casamento/Festa/Corp)' },
  { id: 'Guarda de Lancha / Jet Ski / Motorhome', label: '⚓ Guarda Náutica ou Diarista' },
]

const PERIOD_OPTIONS = [
  'Durante a semana (Seg a Sex)',
  'Final de semana (Sábado ou Domingo)',
  'Quero apenas receber valores no WhatsApp',
]

function getCurrentTimeStr() {
  const now = new Date()
  return (
    String(now.getHours()).padStart(2, '0') + ':' + String(now.getMinutes()).padStart(2, '0')
  )
}

export default function ClowayWidget({ isOpen, onOpen, onClose, initialContext, siteData }) {
  const clowayConfig = siteData?.clowayConfig || {}
  const assistantName = clowayConfig.assistantName || 'Refúgio Virtual'
  const integrationMode = clowayConfig.mode || 'DEMO_COMERCIAL'
  const apiUrl = (clowayConfig.apiUrl || 'https://api.cloway.com.br/v1').replace(/\/+$/, '')
  const tenantId = (clowayConfig.tenantId || '').trim()
  const licenseKey = (clowayConfig.licenseKey || '').trim()

  const isLicenseReleased =
    integrationMode === 'DEMO_COMERCIAL' ||
    (integrationMode === 'PRODUCAO_API' && tenantId.length >= 3 && licenseKey.length >= 6)

  const [mascotType, setMascotType] = useState('clo')
  const [teaserVisible, setTeaserVisible] = useState(true)
  const [inputText, setInputText] = useState('')
  const [isTyping, setIsTyping] = useState(false)

  // Wizard state: null | 'ASK_INTEREST' | 'ASK_PERIOD' | 'ASK_NAME' | 'ASK_PHONE' | 'DONE'
  const [bookingStep, setBookingStep] = useState(null)
  const [bookingData, setBookingData] = useState({
    interest: '',
    period: '',
    name: '',
    phone: '',
  })

  const [messages, setMessages] = useState(() => [
    {
      id: 'welcome-1',
      sender: 'ai',
      time: getCurrentTimeStr(),
      text: `Oi! ⚓🌅 Eu sou a **${assistantName}**, assistente virtual com IA da **Marina Refúgio** em Porto Alegre!\n\nEstou online 24h para tirar suas dúvidas sobre **guarda de lanchas, jet skis e motorhomes**, planos **diaristas** ou **locação do espaço para eventos à beira do Guaíba**. Como posso te ajudar hoje?`,
    },
  ])

  const listRef = useRef(null)
  const avatarSrc = mascotType === 'clo' ? '/images/cloway-clo.webp' : '/images/cloway-bot.webp'

  useEffect(() => {
    if (listRef.current) {
      listRef.current.scrollTop = listRef.current.scrollHeight
    }
  }, [messages, isTyping, isOpen])

  useEffect(() => {
    if (initialContext && isOpen) {
      const clean = initialContext.replace(/\s*\[\d+\]$/, '')
      handleUserMessage(clean)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialContext])

  const pushAiReply = (text, extra = {}) => {
    setIsTyping(true)
    setTimeout(() => {
      setIsTyping(false)
      setMessages((prev) => [
        ...prev,
        {
          id: 'ai-' + Date.now() + '-' + Math.random().toString(36).slice(2, 6),
          sender: 'ai',
          time: getCurrentTimeStr(),
          text,
          ...extra,
        },
      ])
    }, 600)
  }

  const syncWithClowayBackend = async (endpoint, payload) => {
    if (integrationMode !== 'PRODUCAO_API' || !isLicenseReleased) return null
    try {
      const res = await fetch(`${apiUrl}${endpoint}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${licenseKey}`,
          'X-Cloway-Tenant': tenantId,
        },
        body: JSON.stringify({
          tenantId,
          assistantName,
          domain: window.location.hostname,
          ...payload,
        }),
      })
      if (!res.ok) return null
      return await res.json()
    } catch {
      return null
    }
  }

  const startWizard = (preselectedInterest = '') => {
    if (preselectedInterest) {
      setBookingData((prev) => ({ ...prev, interest: preselectedInterest }))
      setBookingStep('ASK_PERIOD')
      pushAiReply(
        `Perfeito! Sobre **${preselectedInterest}**, você prefere agendar uma visita presencial à Marina ou receber o atendimento direto no WhatsApp?`,
        { stepOptions: PERIOD_OPTIONS }
      )
    } else {
      setBookingStep('ASK_INTEREST')
      pushAiReply(
        'Com certeza! Para eu direcionar seu atendimento com a Cláudia e o Fernando, qual é o seu principal interesse na **Marina Refúgio**?',
        { stepOptions: INTEREST_OPTIONS.map((o) => o.id) }
      )
    }
  }

  const handleUserMessage = async (rawText) => {
    const cleanText = rawText.trim()
    if (!cleanText) return

    setMessages((prev) => [
      ...prev,
      {
        id: 'user-' + Date.now(),
        sender: 'user',
        time: getCurrentTimeStr(),
        text: cleanText,
      },
    ])
    setInputText('')

    if (bookingStep === 'ASK_INTEREST') {
      setBookingData((prev) => ({ ...prev, interest: cleanText }))
      setBookingStep('ASK_PERIOD')
      pushAiReply(
        `Ótimo (**${cleanText}**)! Quando fica melhor para você visitar a Marina ou falar com nossa equipe?`,
        { stepOptions: PERIOD_OPTIONS }
      )
      return
    }

    if (bookingStep === 'ASK_PERIOD') {
      setBookingData((prev) => ({ ...prev, period: cleanText }))
      setBookingStep('ASK_NAME')
      pushAiReply('Qual é o seu **nome completo**?')
      return
    }

    if (bookingStep === 'ASK_NAME') {
      setBookingData((prev) => ({ ...prev, name: cleanText }))
      setBookingStep('ASK_PHONE')
      pushAiReply(
        `Prazer, **${cleanText}**! Agora me informe seu **WhatsApp com DDD** para a Cláudia e o Fernando enviarem os detalhes:`
      )
      return
    }

    if (bookingStep === 'ASK_PHONE') {
      const finalData = { ...bookingData, phone: cleanText }
      setBookingData(finalData)
      setBookingStep('DONE')

      await syncWithClowayBackend('/webchat/leads', finalData)

      const waNum = siteData?.whatsappNumber || '5551999009900'
      const waMsg = `Olá Cláudia e Fernando! Falei com a ${assistantName} no site da Marina Refúgio.\n• Nome: ${finalData.name}\n• Interesse: ${finalData.interest}\n• Preferência: ${finalData.period}\n• Meu WhatsApp: ${finalData.phone}`

      pushAiReply(
        `Tudo registrado, **${finalData.name}**! ⚓🌅\n\n• **Interesse:** ${finalData.interest}\n• **Preferência:** ${finalData.period}\n• **WhatsApp:** ${finalData.phone}\n\nSe quiser atendimento imediato agora mesmo, clique no botão abaixo para abrir a conversa já preenchida no WhatsApp da Marina Refúgio:`,
        {
          whatsappFinishUrl: `https://wa.me/${waNum}?text=${encodeURIComponent(waMsg)}`,
        }
      )
      return
    }

    const lower = cleanText.toLowerCase()

    if (lower.includes('passeio')) {
      pushAiReply(
        'O **Passeio de Lancha no Guaíba** saindo da Marina Refúgio é uma experiência incrível para ver Porto Alegre de outro ângulo! 🛥️🌅\n\nQuer consultar as saídas disponíveis e valores?',
        {
          stepOptions: ['Passeio de Lancha no Guaíba'],
        }
      )
      setBookingStep('ASK_INTEREST')
      return
    }

    if (
      lower.includes('loja') ||
      lower.includes('acessório') ||
      lower.includes('colete') ||
      lower.includes('boia') ||
      lower.includes('âncora') ||
      lower.includes('gps') ||
      lower.includes('vhf') ||
      lower.includes('ecobatímetro') ||
      lower.includes('bomba') ||
      lower.includes('capota') ||
      lower.includes('escada') ||
      lower.includes('estoque')
    ) {
      pushAiReply(
        'Na **Loja Náutica da Marina Refúgio** temos estoque completo para sua embarcação:\n\n• **Salvatagem:** Coletes salva-vidas, boias e materiais de segurança\n• **Eletrônicos:** Ecobatímetros, GPS, Rádio VHF e luzes de navegação\n• **Hidráulica:** Bombas de porão, bombas elétricas e tampões\n• **Elétrica & Acessórios:** Parte elétrica, capotas, escadas de inox, âncoras, cordas e peças em geral\n\nQual item você gostaria de consultar?',
        {
          stepOptions: ['Loja Náutica (Acessórios)'],
        }
      )
      setBookingStep('ASK_INTEREST')
      return
    }

    if (lower.includes('oficina') || lower.includes('manutenção') || lower.includes('revisão')) {
      pushAiReply(
        'Contamos com **Oficina Náutica própria dentro da Marina** para manutenção e cuidados com seu barco! 🔧🛥️\n\nVamos solicitar um orçamento com nossa equipe?',
        {
          stepOptions: ['Oficina / Manutenção de Barco'],
        }
      )
      setBookingStep('ASK_INTEREST')
      return
    }

    if (
      lower.includes('lancha') ||
      lower.includes('barco') ||
      lower.includes('jet') ||
      lower.includes('motorhome') ||
      lower.includes('guarda') ||
      lower.includes('vaga')
    ) {
      pushAiReply(
        'A **Marina Refúgio** conta com **pavilhão coberto, pátio amplo e rampa própria com tratores New Holland** para descer e subir sua lancha ou jet ski com total segurança e zero esforço! 🛥️🚜\n\nTambém temos espaço arborizado à beira-rio para **Motorhomes**.\n\nQuer consultar disponibilidade e valores de vaga agora?',
        {
          stepOptions: [
            'Guarda de Lancha / Barco',
            'Guarda de Jet Ski',
            'Vaga para Motorhome',
          ],
        }
      )
      setBookingStep('ASK_INTEREST')
      return
    }

    if (lower.includes('diarista') || lower.includes('diária') || lower.includes('day use') || lower.includes('individual')) {
      startWizard('Diarista / Acesso Individual')
      return
    }

    if (
      lower.includes('evento') ||
      lower.includes('casamento') ||
      lower.includes('aniversário') ||
      lower.includes('festa') ||
      lower.includes('15 anos') ||
      lower.includes('corporativo')
    ) {
      pushAiReply(
        'Nosso espaço à beira do **Rio Guaíba** é perfeito para **casamentos ao pôr do sol, aniversários, 15 anos e eventos corporativos**! 🥂🌅\n\n• **O que está incluso:** Locação da ampla área externa em preservação ambiental, estacionamento privativo e banheiros.\n• **Liberdade total:** Você escolhe livremente seu buffet, tendas cristal, som e decoração!\n\nVamos verificar a disponibilidade da sua data?',
        {
          stepOptions: ['Locação para Evento'],
        }
      )
      setBookingStep('ASK_INTEREST')
      return
    }

    if (lower.includes('onde') || lower.includes('endereço') || lower.includes('local') || lower.includes('visita')) {
      pushAiReply(
        'Estamos localizados na **Orla do Rio Guaíba em Porto Alegre / RS**, em uma área de preservação ambiental super tranquila, segura e com amplo estacionamento interno! 📍🌿\n\nAs visitas presenciais são agendadas diretamente com a Cláudia e o Fernando. Quer agendar uma visita para conhecer a Marina?',
        {
          stepOptions: [
            'Guarda de Lancha / Barco',
            'Locação para Evento',
            'Diarista / Acesso Individual',
          ],
        }
      )
      setBookingStep('ASK_INTEREST')
      return
    }

    // Default helpful response
    startWizard()
  }

  if (integrationMode === 'DESATIVADO') return null

  return (
    <>
      {/* Floating Mascot Button (Bottom Right) */}
      <div className="fixed bottom-5 right-5 z-50 flex flex-col items-end gap-2">
        {!isOpen && teaserVisible && (
          <div className="relative bg-white text-[#0B1F3F] px-4 py-3 rounded-2xl shadow-2xl border border-[#00A6DF]/30 max-w-[265px] text-xs leading-snug animate-bounce">
            <button
              type="button"
              onClick={() => setTeaserVisible(false)}
              className="absolute -top-2 -right-2 w-5 h-5 rounded-full bg-[#0B1F3F] text-white text-[10px] flex items-center justify-center cursor-pointer"
              aria-label="Fechar aviso"
            >
              ×
            </button>
            <p className="font-bold text-[#173F78] mb-0.5">
              Oi! Sou a {assistantName} ⚓🌅
            </p>
            <p className="text-slate-600">
              Dúvidas sobre <strong>vagas náuticas</strong>, <strong>diárias</strong> ou{' '}
              <strong>espaço para eventos</strong>? Fale comigo!
            </p>
          </div>
        )}

        <button
          type="button"
          onClick={() => (isOpen ? onClose() : onOpen())}
          className="group relative flex items-center gap-3 pl-2 pr-4 py-2 rounded-full bg-gradient-to-r from-[#173F78] to-[#00A6DF] text-white shadow-[0_12px_32px_rgba(0,166,223,0.45)] border-2 border-[#FFDD00] hover:scale-105 transition cursor-pointer"
        >
          <div className="relative w-12 h-12 rounded-full bg-white/15 overflow-hidden border border-white/40 shrink-0">
            <img
              src={avatarSrc}
              alt={assistantName}
              className="w-full h-full object-cover"
              onError={(e) => {
                e.currentTarget.src = '/images/simbolo-marina.png'
              }}
            />
            <span className="absolute bottom-0.5 right-0.5 w-3 h-3 rounded-full bg-emerald-400 border-2 border-[#0B1F3F]"></span>
          </div>
          <div className="text-left">
            <span className="block text-[10px] uppercase tracking-wider font-extrabold text-[#FFDD00]">
              Atendimento IA 24h
            </span>
            <span className="block text-xs sm:text-sm font-extrabold leading-tight">
              {isOpen ? 'Fechar Chat' : `Falar com ${assistantName}`}
            </span>
          </div>
        </button>
      </div>

      {/* Chat Modal Window */}
      {isOpen && (
        <div className="fixed bottom-24 right-4 sm:right-6 z-50 w-[calc(100vw-2rem)] sm:w-[400px] max-h-[78vh] bg-white rounded-[28px] shadow-[0_25px_70px_rgba(7,20,41,0.55)] border border-slate-200 flex flex-col overflow-hidden font-jakarta">
          {/* Header */}
          <div className="bg-gradient-to-r from-[#0B1F3F] via-[#173F78] to-[#00A6DF] p-4 text-white flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="relative w-11 h-11 rounded-full bg-white/15 p-0.5 border border-[#FFDD00]">
                <img
                  src={avatarSrc}
                  alt={assistantName}
                  className="w-full h-full rounded-full object-cover"
                  onError={(e) => {
                    e.currentTarget.src = '/images/simbolo-marina.png'
                  }}
                />
                <span className="absolute bottom-0 right-0 w-3 h-3 rounded-full bg-emerald-400 border-2 border-[#0B1F3F]"></span>
              </div>
              <div>
                <h4 className="font-extrabold text-sm leading-tight flex items-center gap-1.5">
                  {assistantName}
                  <span className="px-2 py-0.5 rounded-full bg-[#FFDD00] text-[#0B1F3F] text-[9px] font-black uppercase">
                    IA 24h
                  </span>
                </h4>
                <p className="text-[11px] text-white/80">
                  Marina Refúgio • Guarda Náutica & Eventos
                </p>
              </div>
            </div>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setMascotType((prev) => (prev === 'clo' ? 'bot' : 'clo'))}
                title="Alternar avatar"
                className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 text-white text-xs flex items-center justify-center cursor-pointer"
              >
                <i className="fas fa-sync-alt"></i>
              </button>
              <button
                type="button"
                onClick={onClose}
                className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 text-white text-sm flex items-center justify-center cursor-pointer"
              >
                <i className="fas fa-times"></i>
              </button>
            </div>
          </div>

          {/* Messages */}
          <div
            ref={listRef}
            className="flex-1 p-4 overflow-y-auto space-y-3 bg-[#F6F5F0] max-h-[380px]"
          >
            {messages.map((msg) => {
              const isAi = msg.sender === 'ai'
              return (
                <div
                  key={msg.id}
                  className={`flex flex-col ${isAi ? 'items-start' : 'items-end'}`}
                >
                  <div
                    className={`max-w-[86%] rounded-2xl px-4 py-3 text-xs sm:text-[13px] leading-relaxed shadow-sm ${
                      isAi
                        ? 'bg-white text-[#0B1F3F] border border-slate-200/80 rounded-tl-sm'
                        : 'bg-[#173F78] text-white rounded-tr-sm'
                    }`}
                  >
                    <div className="whitespace-pre-line">
                      {msg.text.split('**').map((part, i) =>
                        i % 2 === 1 ? <strong key={i}>{part}</strong> : part
                      )}
                    </div>

                    {msg.stepOptions && (
                      <div className="mt-3 flex flex-col gap-1.5">
                        {msg.stepOptions.map((opt) => (
                          <button
                            key={opt}
                            type="button"
                            onClick={() => handleUserMessage(opt)}
                            className="w-full text-left px-3 py-2 rounded-xl bg-[#F6F5F0] hover:bg-[#FFDD00] text-[#0B1F3F] font-bold text-xs border border-slate-300/80 transition cursor-pointer"
                          >
                            {opt}
                          </button>
                        ))}
                      </div>
                    )}

                    {msg.whatsappFinishUrl && (
                      <a
                        href={msg.whatsappFinishUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="mt-3 w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs shadow transition"
                      >
                        <i className="fab fa-whatsapp text-base"></i>
                        Enviar Agora no WhatsApp da Marina
                      </a>
                    )}
                  </div>
                  <span className="text-[10px] text-slate-400 mt-1 px-1">{msg.time}</span>
                </div>
              )
            })}

            {isTyping && (
              <div className="flex items-center gap-2 text-xs text-slate-500 bg-white px-3.5 py-2 rounded-2xl w-fit border border-slate-200">
                <span className="w-2 h-2 rounded-full bg-[#00A6DF] animate-bounce"></span>
                <span className="w-2 h-2 rounded-full bg-[#173F78] animate-bounce"></span>
                <span className="w-2 h-2 rounded-full bg-[#FFDD00] animate-bounce"></span>
                <span className="text-[11px] font-semibold">{assistantName} digitando...</span>
              </div>
            )}
          </div>

          {/* Quick Replies */}
          <div className="px-3 py-2 bg-white border-t border-slate-100 flex gap-1.5 overflow-x-auto">
            {QUICK_REPLIES.map((qr) => (
              <button
                key={qr}
                type="button"
                onClick={() => handleUserMessage(qr)}
                className="shrink-0 px-3 py-1.5 rounded-full bg-[#F6F5F0] hover:bg-[#00A6DF] hover:text-white text-[#173F78] text-[11px] font-bold border border-slate-200 transition cursor-pointer"
              >
                {qr}
              </button>
            ))}
          </div>

          {/* Input */}
          <form
            onSubmit={(e) => {
              e.preventDefault()
              handleUserMessage(inputText)
            }}
            className="p-3 bg-white border-t border-slate-200 flex items-center gap-2"
          >
            <input
              type="text"
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              placeholder="Digite sua dúvida sobre vagas, diárias ou eventos..."
              className="flex-1 px-4 py-2.5 rounded-full bg-[#F6F5F0] text-xs text-[#0B1F3F] placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-[#00A6DF]"
            />
            <button
              type="submit"
              className="w-10 h-10 rounded-full bg-[#173F78] hover:bg-[#00A6DF] text-white flex items-center justify-center transition cursor-pointer shrink-0"
            >
              <i className="fas fa-paper-plane text-xs"></i>
            </button>
          </form>
        </div>
      )}
    </>
  )
}

