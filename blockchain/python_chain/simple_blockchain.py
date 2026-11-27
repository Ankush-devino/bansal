"""
simple_blockchain.py -- Standalone Dummy Blockchain Simulation
Illustrates block hashing, chain of custody proof-of-work, and tamper verification.
Isolated simulation utility; independent from core application APIs.
"""

import hashlib
import json
import time
from typing import Any, Dict, List


class Block:
    def __init__(self, index: int, timestamp: float, data: Dict[str, Any], previous_hash: str, nonce: int = 0):
        self.index = index
        self.timestamp = timestamp
        self.data = data
        self.previous_hash = previous_hash
        self.nonce = nonce
        self.hash = self.compute_hash()

    def compute_hash(self) -> str:
        block_string = json.dumps({
            "index": self.index,
            "timestamp": self.timestamp,
            "data": self.data,
            "previous_hash": self.previous_hash,
            "nonce": self.nonce
        }, sort_keys=True)
        return hashlib.sha256(block_string.encode()).hexdigest()

    def to_dict(self) -> Dict[str, Any]:
        return {
            "index": self.index,
            "timestamp": self.timestamp,
            "data": self.data,
            "previous_hash": self.previous_hash,
            "nonce": self.nonce,
            "hash": self.hash
        }


class ForensicBlockchain:
    def __init__(self, difficulty: int = 2):
        self.difficulty = difficulty
        self.chain: List[Block] = []
        self._create_genesis_block()

    def _create_genesis_block(self):
        genesis_data = {
            "event": "GENESIS",
            "message": "Forensic Evidence Ledger Initialized",
            "authority": "Forensic Lab Node 01"
        }
        genesis_block = Block(0, 1700000000.0, genesis_data, "0" * 64)
        self.chain.append(genesis_block)

    @property
    def last_block(self) -> Block:
        return self.chain[-1]

    def proof_of_work(self, block: Block) -> str:
        prefix = "0" * self.difficulty
        while not block.hash.startswith(prefix):
            block.nonce += 1
            block.hash = block.compute_hash()
        return block.hash

    def add_evidence_block(self, evidence_id: str, case_id: str, file_hash: str, officer: str) -> Block:
        data = {
            "evidence_id": evidence_id,
            "case_id": case_id,
            "file_hash": file_hash,
            "recorded_by": officer,
            "status": "SECURED"
        }
        new_block = Block(
            index=len(self.chain),
            timestamp=time.time(),
            data=data,
            previous_hash=self.last_block.hash
        )
        self.proof_of_work(new_block)
        self.chain.append(new_block)
        return new_block

    def is_chain_valid(self) -> bool:
        prefix = "0" * self.difficulty
        for i in range(1, len(self.chain)):
            current = self.chain[i]
            prev = self.chain[i - 1]

            if current.previous_hash != prev.hash:
                return False
            if current.compute_hash() != current.hash:
                return False
            if not current.hash.startswith(prefix):
                return False
        return True


if __name__ == "__main__":
    ledger = ForensicBlockchain(difficulty=2)
    print("Forensic Blockchain initialized with Genesis block.")
    b1 = ledger.add_evidence_block("EVID-001", "CASE-2024-001", "a3f5b892...", "Officer Smith")
    print(f"Block #{b1.index} mined with hash: {b1.hash}")
    print(f"Chain valid: {ledger.is_chain_valid()}")
