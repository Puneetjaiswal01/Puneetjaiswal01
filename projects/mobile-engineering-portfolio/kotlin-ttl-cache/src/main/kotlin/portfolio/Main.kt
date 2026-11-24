package portfolio

class TtlCache<K, V : Any>(private val capacity: Int, private val ttlNanos: Long, private val now: () -> Long = System::nanoTime) {
    private data class Entry<V>(val value: V, val inserted: Long)
    private val entries = LinkedHashMap<K, Entry<V>>(16, 0.75f, true)
    init { require(capacity > 0 && ttlNanos > 0) }
    @Synchronized fun put(key: K, value: V) {
        purgeExpired()
        entries[key] = Entry(value, now())
        while (entries.size > capacity) entries.remove(entries.keys.first())
    }
    @Synchronized fun get(key: K): V? {
        val entry = entries[key] ?: return null
        if (now() - entry.inserted >= ttlNanos) { entries.remove(key); return null }
        return entry.value
    }
    @Synchronized fun invalidate(key: K) { entries.remove(key) }
    @Synchronized fun size(): Int { purgeExpired(); return entries.size }
    private fun purgeExpired() {
        val time = now()
        entries.entries.removeIf { time - it.value.inserted >= ttlNanos }
    }
}
fun main() {
    var time = 0L
    val cache = TtlCache<String, String>(2, 100) { time }
    cache.put("places", "Synthetic places response")
    println(cache.get("places"))
    time = 100
    println("After expiry: ${cache.get("places")}")
}
