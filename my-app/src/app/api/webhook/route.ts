

import { sendText } from "../../backend/callApi"

// Palabra inventada por ti. Debe ser IGUAL a la que pongas en Meta como "Token de verificación".
const VERIFY_TOKEN = "mi_token_de_prueba"

export  function GET(request: Request) {

    const params = new URL(request.url).searchParams

    const mode = params.get("hub.mode")
    const token = params.get("hub.verify_token")
    const challenge = params.get("hub.challenge")

    if (mode === "subscribe" && token === VERIFY_TOKEN) {
        console.log("✅ Webhook verificado")
        return new Response(challenge, { 
            status: 200 })
    }

    console.log("❌ Verificación fallida: el token no coincide")
    return new Response("Forbidden", { status: 403 })
}



export async function POST(request: Request) {
    const body = await request.json()
    const value = body?.entry?.[0]?.changes?.[0]?.value

    // 1) Cambios de estado de mensajes que TÚ enviaste (sent, delivered, read, failed)
    const status = value?.statuses?.[0]
    if (status) {
        console.log(`📬 Estado: ${status.status}`, status.errors ?? "")
        return new Response("OK", { 
            status: 200 
        })
    }

    // 2) Mensaje que TE escribieron
    const message = value?.messages?.[0]
    if (message) {
        const from: string = message.from // número de quien escribe
        const name: string = value?.contacts?.[0]?.profile?.name ?? "amigo"

        if (message.type === "text") {
            const text: string = message.text.body
            console.log(`💬 ${name} (${from}) dice: ${text}`)

            // PASO 1 → 2: le pasamos el mensaje al bot y él decide qué responder
                await sendText(from, `Hola ${name} 👋, recibí tu mensaje: "${text}"`)

            // PASO 8: enviamos por WhatsApp lo que el bot devolvir
        } else {
            console.log(`📎 ${name} envió un mensaje de tipo ${message.type}`)
            await sendText(from, 
                "Por ahora solo entiendo mensajes de texto 🙂")
        }
    }

    // Siempre responder 200 rápido; si no, Meta reintenta el envío.
    return new Response("OK", {
        status: 200 
    })
}
