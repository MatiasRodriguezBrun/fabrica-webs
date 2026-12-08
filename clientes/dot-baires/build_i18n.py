# Genera index.html (es), en/index.html y pt/index.html a partir de src.html
import os, re, html
os.chdir(os.path.dirname(os.path.abspath(__file__)))
SRC = open('src.html').read()
SRC = SRC.replace('<span>Prototipo v4 para validar con FeedGuru y el DOT. Video de stock de prueba.</span>', '')

# es -> (en, pt)
T = {
"DOT Baires Shopping · Viví el shopping como una experiencia": ("DOT Baires Shopping · Experience shopping like never before", "DOT Baires Shopping · Viva o shopping como uma experiência"),
"Unas 150 marcas, la Terraza, Ronda y cine en Vedia 3626, Saavedra. Abierto todos los días de 10 a 22 h.": ("Around 150 brands, the Terrace, Ronda and a cinema at Vedia 3626, Saavedra, Buenos Aires. Open every day from 10 am to 10 pm.", "Cerca de 150 marcas, o Terraço, o Ronda e cinema na Vedia 3626, Saavedra, Buenos Aires. Aberto todos os dias das 10h às 22h."),
"DOT Baires Shopping, inicio": ("DOT Baires Shopping, home", "DOT Baires Shopping, início"),
"Principal": ("Main", "Principal"),
"Marcas": ("Brands", "Marcas"),
"Qué hacer": ("What to do", "O que fazer"),
"Novedades": ("What’s new", "Novidades"),
"Servicios": ("Services", "Serviços"),
"Historia": ("History", "História"),
"Cambiar idioma": ("Change language", "Mudar idioma"),
"Cómo llegar": ("Getting here", "Como chegar"),
"Abrir menú": ("Open menu", "Abrir menu"),
"Cerrar menú": ("Close menu", "Fechar menu"),
"Menú": ("Menu", "Menu"),
"Video del shopping": ("Video of the mall", "Vídeo do shopping"),
"Viví el shopping": ("Experience shopping", "Viva o shopping"),
"como una experiencia.": ("like never before.", "como uma experiência."),
"Unas 150 marcas, la Terraza al aire libre, Ronda y cine. Todos los días, en Vedia 3626.": ("Around 150 brands, the open-air Terrace, Ronda and a cinema. Every day, at Vedia 3626.", "Cerca de 150 marcas, o Terraço ao ar livre, o Ronda e cinema. Todos os dias, na Vedia 3626."),
"Nuestras marcas": ("Our brands", "Nossas marcas"),
"Un día entero en el DOT": ("A whole day at DOT", "Um dia inteiro no DOT"),
"Comprar, comer, salir a la Terraza o ver una película. De las 10 de la mañana a la medianoche, en el mismo lugar.": ("Shop, eat, head out to the Terrace or catch a movie. From 10 in the morning to midnight, all in one place.", "Comprar, comer, curtir o Terraço ou ver um filme. Das 10 da manhã à meia-noite, no mesmo lugar."),
"Comprar": ("Shop", "Comprar"),
"Las marcas que buscás, en cuatro pisos.": ("The brands you love, across four floors.", "As marcas que você procura, em quatro andares."),
"Moda, deporte, tecnología y hogar": ("Fashion, sports, tech and home", "Moda, esporte, tecnologia e casa"),
"Ver marcas": ("See brands", "Ver marcas"),
"Pasillo de locales del DOT": ("Store corridor at DOT", "Corredor de lojas do DOT"),
"Mesas al aire libre en la Terraza del DOT": ("Outdoor tables on the DOT Terrace", "Mesas ao ar livre no Terraço do DOT"),
"Comer": ("Eat", "Comer"),
"Del café de la mañana a la cena del viernes.": ("From your morning coffee to Friday dinner.", "Do café da manhã ao jantar de sexta."),
"Patio de comidas, cafés y restaurantes": ("Food court, cafés and restaurants", "Praça de alimentação, cafés e restaurantes"),
"Paseo de la Terraza con canteros, palmeras y luces colgantes": ("Terrace walkway with planters, palm trees and string lights", "Passeio do Terraço com canteiros, palmeiras e luzes penduradas"),
"Terraza": ("Terrace", "Terraço"),
"Al aire libre, con sol y sombra.": ("Open air, with sun and shade.", "Ao ar livre, com sol e sombra."),
"Barras, mesas y espacio para tu perro": ("Bars, tables and room for your dog", "Bares, mesas e espaço para o seu cachorro"),
"Ronda y cine": ("Ronda & cinema", "Ronda e cinema"),
"Planes para quedarse toda la tarde.": ("Plans to stay all afternoon.", "Programas para ficar a tarde toda."),
"11 pistas de bowling, minigolf y 10 salas de Cinemark Hoyts": ("11 bowling lanes, mini golf and 10 Cinemark Hoyts screens", "11 pistas de boliche, minigolfe e 10 salas do Cinemark Hoyts"),
"Fachada del DOT Baires Shopping": ("DOT Baires Shopping façade", "Fachada do DOT Baires Shopping"),
"Lo nuevo en el DOT": ("New at DOT", "Novidades no DOT"),
"Promos, eventos y experiencias de esta temporada.": ("Deals, events and experiences this season.", "Promoções, eventos e experiências da temporada."),
"Novedad anterior": ("Previous", "Anterior"),
"Novedad siguiente": ("Next", "Próxima"),
"Paseo de la Terraza del DOT al sol": ("The DOT Terrace in the sun", "O Terraço do DOT ao sol"),
"19 de noviembre al 19 de enero": ("November 19 to January 19", "19 de novembro a 19 de janeiro"),
"Tus pasos valen doble": ("Your steps count double", "Seus passos valem o dobro"),
"Caminá el shopping con la app Pasito y duplicá tus pasos.": ("Walk the mall with the Pasito app and double your steps.", "Caminhe pelo shopping com o app Pasito e dobre seus passos."),
"Barra de la Terraza del DOT": ("Bar on the DOT Terrace", "Bar do Terraço do DOT"),
"Jueves hasta el 10 de diciembre": ("Thursdays until December 10", "Quintas até 10 de dezembro"),
"20% de ahorro con Macro": ("20% off with Macro", "20% de desconto com Macro"),
"Con tarjetas de crédito Macro, sin tope de reintegro y hasta 6 cuotas sin interés en locales adheridos.": ("With Macro credit cards, no refund cap and up to 6 interest-free installments at participating stores.", "Com cartões de crédito Macro, sem limite de reembolso e até 6 parcelas sem juros nas lojas participantes."),
"27, 28 y 29 de noviembre": ("November 27, 28 and 29", "27, 28 e 29 de novembro"),
"Hasta 50% off en los locales adheridos.": ("Up to 50% off at participating stores.", "Até 50% off nas lojas participantes."),
"Detalle de la Terraza con palmeras": ("Detail of the Terrace with palm trees", "Detalhe do Terraço com palmeiras"),
"Facturas hasta el 14 de noviembre": ("Receipts until November 14", "Notas até 14 de novembro"),
"Conocé al elenco de Margarita": ("Meet the cast of Margarita", "Conheça o elenco de Margarita"),
"Cargá en ¡appa! una factura desde $50.000 y participás por la experiencia.": ("Upload a receipt of $50,000 or more in ¡appa! for a chance to win.", "Envie no ¡appa! uma nota a partir de $50.000 e concorra à experiência."),
"Buscá tu marca": ("Find your brand", "Encontre sua marca"),
"Escribí el nombre o elegí un rubro y te decimos en qué piso está.": ("Type a name or pick a category and we’ll tell you which floor it’s on.", "Digite o nome ou escolha uma categoria e a gente te diz em que andar fica."),
"Buscar marca": ("Search brands", "Buscar marca"),
"Buscar por nombre": ("Search by name", "Buscar pelo nome"),
"Rubros": ("Categories", "Categorias"),
"Marcas anteriores": ("Previous brands", "Marcas anteriores"),
"Más marcas": ("More brands", "Mais marcas"),
"Todo para tu visita": ("Everything for your visit", "Tudo para a sua visita"),
"Todo lo que necesitás para disfrutar tu visita, en un solo lugar.": ("Everything you need to enjoy your visit, in one place.", "Tudo o que você precisa para aproveitar a visita, num só lugar."),
"Fachada del DOT con el ingreso": ("DOT façade and entrance", "Fachada do DOT com a entrada"),
"2 horas de parking gratis": ("2 hours of free parking", "2 horas de estacionamento grátis"),
"Escaneá tu ticket en la app ¡appa! y estacionás 2 horas sin cargo. Si te pasás, pagás solo la diferencia. Una vez por día.": ("Scan your receipt in the ¡appa! app and park 2 hours for free. If you stay longer, you only pay the difference. Once per day.", "Escaneie seu cupom no app ¡appa! e estacione 2 horas grátis. Se passar disso, paga só a diferença. Uma vez por dia."),
"Espacio verde de la Terraza para venir con perros": ("Green space on the Terrace for dogs", "Área verde do Terraço para vir com cachorros"),
"Vení con tu mascota y recorran el DOT juntos, con espacios pensados para que estén cómodos.": ("Bring your pet and explore DOT together, with spaces designed for their comfort.", "Venha com seu pet e passeiem juntos pelo DOT, com espaços pensados para o conforto dele."),
"Wi-Fi gratis": ("Free Wi-Fi", "Wi-Fi grátis"),
"Conectate mientras recorrés el shopping.": ("Stay connected while you walk around.", "Fique conectado enquanto passeia."),
"Baños": ("Restrooms", "Banheiros"),
"Instalaciones accesibles, pensadas para todos.": ("Accessible facilities, designed for everyone.", "Instalações acessíveis, pensadas para todos."),
"Peluquería": ("Hair salon", "Cabeleireiro"),
"Cuidado personal durante tu visita.": ("Personal care during your visit.", "Cuidados pessoais durante a visita."),
"Óptica": ("Optician", "Ótica"),
"Atención visual especializada.": ("Specialized eye care.", "Atendimento visual especializado."),
"Centro médico": ("Medical center", "Centro médico"),
"Swiss Medical, dentro del DOT.": ("Swiss Medical, inside DOT.", "Swiss Medical, dentro do DOT."),
"Vacunatorio": ("Vaccination center", "Vacinação"),
"Vacunar, sin salir del shopping.": ("Vacunar, without leaving the mall.", "Vacunar, sem sair do shopping."),
"Telefonía": ("Mobile phones", "Telefonia"),
"Movistar y atención para tu celular.": ("Movistar and support for your phone.", "Movistar e atendimento para o seu celular."),
"Lavadero de autos": ("Car wash", "Lava-rápido"),
"Exellssior Car Detailing · Nivel -1.": ("Exellssior Car Detailing · Level -1.", "Exellssior Car Detailing · Nível -1."),
"Programa TEACEPTO": ("TEACEPTO program", "Programa TEACEPTO"),
"Inclusión de personas con condición del espectro autista.": ("Inclusion for people on the autism spectrum.", "Inclusão de pessoas no espectro autista."),
"¿Necesitás algo durante tu visita? Escribinos por": ("Need anything during your visit? Message us on", "Precisa de algo durante a visita? Fale com a gente pelo"),
"o llamá al 0800-222-2299.": ("or call 0800-222-2299.", "ou ligue para 0800-222-2299."),
"Atrio central del DOT con las hojas de la marca y las escaleras mecánicas": ("DOT’s central atrium with the brand’s leaves and escalators", "Átrio central do DOT com as folhas da marca e as escadas rolantes"),
"Desde 2009": ("Since 2009", "Desde 2009"),
"en Saavedra": ("in Saavedra", "em Saavedra"),
"Abrió el 12 de mayo de 2009 en Vedia y General Paz. Con los años sumó el food market, Ronda y oficinas, y hoy es mucho más que un lugar de compras.": ("It opened on May 12, 2009, at Vedia and General Paz. Over the years it added the food market, Ronda and offices, and today it’s much more than a place to shop.", "Abriu em 12 de maio de 2009, na Vedia com a General Paz. Com os anos ganhou o food market, o Ronda e escritórios, e hoje é muito mais que um lugar de compras."),
"en 4 niveles y 3 subsuelos": ("over 4 levels and 3 basements", "em 4 andares e 3 subsolos"),
"marcas y locales": ("brands and stores", "marcas e lojas"),
"cocheras": ("parking spaces", "vagas de estacionamento"),
"Plano por piso": ("Floor plan", "Mapa por andar"),
"Del 9 al 11 de diciembre": ("December 9 to 11", "De 9 a 11 de dezembro"),
"¡Tus compras tienen extra magia!": ("Your shopping gets extra magic!", "Suas compras têm magia extra!"),
"Cargá en ¡appa! una factura desde $180.000 y te llevás un ¡appa! GIFT de hasta $50.000.": ("Upload a receipt of $180,000 or more in ¡appa! and get a ¡appa! GIFT of up to $50,000.", "Envie no ¡appa! uma nota a partir de $180.000 e ganhe um ¡appa! GIFT de até $50.000."),
"Atrio central del DOT": ("DOT central atrium", "Átrio central do DOT"),
"Del 8 al 24 de diciembre": ("December 8 to 24", "De 8 a 24 de dezembro"),
"Sacate tu foto con Papá Noel": ("Take your photo with Santa", "Tire sua foto com o Papai Noel"),
"Todos los días de 12 a 00 h. Gratis, con QR desde la app ¡appa!.": ("Every day from noon to midnight. Free, with a QR code from the ¡appa! app.", "Todos os dias das 12h à meia-noite. Grátis, com QR pelo app ¡appa!."),
"Tus pasitos valen doble": ("Your steps count double", "Seus passos valem o dobro"),
"Caminá el DOT con Pasito en ¡appa! y tus pasos suman el doble.": ("Walk around DOT with Pasito in ¡appa! and your steps count double.", "Caminhe pelo DOT com o Pasito no ¡appa! e seus passos valem o dobro."),
"Beneficio Macro": ("Macro benefit", "Benefício Macro"),
"Hasta 20% de descuento y hasta 6 cuotas sin interés en locales adheridos.": ("Up to 20% off and up to 6 interest-free installments at participating stores.", "Até 20% de desconto e até 6 parcelas sem juros nas lojas participantes."),
"Miércoles hasta el 30 de diciembre": ("Wednesdays until December 30", "Quartas-feiras até 30 de dezembro"),
"Hasta 25% de descuento y hasta 6 cuotas sin interés pagando con QR.": ("Up to 25% off and up to 6 interest-free installments when paying by QR.", "Até 25% de desconto e até 6 parcelas sem juros pagando com QR."),
"Beneficio American Express": ("American Express benefit", "Benefício American Express"),
"20% de descuento y hasta 6 cuotas sin interés en locales adheridos.": ("20% off and up to 6 interest-free installments at participating stores.", "20% de desconto e até 6 parcelas sem juros nas lojas participantes."),
"Paseo de la Terraza con canteros y luces": ("Terrace walkway with planters and lights", "Passeio do Terraço com canteiros e luzes"),
"Hasta el 31 de diciembre": ("Until December 31", "Até 31 de dezembro"),
"Hasta 20% de ahorro y hasta 9 cuotas sin interés en locales adheridos.": ("Up to 20% savings and up to 9 interest-free installments at participating stores.", "Até 20% de economia e até 9 parcelas sem juros nas lojas participantes."),
"Descargala en": ("Download on the", "Baixe na"),
"Disponible en": ("Get it on", "Disponível no"),
"Descargá ¡appa! en App Store": ("Download ¡appa! on the App Store", "Baixe o ¡appa! na App Store"),
"Descargá ¡appa! en Google Play": ("Get ¡appa! on Google Play", "Baixe o ¡appa! no Google Play"),
"Escribí el nombre o filtrá por rubro y por piso. Te decimos dónde está y cómo llegar.": ("Type a name or filter by category and floor. We’ll tell you where it is and how to get there.", "Digite o nome ou filtre por categoria e andar. A gente te diz onde fica e como chegar."),
"Armá tu plan en el DOT": ("Plan your day at DOT", "Monte seu plano no DOT"),
"Beneficios": ("Benefits", "Benefícios"),
"Beneficios con ¡appa!": ("Benefits with ¡appa!", "Benefícios com ¡appa!"),
"La app de beneficios de tus shoppings. Accedé a descuentos, beneficios exclusivos y experiencias, reservá eventos y gestioná tu estacionamiento desde el celular.": ("The perks app for your shopping centers. Get discounts, exclusive perks and experiences, book events and manage your parking from your phone.", "O app de benefícios dos seus shoppings. Acesse descontos, benefícios exclusivos e experiências, reserve eventos e gerencie seu estacionamento pelo celular."),
"2 horas de parking sin cargo": ("2 hours of free parking", "2 horas de estacionamento grátis"),
"Escaneá tu ticket en la app. Si te pasás, pagás solo la diferencia. Una vez por día.": ("Scan your receipt in the app. If you stay longer, you only pay the difference. Once per day.", "Escaneie seu cupom no app. Se passar disso, paga só a diferença. Uma vez por dia."),
"Descuentos en los locales": ("Store discounts", "Descontos nas lojas"),
"Promos y beneficios exclusivos en las marcas del DOT.": ("Promos and exclusive perks at DOT brands.", "Promoções e benefícios exclusivos nas marcas do DOT."),
"Eventos y experiencias": ("Events and experiences", "Eventos e experiências"),
"Reservá tu lugar en las actividades del shopping.": ("Save your spot at the mall’s activities.", "Reserve seu lugar nas atividades do shopping."),
"Conocé ¡appa!": ("Discover ¡appa!", "Conheça o ¡appa!"),
"Fachada del DOT con el ingreso al estacionamiento": ("DOT façade with the parking entrance", "Fachada do DOT com a entrada do estacionamento"),
"de parking sin cargo": ("of free parking", "de estacionamento grátis"),
"Historia": ("History", "História"),
"Comercializá tu local": ("Lease a store", "Alugue uma loja"),
"Recibí novedades": ("Get the news", "Receba novidades"),
"Eventos, promos y experiencias del DOT en tu mail.": ("DOT events, promos and experiences in your inbox.", "Eventos, promoções e experiências do DOT no seu e-mail."),
"Tu nombre": ("Your name", "Seu nome"),
"Ubicación": ("Location", "Localização"),
"Encontrá el DOT": ("Find DOT", "Encontre o DOT"),
"Vedia 3626, Saavedra. Al lado de la General Paz, en el límite con Vicente López.": ("Vedia 3626, Saavedra. Next to General Paz Avenue, on the border with Vicente López.", "Vedia 3626, Saavedra. Ao lado da avenida General Paz, na divisa com Vicente López."),
"2 horas de parking sin cargo": ("2 hours of free parking", "2 horas de estacionamento grátis"),
"Usando la app ¡appa! accedés a estacionamiento gratuito. Escaneá tu ticket desde la app. Si superás las 2 horas, abonás solo la diferencia según tarifa vigente.": ("With the ¡appa! app you get free parking. Scan your ticket in the app. If you stay longer than 2 hours, you only pay the difference at the current rate.", "Com o app ¡appa! você tem estacionamento grátis. Escaneie seu ticket no app. Se passar de 2 horas, paga só a diferença pela tarifa vigente."),
"Válido únicamente en DOT. Un uso por día. No acumulable.": ("Valid only at DOT. Once per day. Cannot be combined.", "Válido somente no DOT. Um uso por dia. Não cumulativo."),
"Mapa de Google del DOT Baires Shopping": ("Google map of DOT Baires Shopping", "Mapa do Google do DOT Baires Shopping"),
"Beneficios con": ("Benefits with", "Benefícios com"),
"Ver detalle": ("See details", "Ver detalhes"),
"Locales adheridos": ("Participating stores", "Lojas participantes"),
"Enterate primero": ("Hear it first", "Saiba primeiro"),
"Suscribirme": ("Subscribe", "Inscrever-me"),
"Cerrar": ("Close", "Fechar"),
"Todos los miércoles": ("Every Wednesday", "Todas as quartas"),
"Domingos y lunes": ("Sundays and Mondays", "Domingos e segundas"),
"Jueves hasta el 10 de diciembre": ("Thursdays until December 10", "Quintas até 10 de dezembro"),
"Jueves hasta el 31 de diciembre": ("Thursdays until December 31", "Quintas até 31 de dezembro"),
"Del 8 al 23 de diciembre": ("December 8 to 23", "De 8 a 23 de dezembro"),
"Tu mail": ("Your email", "Seu e-mail"),
"Suscribirme": ("Subscribe", "Inscrever-me"),
"Listo, ya estás en la lista.": ("Done, you’re on the list.", "Pronto, você está na lista."),
"Recorré el DOT piso por piso": ("Explore DOT floor by floor", "Percorra o DOT andar por andar"),
"Buscá un local y el mapa te arma el camino hasta la puerta.": ("Search for a store and the map will guide you right to its door.", "Busque uma loja e o mapa mostra o caminho até a porta."),
"Mapa interactivo del DOT": ("DOT interactive map", "Mapa interativo do DOT"),
"Tocá para usar el mapa": ("Tap to use the map", "Toque para usar o mapa"),
"Planta baja": ("Ground floor", "Térreo"),
"Piso 1": ("Floor 1", "Piso 1"),
"Piso 2": ("Floor 2", "Piso 2"),
"Piso 3": ("Floor 3", "Piso 3"),
"Plano de la planta baja con locales, servicios, gastronomía e ingresos": ("Ground floor map with stores, services, dining and entrances", "Mapa do térreo com lojas, serviços, gastronomia e entradas"),
"Locales": ("Stores", "Lojas"),
"Todos los días de 10 a 22 h.": ("Every day from 10 am to 10 pm.", "Todos os dias das 10h às 22h."),
"Gastronomía": ("Dining", "Gastronomia"),
"Lunes a jueves de 10 a 23 h. Viernes a domingo, feriados y vísperas de 10 a 00 h.": ("Monday to Thursday, 10 am to 11 pm. Friday to Sunday, holidays and the day before holidays, 10 am to midnight.", "Segunda a quinta, das 10h às 23h. Sexta a domingo, feriados e vésperas, das 10h à meia-noite."),
"Al lado de la General Paz, en el límite con Vicente López.": ("Next to General Paz Avenue, on the border with Vicente López.", "Ao lado da avenida General Paz, na divisa com Vicente López."),
"Contacto": ("Contact", "Contato"),
"Abrir en Google Maps": ("Open in Google Maps", "Abrir no Google Maps"),
"Explorá": ("Explore", "Explore"),
"Seguinos": ("Follow us", "Siga a gente"),
"Responde al instante": ("Replies instantly", "Responde na hora"),
"El equipo del DOT también te atiende por WhatsApp": ("The DOT team can also help you on WhatsApp", "A equipe do DOT também te atende pelo WhatsApp"),
"Hoy": ("Today", "Hoje"),
"Ilustración del edificio del DOT con las hojas de la marca": ("Illustration of the DOT building with the brand’s leaves", "Ilustração do prédio do DOT com as folhas da marca"),
"Preguntale a una IA sobre el DOT": ("Ask an AI about DOT", "Pergunte a uma IA sobre o DOT"),
"Preguntarle a ChatGPT": ("Ask ChatGPT", "Perguntar ao ChatGPT"),
"Preguntarle a Perplexity": ("Ask Perplexity", "Perguntar ao Perplexity"),
"Preguntarle a Gemini": ("Ask Gemini", "Perguntar ao Gemini"),
"Preguntarle a Claude": ("Ask Claude", "Perguntar ao Claude"),
"Preguntarle a Grok": ("Ask Grok", "Perguntar ao Grok"),
"DOTi, asistente del DOT": ("DOTi, DOT’s assistant", "DOTi, assistente do DOT"),
"Asistente del DOT": ("DOT’s assistant", "Assistente do DOT"),
"Cerrar DOTi": ("Close DOTi", "Fechar DOTi"),
"Escribí una marca o una pregunta": ("Type a brand or a question", "Digite uma marca ou uma pergunta"),
"Escribile a DOTi": ("Message DOTi", "Escreva para a DOTi"),
"Enviar": ("Send", "Enviar"),
"Abrir DOTi": ("Open DOTi", "Abrir DOTi"),
}
AIQ = {
 'es': 'Estoy pensando en visitar el DOT Baires Shopping, en Vedia 3626, Saavedra (Buenos Aires). Contame qué marcas, gastronomía y entretenimiento tiene, qué servicios ofrece, cómo llegar y qué opinan quienes lo visitan.',
 'en': "I'm thinking of visiting DOT Baires Shopping, at Vedia 3626, Saavedra (Buenos Aires, Argentina). Tell me about its brands, dining and entertainment, the services it offers, how to get there and what visitors think of it.",
 'pt': 'Estou pensando em visitar o DOT Baires Shopping, na Vedia 3626, Saavedra (Buenos Aires, Argentina). Me conte quais marcas, gastronomia e entretenimento ele tem, que serviços oferece, como chegar e o que os visitantes acham.',
}
import urllib.parse
LANGS = {'es': ('es-AR', '', None), 'en': ('en', '../', 0), 'pt': ('pt-BR', '../', 1)}
LINKS = {'es': {'es': './', 'en': 'en/', 'pt': 'pt/'}, 'en': {'es': '../', 'en': './', 'pt': '../pt/'}, 'pt': {'es': '../', 'en': '../en/', 'pt': './'}}
CODE = {'es': 'ES', 'en': 'EN', 'pt': 'PT'}

