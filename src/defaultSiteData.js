export const STORAGE_KEY = 'marina_refugio_cms_data_v1'

export async function sha256Hex(str) {
  const clean = String(str || '').trim().toLowerCase()
  const buf = await window.crypto.subtle.digest(
    'SHA-256',
    new TextEncoder().encode(clean)
  )
  return Array.from(new Uint8Array(buf))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('')
}

export const DEFAULT_SITE_DATA = {
  whatsappNumber: '5551999009900',
  security: {
    adminUser: 'admin',
    adminPassHash: '5495fc888b009207604d7b5c1d496b8f4ff496d74b6ca9bdcf71167b15f180d9',
    gateEnabled: false,
    gatePassHash: '5495fc888b009207604d7b5c1d496b8f4ff496d74b6ca9bdcf71167b15f180d9',
  },
  clowayConfig: {
    mode: 'DESATIVADO', // 'DEMO_COMERCIAL' | 'PRODUCAO_API' | 'DESATIVADO'
    assistantName: 'Refúgio Virtual',
    apiUrl: 'https://api.cloway.com.br/v1',
    tenantId: '',
    licenseKey: '',
    showModelSwitcher: false,
  },
  header: {
    ctaText: 'Falar no WhatsApp',
    navLinks: [
      { label: 'O que Oferecemos', href: '#servicos' },
      { label: 'Guarda Náutica', href: '#nautica' },
      { label: 'Oficina & Loja', href: '#oficina-loja' },
      { label: 'Eventos', href: '#eventos' },
      { label: 'Fotos', href: '#fotos' },
      { label: 'Vídeos & TV', href: '#videos' },
      { label: 'Blog', href: '#blog' },
    ],
  },
  hero: {
    badgeTop: '',
    titleLine1: 'Passeio de lancha no Guaíba,',
    titleLine2: 'lazer, eventos e estrutura completa!',
    description:
      'Veja Porto Alegre de outro ângulo! Faça um passeio de lancha pelo Rio Guaíba, comemore seu evento à beira-rio, conte com nossa oficina de manutenção de barcos, loja náutica completa e guarda segura em ambiente familiar.',
    ctaText: 'Consultar Passeio de Lancha',
    secondaryCtaText: 'Orçar Espaço para Evento',
    bgImage: '/images/galeria/foto-25.jpg',
    quoteLine1: 'Mais do que uma marina, uma verdadeira segunda casa.',
    quoteLine2: 'O pôr do sol mais bonito do Guaíba em clima familiar.',
    avatars: ['/images/cliente3.webp', '/images/cliente2.webp', '/images/cliente1.webp'],
  },
  servicesShowcase: {
    subtitleTop: 'Tudo em um só lugar à beira do Rio Guaíba',
    titleMain: 'O que a Marina Refúgio oferece',
    description:
      'Escolha o que você precisa hoje e fale direto com nossa equipe pelo WhatsApp para consultar saídas, datas, serviços ou estoque.',
    items: [
      {
        id: 'eventos',
        badge: 'ESPAÇO PARA EVENTOS',
        title: 'Seu Evento à Beira do Guaíba',
        desc: 'Um espaço arborizado e exclusivo de frente para o rio para aniversários, casamentos, festas de 15 anos e confraternizações.',
        img: '/images/galeria/foto-35.jpg',
        ctaText: 'Consulte datas e condições',
        whatsappMsg:
          'Olá! Gostaria de consultar datas e condições para locação do Espaço para Eventos da Marina Refúgio.',
      },
      {
        id: 'oficina',
        badge: 'OFICINA NÁUTICA',
        title: 'Manutenção de Barcos',
        desc: 'Deixe sua embarcação sempre pronta para navegar. Conte com os serviços especializados da oficina própria dentro da Marina.',
        img: '/images/galeria/foto-19.jpg',
        ctaText: 'Solicite um orçamento',
        whatsappMsg:
          'Olá! Gostaria de solicitar um orçamento de manutenção / serviços na Oficina Náutica da Marina Refúgio.',
      },
      {
        id: 'loja',
        badge: 'LOJA NÁUTICA',
        title: 'Loja com Acessórios',
        desc: 'Salvatagem, GPS, Rádio VHF, bombas de porão, elétrica, capotas, escadas de inox, âncoras, hélices, filtros e peças em geral.',
        img: '/images/loja/loja-combinado.jpg',
        ctaText: 'Consulte itens e estoque',
        whatsappMsg:
          'Olá! Quero consultar itens disponíveis e estoque na Loja Náutica da Marina Refúgio.',
      },
      {
        id: 'passeio',
        badge: 'PASSEIO NO GUAÍBA',
        title: 'Passeio de Lancha em Porto Alegre',
        desc: 'Veja a cidade de outro ângulo! Navegue pelas águas e ilhas do Rio Guaíba com conforto, segurança e o pôr do sol mais bonito da região.',
        img: '/images/galeria/foto-29.jpg',
        ctaText: 'Consulte saídas e valores',
        whatsappMsg:
          'Olá! Quero saber mais sobre os horários, valores e disponibilidade para o Passeio de Lancha no Guaíba!',
      },
    ],
  },
  workshopAndStoreSection: {
    subtitleTop: 'Estrutura completa para quem navega',
    titleMain: 'Oficina & Loja Náutica',
    description:
      'Tudo o que o seu barco precisa dentro da própria Marina Refúgio, para você não perder tempo e navegar com segurança máxima.',
    workshop: {
      badge: 'OFICINA NÁUTICA',
      title: 'Manutenção de barcos',
      desc: 'Conheça os serviços da oficina da Marina. Revisão, ajustes e cuidados técnicos para manter sua lancha ou jet ski sempre em dia.',
      img: '/images/galeria/foto-19.jpg',
      ctaText: 'Solicite um orçamento',
      whatsappMsg:
        'Olá! Preciso de atendimento na Oficina Náutica para manutenção da minha embarcação.',
    },
    store: {
      badge: 'LOJA NÁUTICA — MARINA REFÚGIO',
      title: 'Equipe seu barco antes de navegar',
      desc: 'Tudo o que sua embarcação precisa em salvatagem, eletrônicos, hidráulica, elétrica, peças e acessórios.',
      img: '/images/loja/loja-combinado.jpg',
      gallery: [
        '/images/loja/loja-01.jpg',
        '/images/loja/loja-02.jpg',
        '/images/loja/loja-03.jpg',
      ],
      ctaText: 'Consulte itens e estoque',
      categories: [
        {
          name: 'Salvatagem e segurança',
          items: ['Materiais de salvatagem', 'Coletes salva-vidas', 'Boias'],
        },
        {
          name: 'Eletrônicos e navegação',
          items: ['Ecobatímetros', 'GPS', 'Rádio VHF', 'Faróis e luzes de navegação'],
        },
        {
          name: 'Hidráulica e bombas',
          items: ['Parte hidráulica', 'Bombas de porão', 'Bombas elétricas', 'Tampões'],
        },
        {
          name: 'Elétrica',
          items: ['Parte elétrica em geral'],
        },
        {
          name: 'Acessórios para embarcação',
          items: [
            'Capotas',
            'Escadas de inox',
            'Âncoras',
            'Cordas',
            'Peças e acessórios em geral',
          ],
        },
      ],
      items: [
        'Materiais de salvatagem',
        'Coletes salva-vidas',
        'Boias',
        'Ecobatímetros',
        'GPS',
        'Rádio VHF',
        'Faróis e luzes de navegação',
        'Parte hidráulica',
        'Bombas de porão',
        'Bombas elétricas',
        'Tampões',
        'Parte elétrica em geral',
        'Capotas',
        'Escadas de inox',
        'Âncoras',
        'Cordas',
        'Peças e acessórios em geral',
      ],
      whatsappMsg:
        'Olá! Gostaria de consultar preços e estoque de acessórios na Loja Náutica da Marina Refúgio.',
    },
  },
  about: {
    subtitleTop: 'Natureza, Tranquilidade & Good Vibes',
    titleMain: 'Marina Refúgio',
    description:
      'Conduzida com proximidade e carinho pela Cláudia e pelo Fernando, a Marina Refúgio une estrutura náutica segura, preservação ambiental e convivência familiar às margens do Rio Guaíba em Porto Alegre.',
    cards: [
      {
        img: '/images/galeria/foto-01.jpg',
        pos: 'object-center',
        colClass: 'lg:w-[63%] min-h-[340px] lg:min-h-[400px]',
        title: 'Natureza & Preservação Ambiental',
        desc: 'Árvores centenárias, sombra fresca na beira do rio e contato direto com a natureza para você desacelerar da rotina urbana sem sair de Porto Alegre.',
      },
      {
        img: '/images/galeria/foto-20.jpg',
        pos: 'object-center',
        colClass: 'lg:w-[34%] min-h-[300px] lg:min-h-[400px]',
        title: 'Guarda Coberta & Segura',
        desc: 'Pavilhão coberto e pátio estruturado para proteger sua lancha, barco, jet ski ou motorhome com total cuidado e tranquilidade.',
      },
      {
        img: '/images/galeria/foto-39.jpg',
        pos: 'object-center',
        colClass: 'lg:w-[31.5%] min-h-[300px]',
        title: 'Tratores Próprios na Rampa',
        desc: 'Frota própria de tratores New Holland de alta tração para descer e recolher sua embarcação na água com agilidade e zero esforço.',
      },
      {
        img: '/images/galeria/foto-02.jpg',
        pos: 'object-center',
        colClass: 'lg:w-[31.5%] min-h-[300px]',
        title: 'Ambiente Familiar & Amizade',
        desc: 'Aqui cada frequentador é recebido pelo nome. Rodas de chimarrão, churrasco, pets bem-vindos e amizades reais entre quem ama o rio.',
      },
      {
        img: '/images/galeria/foto-13.jpg',
        pos: 'object-center',
        colClass: 'lg:w-[31.5%] min-h-[300px]',
        title: 'Um Pôr do Sol que Parece Pintura',
        desc: 'Uma vista frontal exclusiva para o espetáculo diário do entardecer no Guaíba, perfeita para brindar a vida à beira d’água.',
      },
      {
        img: '/images/galeria/foto-33.jpg',
        pos: 'object-center',
        colClass: 'lg:w-[48%] min-h-[310px]',
        title: 'Cenário Único para Eventos',
        desc: 'Ampla área externa arborizada de frente para o rio para casamentos, aniversários, 15 anos e confraternizações corporativas.',
      },
      {
        img: '/images/galeria/foto-08.jpg',
        pos: 'object-center',
        colClass: 'lg:w-[49%] min-h-[310px]',
        title: 'Planos Flexíveis (Mensal ou Diária)',
        desc: 'Opções para mensalistas, diaristas e acessos individuais para você curtir o rio sem amarras e no seu próprio ritmo.',
      },
    ],
  },
  nauticalSection: {
    subtitleTop: 'Sua embarcação merece o melhor cuidado',
    titleMain: 'Guarda Náutica & Apoio',
    description:
      'Comodidade, segurança e rapidez no acesso ao Rio Guaíba para lanchas, barcos, jet skis e motorhomes.',
    ctaText: 'Solicitar Orçamento de Vaga Náutica',
    carouselImages: [
      { src: '/images/galeria/foto-39.jpg', alt: 'Tratores New Holland na rampa da Marina Refúgio' },
      { src: '/images/galeria/foto-20.jpg', alt: 'Pavilhão coberto de guarda de lanchas e barcos' },
      { src: '/images/galeria/foto-28.jpg', alt: 'Operação de descida de lancha na água com trator' },
      { src: '/images/galeria/foto-29.jpg', alt: 'Passeio de lancha saindo da Marina Refúgio' },
      { src: '/images/galeria/foto-05.jpg', alt: 'Estrutura de rampa e trator ao entardecer no Guaíba' },
      { src: '/images/galeria/foto-25.jpg', alt: 'Navegação pelo Rio Guaíba e ilhas' },
      { src: '/images/galeria/foto-30.jpg', alt: 'Pátio arborizado e sede da Marina Refúgio' },
    ],
    items: [
      'Guarda Segura de Lanchas e Barcos (Pavilhão Coberto)',
      'Vagas e Apoio Ágil para Jet Skis (Motos Aquáticas)',
      'Espaço Arborizado e Seguro para Motorhomes à Beira-Rio',
      'Operação de Rampa com Tratores Próprios (New Holland)',
      'Modalidades para Mensalistas, Diaristas e Acesso Individual',
      'Segurança, Estacionamento Interno e Convivência Familiar',
    ],
  },
  eventsSection: {
    subtitleTop: 'Celebre de frente para o Rio Guaíba',
    titleMain: 'Locação de Espaço para Eventos',
    description:
      'Já pensou em realizar seu casamento, aniversário, festa de 15 anos ou evento corporativo em meio à natureza e com o pôr do sol do Guaíba como cenário?',
    scopeBadge: 'LIBERDADE TOTAL PARA PERSONALIZAR SUA FESTA',
    scopeNote:
      'Como funciona a locação: A Marina Refúgio fornece exclusivamente a locação da ampla área externa em preservação ambiental à beira-rio, estacionamento privativo e infraestrutura de banheiros. Você tem total liberdade para contratar o buffet, decoração, tendas e sonorização de sua preferência!',
    ctaText: 'Consultar Data para Meu Evento',
    items: [
      {
        title: 'Casamentos ao Pôr do Sol',
        tag: 'Cerimônia & Recepção à Beira-Rio',
        img: '/images/galeria/foto-33.jpg',
        desc: 'Diga o "sim" sob as árvores centenárias com o brilho dourado do Guaíba ao fundo e receba seus convidados em tendas cristal integradas à natureza.',
      },
      {
        title: 'Aniversários & Festas de 15 Anos',
        tag: 'Dia ou Noite com Iluminação Cênica',
        img: '/images/galeria/foto-34.jpg',
        desc: 'Espaço versátil que se transforma do entardecer ensolarado para uma festa noturna vibrante com pista de dança, luzes cênicas e tendas transparentes.',
      },
      {
        title: 'Eventos Corporativos & Confraternizações',
        tag: 'Integração, Churrasco & Good Vibes',
        img: '/images/galeria/foto-36.jpg',
        desc: 'Tire sua equipe do escritório! Ambiente amplo com estacionamento próprio, banheiros e contato com a natureza para workshops, churrascos e fim de ano.',
      },
    ],
  },
  plansSection: {
    subtitleTop: 'Curta o rio do seu jeito e sem burocracia',
    titleMain: 'Modalidades & Planos',
    plansList: [
      {
        id: 'mensalista',
        label: 'Mensalistas',
        title: 'Guarda Mensalista',
        subtitle: 'Lanchas • Jet Skis • Motorhomes',
        price: 'Sob Consulta',
        note: 'conforme porte da embarcação ou veículo',
        features: [
          'GUARDA FIXA EM PAVILHÃO COBERTO OU PÁTIO SEGURO',
          'DESCIDA E SUBIDA NA RAMPA COM TRATORES PRÓPRIOS',
          'USO COMPLETO DA ESTRUTURA DE LAZER EM FAMÍLIA',
          'ATENDIMENTO PRÓXIMO E CUIDADO PERMANENTE',
        ],
      },
      {
        id: 'diarista',
        label: 'Diaristas',
        title: 'Plano Diarista',
        subtitle: 'Liberdade sem fidelidade',
        price: 'Diária Avulsa',
        note: 'consulte tabela atualizada no WhatsApp',
        features: [
          'ACESSO À RAMPA NÁUTICA COM APOIO DE TRATOR',
          'ESTACIONAMENTO INTERNO SEGURO PARA REBOQUE E VEÍCULO',
          'APROVEITE A ESTRUTURA DA MARINA DURANTE O DIA',
          'IDEAL PARA PASSEIOS DE FIM DE SEMANA E FERIADOS',
        ],
      },
      {
        id: 'individual',
        label: 'Acesso Individual',
        title: 'Acesso Individual / Day Use',
        subtitle: 'Momentos de paz à beira-rio',
        price: 'Day Use',
        note: 'mediante agendamento prévio',
        features: [
          'CONTEMPLAÇÃO DO PÔR DO SOL EXCLUSIVO NO GUAÍBA',
          'ÁREA ARBORIZADA PARA CHIMARRÃO, DESCANSO E CONVIVÊNCIA',
          'AMBIENTE FAMILIAR, TRANQUILO E INTEGRADO À NATUREZA',
          'INFRAESTRUTURA DE APOIO, BANHEIROS E ESTACIONAMENTO',
        ],
      },
      {
        id: 'eventos',
        label: 'Locação Eventos',
        title: 'Espaço para Eventos',
        subtitle: 'Casamentos • Aniversários • Corporativo',
        price: 'Orçamento',
        note: 'personalizado conforme data e formato',
        features: [
          'LOCAÇÃO EXCLUSIVA DA ÁREA EXTERNA À BEIRA DO GUAÍBA',
          'AMPLO ESTACIONAMENTO PRIVATIVO PARA CONVIDADOS',
          'INFRAESTRUTURA DE BANHEIROS NO LOCAL',
          'LIBERDADE TOTAL PARA ESCOLHER SEU BUFFET E DECORAÇÃO',
        ],
      },
    ],
  },
  photosSection: {
    subtitleTop: 'Registros reais do nosso paraíso no Guaíba',
    titleMain: 'Galeria de Fotos',
    description:
      'Explore cada recanto da Marina Refúgio: do pavilhão de embarcações e tratores de rampa até o pôr do sol e as montagens de eventos à beira-rio.',
    homeButtonText: 'Abrir Galeria Completa de Fotos (39 Fotos)',
    homePreviewCount: 8,
    pageHeaderTitle: 'Galeria de Fotos — Marina Refúgio',
    pageHeaderSubtitle: 'Natureza, Estrutura Náutica, Pôr do Sol e Eventos no Guaíba',
    pageBannerTag: 'Acervo Oficial • 39 Fotos Reais',
    pageBannerTitle: 'Momentos & Estrutura da Marina Refúgio',
    pageBannerDesc:
      'Clique em qualquer foto para ampliar em tela cheia ou filtre por categoria para conhecer nossa guarda náutica, área verde e espaço para eventos.',
    items: [
      { id: 'f01', src: '/images/galeria/foto-01.jpg', title: 'Orla arborizada e bote pronto para navegar', category: 'Natureza & Convivência', desc: 'Sombra das árvores centenárias à beira do Rio Guaíba.' },
      { id: 'f02', src: '/images/galeria/foto-02.jpg', title: 'Convivência familiar e clima acolhedor', category: 'Natureza & Convivência', desc: 'Uma verdadeira segunda casa para famílias, amigos e pets.' },
      { id: 'f03', src: '/images/galeria/foto-03.jpg', title: 'Entardecer sereno nas águas do Guaíba', category: 'Pôr do Sol & Paisagem', desc: 'Reflexos dourados no fim de tarde visto da Marina Refúgio.' },
      { id: 'f04', src: '/images/galeria/foto-04.jpg', title: 'Sol se pondo entre as árvores da marina', category: 'Pôr do Sol & Paisagem', desc: 'Cada pôr do sol na Marina Refúgio é uma pintura diferente.' },
      { id: 'f05', src: '/images/galeria/foto-05.jpg', title: 'Trator de apoio na rampa à beira-rio', category: 'Guarda Náutica & Tratores', desc: 'Equipamento próprio para descida e subida segura de embarcações.' },
      { id: 'f06', src: '/images/galeria/foto-06.jpg', title: 'Recantos verdes e jardins da Marina', category: 'Natureza & Convivência', desc: 'Área de preservação ambiental cuidada em cada detalhe.' },
      { id: 'f07', src: '/images/galeria/foto-07.jpg', title: 'Movimentação náutica na orla da Marina', category: 'Guarda Náutica & Tratores', desc: 'Acesso fácil e rápido às águas do Guaíba.' },
      { id: 'f08', src: '/images/galeria/foto-08.jpg', title: 'Paz e descanso na prainha da Marina', category: 'Natureza & Convivência', desc: 'O convite perfeito para desacelerar à beira d’água.' },
      { id: 'f09', src: '/images/galeria/foto-09.jpg', title: 'O dourado clássico do pôr do sol no Guaíba', category: 'Pôr do Sol & Paisagem', desc: 'Cenário cinematográfico para finais de tarde e celebrações.' },
      { id: 'f10', src: '/images/galeria/foto-10.jpg', title: 'Famílias reunidas na beira da rampa', category: 'Guarda Náutica & Tratores', desc: 'Integração e apoio completo aos navegadores.' },
      { id: 'f11', src: '/images/galeria/foto-11.jpg', title: 'Saída de Jet Ski pelo Rio Guaíba', category: 'Lazer na Água & Gastronomia', desc: 'Praticidade total para curtir seu jet ski sem amarras.' },
      { id: 'f12', src: '/images/galeria/foto-12.jpg', title: 'Navegando pelas águas cristalinas e ilhas', category: 'Lazer na Água & Gastronomia', desc: 'Liberdade para explorar os melhores pontos do Guaíba.' },
      { id: 'f13', src: '/images/galeria/foto-13.jpg', title: 'Horizonte iluminado no entardecer', category: 'Pôr do Sol & Paisagem', desc: 'Vista limpa e privilegiada da nossa orla.' },
      { id: 'f14', src: '/images/galeria/foto-14.jpg', title: 'Brilho do sol sobre o Rio Guaíba', category: 'Lazer na Água & Gastronomia', desc: 'Dias de sol aproveitados ao máximo na água.' },
      { id: 'f15', src: '/images/galeria/foto-15.jpg', title: 'Navegação ao pôr do sol', category: 'Pôr do Sol & Paisagem', desc: 'Retorno tranquilo para a marina no fim do dia.' },
      { id: 'f16', src: '/images/galeria/foto-16.jpg', title: 'Vista do painel do Jet Ski ao entardecer', category: 'Lazer na Água & Gastronomia', desc: 'Experiência náutica única em Porto Alegre.' },
      { id: 'f17', src: '/images/galeria/foto-17.jpg', title: 'Parada nas praias e ilhas do Guaíba', category: 'Lazer na Água & Gastronomia', desc: 'Roteiros perfeitos partindo da Marina Refúgio.' },
      { id: 'f18', src: '/images/galeria/foto-18.jpg', title: 'Brinde especial ao pôr do sol na Marina', category: 'Espaço para Eventos', desc: 'Celebrações inesquecíveis à beira do rio.' },
      { id: 'f19', src: '/images/galeria/foto-19.jpg', title: 'Sede acolhedora e alameda arborizada', category: 'Natureza & Convivência', desc: 'Estrutura rústica e charmosa em meio ao verde.' },
      { id: 'f20', src: '/images/galeria/foto-20.jpg', title: 'Pavilhão coberto para guarda de lanchas', category: 'Guarda Náutica & Tratores', desc: 'Proteção completa contra sol e chuva para sua embarcação.' },
      { id: 'f21', src: '/images/galeria/foto-21.jpg', title: 'Veleiros e barcos na paisagem da marina', category: 'Pôr do Sol & Paisagem', desc: 'Visual clássico da orla sul de Porto Alegre.' },
      { id: 'f22', src: '/images/galeria/foto-22.jpg', title: 'Encontro do céu azul com o Guaíba', category: 'Pôr do Sol & Paisagem', desc: 'Tranquilidade absoluta para navegar em família.' },
      { id: 'f23', src: '/images/galeria/foto-23.jpg', title: 'Luz da manhã entre as árvores da Marina', category: 'Natureza & Convivência', desc: 'Amplo espaço gramado e arborizado.' },
      { id: 'f24', src: '/images/galeria/foto-24.jpg', title: 'Vista da prainha e área de preservação', category: 'Natureza & Convivência', desc: 'Contato verdadeiro com a natureza.' },
      { id: 'f25', src: '/images/galeria/foto-25.jpg', title: 'Conforto a bordo navegando no Guaíba', category: 'Lazer na Água & Gastronomia', desc: 'Sua lancha sempre pronta para sair.' },
      { id: 'f26', src: '/images/galeria/foto-26.jpg', title: 'Símbolo oficial da Marina Refúgio', category: 'Natureza & Convivência', desc: 'Tradição, amizade e hospitalidade náutica.' },
      { id: 'f27', src: '/images/galeria/foto-27.jpg', title: 'Gastronomia, petiscos e bons momentos', category: 'Lazer na Água & Gastronomia', desc: 'Churrasco, cerveja gelada e confraternização.' },
      { id: 'f28', src: '/images/galeria/foto-28.jpg', title: 'Trator New Holland posicionando lancha na água', category: 'Guarda Náutica & Tratores', desc: 'Operação segura realizada pela nossa equipe.' },
      { id: 'f29', src: '/images/galeria/foto-29.jpg', title: 'Família saindo para passeio de lancha', category: 'Lazer na Água & Gastronomia', desc: 'Momentos que ficam guardados na memória.' },
      { id: 'f30', src: '/images/galeria/foto-30.jpg', title: 'Pátio amplo, estacionamento e tratores', category: 'Guarda Náutica & Tratores', desc: 'Comodidade desde a chegada até a entrada na água.' },
      { id: 'f31', src: '/images/galeria/foto-31.jpg', title: 'Silhueta náutica no entardecer dourado', category: 'Pôr do Sol & Paisagem', desc: 'A magia do fim de tarde na Marina Refúgio.' },
      { id: 'f32', src: '/images/galeria/foto-32.jpg', title: 'Reflexo do sol poente nas águas calmas', category: 'Pôr do Sol & Paisagem', desc: 'Paz e contemplação à beira do rio.' },
      { id: 'f33', src: '/images/galeria/foto-33.jpg', title: 'Tenda cristal montada à beira do Guaíba para evento', category: 'Espaço para Eventos', desc: 'Estrutura elegante integrada às árvores e com vista para o rio.' },
      { id: 'f34', src: '/images/galeria/foto-34.jpg', title: 'Iluminação cênica noturna em festa na Marina', category: 'Espaço para Eventos', desc: 'O espaço ganha vida à noite para casamentos, 15 anos e festas.' },
      { id: 'f35', src: '/images/galeria/foto-35.jpg', title: 'Recepção ao ar livre sob tenda transparente', category: 'Espaço para Eventos', desc: 'Liberdade para decorar e montar o layout perfeito para seus convidados.' },
      { id: 'f36', src: '/images/galeria/foto-36.jpg', title: 'Área coberta de apoio, bar e convivência para eventos', category: 'Espaço para Eventos', desc: 'Amplo espaço integrado para buffet e confraternização.' },
      { id: 'f37', src: '/images/galeria/foto-37.jpg', title: 'Pista e palco iluminados em evento noturno', category: 'Espaço para Eventos', desc: 'Estrutura versátil para shows, DJs e celebrações completas.' },
      { id: 'f38', src: '/images/galeria/foto-38.jpg', title: 'Mirante natural da Marina ao entardecer', category: 'Pôr do Sol & Paisagem', desc: 'Um refúgio único em Porto Alegre.' },
      { id: 'f39', src: '/images/galeria/foto-39.jpg', title: 'Frota de tratores New Holland e rampa náutica', category: 'Guarda Náutica & Tratores', desc: 'Potência e segurança para embarcações de diversos portes.' },
    ],
  },
  videosSection: {
    subtitleTop: 'Assista à Marina em movimento e nossa entrevista na TV',
    titleMain: 'Galeria de Vídeos & TV',
    description:
      'Confira os destaques da participação do Fernando na TV apresentando a Marina Refúgio, além de vídeos reais da nossa operação de rampa, pôr do sol e lazer no Guaíba.',
    homeButtonText: 'Ver Todos os 21 Vídeos na Galeria (/videos)',
    homePreviewCount: 4,
    pageHeaderTitle: 'Galeria de Vídeos & Marina na TV',
    pageHeaderSubtitle: 'Entrevistas, Operação Náutica, Eventos e Pôr do Sol no Guaíba',
    pageBannerTag: 'Acervo Audiovisual • 21 Vídeos Reais',
    pageBannerTitle: 'Marina Refúgio em Movimento',
    pageBannerDesc:
      'Assista aos cortes da entrevista do Fernando na TV e veja de perto a rotina da nossa marina, a descida de embarcações e o clima de good vibes à beira do Guaíba.',
    items: [
      {
        id: 'tv01',
        src: '/videos/tv-fernando-01.mp4',
        poster: '/images/galeria/foto-01.jpg',
        title: 'Fernando na TV — Apresentação da Marina Refúgio (Parte 1)',
        category: 'Fernando na TV (Entrevista)',
        aspect: 'vertical',
        desc: 'Conheça a história, o propósito familiar e a localização privilegiada da Marina Refúgio em Porto Alegre.',
      },
      {
        id: 'tv02',
        src: '/videos/tv-fernando-02.mp4',
        poster: '/images/galeria/foto-20.jpg',
        title: 'Fernando na TV — Estrutura de Guarda Náutica e Apoio (Parte 2)',
        category: 'Fernando na TV (Entrevista)',
        aspect: 'vertical',
        desc: 'Detalhes sobre como funciona o cuidado com lanchas, barcos, jet skis e motorhomes na Marina.',
      },
      {
        id: 'tv03',
        src: '/videos/tv-fernando-03.mp4',
        poster: '/images/galeria/foto-24.jpg',
        title: 'Fernando na TV — Preservação Ambiental e Natureza (Parte 3)',
        category: 'Fernando na TV (Entrevista)',
        aspect: 'vertical',
        desc: 'O cuidado com a fauna, flora e a experiência de conviver em uma área preservada à beira do Guaíba.',
      },
      {
        id: 'tv04',
        src: '/videos/tv-fernando-04.mp4',
        poster: '/images/galeria/foto-33.jpg',
        title: 'Fernando na TV — Espaço para Eventos e Celebrações (Parte 4)',
        category: 'Fernando na TV (Entrevista)',
        aspect: 'vertical',
        desc: 'Como realizar casamentos, aniversários e eventos corporativos de frente para o Rio Guaíba.',
      },
      {
        id: 'tv05',
        src: '/videos/tv-fernando-05.mp4',
        poster: '/images/galeria/foto-02.jpg',
        title: 'Fernando na TV — Ambiente Familiar e Convivência (Parte 5)',
        category: 'Fernando na TV (Entrevista)',
        aspect: 'vertical',
        desc: 'Por que os frequentadores consideram a Marina Refúgio uma verdadeira segunda casa.',
      },
      {
        id: 'tv06',
        src: '/videos/tv-fernando-06.mp4',
        poster: '/images/galeria/foto-08.jpg',
        title: 'Fernando na TV — Modalidades Diarista e Acesso (Parte 6)',
        category: 'Fernando na TV (Entrevista)',
        aspect: 'vertical',
        desc: 'Opções acessíveis para quem quer curtir o rio por diária ou visitar o espaço.',
      },
      {
        id: 'tv07',
        src: '/videos/tv-fernando-07.mp4',
        poster: '/images/galeria/foto-09.jpg',
        title: 'Fernando na TV — Convite Especial para Conhecer a Marina (Parte 7)',
        category: 'Fernando na TV (Entrevista)',
        aspect: 'vertical',
        desc: 'Encerramento da entrevista e convite para agendar sua visita pelo WhatsApp.',
      },
      {
        id: 'mv01',
        src: '/videos/marina-video-01.mp4',
        poster: '/images/galeria/foto-39.jpg',
        title: 'Operação de Rampa e Movimento à Beira do Guaíba',
        category: 'Estrutura & Guarda Náutica',
        aspect: 'horizontal',
        desc: 'Veja a praticidade da nossa estrutura de rampa e o visual da orla.',
      },
      {
        id: 'mv02',
        src: '/videos/marina-video-02.mp4',
        poster: '/images/galeria/foto-28.jpg',
        title: 'Manobra Segura com Trator na Água',
        category: 'Estrutura & Guarda Náutica',
        aspect: 'horizontal',
        desc: 'Agilidade e segurança para colocar e retirar sua embarcação.',
      },
      {
        id: 'mv03',
        src: '/videos/marina-video-03.mp4',
        poster: '/images/galeria/foto-12.jpg',
        title: 'Navegando pelo Rio Guaíba em Dia de Sol',
        category: 'Lazer & Navegação',
        aspect: 'horizontal',
        desc: 'A sensação de liberdade partindo da Marina Refúgio.',
      },
      {
        id: 'mv04',
        src: '/videos/marina-video-04.mp4',
        poster: '/images/galeria/foto-13.jpg',
        title: 'Entardecer Dourado na Orla da Marina',
        category: 'Pôr do Sol & Eventos',
        aspect: 'horizontal',
        desc: 'O espetáculo da natureza todos os dias no nosso deck e prainha.',
      },
      {
        id: 'mv05',
        src: '/videos/marina-video-05.mp4',
        poster: '/images/galeria/foto-19.jpg',
        title: 'Área Verde e Tranquilidade entre as Árvores',
        category: 'Pôr do Sol & Eventos',
        aspect: 'horizontal',
        desc: 'Sombra, brisa do rio e paz para toda a família.',
      },
      {
        id: 'mv06',
        src: '/videos/marina-video-06.mp4',
        poster: '/images/galeria/foto-29.jpg',
        title: 'Saída de Lancha para Passeio em Família',
        category: 'Lazer & Navegação',
        aspect: 'horizontal',
        desc: 'Comodidade total para você aproveitar apenas a melhor parte do passeio.',
      },
      {
        id: 'mv07',
        src: '/videos/marina-video-07.mp4',
        poster: '/images/galeria/foto-11.jpg',
        title: 'Lazer de Jet Ski nas Águas do Guaíba',
        category: 'Lazer & Navegação',
        aspect: 'horizontal',
        desc: 'Acesso rápido para motos aquáticas e botes.',
      },
      {
        id: 'mv08',
        src: '/videos/marina-video-08.mp4',
        poster: '/images/galeria/foto-30.jpg',
        title: 'Bastidores do Pátio Náutico e Estrutura',
        category: 'Estrutura & Guarda Náutica',
        aspect: 'horizontal',
        desc: 'Organização e amplo espaço para manobras e guarda.',
      },
      {
        id: 'mv09',
        src: '/videos/marina-video-09.mp4',
        poster: '/images/galeria/foto-15.jpg',
        title: 'Fim de Tarde Inesquecível à Beira-Rio',
        category: 'Pôr do Sol & Eventos',
        aspect: 'horizontal',
        desc: 'Good vibes, chimarrão e a melhor vista de Porto Alegre.',
      },
      {
        id: 'mv10',
        src: '/videos/marina-video-10.mp4',
        poster: '/images/galeria/foto-25.jpg',
        title: 'Roteiro Náutico pelas Ilhas e Praias',
        category: 'Lazer & Navegação',
        aspect: 'horizontal',
        desc: 'Viva o melhor do Rio Guaíba com apoio completo.',
      },
      {
        id: 'mv11',
        src: '/videos/marina-video-11.mp4',
        poster: '/images/galeria/foto-32.jpg',
        title: 'Contemplação e Brisa do Guaíba',
        category: 'Pôr do Sol & Eventos',
        aspect: 'horizontal',
        desc: 'Seu refúgio particular junto à natureza.',
      },
      {
        id: 'mv12',
        src: '/videos/marina-video-12.mp4',
        poster: '/images/galeria/foto-34.jpg',
        title: 'Evento Montado e Iluminação Especial na Marina',
        category: 'Pôr do Sol & Eventos',
        aspect: 'horizontal',
        desc: 'Veja como o espaço fica incrível preparado para festas e celebrações.',
      },
      {
        id: 'mv13',
        src: '/videos/marina-video-13.mp4',
        poster: '/images/galeria/foto-05.jpg',
        title: 'Apoio Operacional na Rampa da Marina',
        category: 'Estrutura & Guarda Náutica',
        aspect: 'horizontal',
        desc: 'Equipe sempre pronta para auxiliar sua descida e subida.',
      },
      {
        id: 'mv14',
        src: '/videos/marina-video-14.mp4',
        poster: '/images/galeria/foto-38.jpg',
        title: 'Panorama Geral da Orla Marina Refúgio',
        category: 'Pôr do Sol & Eventos',
        aspect: 'horizontal',
        desc: 'Natureza exuberante esperando pela sua visita.',
      },
    ],
  },
  locationSection: {
    subtitleTop: 'Venha tomar um chimarrão e conhecer de perto',
    titleMain: 'Localização & Visitas',
    description:
      'Estamos às margens do Rio Guaíba em Porto Alegre/RS, em uma área de preservação ambiental de fácil acesso e com estacionamento amplo.',
    items: [
      {
        name: 'Sede & Pátio Náutico\nMarina Refúgio',
        img: '/images/galeria/foto-01.jpg',
        mapQuery: 'Marina Refugio Porto Alegre RS',
        mapTitle: 'Localização Marina Refúgio — Porto Alegre / RS',
        address: 'Orla do Rio Guaíba — Porto Alegre, RS (Agende sua visita pelo WhatsApp)',
        ctaText: 'Agendar Visita Presencial',
      },
    ],
  },
  blogSection: {
    subtitleTop: 'Conteúdos, Dicas Náuticas & Eventos',
    titleMain: 'Blog da Marina Refúgio',
    description:
      'Artigos sobre vida náutica no Guaíba, cuidados com lanchas e jet skis, dicas para eventos ao ar livre e novidades da Marina Refúgio.',
    homeButtonText: 'Ver Todos os Artigos no Blog (/blog)',
    homePreviewCount: 3,
    pageHeaderTitle: 'Blog da Marina Refúgio',
    pageHeaderSubtitle: 'Vida Náutica, Eventos à Beira-Rio & Natureza no Guaíba',
    pageBannerTag: 'Conteúdos & Lifestyle Náutico',
    pageBannerTitle: 'Blog Oficial Marina Refúgio',
    pageBannerDesc:
      'Dicas para navegadores, inspirações para casamentos e eventos ao pôr do sol e histórias da nossa comunidade à beira do Guaíba.',
    searchPlaceholder: 'Pesquisar artigo por assunto, palavra-chave ou título...',
    postsPerPage: 6,
    defaultAuthor: 'Equipe Marina Refúgio (Cláudia & Fernando)',
    articleCtaTitle: 'Quer viver essa experiência de perto na Marina Refúgio?',
    articleCtaDesc:
      'Fale agora com a Cláudia e o Fernando pelo WhatsApp para consultar vagas náuticas, diárias ou agendar uma visita para o seu evento!',
    pageFooterText: '© Marina Refúgio — Blog Oficial & Conteúdos Náuticos',
    posts: [
      {
        id: 'guarda-nautica-lanchas-jet-skis-guaiba',
        title: 'Por que a guarda náutica coberta e o apoio de rampa fazem toda a diferença para sua lancha ou jet ski',
        category: 'Vida Náutica',
        date: '12 Nov 2026',
        readTime: '4 min de leitura',
        image: '/images/galeria/foto-39.jpg',
        excerpt:
          'Descubra como proteger o casco, estofados e motor da sua embarcação e sair para navegar no Guaíba sem esforço com tratores próprios na rampa.',
        content:
          'Quem tem lancha, barco ou jet ski sabe que a experiência de navegar começa muito antes de ligar o motor na água. Quando a embarcação fica exposta ao sol forte, sereno e chuva, o desgaste de estofados, pintura em gel coat e componentes elétricos acelera drasticamente.\n\n1. Pavilhão coberto e pátio seguro\nNa Marina Refúgio, sua embarcação fica protegida em estrutura coberta e monitorada, preservando o valor de revenda e mantendo o barco sempre limpo e pronto para o passeio.\n\n2. Operação de rampa com tratores próprios New Holland\nEsqueça o estresse de manobrar reboques pesados com seu carro na beira da água. Nossa equipe utiliza tratores de alta tração próprios para rampa náutica, colocando e retirando sua lancha ou jet ski em poucos minutos.\n\n3. Planos para Mensalistas e Diaristas\nSeja para deixar sua embarcação o ano inteiro conosco ou para utilizar nossa rampa e estrutura por diária nos finais de semana, você conta com zero burocracia e um ambiente 100% familiar.',
      },
      {
        id: 'casamento-e-eventos-ao-por-do-sol-no-guaiba',
        title: 'Como organizar um casamento, aniversário ou evento corporativo inesquecível à beira do Guaíba',
        category: 'Eventos à Beira-Rio',
        date: '06 Nov 2026',
        readTime: '5 min de leitura',
        image: '/images/galeria/foto-33.jpg',
        excerpt:
          'Veja como unir o pôr do sol mais famoso de Porto Alegre, árvores centenárias e tendas cristal com total liberdade para escolher seus fornecedores.',
        content:
          'Realizar um evento ao ar livre de frente para o Rio Guaíba é o sonho de muitos casais, aniversariantes e empresas que buscam sair dos salões fechados tradicionais.\n\n1. Liberdade total de personalização\nNa Marina Refúgio, nosso formato é transparente e flexível: nós fornecemos a locação da ampla área externa em preservação ambiental, estacionamento privativo para os convidados e infraestrutura de banheiros. Assim, você tem liberdade absoluta para trazer seu buffet preferido, decorador, som e bebidas sem taxas de exclusividade.\n\n2. Do pôr do sol dourado à festa noturna iluminada\nO espaço permite iniciar a cerimônia ou recepção no fim da tarde — aproveitando a luz natural e o pôr do sol no rio — e seguir noite adentro sob tendas cristal transparentes com iluminação cênica nas árvores.\n\n3. Conforto e fácil acesso em Porto Alegre\nCom amplo espaço de estacionamento interno e contato direto com a natureza, seus convidados vivem a sensação de estar em um refúgio fora da cidade, mas dentro de Porto Alegre.',
      },
      {
        id: 'onde-o-guaiba-encontra-a-tranquilidade-em-familia',
        title: 'Onde o Guaíba encontra a tranquilidade em família: a essência de segunda casa da Marina Refúgio',
        category: 'Natureza & Lifestyle',
        date: '28 Out 2026',
        readTime: '3 min de leitura',
        image: '/images/galeria/foto-02.jpg',
        excerpt:
          'Mais do que guardar barcos, criamos um ponto de encontro para famílias, rodas de chimarrão, churrasco e amizades verdadeiras.',
        content:
          'Quando perguntam à Cláudia e ao Fernando o que diferencia a Marina Refúgio, a resposta cabe em três expressões: Natureza, Tranquilidade e Good Vibes.\n\nDiferente de clubes impessoais ou marinas puramente comerciais, aqui cultivamos um relacionamento de amizade real com cada frequentador. É o lugar onde as crianças e os pets correm livres na sombra das árvores, onde o chimarrão passa de mão em mão na beira da praia de rio e onde o churrasco de sábado se estende até o último raio de sol no horizonte.\n\nMesmo que você ainda não tenha uma embarcação, pode conhecer nossos planos de acesso individual ou diarista mediante agendamento e descobrir por que tantos frequentadores chamam a Marina Refúgio de sua segunda casa em Porto Alegre.',
      },
      {
        id: 'destaques-fernando-na-tv-marina-refugio',
        title: 'Marina Refúgio na TV: confira os principais destaques da entrevista do Fernando',
        category: 'Marina na Mídia',
        date: '02 Nov 2026',
        readTime: '3 min de leitura',
        image: '/images/galeria/foto-09.jpg',
        excerpt:
          'Assista aos 7 cortes especiais da participação do Fernando na televisão falando sobre navegação no Guaíba, preservação ambiental e eventos.',
        content:
          'Em recente participação na TV, o Fernando compartilhou a trajetória da Marina Refúgio, os cuidados essenciais com a preservação ambiental às margens do Guaíba e o crescimento da procura por lazer náutico familiar em Porto Alegre.\n\nDurante a entrevista, foram abordados temas como:\n• A segurança e praticidade na guarda de lanchas, jet skis e motorhomes;\n• A abertura do espaço para eventos ao ar livre (casamentos, aniversários e confraternizações);\n• A importância de manter um ambiente acolhedor e familiar.\n\nVocê pode assistir a todos os 7 vídeos completos diretamente na nossa aba exclusiva de Vídeos (/videos) aqui no site!',
      },
    ],
  },
  testimonials: [
    {
      name: 'Ricardo & Família',
      role: 'Mensalista — Lancha',
      avatar: '/images/cliente1.webp',
      text: 'Mais do que uma marina, a Marina Refúgio virou nossa segunda casa de fim de semana. O cuidado do Fernando e da Cláudia com o nosso barco, a agilidade dos tratores na rampa e o clima familiar não têm igual em Porto Alegre!',
    },
    {
      name: 'Camila & Eduardo',
      role: 'Casamento à Beira do Guaíba',
      avatar: '/images/cliente2.webp',
      text: 'Fizemos nossa celebração no fim de tarde com tenda cristal entre as árvores e foi mágico! Nossos convidados ficaram encantados com o pôr do sol no Guaíba, o estacionamento amplo e a liberdade que tivemos para montar nossa festa.',
    },
    {
      name: 'Marcelo Silveira',
      role: 'Frequentador — Jet Ski & Diarista',
      avatar: '/images/cliente3.webp',
      text: 'Ambiente 100% good vibes, seguro e sem burocracia. Chego com a família, o pessoal já apoia na descida pra água e no fim do dia ainda tomamos um chimarrão olhando o pôr do sol mais bonito do Guaíba.',
    },
  ],
  footer: {
    onlineBannerDesc:
      'Consulte vagas náuticas (lanchas, jet skis e motorhomes), diárias ou agende uma visita para o seu evento pelo WhatsApp',
    brandDescription:
      'Natureza, tranquilidade e good vibes à beira do Rio Guaíba. Sua segunda casa em Porto Alegre para lazer náutico familiar e eventos inesquecíveis.',
    companyName: 'MARINA REFÚGIO — GUARDA NÁUTICA & EVENTOS',
    companyLocation: 'Orla do Rio Guaíba • Porto Alegre • RS',
    sandBannerText: 'MARINA REFÚGIO',
    sandBannerSubtitle: 'PASSE O MOUSE OU TOQUE NAS AREIAS DO GUAÍBA',
    usefulLinksTitle: 'Navegação rápida',
    usefulLinks: [
      { label: 'Início', href: '#topo' },
      { label: 'Sobre a Marina', href: '#sobre' },
      { label: 'Guarda Náutica', href: '#nautica' },
      { label: 'Espaço para Eventos', href: '#eventos' },
      { label: 'Modalidades e Planos', href: '#planos' },
      { label: 'Galeria de Fotos (/fotos)', href: '/fotos' },
      { label: 'Vídeos & TV (/videos)', href: '/videos' },
      { label: 'Blog da Marina (/blog)', href: '/blog' },
    ],
    socialTitle: 'Canais oficiais',
    socialLinks: [
      {
        platform: 'WhatsApp',
        icon: 'fab fa-whatsapp',
        url: 'https://wa.me/5551999009900',
      },
      {
        platform: 'Instagram',
        icon: 'fab fa-instagram',
        url: 'https://www.instagram.com/',
      },
      {
        platform: 'Facebook',
        icon: 'fab fa-facebook',
        url: 'https://www.facebook.com/',
      },
    ],
  },
}

