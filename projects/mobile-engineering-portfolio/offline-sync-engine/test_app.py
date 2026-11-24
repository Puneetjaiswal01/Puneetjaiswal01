import tempfile
import unittest
from app import Server, Outbox

class SyncTests(unittest.TestCase):
    def test_persistence_and_replay(self):
        with tempfile.TemporaryDirectory() as folder:
            path = folder + '/outbox.db'
            client = Outbox(path)
            client.enqueue('a', 0, {'name': 'Cafe'}, 'one')
            client.close()
            client = Outbox(path)
            server = Server()
            self.assertEqual(client.sync(server)['applied'], ['one'])
            self.assertEqual(client.sync(server)['applied'], [])
            client.close()
    def test_lost_ack_idempotency(self):
        server = Server()
        op = ('one', 'a', 0, '{}')
        self.assertEqual(server.apply(op), server.apply(op))
        with self.assertRaises(ValueError):
            server.apply(('one', 'a', 0, 'changed'))
    def test_conflict_retained(self):
        client, server = Outbox(), Server()
        server.apply(('remote', 'a', 0, '{}'))
        client.enqueue('a', 0, {}, 'local')
        self.assertEqual(client.sync(server)['conflicts'], ['local'])
        self.assertEqual(client.db.execute('SELECT COUNT(*) FROM pending').fetchone()[0], 1)
        client.close()
