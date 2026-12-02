import * as readline from 'node:readline/promises';
import { stdin as input, stdout as output, report } from 'node:process';
import {sendText} from './callApi'


interface areaSocialesReserves {
    id: number,
    areaSocial: string,
    timeslots: string[],
    days: string[]

}

interface issueReport {
    description?: string,
    reason?: string
    building: string,
    apartment: string,
    name: string
}

interface areasReserved {
    areaSocial: string,
    timeslot: string | number,
    nombre: string,
    edificio: string
    
}

interface move {
    date: Date,
    building: string,
    name: string,
    phone: string
}


const areasReserved: areasReserved[] = []


const reports: issueReport[] = [];


const reserva: areaSocialesReserves[] = [

    {
        id: 1,
        areaSocial: 'piscina',
        timeslots: ['1pm', '2pm', '3pm', '4pm', '5pm', '6pm'],
        days: ['lunes', 'martes']
    }, 
    {
        id: 2,
        areaSocial: 'gym',
        timeslots: ['1pm', '2pm', '3pm', '4pm', '5pm'],
        days: ['lunes', 'martes']
    }
]


//Funciones 
const fillReport = (report: issueReport) => {
    reports.push(report)
}



interface CustomerRequest {
  tipo: string;
  respuestas: string[];
}

const customerRequests: CustomerRequest[] = [];

async function customerServices(selection: string): Promise<string> {
  const options: Record<string, { tipo: string; preguntas: string[] }> = {
    '1': {
      tipo: 'Coordinar una llamada',
      preguntas: [
        'Razón de la llamada: ',
        'Hora preferida (da dos opciones): ',
        'Número de teléfono: ',
      ],
    },
    '2': {
      tipo: 'Sugerencia',
      preguntas: ['Describe tu sugerencia: '],
    },
    '3': {
      tipo: 'Incumplimiento a las normas',
      preguntas: ['¿Cuál norma se incumplió, dónde y cuándo?: '],
    },
  };

  if (selection === '4') 
    return 'Volver al menú';

  const opcion = options[selection];
  
  if (!opcion) 
    return 'Opción no válida';

  const respuestas: string[] = [];

  for (const pregunta of opcion.preguntas) {
    const respuesta = (await rl.question(pregunta)).trim();
    if (!respuesta) 
        return 'Falta información, intenta de nuevo.';
    respuestas.push(respuesta);
  }

  customerRequests.push({ tipo: opcion.tipo, respuestas });

  return `✅ Recibimos tu solicitud de "${opcion.tipo}". La administración te contactará pronto.`;
}

    


const fillreserves = (newReserve: areasReserved ) => {
    areasReserved.push(newReserve)
}

const topicsValidos = ['Reporte de incidencias', 'reparacion', 'bombillos', 'limpieza', 'reserva'] as const;

type Topic = typeof topicsValidos[number];

const rl = readline.createInterface({input, output});



async function reportIssue(type: string, document?: string ): Promise<string> {

    const other: string = type ?? document

   
    const issue: string = other ? "NA" : await rl.question(`Describe tu ${type ?? document} `);
    const building: string = await rl.question('Nombre del edificio: ');
    const apartment: string = await rl.question('Número del apartamento: ');
    const nombre: string = await rl.question('nombre completo?  ');

    if (!issue.trim() || !building.trim() || !apartment.trim()) {
        return 'Falta información, intenta de nuevo.';
    }

    fillReport({
        description: issue.trim(),
        building: building.trim(),
        apartment: apartment.trim(),
        name: nombre.trim()
    });

    return `Listo, registramos tu ${other}`;
}




function parsearFecha(texto: string): Date | null {
    const limpio = texto.trim();

    if (!/^\d{2}-\d{2}-\d{4}$/.test(limpio))
        return null;

    const [dia, mes, anio] = limpio.split('-').map(Number);
    const fecha = new Date(anio, mes - 1, dia);

    const existe =
        fecha.getDate() === dia &&
        fecha.getMonth() === mes - 1 &&
        fecha.getFullYear() === anio;

    return existe ? fecha : null;
}


interface MovingRequest {
  date: Date;
  name: string;
  building: string;
  phone: string;
}

const movingHouse: MovingRequest[] = [];


async function solicitarMudanza(): Promise<string> {
  // 1. Fecha
  const textoFecha = await rl.question('¿Qué día es la mudanza? Ejemplo (26-10-2026): ');
  const fecha = parsearFecha(textoFecha);

  if (!fecha) return '❌ Fecha inválida. Usa el formato DD-MM-AAAA.';

  const hoy = new Date();
  hoy.setHours(0, 0, 0, 0);   // quitamos la hora para comparar solo el día
  if (fecha < hoy) return '❌ La fecha no puede ser en el pasado.';

  // 2. Confirmación (atrapa si pusieron el mes primero)
  const legible = fecha.toLocaleDateString('es-DO', {
    weekday: 'long', day: 'numeric', month: 'long', year: 'numeric',
  });

  const confirma = await rl.question(`¿Confirmas el ${legible}? (si/no): `);
  if (confirma.trim().toLowerCase() !== 'si') return 'Mudanza cancelada, intenta de nuevo.';

  // 3. Datos
  const name = (await rl.question('Nombre completo: ')).trim();
  const building = (await rl.question('Nombre del edificio: ')).trim();
  const phone = (await rl.question('Número de teléfono: ')).trim();

  if (!name || !building || !phone) {
    return '❌ Falta información, por favor completa todos los datos.';
  }

  // 4. Guardar
  movingHouse.push({ date: fecha, name, building, phone });

  return `✅ Mudanza registrada para el ${legible}. La administración te contactará al ${phone}.`;
}

    

