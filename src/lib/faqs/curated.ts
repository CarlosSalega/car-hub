export interface Faq {
  id: string;
  question: string;
  answer: string;
}

export const FAQS: readonly Faq[] = [
  {
    id: "reserva",
    question: "¿Reservar el auto lo deja reservado?",
    answer:
      "Reservar es dejar tu pedido, no una reserva confirmada: nos llega tu consulta con la unidad que viste y te contestamos para coordinar la visita al salón. La reserva y la seña se conversan con nosotros y no quedan cerradas por la web.",
  },
  {
    id: "parte-de-pago",
    question: "¿Toman mi usado como parte de pago?",
    answer:
      "Sí: autos, motos, camionetas y utilitarios. Traés el vehículo al salón, lo revisamos y te decimos cuánto vale como parte de pago el mismo día. Ese valor se descuenta del precio de la unidad que te llevás.",
  },
  {
    id: "financiacion",
    question: "¿Cómo se financia el saldo?",
    answer:
      "Lo que queda después de tu parte de pago va a crédito: +Autos con BNA, prendario o una combinación de los dos. Te mostramos la cuota por escrito antes de firmar. Montos, plazos y tasas los define cada banco según la evaluación crediticia.",
  },
  {
    id: "papeles",
    question: "¿Quién se ocupa de los papeles y la transferencia?",
    answer:
      "Nosotros. Verificación del automotor, informe de dominio y revisión mecánica los coordinamos desde acá. La transferencia también la hacemos nosotros: te vas con el auto y con los papeles.",
  },
  {
    id: "garantia",
    question: "¿Qué garantía tiene el auto?",
    answer:
      "Cada unidad se entrega con la garantía que acordamos en la operación y que queda por escrito antes de la entrega. No hay un plazo único: depende del año, los kilómetros y el estado de cada auto. Cuando lo ves, te decimos exactamente qué cubre.",
  },
  {
    id: "prueba",
    question: "¿Puedo probar el auto antes de comprarlo?",
    answer:
      "Sí: coordinamos un turno en el salón y lo manejás. Podés revisarlo con tu mecánico de confianza y volver otro día si necesitás pensarlo. No te apuramos.",
  },
];
