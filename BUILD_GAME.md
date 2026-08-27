# Implementación del Juego de Cartas

## Objetivo

Quiero desarrollar una versión digital jugable del juego de cartas definido en este proyecto.

La aplicación debe funcionar en:

- Escritorio.
- Mobile.
- Navegadores modernos.

La prioridad inicial es crear un **prototipo funcional jugable**, no un producto final.

El juego debe permitir jugar una partida completa utilizando las reglas documentadas en `REGLAS.md`.

---

# Instrucciones para Claude

Antes de comenzar a implementar:

1. Analiza el proyecto existente.
2. Lee `REGLAS.md` como fuente principal de verdad sobre las reglas.
3. Identifica el stack actual y reutilízalo siempre que sea posible.
4. No cambies el stack ni la arquitectura existente sin una razón importante.
5. Antes de modificar código, identifica:
   - estructura del proyecto;
   - sistema de rutas;
   - componentes reutilizables;
   - sistema de estilos;
   - gestión de estado;
   - dependencias disponibles.
6. Si existen ambigüedades entre este documento y `REGLAS.md`, prioriza `REGLAS.md`.
7. Si alguna regla necesaria para implementar el juego no está definida, no inventes una regla compleja. Señala la ambigüedad y propone la opción más simple.

La implementación debe realizarse pensando en futuras iteraciones del juego.

---

# Alcance de la primera versión

La primera versión debe permitir:

- Iniciar una partida.
- Jugar contra un oponente controlado por la aplicación.
- Robar cartas.
- Invocar monstruos.
- Sacrificar monstruos.
- Sacrificar Guardianes.
- Jugar Magias.
- Activar Trampas.
- Responder a acciones cuando corresponda.
- Atacar monstruos.
- Realizar ataques directos.
- Destruir Guardianes.
- Enviar cartas al Cementerio.
- Recuperar cartas cuando un efecto lo permita.
- Detectar automáticamente las condiciones de victoria y derrota.
- Reiniciar una partida.

No implementar todavía:

- Multijugador online.
- Matchmaking.
- Cuentas.
- Persistencia de partidas.
- Colección de cartas.
- Tienda.
- Economía.
- Deck builder.
- Animaciones complejas.
- Sonido.
- Fusiones.
- Rituales.
- Synchro.
- Xyz.
- Pendulum.
- Link.
- Monstruos con efectos.

---

# Arquitectura funcional

El juego debe separar claramente:

1. Motor de reglas.
2. Estado de la partida.
3. Interfaz visual.
4. Datos de cartas.
5. Inteligencia artificial del oponente.

La UI no debe contener la lógica central de las reglas.

La lógica del juego debe poder ejecutarse independientemente de React o de la interfaz.

Objetivo conceptual:

    UI
     |
     v
    Acciones del jugador
     |
     v
    GAME ENGINE
     |
     +-- Validación
     +-- Reglas
     +-- Resolución
     +-- Estado
     +-- Eventos
     |
     v
    Nuevo estado
     |
     v
    UI

Crear una estructura equivalente adaptada al proyecto existente.

No crear carpetas o abstracciones innecesarias.

---

# Estado de una partida

Cada jugador debe tener conceptualmente:

```ts
interface PlayerState {
  deck: CardInstance[];
  hand: CardInstance[];
  graveyard: CardInstance[];
  guardianDeck: GuardianInstance[];
  board: BoardState;
}
```

La partida debe conocer conceptualmente:

```ts
interface GameState {
  players: PlayerState[];
  currentPlayer: PlayerId;
  phase: GamePhase;
  turnNumber: number;
  winner: PlayerId | null;
  pendingAction: PendingAction | null;
}
```

La estructura final puede variar, pero debe conservar estos conceptos.

---

# Tablero

Cada jugador tiene:

- 3 espacios de monstruos.
- 1 Mazo Principal.
- 1 Mazo de Guardianes.
- 1 Cementerio.

No existen:

