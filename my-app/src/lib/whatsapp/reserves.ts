
//Poner que si el cliente dice mas en la hora entonces que salga una pregunta que diga cuantas horas necesita y luego se comunucan con ella

import { Session, MENU, sessions} from "./handler";
import { validateDate } from "./functions";
import { Respuesta } from "./callApi";


const question: string[] = [
    "¿Para qué fecha desea la reserva? (formato DD-MM-AAAA)",
    "¿Cuál es su nombre completo?",
    "¿En qué edificio reside?",
    '¿Qué área social desea reservar?',
    "¿En qué horario desea la reserva? (ej.: 4:00 p. m.)"
]


export const reserveAreas = (from: string, session: Session, text: string): Respuesta => {

const step = session.paso

    if(step === 0) {

        if(text === "salir") {
            sessions.delete(from)
            return MENU
        }

        const { error, legible } = validateDate(text)

        if(error) 
            return error 
         
        text = legible  
        
    
        session.datos[0] = text
        session.paso = 1 
    
    return question[session.paso]
    }

    session.paso = step + 1

    if(session.paso < question.length) {
        return question[session.paso]
    }

return  '✅ ¡Solicitud enviada! Administración revisará tu reserva y te confirmará pronto.';
}


                        