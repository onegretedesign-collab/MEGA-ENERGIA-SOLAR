export const COMPANY_INFO = {
  name: 'Mega Energia Solar',
  slogan: 'Reduza sua conta em até 90%',
  foundedYear: 2019,
  coverage: 'Todo o estado de Goiás',
  cnpj: '33.887.232/0001-62',
  cep: '75860-000',
  email: 'megaenergiasolar@gmail.com',
  emailHref: 'mailto:megaenergiasolar@gmail.com',
  services: 'Energia Solar Fotovoltaica — Sistemas ON-GRID, OFF-GRID e Usinas de Investimentos',
  address: 'Av. Dom Pedro I, nº 165 - Centro, Quirinópolis, Goiás, Brasil · CEP: 75860-000',
  addressShort: 'Av. Dom Pedro I, nº 165 - Centro, Quirinópolis - GO · CEP 75860-000',
  whatsappDisplay: '(64) 98422-5107',
  whatsappRaw: '5564984225107',
  whatsappSecondaryDisplay: '(64) 98458-1293',
  whatsappSecondaryHref:
    'https://api.whatsapp.com/send?phone=5564984581293&text=Ol%C3%A1%2C%20gostaria%20de%20saber%20mais',
  phoneDisplay: '(64) 3651-4846',
  phoneHref: 'tel:+556436514846',
  whatsappHref:
    'https://api.whatsapp.com/send?phone=5564984225107&text=Ol%C3%A1%2C%20gostaria%20de%20saber%20mais',
  instagramHandle: '@mega.energiasolar',
  instagramHref: 'https://www.instagram.com/mega.energiasolar/',
  mapEmbedUrl:
    'https://www.google.com/maps?q=Av.+Dom+Pedro+I,+165,+Centro,+Quirin%C3%B3polis,+GO,+Brasil&output=embed',
  cityRegion: 'Quirinópolis e todo o estado de Goiás',
  ownerEmail: 'onegretedesign@gmail.com',
} as const;

export const COMPANY_ABOUT = {
  intro:
    'A Mega Energia Solar atua no mercado desde 2019 no ramo de energia solar fotovoltaica, transformando a luz do sol em fonte limpa e renovável para gerar economia real.',
  solutions:
    'Trabalhamos com soluções elétricas completas, prestando serviços especializados e oferecendo produtos de alta performance no setor de energias renováveis. Com sede em Quirinópolis, atendemos todo o estado de Goiás.',
  investmentPlants:
    'Atuamos também com usinas de investimentos — desde a engenharia e montagem completa até a locação da usina com contrato de 10 anos.',
  socioenvironmentalPolicy:
    'Nosso compromisso com a sociedade é minimizar os impactos ambientais e estabelecer o compromisso da empresa com o desenvolvimento sustentável, colaborando para o crescimento econômico consciente e a preservação da biodiversidade e do meio ambiente.',
} as const;

export const COMPANY_PILLARS = [
  {
    id: 'fidelidade',
    title: 'Fidelidade com o cliente',
    description: 'Relacionamento transparente e suporte técnico próximo antes, durante e após a instalação.',
  },
  {
    id: 'qualidade',
    title: 'Qualidade',
    description: 'Equipamentos certificados de primeira linha e execução com alto padrão de engenharia.',
  },
  {
    id: 'seguranca',
    title: 'Segurança e Meio Ambiente',
    description: 'Operação segura em conformidade técnica com foco em energia limpa e sustentável.',
  },
  {
    id: 'prazos',
    title: 'Prazos',
    description: 'Compromisso rigoroso com o cronograma de projeto, homologação e entrega da usina.',
  },
] as const;

export const COMPANY_MVV = [
  {
    id: 'missao',
    label: 'Missão',
    text: 'Oferecer soluções completas e inovadoras de qualidade, promovendo o desenvolvimento da energia solar fotovoltaica no Brasil.',
  },
  {
    id: 'visao',
    label: 'Visão',
    text: 'Ser reconhecida como referência em soluções fotovoltaicas de geração e distribuição renovável, com qualidade, design, segurança e gestão de projetos.',
  },
  {
    id: 'valores',
    label: 'Valores',
    text: 'Ter clientes 100% satisfeitos com o nosso trabalho, valorizando cada cliente e mantendo respeito permanente ao meio ambiente.',
  },
] as const;

export const SOLAR_ADVANTAGES = [
  {
    id: 'economia',
    metric: 'Até 95%',
    title: 'Economia na conta de energia',
    description: 'Redução expressiva no custo mensal de eletricidade em residências, empresas e propriedades rurais.',
  },
  {
    id: 'vida-util',
    metric: '+25 anos',
    title: 'Vida útil superior a 25 anos',
    description: 'Módulos fotovoltaicos de alta durabilidade com garantia de geração de longo prazo.',
  },
  {
    id: 'valorizacao',
    metric: 'Até 20%',
    title: 'Valorização do imóvel',
    description: 'Imóveis com geração solar própria tornam-se mais atrativos e valorizados no mercado.',
  },
  {
    id: 'sustentavel',
    metric: '100%',
    title: 'Energia limpa, barata e acessível',
    description: 'Fonte renovável inesgotável que reduz a pegada de carbono com manutenção mínima.',
  },
] as const;

