import { Session, sessions, MENU } from './handler';
import { Respuesta } from './callApi';

   
   
   const questions: string [] = [
        'Por favor, indíquenos el motivo por el cual solicita el estado de cuenta.',
        '¿Cuál es su nombre completo?',
        '¿En qué edificio reside?',
        '¿Cuál es el número de su apartamento?'
    ]
    
    
export const statementRequests = (from: string, session: Session, text: string): Respuesta  => {

    const step: number = session.paso

    if(step === 0) {

        if(text === "salir") {
            sessions.delete(from)
            return MENU
        }
    
        session.datos[step] = text
        session.paso = 1

        return questions[session.paso]
    }


    session.paso = step + 1

    if(session.paso < questions.length) {
        return questions[session.paso]
    }


    return '✅ Estado de cuenta solicitado. El equipo se comunicará con usted a la brevedad posible.'
}         
            
