# Reglas del Juego

> Versión: 0.3
> Estado: Prototipo / Playtesting

## 1. Concepto

Juego de cartas de duelo inspirado en los TCG clásicos, diseñado alrededor de la simplicidad.

El objetivo es conservar la esencia de un duelo:

- Invocar monstruos.
- Construir un campo.
- Atacar.
- Utilizar Magias.
- Responder con Trampas.
- Administrar recursos.
- Sacrificar monstruos para obtener criaturas más poderosas.

El juego elimina deliberadamente:

- Puntos de vida numéricos.
- Posiciones de ataque/defensa.
- Monstruos de efecto.
- Magias de Campo.
- Fusiones, Rituales, Synchro, Xyz, Pendulum y Link.
- Cadenas complejas de efectos.

> La profundidad debe surgir de las decisiones del jugador, no de la cantidad de reglas.

---

## 2. Objetivo del duelo

Cada jugador comienza con un **Mazo de Guardianes**.

El objetivo principal es dejar al oponente sin Guardianes.

Un jugador pierde cuando:

1. Debe perder un Guardián y ya no tiene Guardianes disponibles.
2. Debe robar una carta de su Mazo Principal y este está vacío.

---

## 3. Mazos

Cada jugador utiliza dos mazos independientes.

### Mazo Principal

Contiene:

- Monstruos.
- Magias.
- Trampas.

Tamaño inicial: **30 cartas**.

### Mazo de Guardianes

Contiene: **4 Guardianes**.

Los Guardianes:

- No forman parte del Mazo Principal.
- Se mantienen en una pila independiente.
- No se roban normalmente.
- Representan la resistencia del jugador.

---

## 4. Guardianes

Los Guardianes son monstruos especiales que funcionan como la condición de supervivencia del jugador.

Mientras se encuentran en el Mazo de Guardianes:

- No tienen posición en el campo.
- No atacan.
- No tienen interacción normal con otros monstruos.
- No pueden ser Invocados Normalmente.

Cuando un efecto Invoca un Guardián al campo, pasa a comportarse como un monstruo normal.

### Características

ATK inicial: **2 ATK**.

Los Guardianes no tienen DEF.

Mientras están en el campo:

- Ocupan uno de los 3 espacios de monstruos.
- Pueden atacar.
- Pueden ser atacados.
- Pueden ser destruidos.
- Pueden recibir aumentos de ATK.
- Pueden participar en combates.
- Pueden utilizarse como sacrificio.

Un Guardián destruido o sacrificado pasa al Cementerio.

Una carta puede devolver un Guardián del Cementerio al Mazo de Guardianes.

El jugador nunca puede superar los **4 Guardianes originales**.

---

## 5. Campo

Cada jugador tiene **3 espacios de monstruos**.

No existen:

- Zona de Magias.
- Zona de Trampas.
- Zona de Magias de Campo.
- Zona de Equipamiento.
- Zona de Defensa.
- Posiciones de ataque/defensa.

Las cartas de efecto inmediato pasan de la mano al Cementerio después de resolver su efecto.

---

## 6. Preparación

Al comenzar la partida:

1. Cada jugador baraja su Mazo Principal.
2. Cada jugador coloca sus 4 Guardianes en su Mazo de Guardianes.
3. Cada jugador roba 5 cartas.
4. Se determina aleatoriamente quién comienza.

Cada jugador **no puede atacar durante su propio primer turno** (el jugador que comienza, en su turno 1; el otro jugador, en su turno 1 también — es decir, el turno 2 de la partida).

---

## 7. Turno

Cada turno sigue esta estructura:

1. Robar.
2. Invocación.
3. Magia.
4. Batalla.
5. Fin.

El jugador no está obligado a realizar todas las acciones y puede pasar el turno.

---

## 8. Robar

Al comenzar el turno, el jugador roba 1 carta.

Si debe robar y su Mazo Principal está vacío, pierde el duelo.

Si comienza el turno con 7 cartas, puede descartar 1 carta y robar 1 carta.