export function loadSiteData() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return DEFAULT_SITE_DATA
    const parsed = JSON.parse(raw)

    return {
      ...DEFAULT_SITE_DATA,
      ...parsed,
      security: {
        ...DEFAULT_SITE_DATA.security,
        ...(parsed.security || {}),
      },
      clowayConfig: {
        ...DEFAULT_SITE_DATA.clowayConfig,
        ...(parsed.clowayConfig || {}),
      },
      header: {
        ...DEFAULT_SITE_DATA.header,
        ...(parsed.header || {}),
        navLinks:
          Array.isArray(parsed.header?.navLinks) && parsed.header.navLinks.length > 0
            ? parsed.header.navLinks
            : DEFAULT_SITE_DATA.header.navLinks,
      },
      hero: { ...DEFAULT_SITE_DATA.hero, ...(parsed.hero || {}) },
      servicesShowcase: {
        ...DEFAULT_SITE_DATA.servicesShowcase,
        ...(parsed.servicesShowcase || {}),
        items:
          Array.isArray(parsed.servicesShowcase?.items) &&
          parsed.servicesShowcase.items.length > 0
            ? parsed.servicesShowcase.items
            : DEFAULT_SITE_DATA.servicesShowcase.items,
      },
      workshopAndStoreSection: {
        ...DEFAULT_SITE_DATA.workshopAndStoreSection,
        ...(parsed.workshopAndStoreSection || {}),
        workshop: {
          ...DEFAULT_SITE_DATA.workshopAndStoreSection.workshop,
          ...(parsed.workshopAndStoreSection?.workshop || {}),
        },
        store: {
          ...DEFAULT_SITE_DATA.workshopAndStoreSection.store,
          ...(parsed.workshopAndStoreSection?.store || {}),
        },
      },
      about: { ...DEFAULT_SITE_DATA.about, ...(parsed.about || {}) },
      nauticalSection: {
        ...DEFAULT_SITE_DATA.nauticalSection,
        ...(parsed.nauticalSection || {}),
      },
      eventsSection: {
        ...DEFAULT_SITE_DATA.eventsSection,
        ...(parsed.eventsSection || {}),
      },
      plansSection: {
        ...DEFAULT_SITE_DATA.plansSection,
        ...(parsed.plansSection || {}),
        plansList:
          Array.isArray(parsed.plansSection?.plansList) && parsed.plansSection.plansList.length > 0
            ? parsed.plansSection.plansList
            : DEFAULT_SITE_DATA.plansSection.plansList,
      },
      photosSection: {
        ...DEFAULT_SITE_DATA.photosSection,
        ...(parsed.photosSection || {}),
        items:
          Array.isArray(parsed.photosSection?.items) && parsed.photosSection.items.length > 0
            ? parsed.photosSection.items
            : DEFAULT_SITE_DATA.photosSection.items,
      },
      videosSection: {
        ...DEFAULT_SITE_DATA.videosSection,
        ...(parsed.videosSection || {}),
        items:
          Array.isArray(parsed.videosSection?.items) && parsed.videosSection.items.length > 0
            ? parsed.videosSection.items
            : DEFAULT_SITE_DATA.videosSection.items,
      },
      locationSection: {
        ...DEFAULT_SITE_DATA.locationSection,
        ...(parsed.locationSection || {}),
      },
      blogSection: {
        ...DEFAULT_SITE_DATA.blogSection,
        ...(parsed.blogSection || {}),
      },
      footer: {
        ...DEFAULT_SITE_DATA.footer,
        ...(parsed.footer || {}),
        usefulLinks:
          Array.isArray(parsed.footer?.usefulLinks) && parsed.footer.usefulLinks.length > 0
            ? parsed.footer.usefulLinks
            : DEFAULT_SITE_DATA.footer.usefulLinks,
        socialLinks:
          Array.isArray(parsed.footer?.socialLinks) && parsed.footer.socialLinks.length > 0
            ? parsed.footer.socialLinks
            : DEFAULT_SITE_DATA.footer.socialLinks,
      },
    }
  } catch {
    return DEFAULT_SITE_DATA
  }
}

