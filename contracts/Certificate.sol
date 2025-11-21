// SPDX-License-Identifier: MIT
pragma solidity ^0.8.0;

contract CertificateStorage {
    struct FileMeta {
        string title;
        string description;
        string subject;     // course / tag / topic
        string ipfsHash;
        uint256 uploadedAt;
        address uploader;
    }

    mapping(string => FileMeta) public files;
    mapping(address => string[]) public filesByUser;

    event FileUploaded(string id, address uploader, string title, string subject);

    function uploadFile(
        string memory id,
        string memory title,
        string memory description,
        string memory subject,
        string memory ipfsHash
    ) external {
        require(files[id].uploader == address(0), "ID already exists");

        files[id] = FileMeta({
            title: title,
            description: description,
            subject: subject,
            ipfsHash: ipfsHash,
            uploadedAt: block.timestamp,
            uploader: msg.sender
        });

        filesByUser[msg.sender].push(id);

        emit FileUploaded(id, msg.sender, title, subject);
    }

    function getFile(string memory id)
        external
        view
        returns (
            string memory title,
            string memory description,
            string memory subject,
            string memory ipfsHash,
            uint256 uploadedAt,
            address uploader
        )
    {
        FileMeta storage f = files[id];
        require(f.uploader != address(0), "File not found");

        return (
            f.title,
            f.description,
            f.subject,
            f.ipfsHash,
            f.uploadedAt,
            f.uploader
        );
    }

    function getMyFiles() external view returns (string[] memory) {
        return filesByUser[msg.sender];
    }
}
