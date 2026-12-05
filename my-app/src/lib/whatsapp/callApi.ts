const token: string = "EAAfYbCJ0OjcBTCMh5h8tjPCzXX0NnoZAu77ZCwkTk1DDA3gsfaktvg4efNIINADv1uCPpPx8EViylFF0M4ZADCp2aVeHlavPBerweMXRSJnASWQlsWAZBQAtErzBkgaBtOyAvNRtmzM1i0balZBfF5GgS0qFuGvgAbtMUYcLZAbYnRa1HoaWWZASGz80ZCmrl1ynYYOu0QcrlnyoDP1NiHg8oKt3QbNKyusYN96ar2hXjmM6ybZAlv712wH8Fi4JM63kMWargHvdXhpZCIQGVZCxYh0OtW9zhHVPIS5RPuQ"
const API_VERSION = "v25.0"
const PHONE_NUMBER_ID = "1459244073938944" // "Identificador del número de teléfono" en Meta

const URL = `https://graph.facebook.com/${API_VERSION}/${PHONE_NUMBER_ID}/messages`

// Función base: manda cualquier mensaje a Meta y devuelve la respuesta.
export const sendToWhatsApp = async (body: object) => {
    try {
        const response = await fetch(URL, {
            method: "POST",
            headers: {
                "Authorization": `Bearer ${token}`,
                "Content-Type": "application/json",
            },
            body: JSON.stringify({ 
                messaging_product: "whatsapp", 
                ...body 
            }),
        })

        const data = await response.json()

        if (!response.ok) {
            console.error("Error de la API de WhatsApp:", JSON.stringify(data, null, 2))
            return null
        }

        console.log("Mensaje enviado:", data)
        return data
    } catch (error) {
        console.error("Error de red:", error)
        return null
    }
}

// Envía un texto libre. Solo funciona si esa persona te escribió en las últimas 24 horas.
export const sendText = (to: string, text: string) =>
    sendToWhatsApp({
        to,
        type: "text",
        text: { 
            body: text 
        },
    })



// Envía una plantilla (por defecto "hello_world"). Sirve para iniciar la conversación tú.
export const sendTemplate = (to: string, name = "hello_world", language = "en_US") =>
    sendToWhatsApp({
        to,
        type: "template",
        template: { 
            name, 
            language: { 
                code: language 
            }},
    })


export const callWa = () => sendTemplate("573159134287")


// ── LISTAS (el botón "Opciones" que abre una ventana con filas) ──

// Una lista: el texto del mensaje, el texto del botón y las filas.
// Límites de WhatsApp: máximo 10 filas, título de fila 24 caracteres,
// descripción 72 y texto del botón 20.
export interface Lista {
    body: string
    button: string
    rows: { id: string; title: string; description?: string }[]
}

// Lo que puede devolver el bot: un texto normal o una lista.
export type Respuesta = string | Lista

// Envía una lista. Cuando la persona elige una fila, al webhook llega su "id".
export const sendList = (to: string, lista: Lista) =>
    sendToWhatsApp({
        to,
        type: "interactive",
        interactive: {
            type: "list",
            body: { text: lista.body },
            action: {
                button: lista.button,
                sections: [{ rows: lista.rows }],
            },
        },
    })

