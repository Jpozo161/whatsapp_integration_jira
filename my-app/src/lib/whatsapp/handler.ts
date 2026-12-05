import { movingRequest } from './movingRequest';
import { requestDocument, subMenu } from './documents';
import { subMenuCs, customerServices } from './customerServices';
import {subMenuIr, reportIssue} from "./issueReports"
import { statementRequests } from './statementRequest';
import {reserveAreas} from './reserves'
import { Lista, Respuesta } from './callApi'

// Lo que recordamos de cada persona (una sesión por número)
export interface Session {
  flujo: "mudanza" | "reporte" | 'estado de cuenta' | 'documentos' | 'atencion al cliente' | 'reserva'    // luego añadirás "reserva", "reporte", ...
  paso: number               // en qué pregunta va
  datos: any[]
  submenu?: string // lo que ha respondido hasta ahora
}

export const sessions = new Map<string, Session>()

// Menú principal como LISTA: el "id" de cada fila es lo que llega al bot al elegirla
export const MENU: Lista = {
  body: "👋 ¡Hola! Bienvenido a Condomex 🏢\n¿En qué le podemos ayudar?",
  button: "Ver opciones",
  rows: [
    { id: "1", title: "🛠️ Reportar incidencia" },
    { id: "2", title: "💳 Estado de cuenta" },
    { id: "3", title: "🙋 Atención al cliente" },
    { id: "4", title: "📄 Documentos", description: "Reglas, actas y estatutos del condominio" },
    { id: "5", title: "🏊 Reservar área social" },
    { id: "6", title: "🚚 Solicitar mudanza" },
    { id: "7", title: "Otro"}
  ],
}

// route.ts llamará a esta función con cada mensaje que llegue
export async function handleMessage(from: string, text: string): Promise<Respuesta> {
  const msg = text.trim().toLowerCase()

  // "hola" o "menu" siempre reinician
  if (msg === "hola" || msg === "menu") {
    sessions.delete(from)
    return MENU
  }

  const session = sessions.get(from)

  // Sin sesión → está en el menú: su mensaje es una opción
  if (!session) {

    if (msg === "1") {
      sessions.set(from, { flujo: "reporte", paso: 0, datos: [] })
      return subMenuIr
    }
    else if (msg === "2") {
      sessions.set(from, { flujo: "estado de cuenta", paso: 0, datos: [] })
      return 'Por favor, indíquenos el motivo por el cual solicita el estado de cuenta.'
    }
    else if (msg ===  '3') {
      sessions.set(from, {flujo: "atencion al cliente", paso: 0, datos: []})
      return subMenuCs
    }
    else if (msg === '4') {
      sessions.set(from, {flujo: "documentos", paso: 0, datos: []})
      return subMenu
    } 
    else if (msg === "5") {
      sessions.set(from, { flujo: "reserva", paso: 0, datos: [] })
      return "¿Para qué fecha desea la reserva? (formato DD-MM-AAAA)"
    }
    else if (msg === "6") {
      sessions.set(from, { flujo: "mudanza", paso: 0, datos: [] })
      return "Por favor, indíquenos la fecha de la mudanza (formato DD-MM-AAAA, ej.: 26-10-2026)."
    }
    
  return MENU
  }


  // Con sesión → seguimos el flujo donde se quedó
  if (session.flujo === "mudanza") 
    return movingRequest(from, session, text)

  if (session.flujo === "documentos") 
    return requestDocument(from, session, text)

  if (session.flujo === "atencion al cliente")
    return customerServices(from, session, text)

  if(session.flujo === "reporte")
    return reportIssue(from, session, text)
  
  if(session.flujo === "estado de cuenta")
    return statementRequests(from, session, text)

  if(session.flujo === "reserva")
    return reserveAreas(from, session, text)

  return MENU
}


