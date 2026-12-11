/**
 * 多语言字典（UI 框架文案）。
 * 只翻译网站自身的界面文字（导航、按钮、栏目标题、FAQ、表单提示、页脚等）。
 * 产品型号、规格参数、CPU 参数、产品正文等由 CMS 管理，保持英文原文不翻译。
 *
 * 每种语言用 data-i18n 的 key 映射；en 即页面默认文本，无需运行时替换。
 */
export type LangCode = 'en' | 'ru' | 'ar' | 'es' | 'pt';

export const LANGUAGES: { code: LangCode; label: string; native: string; rtl?: boolean }[] = [
  { code: 'en', label: 'English', native: 'English' },
  { code: 'ru', label: 'Russian', native: 'Русский' },
  { code: 'ar', label: 'Arabic', native: 'العربية', rtl: true },
  { code: 'es', label: 'Spanish', native: 'Español' },
  { code: 'pt', label: 'Portuguese', native: 'Português' },
];

// 字典：key -> { 语言: 译文 }。en 可省略（页面默认即英文）。
type Entry = Partial<Record<LangCode, string>>;

export const DICT: Record<string, Entry> = {
  // ---- Header / 导航 ----
  'nav.home': { ru: 'Главная', ar: 'ال主页', es: 'Inicio', pt: 'Início' },
  'nav.products': { ru: 'Продукция', ar: 'المنتجات', es: 'Productos', pt: 'Produtos' },
  'nav.solutions': { ru: 'Решения', ar: 'الحلول', es: 'Soluciones', pt: 'Soluções' },
  'nav.downloads': { ru: 'Скачать', ar: 'التنزيلات', es: 'Descargas', pt: 'Downloads' },
  'nav.insights': { ru: 'Статьи', ar: 'المقالات', es: 'Artículos', pt: 'Artigos' },
  'nav.faq': { ru: 'Вопросы и ответы', ar: 'الأسئلة الشائعة', es: 'Preguntas frecuentes', pt: 'Perguntas frequentes' },
  'nav.contact': { ru: 'Контакты', ar: 'اتصل بنا', es: 'Contacto', pt: 'Contato' },
  'nav.quote': { ru: 'Запросить цену', ar: 'اطلب عرض سعر', es: 'Solicitar cotización', pt: 'Solicitar orçamento' },
  'nav.menu.browse': { ru: 'По категориям', ar: 'تصفح حسب الفئة', es: 'Por categoría', pt: 'Por categoria' },
  'nav.menu.featured': { ru: 'Популярные модели', ar: 'الطرازات الشائعة', es: 'Modelos destacados', pt: 'Modelos em destaque' },
  'nav.menu.viewAll': { ru: 'Все продукты', ar: 'عرض كل المنتجات', es: 'Ver todos los productos', pt: 'Ver todos os produtos' },
  'nav.menu.allDesc': { ru: 'Все линейки промышленных компьютеров', ar: 'جميع خطوط أجهزة الكمبيوتر الصناعية', es: 'Todas las líneas de computadoras industriales', pt: 'Todas as linhas de computadores industriais' },
  'nav.menu.products': { ru: 'продукты', ar: 'منتج', es: 'productos', pt: 'produtos' },
  'nav.toggle': { ru: 'Переключить меню', ar: 'تبديل القائمة', es: 'Alternar menú', pt: 'Alternar menu' },
  'topbar.tagline': { ru: 'Надёжные промышленные вычисления · Безвентиляторные · Edge AI · OEM/ODM', ar: 'حوسبة صناعية موثوقة · بدون مراوح · Edge AI · OEM/ODM', es: 'Computación industrial fiable · Sin ventilador · Edge AI · OEM/ODM', pt: 'Computação industrial confiável · Sem ventoinha · Edge AI · OEM/ODM' },

  // ---- 通用按钮 / 栏目小标 ----
  'common.learnMore': { ru: 'Подробнее →', ar: 'اعرف المزيد ←', es: 'Más información →', pt: 'Saiba mais →' },
  'common.viewAll': { ru: 'Все продукты →', ar: 'عرض كل المنتجات ←', es: 'Ver todos los productos →', pt: 'Ver todos os produtos →' },
  'common.contactTeam': { ru: 'Связаться с нами', ar: 'اتصل بفريقنا', es: 'Contactar con nuestro equipo', pt: 'Fale com nossa equipe' },
  'common.requestQuote': { ru: 'Запросить цену →', ar: 'اطلب عرض سعر ←', es: 'Solicitar cotización →', pt: 'Solicitar orçamento →' },
  'common.downloadDatasheet': { ru: 'Скачать спецификацию ↓', ar: 'تنزيل ورقة البيانات ↓', es: 'Descargar ficha técnica ↓', pt: 'Baixar folha de dados ↓' },
  'common.technicalData': { ru: 'Технические данные', ar: 'البيانات التقنية', es: 'Datos técnicos', pt: 'Dados técnicos' },
  'common.home': { ru: 'Главная', ar: 'الرئيسية', es: 'Inicio', pt: 'Início' },
  'common.products': { ru: 'Продукция', ar: 'المنتجات', es: 'Productos', pt: 'Produtos' },

  // ---- 首页 ----
  'home.eyebrow': { ru: 'Промышленные вычисления, созданные на десятилетия', ar: 'حوسبة صناعية مصممة لتدوم', es: 'Computación industrial diseñada para durar', pt: 'Computação industrial feita para durar' },
  'home.h1a': { ru: 'Вычисления, которые работают', ar: 'حوسبة تعمل', es: 'Computación que funciona', pt: 'Computação que funciona' },
  'home.h1b': { ru: 'там, где это важно.', ar: 'حيث يهم الأمر.', es: 'donde importa.', pt: 'onde importa.' },
  'home.lead': { ru: 'Безвентиляторные промышленные ПК, панельные компьютеры и платформы Edge AI для автоматизации, машинного зрения и суровых заводских условий.', ar: 'أجهزة كمبيوتر صناعية بدون مراوح وأجهزة لوحية ومنصات Edge AI مصممة للأتمتة والرؤية الحاسوبية وأقسى بيئات المصانع.', es: 'PC industriales sin ventilador, paneles y plataformas Edge AI diseñados para automatización, visión artificial y los entornos industriales más duros.', pt: 'PCs industriais sem ventilador, painéis e plataformas Edge AI para automação, visão computacional e os ambientes industriais mais severos.' },
  'home.explore': { ru: 'Смотреть продукты →', ar: 'استكشف المنتجات ←', es: 'Explorar productos →', pt: 'Explorar produtos →' },
  'home.talkEngineer': { ru: 'Поговорить с инженером', ar: 'تحدث مع مهندس', es: 'Habla con un ingeniero', pt: 'Fale com um engenheiro' },
  'home.statModels': { ru: 'моделей продукции', ar: 'طراز منتج', es: 'modelos de productos', pt: 'modelos de produtos' },
  'home.statFounded': { ru: 'год основания', ar: 'سنة التأسيس', es: 'año de fundación', pt: 'ano de fundação' },
  'home.statCountries': { ru: 'стран обслуживаем', ar: 'دولة نخدمها', es: 'países atendidos', pt: 'países atendidos' },
  'home.enableEyebrow': { ru: 'Что мы обеспечиваем', ar: 'ما نتيحه', es: 'Qué ofrecemos', pt: 'O que oferecemos' },
  'home.enableTitle': { ru: 'Решения под вашу задачу', ar: 'حلول مصممة حول تطبيقك', es: 'Soluciones adaptadas a su aplicación', pt: 'Soluções voltadas à sua aplicação' },
  'home.enableLead': { ru: 'От одного встраиваемого контроллера до полного развёртывания Edge AI — мы даём вычислительную базу и инженерную поддержку.', ar: 'من وحدة تحكم مدمجة واحدة إلى نشر كامل للذكاء الحافي، نحن نوفر الأساس الحوسبي والدعم الهندسي.', es: 'Desde un único controlador embebido hasta un despliegue completo de Edge AI, ofrecemos la base informática y el soporte técnico.', pt: 'De um único controlador embarcado a uma implantação completa de Edge AI, oferecemos a base computacional e o suporte de engenharia.' },
  'home.featuredEyebrow': { ru: 'Популярное оборудование', ar: 'الأجهزة الشائعة', es: 'Hardware destacado', pt: 'Hardware em destaque' },
  'home.featuredTitle': { ru: 'Популярные промышленные платформы', ar: 'المنصات الصناعية الشائعة', es: 'Plataformas industriales populares', pt: 'Plataformas industriais populares' },
  'home.featuredLead': { ru: 'Небольшая подборка из нашего каталога 120+ моделей — все с спецификациями и OEM/ODM-настройкой.', ar: 'مختصر من كتالوجنا الذي يضم أكثر من 120 طرازًا — جميعها مع أوراق بيانات وتخصيص OEM/ODM.', es: 'Una pequeña selección de nuestro catálogo de más de 120 modelos, todos con fichas técnicas y personalización OEM/ODM.', pt: 'Uma pequena seleção do nosso catálogo de mais de 120 modelos, todos com folhas de dados e personalização OEM/ODM.' },
  'home.whyEyebrow': { ru: 'Почему TP-IPC', ar: 'لماذا TP-IPC', es: 'Por qué TP-IPC', pt: 'Por que TP-IPC' },
  'home.whyTitle': { ru: 'Инженерия, на которую можно положиться', ar: 'هندسة يمكنك الاعتماد عليها', es: 'Ingeniería en la que puede confiar', pt: 'Engenharia em que você pode confiar' },
  'home.f1Title': { ru: 'Создано для суровых условий', ar: 'مصمم للبيئات القاسية', es: 'Diseñado para entornos duros', pt: 'Feito para ambientes adversos' },
  'home.f1Text': { ru: 'Безвентиляторные, широкодиапазонные по температуре и защищённые по IP конструкции работают там, где обычные ПК выходят из строя.', ar: 'تصاميم بدون مراوح وعريضة الحرارة ومقاومة للماء تعمل حيث تفشل أجهزة الكمبيوتر العادية.', es: 'Diseños sin ventilador, con amplio rango de temperatura y protección IP que funcionan donde los PC convencionales fallan.', pt: 'Projetos sem ventoinha, com ampla faixa de temperatura e proteção IP, que operam onde os PCs comuns falham.' },
  'home.f2Title': { ru: 'Долгосрочная доступность', ar: 'توافر طويل الأمد', es: 'Disponibilidad a largo plazo', pt: 'Disponibilidade a longo prazo' },
  'home.f2Text': { ru: 'Стабильные поставки и поддержка на всём жизненном цикле, чтобы ваше развёртывание оставалось неизменным годами.', ar: 'إمداد مستقر ودعم طوال دورة الحياة حتى يظل نشر ثابتًا لسنوات.', es: 'Suministro estable y soporte de ciclo de vida para que su despliegue se mantenga constante durante años.', pt: 'Fornecimento estável e suporte de ciclo de vida para que sua implantação permaneça consistente por anos.' },
  'home.f3Title': { ru: 'Настройка OEM/ODM', ar: 'تخصيص OEM/ODM', es: 'Personalización OEM/ODM', pt: 'Personalização OEM/ODM' },
  'home.f3Text': { ru: 'От изменения конфигурации до полностью индивидуального оборудования — мы строим под требования вашего проекта.', ar: 'من تعديل التكوين إلى الأجهزة المخصصة بالكامل، نبني وفق متطلبات مشروعك.', es: 'Desde ajustes de configuración hasta hardware totalmente personalizado, construimos según su proyecto.', pt: 'De ajustes de configuração a hardware totalmente personalizado, construímos conforme seu projeto.' },
  'home.ctaTitle': { ru: 'Есть проект на уме?', ar: 'لديك مشروع في بالك؟', es: '¿Tiene un proyecto en mente?', pt: 'Tem um projeto em mente?' },
  'home.ctaText': { ru: 'Расскажите о задаче, входах/выходах и условиях — наши инженеры подберут платформу.', ar: 'أخبرنا بتطبيقك واحتياجات الإدخال/الإخراج والبيئة — سيوصي مهندسونا بالمنصة المناسبة.', es: 'Cuéntenos su aplicación, necesidades de E/S y entorno; nuestros ingenieros recomendarán una plataforma.', pt: 'Conte sua aplicação, necessidades de E/S e ambiente — nossos engenheiros recomendarão uma plataforma.' },
  'home.ctaBtn': { ru: 'Отправить запрос →', ar: 'أرسل استفسارًا ←', es: 'Enviar consulta →', pt: 'Enviar consulta →' },

  // ---- 产品列表页 ----
  'products.catalog': { ru: 'Каталог', ar: 'الكتالوج', es: 'Catálogo', pt: 'Catálogo' },
  'products.title': { ru: 'Промышленные компьютеры', ar: 'منتجات الحوسبة الصناعية', es: 'Productos de computación industrial', pt: 'Produtos de computação industrial' },
  'products.lead': { ru: 'Изучите нашу линейку надёжных платформ. Фильтр по категории поможет найти подходящую вам.', ar: 'استكشف مجموعة منصاتنا القوية. صفِّ حسب الفئة للعثور على الأنسب لتطبيقك.', es: 'Explore nuestra gama de plataformas robustas. Filtre por categoría para encontrar la adecuada.', pt: 'Explore nossa linha de plataformas robustas. Filtre por categoria para encontrar a ideal.' },
  'products.showing': { ru: 'Показано', ar: 'عرض', es: 'Mostrando', pt: 'Exibindo' },
  'products.products': { ru: 'продуктов', ar: 'منتجات', es: 'productos', pt: 'produtos' },
  'products.count': { ru: 'Показано {n} товаров', ar: 'عرض {n} منتجات', es: 'Mostrando {n} productos', pt: 'Exibindo {n} produtos' },
  'products.all': { ru: 'Все продукты', ar: 'كل المنتجات', es: 'Todos los productos', pt: 'Todos os produtos' },
  'cat.embedded': { ru: 'Встраиваемый ПК', ar: 'كمبيوتر مدمج', es: 'PC embebido', pt: 'PC embarcado' },
  'cat.panel-pc': { ru: 'Панельный ПК', ar: 'لوحة تحكم صناعية', es: 'Panel PC', pt: 'Painel PC' },
  'cat.display': { ru: 'Промышленный дисплей', ar: 'شاشة صناعية', es: 'Pantalla industrial', pt: 'Display industrial' },
  'cat.rackmount': { ru: 'Стойный IPC', ar: 'كمبيوتر صناعي مثبت في الرف', es: 'IPC de rack', pt: 'IPC de rack' },
  'cat.edge-ai': { ru: 'Edge AI ПК', ar: 'كمبيوتر الذكاء الحافي', es: 'PC Edge AI', pt: 'PC Edge AI' },

  // ---- 产品详情页 ----
  'detail.keyFeatures': { ru: 'Ключевые особенности', ar: 'الميزات الرئيسية', es: 'Características principales', pt: 'Principais recursos' },
  'detail.specTitle': { ru: 'Характеристики', ar: 'المواصفات', es: 'Especificaciones', pt: 'Especificações' },
  'detail.specLead': { ru: 'Подробные характеристики модели {n}.', ar: 'مواصفات مفصلة للطراز {n}.', es: 'Especificaciones detalladas del modelo {n}.', pt: 'Especificações detalhadas do modelo {n}.' },
  'detail.cpuEyebrow': { ru: 'Варианты процессора', ar: 'خيارات المعالج', es: 'Opciones de procesador', pt: 'Opções de processador' },
  'detail.cpuTitle': { ru: 'Поддерживаемые CPU', ar: 'المعالجات المدعومة', es: 'CPU compatibles', pt: 'CPUs compatíveis' },
  'detail.cpuLead': { ru: 'Доступные конфигурации CPU для {n}. Уточняйте наличие и кастомизацию.', ar: 'تكوينات المعالج المتاحة لـ {n}. اتصل بنا للتوفر والتخصيص.', es: 'Configuraciones de CPU disponibles para {n}. Consulte disponibilidad y personalización.', pt: 'Configurações de CPU disponíveis para {n}. Consulte disponibilidade e personalização.' },
  'detail.ctaTitle': { ru: 'Нужна другая конфигурация?', ar: 'هل تحتاج إلى إعداد مختلف؟', es: '¿Necesita otra configuración?', pt: 'Precisa de outra configuração?' },
  'detail.ctaText': { ru: 'Мы предлагаем OEM/ODM-настройку на большинстве платформ. Расскажите, что вам нужно.', ar: 'نوفر تخصيص OEM/ODM على معظم المنصات. أخبرنا بما تحتاجه.', es: 'Ofrecemos personalización OEM/ODM en la mayoría de las plataformas. Díganos qué necesita.', pt: 'Oferecemos personalização OEM/ODM na maioria das plataformas. Diga o que precisa.' },
  'detail.ctaBtn': { ru: 'Связаться с командой →', ar: 'اتصل بفريقنا ←', es: 'Contactar al equipo →', pt: 'Falar com a equipe →' },
  'detail.overviewTitle': { ru: 'Обзор', ar: 'نظرة عامة', es: 'Descripción general', pt: 'Visão geral' },
  'detail.applicationsTitle': { ru: 'Применение', ar: 'التطبيقات', es: 'Aplicaciones', pt: 'Aplicações' },

  // ---- CPU 表头 ----
  'cpu.model': { ru: 'Модель', ar: 'الطراز', es: 'Modelo', pt: 'Modelo' },
  'cpu.architecture': { ru: 'Архитектура', ar: 'المعمارية', es: 'Arquitectura', pt: 'Arquitetura' },
  'cpu.cores': { ru: 'Ядра / Потоки', ar: 'الأنوية / الخيوط', es: 'Núcleos / Hilos', pt: 'Núcleos / Threads' },
  'cpu.frequency': { ru: 'Частота', ar: 'التردد', es: 'Frecuencia', pt: 'Frequência' },
  'cpu.graphics': { ru: 'Встроенная графика', ar: 'الرسومات المدمجة', es: 'Gráficos integrados', pt: 'Gráficos integrados' },
  'cpu.tdp': { ru: 'TDP', ar: 'TDP', es: 'TDP', pt: 'TDP' },

  // ---- 方案页 ----
  'solutions.eyebrow': { ru: 'Применения', ar: 'التطبيقات', es: 'Aplicaciones', pt: 'Aplicações' },
  'solutions.title': { ru: 'Решения на базе наших платформ', ar: 'حلول تعتمد على منصاتنا', es: 'Soluciones impulsadas por nuestras plataformas', pt: 'Soluções impulsionadas por nossas plataformas' },
  'solutions.lead': { ru: 'Мы работаем с интеграторами и производителями оборудования, чтобы поставить полные решения — от выбора железа до внедрения и поддержки.', ar: 'نعمل مع مكاملي الأنظمة ومصنعي الآلات لتقديم حلول متكاملة — من اختيار الأجهزة إلى النشر والدعم.', es: 'Trabajamos con integradores y fabricantes de maquinaria para ofrecer soluciones completas, desde la selección de hardware hasta el despliegue.', pt: 'Trabalhamos com integradores e fabricantes de máquinas para entregar soluções completas, da seleção de hardware à implantação.' },
  'solutions.discuss': { ru: 'Обсудить решение →', ar: 'ناقش الحل ←', es: 'Consultar esta solución →', pt: 'Discutir esta solução →' },

  // ---- 下载页 ----
  'downloads.eyebrow': { ru: 'Ресурсы', ar: 'الموارد', es: 'Recursos', pt: 'Recursos' },
  'downloads.title': { ru: 'Спецификации и руководства', ar: 'أوراق البيانات والأدلة', es: 'Fichas técnicas y manuales', pt: 'Folhas de dados e manuais' },
  'downloads.lead': { ru: 'Официальные спецификации для инженеров и интеграторов. Выберите модель для скачивания.', ar: 'أوراق بيانات رسمية للمهندسين ومكاملي الأنظمة. اختر طرازًا للتنزيل.', es: 'Fichas técnicas oficiales para ingenieros e integradores. Seleccione un modelo para descargar.', pt: 'Folhas de dados oficiais para engenheiros e integradores. Selecione um modelo para baixar.' },
  'downloads.pdf': { ru: 'PDF · Спецификация', ar: 'PDF · ورقة بيانات', es: 'PDF · Ficha técnica', pt: 'PDF · Folha de dados' },

  // ---- FAQ ----
  'faq.eyebrow': { ru: 'Помощь', ar: 'المساعدة', es: 'Ayuda', pt: 'Ajuda' },
  'faq.title': { ru: 'Частые вопросы', ar: 'الأسئلة الشائعة', es: 'Preguntas frecuentes', pt: 'Perguntas frequentes' },
  'faq.cantFind': { ru: 'Не нашли ответ?', ar: 'لم تجد ما تبحث عنه؟', es: '¿No encuentra lo que busca?', pt: 'Não encontrou o que procura?' },

  // ---- 联系页 ----
  'contact.eyebrow': { ru: 'Свяжитесь с нами', ar: 'تواصل معنا', es: 'Póngase en contacto', pt: 'Entre em contato' },
  'contact.title': { ru: 'Расскажите о вашем проекте', ar: 'أخبرنا عن مشروعك', es: 'Cuéntenos sobre su proyecto', pt: 'Conte sobre seu projeto' },
  'contact.lead': { ru: 'Поделитесь задачей, требованиями или пожеланиями по кастомизации. Наша инженерная и коммерческая команда ответит с техническими рекомендациями.', ar: 'شاركنا تطبيقك أو متطلباتك أو احتياجات التخصيص. سيرد فريقنا الهندسي والتجاري بتوصيات فنية.', es: 'Comparta su aplicación, requisitos o necesidades de personalización. Nuestro equipo responderá con recomendaciones técnicas.', pt: 'Comparta sua aplicação, requisitos ou necessidades de personalização. Nossa equipe responderá com recomendações técnicas.' },
  'contact.email': { ru: 'Эл. почта', ar: 'البريد الإلكتروني', es: 'Correo electrónico', pt: 'E-mail' },
  'contact.phone': { ru: 'Телефон / WhatsApp', ar: 'الهاتف / واتساب', es: 'Teléfono / WhatsApp', pt: 'Telefone / WhatsApp' },
  'contact.also': { ru: 'Также Skype и Telegram', ar: 'أيضًا Skype و Telegram', es: 'También Skype y Telegram', pt: 'Também Skype e Telegram' },
  'contact.address': { ru: 'Адрес', ar: 'العنوان', es: 'Dirección', pt: 'Endereço' },
  'contact.name': { ru: 'Имя *', ar: 'الاسم *', es: 'Nombre *', pt: 'Nome *' },
  'contact.namePh': { ru: 'Ваше имя', ar: 'اسمك', es: 'Su nombre', pt: 'Seu nome' },
  'contact.emailPh': { ar: 'بريدك@شركتك.com' },
  'contact.message': { ru: 'Сообщение *', ar: 'الرسالة *', es: 'Mensaje *', pt: 'Mensagem *' },
  'contact.messagePh': { ru: 'Задача, входы/выходы, количество, кастомизация…', ar: 'التطبيق، متطلبات الإدخال/الإخراج، الكمية، التخصيص…', es: 'Aplicación, E/S, cantidad, personalización…', pt: 'Aplicação, E/S, quantidade, personalização…' },
  'contact.send': { ru: 'Отправить →', ar: 'إرسال ←', es: 'Enviar →', pt: 'Enviar →' },
  'contact.sending': { ru: 'Отправка…', ar: 'جارٍ الإرسال…', es: 'Enviando…', pt: 'Enviando…' },
  'contact.required': { ru: 'Пожалуйста, заполните все обязательные поля.', ar: 'يرجى تعبئة جميع الحقول المطلوبة.', es: 'Por favor, complete todos los campos obligatorios.', pt: 'Preencha todos os campos obrigatórios.' },
  'contact.thanks': { ru: '✓ Спасибо! Ваше сообщение отправлено. Мы скоро ответим.', ar: '✓ شكرًا! تم إرسال رسالتك. سنرد قريبًا.', es: '✓ ¡Gracias! Su mensaje fue enviado. Le responderemos pronto.', pt: '✓ Obrigado! Sua mensagem foi enviada. Responderemos em breve.' },
  'contact.failed': { ru: 'Не удалось отправить. Напишите нам напрямую:', ar: 'فشل الإرسال. راسلنا مباشرة:', es: 'No se pudo enviar. Escríbanos directamente:', pt: 'Falha ao enviar. Escreva diretamente para:' },

  // ---- Insights ----
  'insights.eyebrow': { ru: 'Блог', ar: 'المدونة', es: 'Blog', pt: 'Blog' },
  'insights.title': { ru: 'Статьи и руководства', ar: 'مقالات وأدلة', es: 'Artículos y guías', pt: 'Artigos e guias' },
  'insights.lead': { ru: 'Полезные статьи о Edge AI, промышленных вычислениях и выборе оборудования.', ar: 'مقالات عملية عن الذكاء الحافي والحوسبة الصناعية واختيار الأجهزة.', es: 'Artículos prácticos sobre Edge AI, computación industrial y selección de hardware.', pt: 'Artigos práticos sobre Edge AI, computação industrial e escolha de hardware.' },

  // ---- Footer ----
  'footer.desc': { ru: 'Промышленные компьютерные решения для автоматизации, ИИ и встраиваемых систем. Безвентиляторные ПК, панельные ПК и OEM/ODM.', ar: 'حلول حوسبة صناعية للأتمتة والذكاء الاصطناعي والأنظمة المدمجة. أجهزة بدون مراوح ولوحات تحكم وتخصيص OEM/ODM.', es: 'Soluciones de computación industrial para automatización, IA y sistemas embebidos. PCs sin ventilador, paneles y OEM/ODM.', pt: 'Soluções de computação industrial para automação, IA e sistemas embarcados. PCs sem ventilador, painéis e OEM/ODM.' },
  'footer.products': { ru: 'Продукция', ar: 'المنتجات', es: 'Productos', pt: 'Produtos' },
  'footer.allProducts': { ru: 'Все продукты', ar: 'كل المنتجات', es: 'Todos los productos', pt: 'Todos os produtos' },
  'footer.embedded': { ru: 'Встраиваемый ПК', ar: 'كمبيوتر مدمج', es: 'PC embebido', pt: 'PC embarcado' },
  'footer.panel': { ru: 'Панельный ПК', ar: 'لوحة تحكم صناعية', es: 'Panel PC', pt: 'Painel PC' },
  'footer.display': { ru: 'Промышленный дисплей', ar: 'شاشة صناعية', es: 'Pantalla industrial', pt: 'Display industrial' },
  'footer.edgeAi': { ru: 'Edge AI ПК', ar: 'كمبيوتر الذكاء الحافي', es: 'PC Edge AI', pt: 'PC Edge AI' },
  'footer.resources': { ru: 'Ресурсы', ar: 'الموارد', es: 'Recursos', pt: 'Recursos' },
  'footer.datasheets': { ru: 'Спецификации и руководства', ar: 'أوراق البيانات والأدلة', es: 'Fichas técnicas y manuales', pt: 'Folhas de dados e manuais' },
  'footer.solutions': { ru: 'Решения', ar: 'الحلول', es: 'Soluciones', pt: 'Soluções' },
  'footer.insights': { ru: 'Статьи', ar: 'المقالات', es: 'Artículos', pt: 'Artigos' },
  'footer.faq': { ru: 'Вопросы и ответы', ar: 'الأسئلة الشائعة', es: 'Preguntas frecuentes', pt: 'Perguntas frequentes' },
  'footer.contact': { ru: 'Контакты', ar: 'اتصل بنا', es: 'Contacto', pt: 'Contato' },
  'footer.getInTouch': { ru: 'Наши контакты', ar: 'تواصل معنا', es: 'Contacto', pt: 'Fale conosco' },
  'footer.im': { ru: 'WhatsApp · Skype · Telegram', ar: 'واتساب · سكايب · تليجرام', es: 'WhatsApp · Skype · Telegram', pt: 'WhatsApp · Skype · Telegram' },
  'footer.rights': { ru: 'Все права защищены.', ar: 'جميع الحقوق محفوظة.', es: 'Todos los derechos reservados.', pt: 'Todos os direitos reservados.' },
  'footer.built': { ru: 'Создано на Astro · Контент:', ar: 'بُني باستخدام Astro · المحتوى:', es: 'Creado con Astro · Contenido:', pt: 'Criado com Astro · Conteúdo:' },

  // ---- FAQ 问答 ----
  'faq.q1': { ru: 'Какие продукты предлагает TP-IPC?', ar: 'ما المنتجات التي تقدمها TP-IPC؟', es: '¿Qué productos ofrece TP-IPC?', pt: 'Quais produtos a TP-IPC oferece?' },
  'faq.a1': { ru: 'Мы предлагаем встраиваемые промышленные ПК, безвентиляторные бокс-ПК, промышленные панельные ПК, промышленные дисплеи, системы на базе ARM, автомобильные ПК и стоечные промышленные компьютеры. Также поддерживаем OEM/ODM-настройку.', ar: 'نقدم أجهزة كمبيوتر صناعية مدمجة، وأجهزة بدون مراوح، ولوحات تحكم صناعية، وشاشات صناعية، وأنظمة تعتمد على ARM، وأجهزة مركبات، وحواسيب صناعية مثبتة في الرف. كما ندعم تخصيص OEM/ODM.', es: 'Ofrecemos PC industriales embebidos, box PC sin ventilador, paneles industriales, pantallas industriales, sistemas basados en ARM, PC para vehículos e industriales de rack. También admitimos personalización OEM/ODM.', pt: 'Oferecemos PCs industriais embarcados, box PCs sem ventilador, painéis industriais, displays industriais, sistemas ARM, PCs veiculares e computadores industriais de rack. Também suportamos personalização OEM/ODM.' },
  'faq.q2': { ru: 'В каких отраслях используются ваши продукты?', ar: 'في أي الصناعات تُستخدم منتجاتكم؟', es: '¿En qué industrias se usan sus productos?', pt: 'Em quais indústrias seus produtos são usados?' },
  'faq.a2': { ru: 'Промышленная автоматизация, машинное зрение, периферийные вычисления, ИИ-вывод, управление движением, умное производство, энергетика и транспорт.', ar: 'الأتمتة الصناعية، والرؤية الحاسوبية، والحوسبة الطرفية، واستدلال الذكاء الاصطناعي، والتحكم في الحركة، والتصنيع الذكي، والطاقة، والنقل.', es: 'Automatización industrial, visión artificial, computación en el borde, inferencia de IA, control de movimiento, fabricación inteligente, energía y transporte.', pt: 'Automação industrial, visão computacional, computação de borda, inferência de IA, controle de movimento, manufatura inteligente, energia e transporte.' },
  'faq.q3': { ru: 'Как выбрать подходящий промышленный ПК?', ar: 'كيف أختار الكمبيوتر الصناعي المناسب؟', es: '¿Cómo elijo el PC industrial adecuado?', pt: 'Como escolher o PC industrial certo?' },
  'faq.a3': { ru: 'Пришлите нам сценарий применения, требуемую производительность CPU, потребности в портах (LAN, COM, USB, GPIO, PoE), требования к картам расширения, ОС, диапазон входного питания и способ монтажа. Мы порекомендуем стандартную модель или предложим индивидуальное решение.', ar: 'أرسل لنا سيناريو التطبيق وأداء المعالج المطلوب واحتياجات الإدخال/الإخراج (LAN، COM، USB، GPIO، PoE) ومتطلبات بطاقات التوسعة ونظام التشغيل ونطاق الطاقة وطريقة التركيب. سنوصي بطراز قياسي أو نقترح حلاً مخصصًا.', es: 'Envíenos su escenario de aplicación, rendimiento de CPU requerido, necesidades de E/S (LAN, COM, USB, GPIO, PoE), requisitos de tarjetas de expansión, SO, rango de alimentación y método de montaje. Recomendaremos un modelo estándar o propondremos una solución a medida.', pt: 'Envie seu cenário de aplicação, desempenho de CPU necessário, necessidades de E/S (LAN, COM, USB, GPIO, PoE), requisitos de placas de expansão, SO, faixa de alimentação e método de montagem. Recomendaremos um modelo padrão ou proporemos uma solução personalizada.' },
  'faq.q4': { ru: 'Какие операционные системы поддерживаются?', ar: 'ما أنظمة التشغيل المدعومة؟', es: '¿Qué sistemas operativos se admiten?', pt: 'Quais sistemas operacionais são suportados?' },
  'faq.a4': { ru: 'Большинство моделей поддерживают Windows 10/11, Windows 10 IoT и дистрибутивы Linux, такие как Ubuntu, Debian и CentOS. Поддержка зависит от конкретной модели.', ar: 'تدعم معظم الطرازات Windows 10/11 وWindows 10 IoT وتوزيعات Linux مثل Ubuntu وDebian وCentOS. يعتمد الدعم على الطراز المحدد.', es: 'La mayoría de los modelos admiten Windows 10/11, Windows 10 IoT y distribuciones de Linux como Ubuntu, Debian y CentOS. El soporte depende del modelo específico.', pt: 'A maioria dos modelos suporta Windows 10/11, Windows 10 IoT e distribuições Linux como Ubuntu, Debian e CentOS. O suporte depende do modelo específico.' },
  'faq.q5': { ru: 'Есть ли расширение PCI/PCIe и широкодиапазонный вход питания?', ar: 'هل توفرون توسعة PCI/PCIe ومدخل طاقة واسع النطاق؟', es: '¿Ofrecen expansión PCI/PCIe y entrada de voltaje amplio?', pt: 'Vocês oferecem expansão PCI/PCIe e entrada de tensão ampla?' },
  'faq.a5': { ru: 'Да. У нас есть модели со слотами PCI/PCIe для GPU, плат захвата, управления движением и карт ввода/вывода, а многие модели поддерживают широкодиапазонный постоянный ток, например 9–36 В.', ar: 'نعم. لدينا طرازات بفتحات PCI/PCIe لوحدات GPU وبطاقات الالتقاط والتحكم في الحركة وبطاقات الإدخال/الإخراج، والعديد من الطرازات تدخل تيارًا مستمرًا واسع النطاق مثل 9–36 فولت.', es: 'Sí. Ofrecemos modelos con ranuras PCI/PCIe para GPU, captura, control de movimiento y tarjetas de E/S, y muchos modelos admiten entrada DC de amplio rango como 9–36 V.', pt: 'Sim. Oferecemos modelos com slots PCI/PCIe para GPU, captura, controle de movimento e placas de E/S, e muitos modelos suportam entrada DC de faixa ampla, como 9–36 V.' },
  'faq.q6': { ru: 'Поддерживаете ли вы настройку OEM/ODM?', ar: 'هل تدعمون تخصيص OEM/ODM؟', es: '¿Admiten personalización OEM/ODM?', pt: 'Vocês suportam personalização OEM/ODM?' },
  'faq.a6': { ru: 'Да. Мы меняем конфигурацию железа, интерфейсы, корпус, прошиваем BIOS/OS и наносим бренд для проектных заказов.', ar: 'نعم. نوفر تغييرات في تكوين الأجهزة وتعديل الواجهات وتخصيص الهيكل وتهيئة BIOS/OS والعلامة التجارية لطلبات المشاريع.', es: 'Sí. Ofrecemos cambios de configuración de hardware, ajustes de interfaz, personalización de carcasa, imagen de BIOS/SO y marca para pedidos por proyecto.', pt: 'Sim. Oferecemos alterações de configuração de hardware, ajustes de interface, personalização de gabinete, imagem de BIOS/SO e marca para pedidos de projeto.' },
  'faq.a7': { ru: 'Наша инженерная и коммерческая команда обычно отвечает в течение 12 часов с технической поддержкой и рекомендациями по решению.', ar: 'فريقنا الهندسي والتجاري يستجيب عادة خلال 12 ساعة مع الدعم الفني وتوصيات الحلول.', es: 'Nuestro equipo de ingeniería y ventas suele responder en un plazo de 12 horas con soporte técnico y recomendaciones.', pt: 'Nossa equipe de engenharia e vendas costuma responder em até 12 horas com suporte técnico e recomendações de solução.' },
  'faq.q7': { ru: 'Какое время отклика на запросы?', ar: 'ما هو وقت الاستجابة المعتاد للاستفسارات؟', es: '¿Cuál es el tiempo de respuesta habitual?', pt: 'Qual é o tempo de resposta habitual?' },
};

/** 取得某 key 在指定语言下的译文；en 或缺失时返回空串（表示保留页面默认英文）。 */
export function translate(key: string, lang: LangCode): string {
  if (lang === 'en') return '';
  const entry = DICT[key];
  return entry?.[lang] || '';
}
