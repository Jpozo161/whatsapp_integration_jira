import { sessions, Session, MENU } from "./handler";
import { parsearFecha } from "./functions";
import { Lista, Respuesta } from "./callApi";

const requests: any[] = []

export const subMenuCs: Lista = {
  body: "🙋 Atención al cliente. ¿En qué podemos ayudarle?",
  button: "Ver opciones",
  rows: [
    { id: "1", title: "📞 Coordinar llamada" },
    { id: "2", title: "💡 Sugerencia", description: "Presentar una sugerencia" },
    { id: "3", title: "⚠️ Incumplimiento", description: "Reportar incumplimiento a las normas" },
    { id: "4", title: "🔙 Volver al menú" },
  ],
}

const options: Record<string, { tipo: string; preguntas: string[] }> = {
    '1': {
      tipo: 'Coordinar una llamada',
      preguntas: [
        'Por favor, indíquenos el motivo de la llamada.',
        'Indíquenos dos horarios de su preferencia para contactarle.',
        '¿A qué número de teléfono podemos comunicarnos con usted?',
      ],
    },
    '2': {
      tipo: 'Sugerencia',
      preguntas: ['Por favor, describa su sugerencia.'],
    },
    '3': {
      tipo: 'Incumplimiento a las normas',
      preguntas: [
        "¿En qué fecha ocurrió? (formato DD-MM-AAAA)",
        'Por favor, indíquenos qué norma se incumplió.',
        'Nombre del Edificio? ',
        '¿En qué lugar ocurrió?',
      ],
    },
  };



        
 export function customerServices(from: string, session: Session, text: string): Respuesta {

  const paso: number = session.paso
  const selected = text.trim()

  if (paso === 0) {

    if (selected === "4") {
      sessions.delete(from)
      return MENU
    }

    const selectedOption = options[selected]

    if (!selectedOption) {
      return { ...subMenuCs, body: "Opción no válida 😅 Por favor, elija una opción de la lista." }
    }

    session.datos[0] = selected
    session.paso = 1

    return selectedOption.preguntas[0]
  }

  const elegida = options[session.datos[0]]


  if (session.datos[0] === "3" && paso === 1) {
    const date = parsearFecha(text, true)

    if (!date)
      return "❌ Fecha inválida. Use el formato DD-MM-AAAA."

    text = date.toLocaleDateString("es-DO", {
      weekday: "long", day: "numeric", month: "long", year: "numeric",
    })
  }

  // Guardar la respuesta y avanzar
  session.datos[paso] = text
  session.paso = paso + 1

  // ¿Queda pregunta? → mandarla
  if (session.paso - 1 < elegida.preguntas.length) {

    return elegida.preguntas[session.paso - 1]

  }

  // Ya no quedan → guardar y borrar la libreta
  const [, ...respuestas] = session.datos  

  requests.push({ 
    tipo: elegida.tipo, 
    respuestas 
})
  sessions.delete(from)

  return `✅ Tu solicitud de "${elegida.tipo}" fue registrada. Te contactaremos pronto.`







}