export const RURAL_SOLAR_BENEFITS = [
  'Economia de até 95% nos custos de energia elétrica da propriedade',
  'Aumento direto da produtividade e do lucro no campo',
  'Fonte de energia limpa, estável e segura para irrigação e operações rurais',
  'Necessidade mínima de manutenção ao longo de décadas',
  'Retorno de investimento rápido com previsibilidade de custos',
] as const;

export function buildWhatsAppUrl(customMessage?: string): string {
  if (!customMessage) {
    return COMPANY_INFO.whatsappHref;
  }
  return `https://api.whatsapp.com/send?phone=${COMPANY_INFO.whatsappRaw}&text=${encodeURIComponent(
    customMessage
  )}`;
}

export const GENERATED_IMAGES = {
  hero: '/src/assets/images/hero_solar_quirinopolis_1795781753137.jpg',
  residential: '/src/assets/images/project_residential_solar_1795781754605.jpg',
  commercial: '/src/assets/images/project_commercial_solar_1795781755800.jpg',
  rural: '/src/assets/images/project_rural_offgrid_1795781756645.jpg',
} as const;

export const ETAPAS_INSTALACAO = [
  'Orçamento Aprovado',
  'Vistoria Técnica',
  'Projeto & Homologação',
  'Compra / Entrega de Equipamentos',
  'Instalação em Andamento',
  'Vistoria Final / Troca de Medidor',
  'Sistema Ativo (Concluído)',
] as const;

export const PORTFOLIO_PROJECTS = [
  {
    id: 'proj-1',
    title: 'Residência Jardim das Palmeiras',
    city: 'Quirinópolis - GO',
    category: 'Residencial' as const,
    systemType: 'ON-GRID' as const,
    powerKwp: 9.9,
    modules: 18,
    annualSavings: 14200,
    image: GENERATED_IMAGES.residential,
    summary: 'Economia média de 89% na fatura mensal com 18 módulos monocristalinos de 550W e monitoramento em tempo real.',
  },
  {
    id: 'proj-2',
    title: 'Centro Comercial & Atacarejo Cerrado',
    city: 'Rio Verde - GO',
    category: 'Comercial' as const,
    systemType: 'ON-GRID' as const,
    powerKwp: 74.8,
    modules: 136,
    annualSavings: 106800,
    image: GENERATED_IMAGES.commercial,
    summary: 'Cobertura fotovoltaica industrial alimentando câmaras frias e climatização com retorno de investimento em 2,9 anos.',
  },
  {
    id: 'proj-3',
    title: 'Fazenda Santa Clara — Irrigação e Sede',
    city: 'Quirinópolis - GO',
    category: 'Rural' as const,
    systemType: 'OFF-GRID' as const,
    powerKwp: 22.0,
    modules: 40,
    annualSavings: 34600,
    image: GENERATED_IMAGES.rural,
    summary: 'Sistema isolado com banco de baterias de lítio garantindo autonomia contínua para pivô, bombeamento e sede rural.',
  },
];

export const CLIENT_TESTIMONIALS = [
  {
    id: 'dep-1',
    name: 'Roberto Mendes Ferreira',
    role: 'Proprietário Rural',
    company: 'Fazenda Boa Esperança · Quirinópolis - GO',
    before: 'Pagava R$ 3.450/mês com quedas frequentes na rede rural.',
    outcome: 'Hoje opera com sistema híbrido/OFF-GRID de 22 kWp, conta reduzida em 88% e energia ininterrupta.',
  },
  {
    id: 'dep-2',
    name: 'Patrícia Alves de Souza',
    role: 'Diretora Administrativa',
    company: 'Supermercado Alvorada · Quirinópolis - GO',
    before: 'A conta de energia das câmaras frias consumia R$ 6.800 por mês.',
    outcome: 'Com 74,8 kWp instalados pela Mega Energia Solar, a fatura caiu para taxa mínima em 45 dias.',
  },
  {
    id: 'dep-3',
    name: 'Marcelo Henrique Costa',
    role: 'Engenheiro Civil',
    company: 'Residência Setor Central · São Simão - GO',
    before: 'Fatura mensal de R$ 1.150 no verão com quatro aparelhos de ar-condicionado.',
    outcome: 'Economia real de R$ 1.020/mês desde o primeiro ciclo e homologação entregue sem burocracia.',
  },
];
