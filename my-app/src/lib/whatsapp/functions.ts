export function parsearFecha(texto: string, noFuture?: boolean): Date | null {
  const limpio = texto.trim()

  if (!/^\d{2}-\d{2}-\d{4}$/.test(limpio))
    return null

  const [dia, mes, anio] = limpio.split("-").map(Number)
  const fecha = new Date(anio, mes - 1, dia)

  const existe =
    fecha.getDate() === dia &&
    fecha.getMonth() === mes - 1 &&
    fecha.getFullYear() === anio

  if (!existe) 
    return null

  // Si pidieron "no futuro" y la fecha es posterior a ahora → rechazar
  if (noFuture && fecha > new Date()) 
    return null

  return fecha
}



// Hace TODA la validación junta y devuelve:
//  - error:   el mensaje de error (o null si todo está bien)
//  - legible: la fecha en texto bonito (ej: "jueves, 10 de diciembre de 2026")
export function validateDate(texto: string): { error: string | null; legible: string } {

  // 1) ¿Se puede convertir?
  const fecha = parsearFecha(texto)
  if (!fecha) {
    return { error: "❌ Fecha inválida. Use el formato DD-MM-AAAA.", legible: "" }
  }

  const hoy = new Date()
  hoy.setHours(0, 0, 0, 0)
  if (fecha < hoy) {
    return { 
        error: "❌ La fecha no puede ser en el pasado.", legible: "" }
  }

  const legible = fecha.toLocaleDateString("es-DO", {
    weekday: "long", day: "numeric", month: "long", year: "numeric",
  })

  return { 
    error: null, 
    legible 
}
}