- Zonas de Magias.
- Zonas de Trampas.
- Zona de Campo.
- Equipamientos permanentes.
- Posiciones de ataque/defensa.

La interfaz debe representar únicamente las zonas necesarias.

---

# Diseño responsive

La misma aplicación debe funcionar correctamente en escritorio y mobile.

## Escritorio

El tablero debe mostrar claramente ambos jugadores.

Conceptualmente:

    +------------------------------------------------------+
    |                    OPONENTE                          |
    |                                                      |
    | [Deck] [M1] [M2] [M3] [Graveyard] [Guardians]       |
    |                                                      |
    +------------------------------------------------------+
    |                  INFORMACIÓN / LOG                   |
    +------------------------------------------------------+
    |                       TÚ                             |
    |                                                      |
    | [Deck] [M1] [M2] [M3] [Graveyard] [Guardians]       |
    |                                                      |
    |                 [ MANO DEL JUGADOR ]                 |
    +------------------------------------------------------+

No es necesario copiar exactamente este layout.

Priorizar:

- Claridad.
- Legibilidad.
- Interacción rápida.
- Espacio para las cartas.

## Mobile

No intentar simplemente reducir el tablero de escritorio.

Crear una experiencia adaptada al espacio disponible.

Prioridades:

- Las cartas deben seguir siendo seleccionables.
- Las acciones disponibles deben ser claras.
- No debe requerirse zoom manual.
- Los objetivos de ataque deben poder seleccionarse fácilmente.
- La mano debe ser accesible.
- La información importante debe estar visible.

Puede utilizarse:

- Scroll vertical.
- Paneles colapsables.
- Bottom sheets.
- Modales.
- Barras contextuales de acciones.

La prioridad es que una partida sea completamente jugable con una sola mano.

---

# Flujo del turno

Cada turno sigue este orden:

    ROBAR
      |
      v
    INVOCAR
      |
      v
    MAGIA
      |
      v
    BATALLA
      |
      v
    FIN

El motor debe controlar las fases y no permitir acciones inválidas.

---

# Robar

Al comenzar el turno:

- El jugador roba 1 carta.

Si el jugador debe robar y su Mazo Principal está vacío:

> Pierde la partida.

Si el jugador comienza el turno con 7 cartas:

> Puede descartar 1 carta y robar 1 carta.

Esta interacción debe presentarse claramente en la UI.

---

# Invocación

Cada jugador puede realizar:

> **1 Invocación Normal por turno.**

Los niveles funcionan así:

| Nivel | Sacrificios |
|---|---:|
| Nivel 1 | 0 |
| Nivel 2 | 1 |
| Nivel 3 | 2 |

Los sacrificios pueden ser:

- Monstruos propios.
- Guardianes propios que estén en el campo.

Los sacrificios van al Cementerio.

Los Guardianes pueden combinarse con monstruos.

Ejemplo:

    1 Monstruo + 1 Guardián
            |
            v
        Sacrificios
            |
            v
      Invocar Nivel 3

## Monstruos recién invocados

Un monstruo recién Invocado:

- Puede atacar ese mismo turno (salvo que sea el primer turno propio del jugador).
- No puede utilizarse inmediatamente como sacrificio para otra Invocación Normal.

La aplicación debe impedir estas acciones automáticamente.

---

# Guardianes

Cada jugador comienza con:

> **4 Guardianes.**

Los Guardianes están en un Mazo de Guardianes independiente.

Un Guardián en el Mazo de Guardianes representa una protección disponible.

Cuando un Guardián es Invocado al campo mediante un efecto:

- Se convierte en un monstruo.
- Tiene ATK 2.
- Ocupa un espacio de monstruo.
- Puede atacar.
- Puede ser atacado.
- Puede ser destruido.
- Puede recibir modificaciones de ATK.
- Puede ser sacrificado.

Cuando es destruido o sacrificado:

> Va al Cementerio.

El jugador no puede superar los 4 Guardianes originales.

---

# Magias

Las Magias:

