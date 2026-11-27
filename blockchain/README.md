# Standalone Blockchain Prototype & Mock Network

This directory contains dummy and prototype blockchain assets for forensic chain-of-custody logging:

- `contracts/EvidenceLedger.sol`: Solidity smart contract for immutable evidence logging and custody transfers.
- `scripts/deploy.js`: Dummy smart contract deployment script.
- `python_chain/simple_blockchain.py`: Self-contained Python Proof-of-Work blockchain demonstration.
- `mock_network/chain_state.json`: Mock ledger state with genesis and evidence transaction blocks.

> **Note**: This folder is completely isolated and decoupled from the main web application, frontend build, and backend APIs. It has zero effect on existing application functionality.
