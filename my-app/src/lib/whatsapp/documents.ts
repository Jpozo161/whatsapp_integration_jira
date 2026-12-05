import { Session, sessions, MENU } from "./handler"
import { Lista, Respuesta } from "./callApi"

export const subMenu: Lista = {
  body: "📄 Documentos del condominio. ¿Cuál desea solicitar?",
  button: "Ver documentos",
  rows: [
    { id: "1", title: "🤝 Convivencia", description: "Reglas de convivencia" },
    { id: "2", title: "📝 Actas de asamblea" },
    { id: "3", title: "📜 Estatutos", description: "Estatutos del condominio" },
    { id: "4", title: "🔙 Volver al menú" },
  ],
}

const mandatorySteps = new Set(["1", "2", "3"])

const documentos: any[] = []

const documentsQuestion: any[] = [
        "Por favor, indíquenos el motivo de su solicitud.",
        "¿Cuál es su nombre completo?",
        "¿En qué edificio reside?",
        "¿Cuál es el número de su apartamento?"
    ]


export const requestDocument = (from: string, session: Session, text: string ): Respuesta  =>  {

    const paso = session.paso
    const opcion = text.trim()
    

    if (paso === 0) {
        if (opcion === "4") {
            sessions.delete(from)
            return MENU
        }

        if (!mandatorySteps.has(opcion)) {
        return { ...subMenu, body: "Opción no válida 😅 Por favor, elija un documento de la lista." }
        }

        session.datos[paso] = text
        session.paso = paso + 1

        return documentsQuestion[0]
        
    }   


    session.datos[paso] = text
    session.paso = paso + 1

    if (session.paso - 1  < documentsQuestion.length) {
        return documentsQuestion[session.paso - 1]
      }
   
    const [documento, motivo, nombre, edificio, apartamento] = session.datos
    documentos.push({ documento, motivo, nombre, edificio, apartamento })
    sessions.delete(from)

    return `✅ Solicitud registrada, ${nombre}. Te contactaremos pronto.`
}





   

  