- Se juegan desde la mano.
- Solo pueden jugarse durante el turno propio.
- Se resuelven inmediatamente.
- Van al Cementerio.
- No permanecen en el tablero.

Cada jugador puede jugar:

> **Máximo 1 Magia por turno.**

La UI debe mostrar claramente:

- Qué Magias pueden utilizarse.
- Cuáles no pueden utilizarse.
- El motivo si una acción es inválida.

---

# Trampas

Las Trampas:

- Permanecen en la mano.
- No requieren una zona en el tablero.
- Se activan como respuesta a determinadas acciones.
- Se resuelven.
- Van al Cementerio.

Cada jugador puede activar:

> **Máximo 1 Trampa por turno.**

La UI debe abrir una oportunidad de respuesta únicamente cuando exista una Trampa válida.

Ejemplo:

    OPONENTE JUEGA MAGIA
            |
            v
    ¿TIENES UNA RESPUESTA?
            |
            +-- [ ACTIVAR TRAMPA ]
            |
            +-- [ CONTINUAR ]

No mostrar innecesariamente todas las Trampas si ninguna puede responder.

---

# Sistema de respuestas

El sistema debe ser simple.

La profundidad máxima es:

    ACCIÓN
      |
      v
    RESPUESTA
      |
      v
    RESOLUCIÓN

No existen cadenas adicionales.

Una respuesta no puede recibir otra respuesta.

El motor debe representar una acción pendiente de resolución.

Conceptualmente:

```ts
interface PendingAction {
  type: string;
  source: string;
  target?: string;
  status: "awaiting_response";
}
```

El diseño final queda a criterio de la implementación.

---

# Combate

No existe DEF.

Todos los monstruos utilizan únicamente ATK.

Cada monstruo puede atacar:

> **1 vez por turno.**

Un monstruo recién invocado puede atacar ese mismo turno (la única restricción de "primer turno" es que ningún jugador puede atacar durante su propio primer turno de partida).

## Ataque a monstruo

El jugador atacante debe seleccionar:

1. Su monstruo.
2. Un monstruo rival como objetivo.

Resolución:

    ATK atacante > ATK defensor
    -> Defensor destruido

    ATK atacante < ATK defensor
    -> Atacante destruido

    ATK atacante = ATK defensor
    -> Ambos destruidos

No existe:

- Daño residual.
- Puntos de vida.
- DEF.
- Diferencia de ATK convertida en daño.

---

# Ataque directo

Un jugador puede realizar ataques directos únicamente si:

> **El oponente no tiene monstruos en el campo.**

Cada ataque directo:

> **Destruye 1 Guardián del oponente.**

Actualmente no existe límite de Guardianes que pueden destruirse en un mismo turno.

Si existen 3 monstruos capaces de atacar:

    Monstruo A -> Guardián
    Monstruo B -> Guardián
    Monstruo C -> Guardián

El motor debe permitirlo.

Esta regla se considera experimental y puede cambiar después de playtesting.

---

# Condiciones de victoria

Un jugador pierde cuando:

## Sin Guardianes

Debe perder un Guardián y no tiene Guardianes disponibles.

## Mazo vacío

Debe robar una carta y su Mazo Principal está vacío.

La aplicación debe detectar inmediatamente ambas condiciones.

Al terminar mostrar:

- Victoria.
- Nombre del ganador.
- Razón de la victoria.
- Botón de nueva partida.

---

# Cementerio

Existe un único Cementerio por jugador.

Contiene:

- Monstruos destruidos.
- Monstruos sacrificados.
- Magias utilizadas.
- Trampas utilizadas.
- Guardianes destruidos.

Las cartas del Cementerio deben poder consultarse desde la interfaz.

No es necesario mostrarlas permanentemente.

Puede abrirse mediante:

- Modal.
- Panel.
- Drawer.
- Bottom sheet en mobile.

---

# Límite de mano

Máximo:

> **7 cartas.**

El juego debe evitar que el jugador acumule recursos por encima de las reglas definidas.

