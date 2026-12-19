package com.drew.socialskills
fun j(o: Any?): String = when (o) {
    null -> "null"
    is String -> "\"" + o.replace("\\","\\\\").replace("\"","\\\"").replace("\n","\\n") + "\""
    is Number, is Boolean -> o.toString()
    is Color -> o.v.toString()
    is Pair<*,*> -> "[" + j(o.first) + "," + j(o.second) + "]"
    is Map<*,*> -> o.entries.joinToString(",", "{", "}") { j(it.key.toString()) + ":" + j(it.value) }
    is List<*> -> o.joinToString(",", "[", "]") { j(it) }
    else -> o.javaClass.declaredFields.filter { !java.lang.reflect.Modifier.isStatic(it.modifiers) }.joinToString(",", "{", "}") { it.isAccessible = true; j(it.name) + ":" + j(it.get(o)) }
}
fun main() {
    val m = linkedMapOf<String, Any?>(
        "categories" to allCategories, "books" to books, "tracks" to tracks, "levelNames" to levelNames,
        "kidTypes" to kidTypes, "kidQuiz" to kidQuiz, "kidTopics" to kidTopics, "kidRespectLines" to kidRespectLines,
        "adultStyles" to adultStyles, "adultQuiz" to adultQuiz, "focusWeeks" to focusWeeks,
        "principles" to principles, "preCall" to preCall, "encouragePrinciples" to encouragePrinciples,
        "hormoziPrinciples" to hormoziPrinciples, "closerCard" to closerCard, "onionCard" to onionCard, "personas" to personas.map { mapOf("id" to it.id, "name" to it.name, "emoji" to it.emoji, "setup" to it.setup) },
    )
    println(j(m))
}