def tr(text, i):
    k = html.unescape(text.strip())
    if k in T:
        lead = text[:len(text) - len(text.lstrip())]; trail = text[len(text.rstrip()):]
        return lead + T[k][i] + trail
    return text

missing = set()
for lg, (code, root, i) in LANGS.items():
    s = SRC
    if i is not None:
        # split off style/script so we only touch markup
        parts = re.split(r'(<style[\s\S]*?</style>|<script[\s\S]*?</script>)', s)
        for n, p in enumerate(parts):
            if p.startswith('<style') or p.startswith('<script'): continue
            p = re.sub(r'>([^<]+)<', lambda m: '>' + tr(m.group(1), i) + '<', p)
            p = re.sub(r'\b(alt|aria-label|placeholder|title|content)="([^"]*)"', lambda m: '%s="%s"' % (m.group(1), tr(m.group(2), i)), p)
            parts[n] = p
        s = ''.join(parts)
        # asset paths
        s = re.sub(r'(src|href|poster)="(img|js)/', r'\1="../\2/', s)
        s = re.sub(r'(srcset="[^"]*")', lambda m: re.sub(r'(^srcset="|, )img/', r'\1../img/', m.group(1)), s)
        s = s.replace('url(img/', 'url(../img/').replace("url('img/", "url('../img/")
    s = s.replace('<html lang="es-AR">', '<html lang="%s"%s>' % (code, ' data-root="../"' if root else ''), 1)
    for l in ('es', 'en', 'pt'):
        s = s.replace('{L_%s}' % l.upper(), LINKS[lg][l]).replace('{C_%s}' % l.upper(), ' aria-current="true"' if l == lg else '')
    s = s.replace('<span class="lbl" id="langLbl">ES</span>', '<span class="lbl" id="langLbl">%s</span>' % CODE[lg], 1)
    alt = '<link rel="alternate" hreflang="es" href="/">\n<link rel="alternate" hreflang="en" href="/en/">\n<link rel="alternate" hreflang="pt" href="/pt/">\n'
    s = s.replace('</head>', alt + '</head>', 1)
    s = s.replace('{AIQ}', urllib.parse.quote(AIQ[lg], safe=''))
    out = 'index.html' if lg == 'es' else lg + '/index.html'
    if lg != 'es': os.makedirs(lg, exist_ok=True)
    open(out, 'w').write(s)
    if i is not None:
        body = re.split(r'(<style[\s\S]*?</style>|<script[\s\S]*?</script>)', s)
        for p in body:
            if p.startswith('<style') or p.startswith('<script'): continue
            for m in re.finditer(r'>([^<]+)<', p):
                t = html.unescape(m.group(1).strip())
                if t and t in T: pass
                elif t and any(c in t for c in 'áéíóúñ¿') : missing.add(t)
print('built; possibly untranslated:', sorted(missing)[:20])