export async function obtenerPermisos(): Promise<string> {

    const answer: string = await rl.question(`¡Hola! Bienvenido a Condomex. ¿En qué te podemos ayudar?:
        1. reporte de incidencias.
        2. Solicitar Estado de Cuenta.
        3. Atencion al cliente.
        4. Solicitar Documentos del Condominio.
        5. Reservar Área Social.
        6. Solicitar una Mudanza.
    `);
    

    switch (answer) {

        case '1':
        case 'reporte de incidencias':{

            const reporte: string = await rl.question(
                `¿Qué tipo de ayuda necesitas?
                1. Avería.
                2. Reparación
                3. Bombillos
                4. Limpieza
                0. Volver al menú
                `
                ); 
                
            const option = reporte.trim().toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');

            switch (option) {

                case '1':
                case 'averia': 
                    await reportIssue('Averia')
                break;

                case '2':
                case 'reparacion': {
                    await reportIssue('reparacion')
                    break;
                }

                case '3':
                case 'Bombillos': {
                 await reportIssue('bombillo')
                 break; 
                } 
                
                        

                default:
                    return 'error';
                }
            return 'averia_registrada';
        }

        case '2':
        case 'Solicitar Estado de Cuenta': {
            const reason: string = await rl.question("Razon por la cual necesita el Estado de Cuenta")
            const buildingName: string = await rl.question("Nombre del edificio? ")
            const apartment: string = await rl.question('Número del apartamento: ');
            const name: string = await rl.question('nombre completo?  ');

            if (!reason || !buildingName || !apartment || !name) {
                console.log("Falta informacion para continuar")

            } else {
                fillReport({
                reason: reason.trim(),
                building:  buildingName.trim(),
                apartment: apartment.trim(),
                name: name.trim()
                
            })
            }
            
        }
            return 'reparacion';
        
        case '3':
        case 'Atencion al Residente': {

            const elecction: string = await rl.question(`¡Hola! Bienvenido a Condomex. ¿En qué te podemos ayudar?
                1.Coordinar una Llamada
                2.Presentar Sugerencia
                3.Reportar Incumplimiento a las Normas
                4.Volver al menú`)

            switch(elecction) {

                case "1":
                case "Coordinar una llamada":
                    console.log(await customerServices("1"))
                    return "Llamada cordinado"

                
                case "2": 
                case "Presentar Sugerencia": {

                    console.log(await customerServices("2"))
                    return "Presentar sugerencia"

                }
                    

                case "3":
                case "Reportar Incumplimiento a las Normas":
                    
                    console.log(await customerServices("3"))
                    return ""

                case "4":
                case "Volver al menú":{
                    return ""
            }
        
            }
        return 'reparacion';
        }


        case '4':
        case 'Solicitar Documentos del Condominio': {

            const election: string = await rl.question(`¿Qué documento necesitas?                    
                1. Reglas de Convivencia
                2. Actas de Asambleas
                3. Estatutos del Condominio
                4. Volver al menú
                `)

            const documentos: Record<string, string> = {
                '1': 'Reglas de Convivencia',
                '2': 'Actas de Asambleas',
                '3': 'Estatutos del Condominio',
            };

            const selected: string = documentos[election] ?? 'opcion no valida';

            await reportIssue(selected)
            
            switch (election) {
                case '1':

                    return 'reglas'

                case '2':
                    return 'Actas de Asambleas';

                case '3':
                    return 'Estatutos del Condominio'

                case '4':
                    return 'Volver al menú'

            }
                
        
                
            return 'reparacion';
        }

        case '5':
        case 'Reservar Área Social': {

            const eleccion: string = await rl.question('Cual area social deseas ?');

            const areaS = async (eleccion: string): Promise<void> => { 

                for (const areaSocial of reserva) {
                    
                    if (areaSocial.areaSocial.toLowerCase() === eleccion.trim().toLocaleLowerCase()) {
                        console.log(`Estos los tiempos disponibles: ${areaSocial.timeslots.join(', ')}`);
                        
                        const nombre: string = await rl.question("Cual es tu nombre? ")
                        const buildingName: string = await rl.question("Nombre del edificio? ")
                        const slotSelected: string = await rl.question("selecciona la hora que deseas (recuerde poner PM 0 AM)? ")

                        const foundslot = areaSocial?.timeslots.find((x) => x?.trim().toLocaleLowerCase() === slotSelected?.trim().toLocaleLowerCase())
                        console.log(foundslot)

                        
                        if (!foundslot) {
                                console.log('Seleccion de tiempo incorrecto')
                                
                        } else {
                                fillreserves({
                                    areaSocial: eleccion,
                                    timeslot: foundslot,
                                    nombre: nombre.trim(),
                                    edificio: buildingName.trim()
                                });
                                
                                console.log(areasReserved)                
                        }   

                        
                    break;
                    }

                }
            }

            await areaS(eleccion)
            return  'Administracion revisara la solicitud';
        }

         
        case '6':
        case'Solicitar una Mudanza': 
           return solicitarMudanza()
            


        default:
            return 'sin_permisos';
    }
    

}




try {
    const resultado = await obtenerPermisos()
    console.log(resultado)

} catch(error) {
    console.log(error)
} finally {
    rl.close();
}