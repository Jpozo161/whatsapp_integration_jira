const token: string = "EAAfYbCJ0OjcBTCDNQ6AUHPPb8V5RUpZBYglk2KT3azyDzlnK9HuerAq4ZAk6bCHkJdm0u6CyxcYuXia3PPSXZC0HJJbUgKkpSY5fIa6LJw8l7HOpFOYegmz8aPbxJ8tcrRRQxVpKoyFVZAZBZCB3pZBA6xuFkFMeAzqj4ZBWAzlK6eZAauUKxuprFLpo6LuLoQvnZAXPrYnI2scGg38PxdoCHOaUnVrZBBH9ePviIYrV22TGWsqqKxRIAKUCURj5Ll3T3y8Q4Abu1SCZAbktlorEwo0ychC4XNyE2UoaHbwB"
const API_VERSION = "v25.0"
const PHONE_NUMBER_ID = "1459244073938944" // "Identificador del número de teléfono" en Meta

const URL = `https://graph.facebook.com/${API_VERSION}/${PHONE_NUMBER_ID}/messages`

// Función base: manda cualquier mensaje a Meta y devuelve la respuesta.
const sendToWhatsApp = async (body: object) => {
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

