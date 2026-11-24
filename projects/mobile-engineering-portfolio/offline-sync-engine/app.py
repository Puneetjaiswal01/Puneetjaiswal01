import json
import sqlite3
from uuid import uuid4


class Conflict(Exception):
    pass


class Server:
    def __init__(self):
        self.records, self.applied = {}, {}

    def apply(self, operation):
        op_id, key, base, value = operation
        signature = (key, base, value)
        if op_id in self.applied:
            old_signature, version = self.applied[op_id]
            if old_signature != signature:
                raise ValueError('Operation ID reused for different data')
            return version
        version, _ = self.records.get(key, (0, None))
        if base != version:
            raise Conflict(f'{key}: expected {base}, server has {version}')
        self.records[key] = (version + 1, value)
        self.applied[op_id] = (signature, version + 1)
        return version + 1


class Outbox:
    def __init__(self, path=':memory:'):
        self.db = sqlite3.connect(path)
        self.db.execute('CREATE TABLE IF NOT EXISTS pending (id TEXT PRIMARY KEY, key TEXT, base INTEGER, value TEXT)')

    def enqueue(self, key, base, value, operation_id=None):
        if not key or base < 0:
            raise ValueError('Invalid key or version')
        operation_id = operation_id or str(uuid4())
        with self.db:
            self.db.execute('INSERT INTO pending VALUES (?, ?, ?, ?)', (operation_id, key, base, json.dumps(value)))
        return operation_id

    def sync(self, server):
        result = {'applied': [], 'conflicts': []}
        for op_id, key, base, value in self.db.execute('SELECT * FROM pending ORDER BY rowid').fetchall():
            try:
                server.apply((op_id, key, base, value))
            except Conflict:
                result['conflicts'].append(op_id)
            else:
                with self.db:
                    self.db.execute('DELETE FROM pending WHERE id = ?', (op_id,))
                result['applied'].append(op_id)
        return result

    def close(self):
        self.db.close()


if __name__ == '__main__':
    server, client = Server(), Outbox()
    client.enqueue('saved-place', 0, {'name': 'Demo Cafe'}, 'edit-001')
    print(json.dumps(client.sync(server), indent=2))
    print(server.records)
    client.close()
