package portfolio
import kotlin.test.*
class DomainTest {
    @Test fun lifecycleAndTerminalState() {
        val controller = CardController()
        assertEquals(CardStatus.FROZEN, controller.execute(Command("a",0,Action.FREEZE)).status)
        assertEquals(CardStatus.ACTIVE, controller.execute(Command("b",1,Action.UNFREEZE)).status)
        controller.execute(Command("c",2,Action.CLOSE))
        assertFailsWith<IllegalStateException> { controller.execute(Command("d",3,Action.UNFREEZE)) }
    }
    @Test fun replayAndStaleWrites() {
        val controller = CardController(); val command = Command("a",0,Action.FREEZE)
        assertEquals(controller.execute(command), controller.execute(command))
        assertEquals(1L, controller.snapshot().revision)
        assertFailsWith<IllegalStateException> { controller.execute(Command("b",0,Action.CLOSE)) }
        assertFailsWith<IllegalArgumentException> { controller.execute(Command("a",0,Action.CLOSE)) }
    }
    @Test fun impossibleTransitionLeavesStateUntouched() {
        val controller = CardController()
        assertFailsWith<IllegalStateException> { controller.execute(Command("a",0,Action.UNFREEZE)) }
        assertEquals(Card(), controller.snapshot())
    }
}
