// SPDX-License-Identifier: MIT
pragma solidity ^0.8.0;

contract CertificateStorage {
    
    // Define the structure for a certificate
    struct Certificate {
        string name;
        string details;
        string dob;
        string ipfsHash;
        address uploader;
    }

    // Mapping from certificate ID (string) to the Certificate structure
    mapping(string => Certificate) public certificates;

    /**
     * @dev Adds a new certificate record to the contract.
     * @param _id A unique identifier for the certificate.
     * @param _name The name of the certificate holder.
     * @param _details Descriptive details about the certificate.
     * @param _dob The date of birth of the certificate holder.
     * @param _ipfsHash The IPFS hash pointing to the document content.
     */
    function addCertificate(
        string memory _id,
        string memory _name,
        string memory _details,
        string memory _dob,
        string memory _ipfsHash
    ) public {
        // Require that a certificate with this ID does not already exist
        require(bytes(certificates[_id].name).length == 0, "Certificate Exists");

        // Store the new certificate
        certificates[_id] = Certificate(
            _name,
            _details,
            _dob,
            _ipfsHash,
            msg.sender // Automatically set the uploader to the transaction sender
        );
    }

    /**
     * @dev Retrieves a certificate based on its ID.
     * @param _id The unique identifier of the certificate.
     * @return name, details, dob, ipfsHash, uploader The certificate details.
     */
    function getCertificate(string memory _id)
        public
        view
        returns (
            string memory,
            string memory,
            string memory,
            string memory,
            address
        )
    {
        Certificate memory cert = certificates[_id];
        
        // Require that a certificate with this ID exists
        require(bytes(cert.name).length != 0, "Certificate Not Found");

        return (
            cert.name,
            cert.details,
            cert.dob,
            cert.ipfsHash,
            cert.uploader
        );
    }
}