export function saveSiteData(data) {
  try {
    const cleanData = JSON.parse(JSON.stringify(data || {}))
    if (cleanData.security) {
      delete cleanData.security.adminPass
      delete cleanData.security.gatePass
      delete cleanData.security.newAdminPass
    }
    localStorage.setItem(STORAGE_KEY, JSON.stringify(cleanData))
    const authToken = sessionStorage.getItem('marina_cms_auth_token') || ''
    fetch('/api-cms.php', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-CMS-Auth': authToken,
      },
      body: JSON.stringify(cleanData),
    }).catch(() => {})
    return true
  } catch {
    return false
  }
}

export function resetSiteData() {
  try {
    localStorage.removeItem(STORAGE_KEY)
    const authToken = sessionStorage.getItem('marina_cms_auth_token') || ''
    fetch('/api-cms.php', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-CMS-Auth': authToken,
      },
      body: JSON.stringify({ action: 'reset' }),
    }).catch(() => {})
  } catch {
    // ignore
  }
  return DEFAULT_SITE_DATA
}

export async function syncFromPhpServer(onUpdate) {
  try {
    const res = await fetch('/api-cms.php?t=' + Date.now(), {
      headers: { Accept: 'application/json' },
    })
    if (!res.ok) return
    const text = await res.text()
    if (!text || text.trim().startsWith('<?php') || text.trim().startsWith('<')) return
    const json = JSON.parse(text)
    if (json && json.header && json.hero) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(json))
      if (onUpdate) onUpdate(loadSiteData())
    }
  } catch {
    // Fallback silencioso para localStorage/DEFAULT_SITE_DATA quando em ambiente sem PHP (ex: Vercel)
  }
}

