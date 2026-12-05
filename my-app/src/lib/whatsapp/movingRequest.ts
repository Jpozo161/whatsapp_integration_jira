import { Session, sessions } from "./handler"
import {validateDate} from './functions'
// Convierte "DD-MM-AAAA" en una fecha real (copiada de integration.ts)


// Las preguntas de la mudanza, en orden
export const PREGUNTAS_MUDANZA = [
  "Por favor, indíquenos la fecha de la mudanza (formato DD-MM-AAAA).",          // paso 0
  "¿En qué edificio reside actualmente?",  // paso 1
  "¿Cuál es el nombre de la persona responsable de la mudanza?",                      // paso 2
  "¿A qué número de teléfono podemos contactarle?",                        // paso 3
]

// Aquí se guardan las mudanzas terminadas
const moving: any[] = []

export function movingRequest(from: string, session: Session, text: string): string {

  const paso = session.paso

  // 1) Validación de la fecha (solo en el paso 0)
  if (paso === 0) {
    const { error, legible } = validateDate(text)

    if (error) 
      return error   

    text = legible         
  }

  // 2) Guardar la respuesta en su posición
  session.datos[paso] = text

  // 3) Avanzar al siguiente paso
  session.paso = paso + 1

  // 4) ¿Quedan preguntas? → mandar la siguiente
  if (session.paso < PREGUNTAS_MUDANZA.length) {
    return PREGUNTAS_MUDANZA[session.paso]
  }

  // 5) Ya no quedan → guardar y borrar la libreta
  const [fecha, edificio, responsable, telefono] = session.datos
  moving.push({ fecha, edificio, responsable, telefono })
  sessions.delete(from)

  return `✅ Mudanza registrada para el ${fecha} en ${edificio}. ¡Gracias, ${responsable}!`
}