/* Textos que arma JavaScript, por idioma. El HTML de /en y /pt ya viene traducido. */
(function () {
  var L = (document.documentElement.lang || 'es').slice(0, 2);
  var D = {
    en: {
      'Todas': 'All', 'Moda': 'Fashion', 'Comer': 'Food', 'Servicios': 'Services', 'Deporte': 'Sports', 'Tecnología': 'Tech', 'Hogar': 'Home', 'Belleza': 'Beauty', 'Chicos': 'Kids', 'Bebés y Niños': 'Kids & Babies', 'Calzado': 'Footwear', 'Electro': 'Electronics', 'Estética': 'Beauty', 'Gastronomía': 'Dining', 'Hogar y Deco': 'Home & Decor', 'Hombre': 'Men', 'Hombre y Mujer': 'Men & Women', 'Mujer': 'Women', 'Varios': 'Other',
      'Planta baja': 'Ground floor', 'Piso': 'Floor', 'Logo de': 'Logo of', 'No encontramos esa marca.': 'We couldn’t find that brand.', 'Ver todas las marcas': 'See all brands', 'Ver menos': 'Show less', 'Todos los pisos': 'All floors',
      'Plano del': 'Map of', 'planta baja': 'ground floor', 'piso': 'floor', 'con locales, servicios y gastronomía': 'with stores, services and dining',
      'dt.hi': 'Hi, I’m <b>DOTi</b>. I can help you plan your visit to DOT.',
      'dt.horarios': 'Stores are open <b>every day from 10 am to 10 pm</b>.<br>Restaurants: Monday to Thursday from 10 am to 11 pm, and Friday to Sunday, holidays and the day before holidays from 10 am to midnight.',
      'dt.llegar': 'We’re at <b>Vedia 3626, Saavedra</b>, right next to General Paz Avenue, on the border with Vicente López.',
      'dt.maps': 'Open in Google Maps →',
      'dt.parking': 'Scan your receipt in the <b>¡appa!</b> app and park <b>2 hours for free</b>. If you stay longer, you only pay the difference. Once per day.',
      'dt.ronda': '<b>Ronda</b> has 11 bowling lanes, mini golf and food. The cinema is <b>Cinemark Hoyts</b>, with 10 screens on floor 3.',
      'dt.persona': 'The DOT team can help you on <a href="{WA}" target="_blank" rel="noopener">WhatsApp</a> or at <b>0800-222-2299</b>.',
      'dt.marca': 'Tell me which brand you’re looking for and I’ll tell you the floor.',
      'dt.nope': 'I don’t have that answer yet. Try one of these options or message the team on <a href="{WA}" target="_blank" rel="noopener">WhatsApp</a>.',
      'dt.at': 'is on', 'dt.pb': 'the ground floor', 'dt.floor': 'floor',
      'Horarios': 'Opening hours', 'Cómo llegar': 'Getting here', 'Buscar una marca': 'Find a brand', 'Estacionamiento': 'Parking', 'Ronda y cine': 'Ronda & cinema', 'Hablar con una persona': 'Talk to a person'
    },
    pt: {
      'Todas': 'Todas', 'Moda': 'Moda', 'Comer': 'Comer', 'Servicios': 'Serviços', 'Deporte': 'Esporte', 'Tecnología': 'Tecnologia', 'Hogar': 'Casa', 'Belleza': 'Beleza', 'Chicos': 'Infantil', 'Bebés y Niños': 'Bebês e Crianças', 'Calzado': 'Calçados', 'Electro': 'Eletrônicos', 'Estética': 'Estética', 'Gastronomía': 'Gastronomia', 'Hogar y Deco': 'Casa e Decoração', 'Hombre': 'Masculino', 'Hombre y Mujer': 'Masculino e Feminino', 'Mujer': 'Feminino', 'Varios': 'Outros',
      'Planta baja': 'Térreo', 'Piso': 'Piso', 'Logo de': 'Logo de', 'No encontramos esa marca.': 'Não encontramos essa marca.', 'Ver todas las marcas': 'Ver todas as marcas', 'Ver menos': 'Ver menos', 'Todos los pisos': 'Todos os andares',
      'Plano del': 'Mapa do', 'planta baja': 'térreo', 'piso': 'piso', 'con locales, servicios y gastronomía': 'com lojas, serviços e gastronomia',
      'dt.hi': 'Oi, eu sou a <b>DOTi</b>. Posso te ajudar com a sua visita ao DOT.',
      'dt.horarios': 'As lojas abrem <b>todos os dias das 10h às 22h</b>.<br>A gastronomia, de segunda a quinta das 10h às 23h, e de sexta a domingo, feriados e vésperas das 10h à meia-noite.',
      'dt.llegar': 'Estamos na <b>Vedia 3626, Saavedra</b>, ao lado da avenida General Paz, na divisa com Vicente López.',
      'dt.maps': 'Abrir no Google Maps →',
      'dt.parking': 'Escaneie seu cupom no app <b>¡appa!</b> e estacione <b>2 horas grátis</b>. Se passar disso, paga só a diferença. Uma vez por dia.',
      'dt.ronda': 'O <b>Ronda</b> tem 11 pistas de boliche, minigolfe e gastronomia. O cinema é o <b>Cinemark Hoyts</b>, com 10 salas no piso 3.',
      'dt.persona': 'A equipe do DOT te atende pelo <a href="{WA}" target="_blank" rel="noopener">WhatsApp</a> ou no <b>0800-222-2299</b>.',
      'dt.marca': 'Me diga qual marca você procura e eu te digo o piso.',
      'dt.nope': 'Ainda não tenho essa resposta. Tente uma destas opções ou fale com a equipe pelo <a href="{WA}" target="_blank" rel="noopener">WhatsApp</a>.',
      'dt.at': 'fica no', 'dt.pb': 'térreo', 'dt.floor': 'piso',
      'Horarios': 'Horários', 'Cómo llegar': 'Como chegar', 'Buscar una marca': 'Buscar uma marca', 'Estacionamiento': 'Estacionamento', 'Ronda y cine': 'Ronda e cinema', 'Hablar con una persona': 'Falar com uma pessoa'
    }
  };
  window.LANG = L;
  window.ROOT = document.documentElement.getAttribute('data-root') || '';
  window.T = function (s, es) { var d = D[L]; return d && d[s] != null ? d[s] : (es != null ? es : s); };
})();
