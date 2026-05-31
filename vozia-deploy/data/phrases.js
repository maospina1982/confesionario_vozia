/* VOZIA — banco de frases del confesionario (56 frases, 8 por estado)
   Fuente: VOZIA_Banco_Frases_Confesionario.md
   Combinatorial, not generative: el sistema elige, nunca redacta.
   Estados de DB: agotamiento, soledad, culpa, miedo, rabia, vacio, duelo.
   Saltos de línea (\n) preservados — son parte de la frase. */

window.VOZIA_PHRASES = {
  agotamiento: [
    "Sabemos lo que pesa el cansancio que no se quita durmiendo.\nNo es debilidad. Es señal de que cargaste demasiado, por demasiado tiempo.\nHoy lo soltaste. Eso ya cuenta.",
    "Sabemos lo que es ser todo para todos.\nY no quedar nada para ti.\nLo que cargaste hoy también es real, aunque nadie lo haya nombrado.\nHoy lo nombraste. Eso ya cambia algo.",
    "Sabemos lo que es tener la cabeza llena y aún así sentirla vacía.\nNo estás perdido. Estás sobrepasado.\nNo es lo mismo.\nHoy lo dijiste. Eso ya pesa menos.",
    "Sabemos lo que es sostener una cara que no sientes.\nLa que mostraste afuera fue un esfuerzo.\nAquí no tienes que sostener nada.\nHoy soltaste lo que la cara no podía decir.",
    "Sabemos lo que es dejar de sentir como mecanismo.\nNo es frialdad. Es protección.\nEl cuerpo aprende a apagarse cuando se le pide demasiado.\nHoy lo viste tú. Con eso ya basta.",
    "Sabemos lo que es preguntarse cuánto más se puede así.\nLa pregunta misma ya pesa.\nNo necesitas tener la respuesta para descansar.\nSoltaste la pregunta hoy. Ya no la cargas solo.",
    "Sabemos lo que es estar agotado por dentro mientras por fuera todo sigue.\nLo que cargas no necesita ser visible para ser real.\nHoy le pusiste palabra. Con eso ya hiciste mucho.",
    "Sabemos lo que es decir \u201cestoy bien\u201d cuando no lo estás.\nEso también cuesta. Eso también cansa.\nHoy aquí pudiste decir otra cosa. Y nadie se cayó.",
  ],
  soledad: [
    "Sabemos que la soledad más pesada no es la de estar solo.\nEs la de sentir que nadie ve lo que estás cargando.\nAquí ya lo viste tú. Eso ya cambia algo.\nHoy lo nombraste. Con eso ya hiciste mucho.",
    "Sabemos lo que es tener gente alrededor y seguir sintiéndose solo.\nNo es ingratitud. Es que ciertas cargas no se reparten fácil.\nAlgunas solo se nombran. Y al nombrarlas, pesan menos.\nHoy nombraste la tuya.",
    "Sabemos lo que es estar en medio de un cambio que nadie ve.\nLos procesos más reales suelen ser los más silenciosos.\nNo necesitas testigos para estar transformándote.\nHoy lo soltaste. Eso ya cuenta.",
    "Sabemos lo que es escuchar a todos y sentir que nadie te escucha.\nNo significa que sobres en sus vidas.\nPero el cansancio que sientes es real.\nHoy lo dijiste aquí. Y alguien te escuchó.",
    "Sabemos lo que es llegar a un espacio donde nadie te espera.\nEl silencio de la casa propia tiene un peso distinto.\nEl que cargaste hoy fue real.\nLo soltaste aquí. Eso ya cuenta.",
    "Sabemos lo que es cargar un duelo que nadie alrededor reconoce.\nNo todas las pérdidas tienen forma de pérdida para los demás.\nPero la tuya es real.\nHoy la nombraste. Y al nombrarla, dejaste de cargarla en silencio.",
    "Sabemos lo que es estar transformándote mientras todo a tu alrededor sigue igual.\nA veces el cambio te deja solo antes de llevarte a algún lado nuevo.\nEsa soledad es parte del proceso, no error del proceso.\nHoy lo soltaste. Eso ya cuenta.",
    "Sabemos lo que es estar despierto cuando todos duermen.\nLas cargas que callan de día suenan más fuerte en la madrugada.\nNo estás roto. Solo estás en esa hora.\nHoy las nombraste. Aunque sea aquí. Aunque sea ahora.",
  ],
  culpa: [
    "Sabemos lo que es cargar algo que uno mismo no se perdona.\nLo que soltaste hoy ya pesó suficiente.\nMereces dejarlo aquí.\nHoy lo soltaste. Eso ya es un acto.",
    "Sabemos lo que pesa lo que no hicimos a tiempo.\nLo que no se hizo también ocupa espacio. A veces más que lo que sí se hizo.\nNo podemos volver. Pero podemos dejar de cargarlo en silencio.\nHoy lo dijiste. Eso ya cambia algo.",
    "Sabemos lo que es sentirse mal por lo que se siente.\nComo si los sentimientos también tuvieran que pedir permiso.\nNo le debes nada a nadie por sentir lo que sientes.\nHoy lo nombraste. Eso ya es bastante.",
    "Sabemos lo que es cargar una culpa que no empezó contigo.\nAlgunas las heredamos sin firma, sin acuerdo, sin elección.\nPero el cansancio que te dejan es tuyo.\nHoy le pusiste palabra. Con eso ya hiciste algo.",
    "Sabemos lo que es sentirse mal por estar bien cuando otros no.\nEsa culpa no equilibra nada. Solo te roba el momento que sí merecías.\nNo le quitas nada a nadie por estar mejor hoy.\nHoy lo dijiste. Eso ya cambia algo.",
    "Sabemos lo que es sentir que descansar es traicionar algo.\nComo si el cansancio fuera el precio que hay que pagar para merecer.\nNo mereces parar. Lo necesitas. No es lo mismo.\nHoy lo nombraste. Con eso ya hiciste algo.",
    "Sabemos lo que es cargar la decepción de no haber sido quien creyeron que serías.\nA veces las expectativas que más pesan no son las nuestras.\nTu vida no es para cumplir el plan que otros hicieron de ti.\nHoy lo soltaste. Eso ya pesa menos.",
    "Sabemos lo que es repetir en la cabeza algo que se dijo o se calló.\nEsas conversaciones siguen pasando solo en nuestra mente.\nLo que pasó ya no se cambia. Pero puede dejar de cargarse así.\nHoy lo soltaste aquí. Y aquí también cuenta.",
  ],
  miedo: [
    "Sabemos lo que es no poder mirar adelante sin que se apriete el pecho.\nEl futuro no se sostiene entero. Solo se sostiene un día.\nHoy ya lo estás haciendo, aunque no lo sientas.\nHoy lo soltaste. Eso ya cuenta.",
    "Sabemos lo que es sentir que no vas a poder con lo que viene.\nEsa voz no siempre dice la verdad. A veces solo dice tu cansancio.\nNo tienes que tener todo resuelto para seguir.\nHoy lo dijiste. Eso ya pesa menos.",
    "Sabemos lo que pesa la idea de volver a empezar.\nEmpezar no es perder lo que ya tenías. Es lo único que se puede hacer con lo que hay ahora.\nNo tienes que querer empezar para hacerlo.\nHoy lo nombraste. Con eso ya hiciste algo.",
    "Sabemos lo que es estar paralizado entre dos caminos.\nNo siempre hay una decisión correcta. A veces solo hay una que se elige.\nEl miedo a equivocarse también pesa. Y también es información.\nHoy lo soltaste aquí. Y aquí no tienes que decidir nada.",
    "Sabemos lo que es vivir con miedo a que algo importante se acabe.\nAnticipar la pérdida no la evita. Solo te roba el presente que todavía tienes.\nLo que cargas hoy es por algo que sí amas. Y eso también dice mucho.\nHoy lo soltaste. Eso ya cuenta.",
    "Sabemos lo que pesa la idea de seguir siendo el mismo dentro de cinco años.\nEl miedo a no cambiar también es señal. De que algo dentro tuyo ya está cambiando.\nQuien teme quedarse igual ya empezó a moverse.\nHoy lo nombraste. Con eso ya hiciste algo.",
    "Sabemos lo que es desconfiar de los momentos buenos.\nCuando se ha perdido mucho, la calma se siente sospechosa.\nNo tienes que defender lo que sientes con anticipación.\nHoy lo dijiste. Eso ya pesa menos.",
    "Sabemos lo que es asustarse de lo que uno descubre adentro.\nConocerse de verdad a veces incomoda más que lo de afuera.\nPero ver lo que llevas dentro es la única forma de no cargarlo a ciegas.\nHoy lo viste tú. Con eso ya basta.",
  ],
  rabia: [
    "Sabemos lo que es cargar una rabia que tiene razón.\nNo toda la rabia es problema. A veces es la única respuesta sana.\nSentir lo injusto como injusto no te hace difícil. Te hace lúcido.\nHoy la nombraste. Y nombrarla no te hace menos.",
    "Sabemos lo que pesa tragarse algo que se quería decir.\nLo no dicho no desaparece. Solo cambia de lugar dentro del cuerpo.\nAquí lo dijiste. Aunque no sea a quien debió escucharte. Igual cuenta.\nHoy lo soltaste. Eso ya cambia algo.",
    "Sabemos lo que es enojarse con uno mismo por algo que no se cambia volviendo a recordarlo.\nEsa rabia no te hace mejor. Solo te deja cansado.\nLo que pasó ya está. Lo que sigues cargando, es lo que sí puedes soltar.\nHoy lo soltaste. Eso ya cuenta.",
    "Sabemos lo que es cargar una rabia que no empezó contigo.\nAlgunas vienen de antes. De casas, de historias, de silencios que se pasaron en herencia.\nQue sea heredada no la hace menos tuya hoy. Pero tampoco te hace responsable de toda ella.\nHoy le pusiste palabra. Con eso ya hiciste algo.",
    "Sabemos lo que es cargar la rabia de haber sido pasado por encima.\nCuando alguien cruza tus límites, no es exageración sentirlo así.\nNo tienes que demostrar que esa rabia es válida. Lo es.\nHoy la nombraste. Y aquí no tienes que justificarla.",
    "Sabemos que a veces lo que se siente como rabia es otra cosa por debajo.\nTristeza vieja. Decepción. Cansancio.\nNo siempre hay que entender lo que sientes para poder soltarlo.\nHoy lo dijiste. Aunque no supieras el nombre exacto.",
    "Sabemos lo que pesa una rabia que se acumuló por años.\nDe las muchas veces que se calló para mantener la paz.\nEsa paz también costó. Y la cuenta sigue corriendo.\nHoy abriste la boca. Aunque sea aquí. Eso ya cuenta.",
    "Sabemos lo que es enojarse por estar enojado.\nComo si sentir rabia fuera la falla, y no la respuesta a algo real.\nSentir no es lo mismo que hacer.\nHoy la nombraste aquí. Y aquí no le hace daño a nadie.",
  ],
  vacio: [
    "Sabemos lo que es no saber para qué se levanta uno por la mañana.\nEl vacío no siempre tiene explicación. Y no tener que dársela es un alivio.\nNo tienes que llenarlo para que valga.\nHoy lo nombraste. Con eso ya hiciste algo.",
    "Sabemos lo que es llegar a lo que querías y no sentir lo que pensabas.\nLos logros no siempre llenan. A veces revelan lo que ya estaba vacío antes.\nQue no sientas lo esperado no significa que hayas hecho algo mal.\nHoy lo dijiste. Eso ya pesa menos.",
    "Sabemos lo que es no tener claro qué se quiere.\nNo saber tampoco es síntoma. A veces es honestidad.\nNo hay obligación de tener un próximo paso para no estar perdido.\nHoy lo soltaste. Eso ya cuenta.",
    "Sabemos lo que es estar haciendo lo mismo desde hace tanto que ya no se siente.\nEl cuerpo se apaga cuando la repetición pierde sentido.\nSentirlo no es desagradecimiento. Es lucidez sobre lo que ya no nutre.\nHoy lo viste tú. Con eso ya basta.",
    "Sabemos lo que es vivir con un espacio que algo dejó al irse.\nNo todos los huecos se llenan. Algunos solo aprenden a ocuparse distinto.\nNo estás peor. Estás aprendiendo a vivir alrededor de ese espacio.\nHoy lo nombraste. Eso ya cambia algo.",
    "Sabemos lo que es no encontrar gusto en cosas que antes lo daban.\nNo es que las cosas hayan cambiado. Es que tú estás en una pausa que las apaga.\nSentirlo así no significa que sea para siempre. Significa que hoy es así.\nHoy lo dijiste. Eso ya pesa menos.",
    "Sabemos lo que es mirarse en el espejo y no reconocer del todo a quien te mira.\nA veces el cambio te transforma más rápido de lo que la mente puede procesar.\nNo estás perdido. Estás siendo otra cosa todavía.\nHoy lo soltaste. Con eso ya hiciste algo.",
    "Sabemos lo que es estar en todas partes y no estar en ninguna.\nCuando uno se entrega tanto, lo primero que se pierde es la propia presencia.\nNo te falta enfoque. Te falta volver a ti.\nHoy lo dijiste aquí. Y aquí es un buen lugar para empezar a regresar.",
  ],
  duelo: [
    "Sabemos lo que es cargar la ausencia de alguien que ya no está.\nEsa ausencia no se llena. Solo aprende a doler distinto con el tiempo.\nNo tienes que estar bien con que no estén.\nHoy lo dijiste aquí. Eso también es una forma de llevarlos.",
    "Sabemos lo que pesa terminar algo que importó.\nNo todos los finales son fracasos. Algunos son verdades que tardaron en decirse.\nLo que sientes hoy no contradice lo que viviste antes.\nHoy lo soltaste. Eso ya cuenta.",
    "Sabemos lo que es despedirse de quien uno fue.\nA veces el duelo más callado es por una versión nuestra que ya no existe.\nEsa versión cumplió. Te trajo hasta aquí.\nHoy lo nombraste. Y nombrarla también es honrarla.",
    "Sabemos lo que es llorar algo que nunca llegó a pasar.\nEl duelo por lo que no fue también es real. A veces más invisible. Casi siempre más callado.\nLo que imaginaste también ocupó un lugar. Y soltarlo también duele.\nHoy lo dijiste. Eso ya cambia algo.",
    "Sabemos lo que es extrañar un lugar, una etapa, una vida que ya no es.\nNo tiene que ser la pérdida de una persona para ser pérdida.\nLo que se queda atrás también deja marca. Y la marca también pesa.\nHoy lo nombraste. Eso ya cuenta.",
    "Sabemos lo que es cargar una pérdida que los demás no entienden como pérdida.\nNo necesitas que otros la validen para que sea real.\nSi te dolió, dolió. Eso es suficiente.\nHoy la dijiste aquí. Y aquí no necesita explicación.",
    "Sabemos lo que es llorar algo que todavía está pero ya está despidiéndose.\nEse duelo también empieza antes. A veces mucho antes.\nNo estás adelantándote por debilidad. Estás cuidando lo que queda con lo que sabes.\nHoy lo soltaste. Eso ya pesa menos.",
    "Sabemos lo que es cargar un duelo que no se ha podido vivir todavía.\nA veces no hay espacio. Otros nos necesitan. La vida sigue. Y queda pendiente.\nLo que no se ha llorado no se ha ido. Solo está esperando.\nHoy lo asomaste un poco. Aquí cabe el resto, cuando llegue.",
  ],
};

// Frase fija de fallback (texto sin estado emocional asignable). No rota, vive en código.
window.VOZIA_FALLBACK =
  "A veces lo que se suelta no tiene nombre.\nY aún así, soltarlo pesa menos.\nHoy lo dijiste. Con eso ya basta.";

(function () {
  const ESTADOS = ["agotamiento", "soledad", "culpa", "miedo", "rabia", "vacio", "duelo"];

  function estadoAleatorio() {
    return ESTADOS[Math.floor(Math.random() * ESTADOS.length)];
  }
  function elegirFrase(estado) {
    const banco = window.VOZIA_PHRASES[estado] || window.VOZIA_PHRASES.agotamiento;
    return banco[Math.floor(Math.random() * banco.length)];
  }

  window.VOZIA = { ESTADOS, estadoAleatorio, elegirFrase };
})();
