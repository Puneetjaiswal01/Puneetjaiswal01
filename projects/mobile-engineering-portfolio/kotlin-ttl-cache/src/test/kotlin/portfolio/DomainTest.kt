package portfolio
import kotlin.test.*
class DomainTest {
    @Test fun expirationBoundary() {
        var now = 0L
        val cache = TtlCache<String, String>(2, 10) { now }
        cache.put("a", "value"); now = 9; assertEquals("value", cache.get("a"))
        now = 10; assertNull(cache.get("a")); assertEquals(0, cache.size())
    }
    @Test fun lruAndInvalidation() {
        val cache = TtlCache<String, Int>(2, 100) { 0L }
        cache.put("a", 1); cache.put("b", 2); cache.get("a"); cache.put("c", 3)
        assertNull(cache.get("b")); assertEquals(1, cache.get("a"))
        cache.invalidate("a"); assertNull(cache.get("a"))
    }
    @Test fun expiredEntriesDoNotEvictFreshEntries() {
        var now = 0L
        val cache = TtlCache<String, Int>(2, 10) { now }
        cache.put("a", 1); now = 5; cache.put("b", 2); cache.get("a")
        now = 10; cache.put("c", 3); assertEquals(2, cache.get("b"))
    }
    @Test fun invalidConfiguration() { assertFailsWith<IllegalArgumentException> { TtlCache<String, Int>(0, 1) } }
}
