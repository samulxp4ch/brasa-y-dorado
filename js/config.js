/* ============================================================================
   BRASA & DORADO — ARCHIVO DE CONFIGURACIÓN
   ----------------------------------------------------------------------------
   Todo lo del negocio se edita AQUÍ. No necesitas tocar index.html,
   styles.css ni app.js para personalizar la plantilla.
   Los colores y tipografías se cambian en css/styles.css (bloque :root).
   ============================================================================ */

window.BD_CONFIG = {

  /* ---- MODO DEMO ----------------------------------------------------------
     activo: true  → muestra el aviso de “datos de ejemplo” (ideal para
                     mostrar la plantilla como maqueta).
     activo: false → quita el aviso: sitio listo para el cliente.
     El botón de pedido SIEMPRE abre primero una vista previa y, al
     confirmar, lleva a WhatsApp con el número de abajo y el mensaje ya
     escrito: el cliente solo debe pulsar “enviar”. Nunca se envía nada
     automáticamente. */
  demo: {
    activo: true,
    aviso: "Sitio de demostración: datos, fotos y precios son de ejemplo."
  },

  /* ---- MARCA ------------------------------------------------------------- */
  marca: {
    nombre: "Brasa & Dorado",
    sufijo: "Asadero",           // palabra corta junto al nombre
    eslogan: "Pollo a la brasa para compartir.",
    logoSrc: "",                 // ej. "assets/img/logo.png" (vacío = ícono de brasa incluido)
  },

  /* ---- PEDIDOS POR WHATSAPP ------------------------------------------------
     whatsapp: número de la empresa en formato internacional, solo dígitos.
     Ej. Colombia móvil: 573001234567 (57 + 3001234567, sin espacios ni +).
     En la demo queda un número de ejemplo: cámbialo por el real. */
  pedidos: {
    whatsapp: "573001234567",    // ← número de la empresa (ejemplo en la demo)
    textoBoton: "Continuar por WhatsApp",
    textoBotonDemo: "Previsualizar pedido",
    textoConfirmar: "Confirmar y enviar por WhatsApp",
    notaVistaPrevia: "Revisa tu pedido: al confirmar se abrirá WhatsApp con el mensaje listo para enviar.",
    notaLegal: "Tu pedido se envía por WhatsApp y queda sujeto a la confirmación del negocio.",
  },

  /* ---- ENTREGA -------------------------------------------------------------
     tarifaDomicilio: null → muestra “Por confirmar”.
     Pon un número (COP) para mostrar la tarifa, ej. 5000. */
  entrega: {
    tarifaDomicilio: null,
    textoSinTarifa: "Por confirmar",
  },

  /* ---- UBICACIÓN ----------------------------------------------------------- */
  ubicacion: {
    direccion: "Cra. 15 #88-32, Bogotá",
    referencia: "A dos cuadras del parque del barrio.",
    urlMapa: "https://www.google.com/maps/search/?api=1&query=Cra.+15+%2388-32+Bogot%C3%A1",
  },

  /* ---- HORARIOS (se muestran en el mismo orden) ---------------------------- */
  horarios: [
    { dias: "Lunes",     horario: "Cerrado" },
    { dias: "Mar – Jue", horario: "11:00 a. m. – 8:00 p. m." },
    { dias: "Vie – Sáb", horario: "11:00 a. m. – 9:00 p. m." },
    { dias: "Domingo",   horario: "11:00 a. m. – 6:00 p. m." },
  ],

  /* ---- CONTACTO Y REDES ----------------------------------------------------- */
  contacto: {
    telefono: { etiqueta: "+57 300 123 4567", href: "tel:+573001234567" },
    email:    { etiqueta: "hola@brasaydorado.co", href: "mailto:hola@brasaydorado.co" },
  },
  social: [
    { nombre: "Instagram", href: "https://instagram.com/", icono: "instagram" },
    { nombre: "Facebook",  href: "https://facebook.com/",  icono: "facebook" },
  ],

  /* ---- TEXTOS DE LA PORTADA -------------------------------------------------- */
  portada: {
    kicker: "Asadero · Cocina al carbón",
    titulo: 'El sabor del carbón,<br><em>hecho para compartir</em>',
    lead: "Pollo dorado a la brasa, jugoso por dentro. Arma tu pedido en dos minutos y lo seguimos por WhatsApp.",
    // Línea pequeña bajo los botones (opcional):
    meta: "Mar a Dom · 11:00 a. m. – 8:00 p. m. · Domicilio en la zona",
  },

  /* ---- NOSOTROS (historia editable + galería) -------------------------------- */
  nosotros: {
    titulo: "Brasa lenta, sazón de barrio",
    parrafos: [
      "Somos un asadero de barrio. Cada pollo se marina con la receta de la casa y se dora lentamente sobre las brasas, sin atajos.",
      "Atendemos con gusto a familias, vecinos y oficinas del sector: para comer en el local, recoger el pedido o recibirlo a domicilio.",
    ],
    galeria: [
      { img: "assets/img/g-brasas.jpg", alt: "Brasas encendidas dentro de la parrilla" },
      { img: "assets/img/g-local.jpg",  alt: "Parrilla de ladrillo con brasas y fuego vivo" },
      { img: "assets/img/g-mesa.jpg",   alt: "Tabla de asado con chorizos recién cortada en la mesa" },
    ],
  },

  /* ---- MENÚ ------------------------------------------------------------------- */
  menu: {
    lead: "Precios en pesos colombianos. Agrega productos a tu pedido y continúa por WhatsApp.",
    categorias: [
      { id: "pollos",    nombre: "Pollos" },
      { id: "combos",    nombre: "Combos" },
      { id: "extras",    nombre: "Acompañamientos" },
      { id: "bebidas",   nombre: "Bebidas" },
    ],
    productos: [
      {
        id: "pollo-entero", categoria: "pollos",
        nombre: "Pollo entero asado",
        desc: "Marinado 12 horas y dorado al carbón. Sirve 4 a 5 personas.",
        precio: 48000, img: "assets/img/p-pollo-entero.jpg", etiqueta: "Más pedido",
      },
      {
        id: "pollo-medio", categoria: "pollos",
        nombre: "Medio pollo",
        desc: "Mitad dorada a la brasa, ideal para 2 personas.",
        precio: 26000, img: "assets/img/p-pollo-medio.jpg",
      },
      {
        id: "cuarto-papas", categoria: "pollos",
        nombre: "Cuarto de pollo + papas",
        desc: "Cuarto trasero jugoso con papas a la francesa y salsas de la casa.",
        precio: 18000, img: "assets/img/p-cuarto.jpg", etiqueta: "Favorito",
      },
      {
        id: "combo-familiar", categoria: "combos",
        nombre: "Combo Familiar",
        desc: "Pollo entero + arroz + papas grandes + arepas + gaseosa 1.5 L.",
        precio: 72000, img: "assets/img/p-combo-familiar.jpg", etiqueta: "Para compartir",
      },
      {
        id: "combo-pareja", categoria: "combos",
        nombre: "Combo en Pareja",
        desc: "Medio pollo + papas + arepas + gaseosa personal.",
        precio: 42000, img: "assets/img/p-combo-pareja.jpg",
      },
      {
        id: "combo-almuerzo", categoria: "combos",
        nombre: "Almuerzo del día",
        desc: "Cuarto de pollo + arroz + ensalada + jugo natural. Solo mediodía.",
        precio: 24000, img: "assets/img/p-combo-almuerzo.jpg", etiqueta: "Mediodía",
      },
      {
        id: "papas", categoria: "extras",
        nombre: "Papas a la francesa",
        desc: "Doradas y crocantes, con sal de mar y hierbas.",
        precio: 8000, img: "assets/img/p-papas.jpg",
      },
      {
        id: "arepas", categoria: "extras",
        nombre: "Arepas de la casa (3 u)",
        desc: "De maíz blanco, a la parrilla y con mantequilla.",
        precio: 6000, img: "assets/img/p-arepas.jpg",
      },
      {
        id: "mazorcada", categoria: "extras",
        nombre: "Mazorcada desgranada",
        desc: "Maíz dulce con queso gratinado, salsas y tocineta.",
        precio: 12000, img: "assets/img/p-mazorcada.jpg",
      },
      {
        id: "limonada", categoria: "bebidas",
        nombre: "Limonada natural",
        desc: "Fría, con hielo y rodajas de limón. 500 ml.",
        precio: 6000, img: "assets/img/p-limonada.jpg",
      },
      {
        id: "limonada-cereza", categoria: "bebidas",
        nombre: "Limonada de cereza",
        desc: "Nuestra limonada con toque de cereza. 500 ml.",
        precio: 8000, img: "assets/img/p-limonada-cereza.jpg", etiqueta: "Nueva",
      },
      {
        id: "gaseosa", categoria: "bebidas",
        nombre: "Gaseosa fría",
        desc: "Bien fría con hielo; también en botella familiar.",
        precio: 6500, img: "assets/img/p-gaseosa.jpg",
      },
    ],
  },

  /* ---- FOOTER ------------------------------------------------------------------ */
  creditos: {
    mostrar: true,               // crédito del desarrollador (opcional)
    texto: 'Plantilla diseñada y desarrollada por <a href="#" rel="noopener">Tu Estudio</a>.',
    notaDemo: "Precios y datos de ejemplo en modo demostración.",
  },
};
