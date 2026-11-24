package portfolio

enum class CardStatus { ACTIVE, FROZEN, CLOSED }
enum class Action { FREEZE, UNFREEZE, CLOSE }
data class Card(val status: CardStatus = CardStatus.ACTIVE, val revision: Long = 0)
data class Command(val id: String, val expectedRevision: Long, val action: Action)
class CardController(initial: Card = Card()) {
    private var card = initial
    private val completed = mutableMapOf<String, Pair<Command, Card>>()
    init { require(initial.revision >= 0) }
    @Synchronized fun snapshot() = card
    @Synchronized fun execute(command: Command): Card {
        require(command.id.isNotBlank()) { "Request ID required" }
        completed[command.id]?.let { (old, result) ->
            require(old == command) { "Request ID collision" }
            return result
        }
        check(command.expectedRevision == card.revision) { "Stale revision" }
        check(card.status != CardStatus.CLOSED) { "Closed card is terminal" }
        val target = when(command.action) {
            Action.FREEZE -> { check(card.status == CardStatus.ACTIVE); CardStatus.FROZEN }
            Action.UNFREEZE -> { check(card.status == CardStatus.FROZEN); CardStatus.ACTIVE }
            Action.CLOSE -> CardStatus.CLOSED
        }
        card = Card(target, Math.addExact(card.revision, 1))
        completed[command.id] = command to card
        return card
    }
}
fun main() {
    val controller = CardController()
    println(controller.execute(Command("demo-freeze", 0, Action.FREEZE)))
    println(controller.execute(Command("demo-unfreeze", 1, Action.UNFREEZE)))
}
