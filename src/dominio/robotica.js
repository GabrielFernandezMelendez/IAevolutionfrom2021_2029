// Cada texto va como [español, inglés].
// f = [año, mes, día]; g = [lat, lon]; campo = banda del espectrograma; figura y arte = lo que se dibuja.
// a = contexto; cifras = [valor es, valor en, etiqueta]; x = para entenderlo; b = qué cambió; n = el detalle.
// Capítulo de robótica: origen, aprendizaje y situación actual.
export const ROBOTICA = [
{id: "r0", epoca: ["1961 a 2000","1961 to 2000"], lugar: ["Nueva Jersey","New Jersey"], g: [40.2,-74.8], campo: "robotica", figura: "brazo", arte: "origen", 
  t: ["Robótica: todo empezó con un brazo","Robotics: it all began with an arm"], 
  a: ["En 1961, un brazo de casi dos toneladas llamado Unimate empieza a trabajar en una fábrica de General Motors, en Nueva Jersey. Saca piezas de metal ardiendo de un molde, un trabajo peligroso para cualquiera. No ve, no oye y no decide: repite los movimientos que alguien le grabó.",
    "In 1961 an arm weighing almost two tonnes called Unimate starts work at a General Motors plant in New Jersey. It pulls red-hot metal parts out of a mould, a dangerous job for anyone. It cannot see, hear or decide: it repeats the movements someone recorded for it."], 
  cifras: [["1961","1961",["primer robot en una fábrica","first robot in a factory"]],["1,8 t","1.8 t",["pesaba Unimate","Unimate's weight"]]], 
  x: ["Es como una caja de música. Toca siempre la misma melodía, perfecta, y si mueves la mesa un palmo, sigue tocando en el aire. Durante cuarenta años, casi toda la robótica industrial consistió en eso: preparar el mundo alrededor de la máquina para que nunca hubiera sorpresas.",
    "It is like a music box. It always plays the same tune, perfectly, and if you move the table a hand's width, it carries on playing in the air. For forty years almost all industrial robotics was just that: arranging the world around the machine so there would never be surprises."], 
  b: ["En los laboratorios se intentaba lo contrario. Shakey, entre 1966 y 1972, fue el primer robot móvil que planeaba sus pasos, aunque tardaba muchísimo en cruzar una habitación. En Japón, WABOT-1 caminó con forma humana en 1973, y Honda presentó al célebre ASIMO en el año 2000.",
    "Labs were trying the opposite. Shakey, between 1966 and 1972, was the first mobile robot to plan its own steps, though it took ages to cross a room. In Japan, WABOT-1 walked in human form in 1973, and Honda unveiled the famous ASIMO in 2000."], 
  n: ["La palabra es más antigua que la máquina. «Robot» viene del checo «robota», trabajo forzado, y la popularizó una obra de teatro de Karel Čapek en 1920. En ella, por cierto, los robots acaban rebelándose. El miedo llegó cuarenta años antes que el invento.",
    "The word is older than the machine. \"Robot\" comes from the Czech \"robota\", forced labour, and was popularised by a Karel Čapek play in 1920. In it, by the way, the robots end up rebelling. The fear arrived forty years before the invention."]
},
{id: "r1", epoca: ["2000 a 2022","2000 to 2022"], lugar: ["Boston","Boston"], g: [42.4,-71.1], campo: "robotica", figura: "humanoide", arte: "moravec", 
  t: ["Lo fácil era lo difícil","The easy part was the hard part"], 
  a: ["En 2002 llega Roomba, que barre a tientas y se convierte en el robot más familiar del mundo. En 2005, cinco vehículos sin conductor completan una carrera por el desierto de Mojave. En 2013, Boston Dynamics muestra Atlas, que años después hará volteretas. Los vídeos impresionan, pero detrás hay equipos enteros ajustando cada salto.",
    "In 2002 comes Roomba, which sweeps by feel and becomes the world's most familiar robot. In 2005 five driverless vehicles complete a race across the Mojave desert. In 2013 Boston Dynamics shows Atlas, which years later will do somersaults. The videos impress, but behind them whole teams tune every jump."], 
  cifras: [["2002","2002",["Roomba","Roomba"]],["5","5",["coches cruzan el desierto en 2005","cars cross the desert in 2005"]]], 
  x: ["Hans Moravec lo resumió en los años ochenta. Para una máquina es fácil jugar al ajedrez como un adulto y dificilísimo moverse como un niño de un año. Lo que nos cuesta lo aprendimos hace poco; lo que hacemos sin pensar, como coger un huevo, la evolución tardó millones de años en afinarlo.",
    "Hans Moravec summed it up in the eighties. It is easy for a machine to play chess like an adult and extremely hard to move like a one-year-old. What costs us effort we learned recently; what we do without thinking, like picking up an egg, took evolution millions of years to refine."], 
  b: ["La salida fue dejar de programar y empezar a enseñar. En un simulador, miles de copias de un robot practican a la vez y acumulan años de caídas en unas horas. Lo que funciona se pasa al robot de verdad. Con ese método, los perros robot empezaron a andar por montes y escaleras hacia 2020.",
    "The way out was to stop programming and start teaching. In a simulator, thousands of copies of a robot practise at once and pile up years of falls in a few hours. What works is transferred to the real robot. With that method, robot dogs began to walk over hills and stairs around 2020."], 
  n: ["Faltaba el sentido común: saber que un vaso se coge por fuera y que el cuchillo va en el cajón. Eso no se aprende cayéndose. Llegó de donde nadie lo esperaba, de los modelos de lenguaje, y es lo que has visto antes con RT-2.",
    "Common sense was missing: knowing that you hold a glass from the outside and that the knife goes in the drawer. You do not learn that by falling over. It came from where nobody expected it, from language models, and it is what you saw earlier with RT-2."]
},
{id: "r2", epoca: ["Diciembre de 2026","December 2026"], lugar: ["Shanghái","Shanghai"], g: [31.2,121.5], campo: "robotica", figura: "fila", arte: "hoyrobots", 
  t: ["Dónde está la robótica hoy","Where robotics stands today"], 
  a: ["Hay dos historias a distinta velocidad. La silenciosa: más de cinco millones de robots industriales trabajan en fábricas, un récord, y en 2025 se instalaron unos 603.000. Seis de cada diez, en China. La ruidosa son los humanoides, que han pasado del vídeo a la cadena de montaje.",
    "There are two stories at different speeds. The quiet one: more than five million industrial robots work in factories, a record, and about 603,000 were installed in 2025. Six out of ten went to China. The loud one is humanoids, which have moved from the video to the production line."], 
  cifras: [["5,08 M","5.08M",["robots industriales activos","industrial robots in use"]],["97 %","97%",["de los humanoides, de marcas chinas","of humanoids, from Chinese makers"]]], 
  x: ["En la primera mitad de 2026 se entregaron entre 19.000 y 25.000 humanoides, según quién los cuente. Parece mucho hasta que lo comparas: es lo que las fábricas del mundo instalan en robots corrientes en unas dos semanas. Muchos van a universidades, exhibiciones y centros donde se les enseña.",
    "In the first half of 2026 between 19,000 and 25,000 humanoids were delivered, depending on who counts. It sounds like a lot until you compare: it is what the world's factories install in ordinary robots in about two weeks. Many go to universities, shows and centres where they are trained."], 
  b: ["Dominan dos empresas chinas, AgiBot y Unitree. Las estadounidenses, como Figure o Tesla, entregan muchas menos unidades y las usan sobre todo en casa propia. Es una división parecida a la de los móviles: unos llevan ventaja en fabricar y otros compiten en el cerebro.",
    "Two Chinese companies dominate, AgiBot and Unitree. American ones such as Figure or Tesla deliver far fewer units and use them mostly in-house. The split resembles mobile phones: some lead in manufacturing while others compete on the brain."], 
  n: ["Lo que ya hacen bien: caminar, correr, mover cajas, repetir una tarea en un puesto fijo. Lo que aún no: trabajar un día entero sin ayuda, manejar cosas blandas o frágiles y reaccionar bien ante lo inesperado. La distancia entre las dos listas es la que se recorrerá hasta 2030.",
    "What they already do well: walk, run, move boxes, repeat a task at a fixed station. What they do not yet: work a full day without help, handle soft or fragile things and react well to the unexpected. The distance between the two lists is what will be covered by 2030."]
}
];