La interacción específica de descarte/robo al comenzar con 7 cartas debe implementarse según `REGLAS.md`.

---

# Reglas globales

Las cartas no pueden romper reglas globales.

No diseñar efectos que permitan:

- Más de 1 Invocación Normal por turno.
- Más de 1 Magia por turno.
- Más de 1 Trampa por turno.
- Más de 3 monstruos en campo.
- Más de 1 ataque por monstruo.
- Modificar las reglas globales de combate.

Las futuras excepciones deberán añadirse explícitamente a las reglas antes de implementarse.

---

# Cartas iniciales

Crear los datos de cartas de manera separada del motor.

Ejemplo conceptual:

```ts
interface Card {
  id: string;
  name: string;
  type: CardType;
  image: string;
}
```

Para monstruos:

```ts
interface MonsterCard extends Card {
  level: 1 | 2 | 3;
  attack: number;
}
```

Para Magias y Trampas:

```ts
interface EffectCard extends Card {
  effect: EffectDefinition;
  validTargets: TargetRule[];
  conditions: Condition[];
}
```

No acoplar los efectos a componentes visuales.

Los efectos deben poder ser procesados por el motor.

---

# Mazo inicial de prueba

Implementar inicialmente un mazo de 30 cartas.

Distribución:

| Tipo | Cantidad |
|---|---:|
| Monstruos | 18 |
| Magias | 7 |
| Trampas | 5 |
| **Total** | **30** |

Guardianes:

> **4 por jugador.**

Las cartas concretas pueden comenzar con datos provisionales y arte placeholder.

Priorizar primero que las mecánicas funcionen.

---

# IA del oponente

Implementar una IA simple para el primer prototipo.

No buscar una IA avanzada.

La IA debe poder:

- Robar.
- Invocar legalmente.
- Elegir sacrificios.
- Jugar Magias cuando tengan sentido.
- Atacar.
- Elegir objetivos.
- Activar Trampas válidas.
- Terminar su turno.

Utilizar inicialmente reglas heurísticas simples.

Ejemplos:

- Si puede destruir un monstruo favorablemente, atacar.
- Si puede atacar directamente, atacar.
- Si tiene espacio y un monstruo de Nivel 1, considerar invocar.
- Si puede invocar un monstruo más fuerte mediante sacrificios, evaluar hacerlo.
- Si una Magia mejora una batalla favorable, utilizarla.

La IA debe estar separada del motor de reglas.

La IA decide acciones.

El motor determina si son válidas y las resuelve.

---

# Interacción visual

La UI debe guiar al jugador.

## Invocación

Al seleccionar una carta de Nivel 3, por ejemplo:

    INVOCAR DRAGÓN ROJO
    Nivel 3

    Requiere:
    2 sacrificios

    Selecciona 2 monstruos o Guardianes.

Solo deben poder seleccionarse objetivos válidos.

## Ataque

Al seleccionar un monstruo:

- Mostrar únicamente objetivos válidos.
- Si el oponente tiene monstruos, mostrar los monstruos rivales seleccionables.
- Si no tiene monstruos, mostrar la acción `Ataque directo`.

## Magias

Al seleccionar una Magia:

1. Validar que pueda utilizarse.
2. Mostrar objetivos válidos si son necesarios.
3. Solicitar confirmación.
4. Ejecutar la acción.
5. Dar oportunidad de respuesta.
6. Resolver.
7. Enviar la carta al Cementerio.

---

# Registro de acciones

Implementar un log de partida.

Debe registrar eventos como:

    Turno 3 — Jugador
    Jugador robó 1 carta.
    Jugador invocó Guerrero Carmesí.
    Jugador sacrificó Chivo Guardián.
    Jugador jugó Fuerza.
    Oponente activó Interrupción.
    La Magia fue cancelada.
    Jugador terminó su turno.

El log es importante para:

- Depuración.
- Playtesting.
- Revisar reglas.
- Entender decisiones de la IA.

