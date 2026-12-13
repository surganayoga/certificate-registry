// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

contract CertificateRegistry {

    enum Status {
        Draft,
        Active,
        Revoked
    }

    struct Certificate {
        uint256 id;
        address owner;
        string dataHash;
        Status status;
    }

    mapping(uint256 => Certificate) public certificates;

    address public admin;

    event CertificateCreated(
        uint256 indexed id,
        address indexed owner,
        string dataHash
    );

    event CertificateStatusChanged(
        uint256 indexed id,
        Status status
    );

    modifier onlyAdmin() {
        require(msg.sender == admin, "Access denied: Admin only");
        _;
    }

    constructor() {
        admin = msg.sender;
    }

    // 1. Registrasi sertifikat
    function createCertificate(
        uint256 id,
        string calldata dataHash
    ) external onlyAdmin {

        require(id > 0, "Invalid certificate ID");
        require(
            certificates[id].id == 0,
            "Certificate already exists"
        );
        require(
            bytes(dataHash).length > 0,
            "Hash cannot be empty"
        );
        require(
            bytes(dataHash).length <= 128,
            "Hash too long"
        );

        certificates[id] = Certificate({
            id: id,
            owner: msg.sender,
            dataHash: dataHash,
            status: Status.Draft
        });

        emit CertificateCreated(id, msg.sender, dataHash);
    }

    // 2. Aktivasi sertifikat
    function activateCertificate(
        uint256 id
    ) external onlyAdmin {

        require(
            certificates[id].id != 0,
            "Certificate not found"
        );

        require(
            certificates[id].status == Status.Draft,
            "Invalid status transition"
        );

        certificates[id].status = Status.Active;

        emit CertificateStatusChanged(id, Status.Active);
    }

    // 3. Pencabutan sertifikat
    function revokeCertificate(
        uint256 id
    ) external onlyAdmin {

        require(
            certificates[id].id != 0,
            "Certificate not found"
        );

        require(
            certificates[id].status == Status.Active,
            "Certificate is not active"
        );

        certificates[id].status = Status.Revoked;

        emit CertificateStatusChanged(id, Status.Revoked);
    }

    // 4. Verifikasi sertifikat
    function verifyCertificate(
        uint256 id
    ) external view returns (
        bool,
        string memory,
        Status
    ) {

        require(
            certificates[id].id != 0,
            "Certificate not found"
        );

        Certificate memory cert = certificates[id];

        return (
            cert.status == Status.Active,
            cert.dataHash,
            cert.status
        );
    }
}