El límite máximo de mano es **7 cartas**.

---

## 9. Invocación Normal

Cada jugador puede realizar **1 Invocación Normal por turno**.

Existen tres niveles:

| Nivel | Sacrificios necesarios | ATK aproximado |
|---|---:|---:|
| Nivel 1 | 0 | 1–4 |
| Nivel 2 | 1 | 4–7 |
| Nivel 3 | 2 | 7–10 |

Los sacrificios se colocan en el Cementerio.

Los sacrificios pueden ser monstruos propios o Guardianes propios que estén en el campo.

Por ejemplo:

- 1 monstruo + 1 Guardián = suficiente para Invocar un Nivel 3.

### Monstruos recién invocados

Un monstruo recién Invocado:

- **Puede atacar ese mismo turno** (salvo que sea el primer turno propio del jugador — ver §6).
- No puede utilizarse como sacrificio para otra Invocación Normal durante ese mismo turno.

Los sacrificios forman parte de la única Invocación Normal del turno.

---

## 10. Monstruos

En la versión inicial **no existen monstruos de efecto**.

Todos los monstruos se definen principalmente por:

- Nombre.
- Nivel.
- ATK.
- Diseño o identidad visual.

No existe DEF.

---

## 11. Ataque

Cada monstruo puede atacar **una vez por turno**.

Un monstruo puede atacar cualquier monstruo del oponente; no necesita atacar una posición equivalente.

### Combate entre monstruos

- Si el ATK atacante es mayor, el defensor es destruido.
- Si el ATK atacante es menor, el atacante es destruido.
- Si ambos tienen el mismo ATK, ambos son destruidos.

Los monstruos destruidos van al Cementerio.

No existe:

- Daño residual.
- Diferencia de ATK convertida en daño.
- Puntos de vida.
- DEF.
- Posición de defensa.

---

## 12. Ataque directo

Un jugador solamente puede atacar directamente cuando el oponente **no tiene monstruos en el campo**.

Cada ataque directo destruye **1 Guardián del oponente**.

No existe actualmente un límite artificial de Guardianes que puedan destruirse en un mismo turno.

Esta regla queda sujeta a playtesting.

---

## 13. Magias

Las Magias:

- Se juegan desde la mano.
- Solo pueden jugarse durante el turno propio.
- Se resuelven inmediatamente.
- Van al Cementerio.
- No permanecen en el tablero.

Cada jugador puede jugar **máximo 1 Magia por turno**.

Las Magias pueden incluir efectos como:

- Aumentar ATK.
- Revivir monstruos.
- Recuperar cartas.
- Destruir monstruos.
- Robar cartas.
- Interactuar con Guardianes.
- Recuperar Guardianes.
- Invocar Guardianes.

No existen Magias de Campo ni cartas permanentes en esta versión.

---

## 14. Trampas

Las Trampas:

- Permanecen en la mano.
- No se colocan en el campo.
- Se activan como respuesta a determinadas acciones del oponente.
- Se resuelven y van al Cementerio.

Cada jugador puede activar **máximo 1 Trampa por turno**.

Pueden responder a acciones como:

- Ataques.
- Magias.
- Trampas.
- Invocaciones, si la carta específicamente lo permite.

---

## 15. Sistema de respuestas

La profundidad máxima de interacción es:

    ACCIÓN
      ↓
    RESPUESTA
      ↓
    RESOLUCIÓN

Una respuesta no puede recibir otra respuesta.

No existen cadenas complejas ni anidadas.

Ejemplo:

1. Un jugador activa una Magia.
2. El oponente puede activar una Trampa válida.
3. La Trampa se resuelve.
4. Se determina si la acción original se resuelve o queda cancelada.

El motor conceptual debe manejar una acción pendiente de resolución.

---

## 16. Cementerio

Existe un único Cementerio por jugador.

Van al Cementerio:

- Monstruos destruidos.
- Monstruos sacrificados.
- Magias utilizadas.
- Trampas utilizadas.
- Guardianes destruidos.

