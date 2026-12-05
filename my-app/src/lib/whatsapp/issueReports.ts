import { Session, MENU, sessions } from "./handler";
import { Lista, Respuesta } from "./callApi";

export const subMenuIr: Lista = {
  body: "🛠️ ¿Qué tipo de ayuda necesita?",
  button: "Ver opciones",
  rows: [
    { id: "1", title: "⚡ Avería" },
    { id: "2", title: "🔧 Reparación" },
    { id: "3", title: "💡 Bombillos" },
    { id: "4", title: "🧹 Limpieza" },
    { id: "0", title: "🔙 Volver al menú" },
  ],
}

const questions: string[] = [
    "Por favor, describa brevemente el inconveniente.",
    "¿Cuál es su nombre completo?",
    "¿En qué edificio reside?",
    "¿Cuál es el número de su apartamento?"
]

const report: Record<string, any> ={}

const mandatorySteps = new Set(["0","1", "2", "3", "4"]) 

export function reportIssue(from: string, session: Session, text: string ): Respuesta {

    const paso = session.paso

    if(paso === 0) {

        if(text === "0") {
            sessions.delete(from)
            return MENU
        }
    
        if (!mandatorySteps.has(text)) {
            return { ...subMenuIr, body: "Opción no válida 😅 Por favor, elija una opción de la lista." }
        }

        session.datos[0] = text
    
        session.paso = 1

    return questions[0]


    }
    
    session.paso = paso + 1
    
    if (session.paso - 1 < questions.length) {
        return questions[session.paso - 1]
    }


   
   

    
    

    return `✅ Listo, registramos tu reporte, el equipo estara se contactara con usted. ¡Gracias por avisarnos!`;
}