En escritorio puede ser un panel lateral o colapsable.

En mobile puede abrirse mediante un panel.

---

# Estado y depuración

Durante el desarrollo, facilitar la inspección del estado de la partida.

Debe ser sencillo responder:

- ¿Por qué una carta no puede jugarse?
- ¿Qué fase está activa?
- ¿Qué jugador tiene el turno?
- ¿Cuántas Invocaciones se han usado?
- ¿Cuántas Magias se han usado?
- ¿Cuántas Trampas se han usado?
- ¿Qué monstruos pueden atacar?
- ¿Qué acción está esperando respuesta?

No eliminar estas capacidades hasta que el juego sea estable.

---

# Prioridad de implementación

## Fase 1 — Análisis

- Revisar el proyecto.
- Revisar `REGLAS.md`.
- Proponer arquitectura.
- Identificar ambigüedades.
- Crear un plan de implementación.

No comenzar cambios grandes antes de comprender el proyecto.

## Fase 2 — Modelo y motor

Implementar:

- Tipos de cartas.
- Estado del jugador.
- Estado de partida.
- Fases.
- Turnos.
- Robar.
- Invocación.
- Sacrificios.
- Guardianes.
- Combate.
- Ataque directo.
- Victoria y derrota.

Crear pruebas para las reglas críticas.

## Fase 3 — Magias y Trampas

Implementar:

- Efectos básicos.
- Validación de objetivos.
- Acciones pendientes.
- Ventana de respuesta.
- Resolución.
- Cancelación.

Mantener:

    Acción -> Respuesta -> Resolución

## Fase 4 — IA

Implementar una IA básica que pueda completar una partida.

## Fase 5 — UI de escritorio

Crear una versión funcional y clara del tablero.

No priorizar arte final.

Priorizar:

- Jugabilidad.
- Claridad.
- Selección de cartas.
- Acciones válidas.
- Información de estado.

## Fase 6 — Mobile

Adaptar específicamente la experiencia.

No limitarse a reducir tamaños.

Probar todos los flujos:

- Invocar.
- Sacrificar.
- Atacar.
- Elegir objetivo.
- Responder.
- Consultar Cementerio.
- Ver mano.
- Terminar turno.

## Fase 7 — Playtesting técnico

Realizar partidas completas y verificar:

- No existen acciones inválidas.
- No existen estados imposibles.
- Las condiciones de victoria funcionan.
- Los Guardianes funcionan correctamente.
- Los sacrificios funcionan correctamente.
- Las respuestas funcionan correctamente.
- La IA puede completar partidas.

---

# Calidad del código

Priorizar:

- TypeScript estricto, si el proyecto utiliza TypeScript.
- Lógica de reglas testeable.
- Componentes pequeños.
- Separación entre UI y motor.
- Datos de cartas separados.
- Sin lógica crítica duplicada.
- Sin efectos de cartas codificados directamente en componentes.
- Nombres claros.
- Comentarios solo cuando expliquen decisiones no evidentes.

No sobrearquitectar.

El objetivo es:

> **Un prototipo sólido que pueda evolucionar hacia un juego más completo.**

---

# Criterio de éxito

La primera versión estará completa cuando sea posible:

1. Abrir el juego.
2. Iniciar una partida contra la IA.
3. Robar cartas.
4. Invocar monstruos de los tres niveles.
5. Sacrificar monstruos.
6. Sacrificar Guardianes.
7. Jugar Magias.
8. Activar Trampas.
9. Responder a acciones.
10. Atacar monstruos.
11. Realizar ataques directos.
12. Destruir Guardianes.
13. Consultar Cementerios.
14. Terminar una partida correctamente.
15. Reiniciar y jugar otra partida.
16. Realizar todo lo anterior tanto en escritorio como en mobile.

La prioridad absoluta es:

> **Que las reglas sean correctas y la partida sea completamente jugable.**

El diseño visual final, las animaciones y el arte pueden evolucionar después.