Las cartas solo pueden salir del Cementerio mediante efectos que explícitamente lo permitan.

---

## 17. Reglas globales

En esta versión, ninguna carta puede romper una regla global.

Las cartas no pueden modificar:

- El número de Invocaciones Normales por turno.
- El número de Magias por turno.
- El número de Trampas por turno.
- El número de espacios de monstruos.
- El límite máximo de mano.
- El número de ataques por monstruo.
- Las reglas fundamentales de combate.
- La cantidad máxima de Guardianes originales.

---

## 18. Prototipo inicial

Para el primer playtest:

### Mazo Principal

30 cartas:

- **18 Monstruos**
- **7 Magias**
- **5 Trampas**

### Guardianes

**4 por jugador**.

### Campo

**3 espacios de monstruos por jugador**.

### Niveles

- Nivel 1: 0 sacrificios.
- Nivel 2: 1 sacrificio.
- Nivel 3: 2 sacrificios.

### Combate

Solo ATK.

### Monstruos de efecto

Ninguno.

### Magias

Máximo 1 por turno.

### Trampas

Máximo 1 por turno.

### Respuestas

Máximo una respuesta por acción.

### Victoria

- Dejar al rival sin Guardianes.
- O que el rival deba robar de un Mazo Principal vacío.

---

## 19. Principios de diseño

### Simplicidad

Si una mecánica requiere una nueva zona permanente en el tablero, debe cuestionarse antes de incorporarse.

### Sin contadores

No existen puntos de vida numéricos.

Los Guardianes representan físicamente la resistencia del jugador.

### Sin posiciones

Los monstruos no tienen posición de ataque/defensa.

### Sin cartas permanentes

Las Magias y Trampas de la primera versión tienen efectos inmediatos.

### Interacción limitada

Las cartas pueden responderse, pero no existen cadenas complejas.

### Decisiones sobre recursos

Los principales recursos del jugador son:

- Cartas en mano.
- Monstruos en campo.
- Guardianes.
- Cartas en Cementerio.

---

## 20. Elementos pendientes de Playtesting

Las siguientes decisiones deben validarse mediante partidas reales:

### Guardianes

- ¿4 Guardianes producen la duración adecuada?
- ¿Invocarlos al campo es demasiado poderoso?
- ¿Sacrificarlos genera decisiones interesantes?
- ¿2 ATK es el valor adecuado?

### Ataques directos

Actualmente no existe límite de Guardianes destruidos por turno.

Debe evaluarse si esto permite terminar partidas demasiado rápido.

### Niveles

Debe evaluarse:

- Escala de ATK.
- Frecuencia de aparición de Nivel 1.
- Frecuencia de aparición de Nivel 2.
- Frecuencia de aparición de Nivel 3.
- Valor real de sacrificar Guardianes.

### Magias y Trampas

Debe evaluarse si los límites de 1 por turno generan suficiente interacción sin hacer el juego demasiado restrictivo.

### Tamaño del mazo

Inicialmente: **30 cartas**.

### Mano

Inicialmente: **máximo 7 cartas**.

---

## 21. Filosofía del prototipo

La primera versión no busca tener un set perfectamente balanceado.

Busca responder:

1. ¿Es divertido invocar y combatir?
2. ¿El sistema de sacrificios funciona?
3. ¿Los Guardianes generan decisiones interesantes?
4. ¿Vale la pena sacrificar un Guardián?
5. ¿Las Magias tienen suficiente impacto con solo una por turno?
6. ¿Las Trampas desde la mano generan tensión sin ser frustrantes?
7. ¿La ausencia de DEF simplifica el juego sin hacerlo demasiado superficial?
8. ¿Tres espacios de monstruos son suficientes?
9. ¿Cuánto dura una partida?
10. ¿Cuántos Guardianes debería tener cada jugador?

Las respuestas del playtesting deberán utilizarse para modificar las reglas antes de diseñar el set definitivo.
