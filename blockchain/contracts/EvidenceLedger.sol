// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

/**
 * @title EvidenceLedger
 * @dev Standalone Forensic Evidence Chain of Custody Smart Contract.
 *      Provides tamper-evident record keeping for evidence hashes,
 *      custody transfers, and verification audits.
 */
contract EvidenceLedger {
    address public immutable authority;

    enum EvidenceStatus { Logged, InTransit, InAnalysis, Sealed, Disposed }

    struct EvidenceRecord {
        string evidenceId;
        string caseId;
        string dataHash;          // SHA-256 hash of physical/digital item
        string officerBadge;
        string location;
        uint256 timestamp;
        EvidenceStatus status;
        bool isVerified;
    }

    struct CustodyTransfer {
        string evidenceId;
        string fromOfficer;
        string toOfficer;
        string reason;
        uint256 timestamp;
        bytes signature;
    }

    mapping(string => EvidenceRecord) private _records;
    mapping(string => CustodyTransfer[]) private _custodyHistory;
    string[] private _evidenceIds;

    event EvidenceLogged(
        string indexed evidenceId,
        string indexed caseId,
        string dataHash,
        string officerBadge,
        uint256 timestamp
    );

    event CustodyTransferred(
        string indexed evidenceId,
        string fromOfficer,
        string toOfficer,
        string reason,
        uint256 timestamp
    );

    event IntegrityVerified(
        string indexed evidenceId,
        bool status,
        uint256 timestamp
    );

    modifier onlyAuthority() {
        require(msg.sender == authority, "Caller is not authorized forensic authority");
        _;
    }

    constructor() {
        authority = msg.sender;
    }

    /**
     * @notice Registers a new piece of forensic evidence onto the ledger
     */
    function logEvidence(
        string memory evidenceId,
        string memory caseId,
        string memory dataHash,
        string memory officerBadge,
        string memory location
    ) external onlyAuthority {
        require(bytes(_records[evidenceId].evidenceId).length == 0, "Evidence ID already recorded");

        EvidenceRecord memory record = EvidenceRecord({
            evidenceId: evidenceId,
            caseId: caseId,
            dataHash: dataHash,
            officerBadge: officerBadge,
            location: location,
            timestamp: block.timestamp,
            status: EvidenceStatus.Logged,
            isVerified: true
        });

        _records[evidenceId] = record;
        _evidenceIds.push(evidenceId);

        emit EvidenceLogged(evidenceId, caseId, dataHash, officerBadge, block.timestamp);
    }

    /**
     * @notice Records transfer of custody between forensic personnel
     */
    function transferCustody(
        string memory evidenceId,
        string memory fromOfficer,
        string memory toOfficer,
        string memory reason,
        bytes memory signature
    ) external onlyAuthority {
        require(bytes(_records[evidenceId].evidenceId).length > 0, "Evidence not found");

        CustodyTransfer memory transfer = CustodyTransfer({
            evidenceId: evidenceId,
            fromOfficer: fromOfficer,
            toOfficer: toOfficer,
            reason: reason,
            timestamp: block.timestamp,
            signature: signature
        });

        _custodyHistory[evidenceId].push(transfer);
        _records[evidenceId].officerBadge = toOfficer;
        _records[evidenceId].status = EvidenceStatus.InTransit;

        emit CustodyTransferred(evidenceId, fromOfficer, toOfficer, reason, block.timestamp);
    }

    /**
     * @notice Verifies data hash integrity against recorded hash
     */
    function verifyIntegrity(string memory evidenceId, string memory currentDataHash)
        external
        view
        returns (bool matches, uint256 loggedTimestamp, string memory officerBadge)
    {
        require(bytes(_records[evidenceId].evidenceId).length > 0, "Evidence not found");
        EvidenceRecord memory record = _records[evidenceId];
        bool isMatch = keccak256(bytes(record.dataHash)) == keccak256(bytes(currentDataHash));
        return (isMatch, record.timestamp, record.officerBadge);
    }

    function getRecord(string memory evidenceId) external view returns (EvidenceRecord memory) {
        require(bytes(_records[evidenceId].evidenceId).length > 0, "Evidence not found");
        return _records[evidenceId];
    }

    function getCustodyHistory(string memory evidenceId) external view returns (CustodyTransfer[] memory) {
        return _custodyHistory[evidenceId];
    }

    function totalRecords() external view returns (uint256) {
        return _evidenceIds.length;
    }
}
