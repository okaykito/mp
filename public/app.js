let web3;
let account;
let contract;


// Smart Contract Configuration
// const CONTRACT_ADDRESS = "PASTE_YOUR_DEPLOYED_CONTRACT_ADDRESS";
const CONTRACT_ADDRESS = "0x0D6DCf0e6367000a3A76116b0ED1dADE420Dd7E3";
const CONTRACT_ABI = [
    {
      "inputs": [
        {
          "internalType": "string",
          "name": "",
          "type": "string"
        }
      ],
      "name": "certificates",
      "outputs": [
        {
          "internalType": "string",
          "name": "name",
          "type": "string"
        },
        {
          "internalType": "string",
          "name": "details",
          "type": "string"
        },
        {
          "internalType": "string",
          "name": "dob",
          "type": "string"
        },
        {
          "internalType": "string",
          "name": "ipfsHash",
          "type": "string"
        },
        {
          "internalType": "address",
          "name": "uploader",
          "type": "address"
        }
      ],
      "stateMutability": "view",
      "type": "function",
      "constant": true
    },
    {
      "inputs": [
        {
          "internalType": "string",
          "name": "_id",
          "type": "string"
        },
        {
          "internalType": "string",
          "name": "_name",
          "type": "string"
        },
        {
          "internalType": "string",
          "name": "_details",
          "type": "string"
        },
        {
          "internalType": "string",
          "name": "_dob",
          "type": "string"
        },
        {
          "internalType": "string",
          "name": "_ipfsHash",
          "type": "string"
        }
      ],
      "name": "addCertificate",
      "outputs": [],
      "stateMutability": "nonpayable",
      "type": "function"
    },
    {
      "inputs": [
        {
          "internalType": "string",
          "name": "_id",
          "type": "string"
        }
      ],
      "name": "getCertificate",
      "outputs": [
        {
          "internalType": "string",
          "name": "",
          "type": "string"
        },
        {
          "internalType": "string",
          "name": "",
          "type": "string"
        },
        {
          "internalType": "string",
          "name": "",
          "type": "string"
        },
        {
          "internalType": "string",
          "name": "",
          "type": "string"
        },
        {
          "internalType": "address",
          "name": "",
          "type": "address"
        }
      ],
      "stateMutability": "view",
      "type": "function",
      "constant": true
    }
]; // Ensure this is the correct ABI array

// Global variables for Web3, account, and contract instance
//let web3, account, contract;

/**
 * @dev Connects the user's wallet (e.g., MetaMask) using Web3.js.
 */
async function connectWallet() {
    // Request account access from the user's wallet provider
    await ethereum.request({ method: "eth_requestAccounts" });
    
    // Initialize Web3 instance using the wallet provider
    web3 = new Web3(window.ethereum);
    
    // Get the connected accounts
    const accounts = await web3.eth.getAccounts();
    account = accounts[0]; // Set the first account as the current account
    
    // Initialize the contract instance
    contract = new web3.eth.Contract(CONTRACT_ABI, CONTRACT_ADDRESS);
    
    // Update the UI to show the connected account
    document.getElementById("acc").innerText = "Connected: " + account;
}

/**
 * @dev Generates a unique certificate ID using a timestamp.
 * @returns {string} The unique certificate ID.
 */
function generateId() {
    return "CERT-" + Date.now();
}

/**
 * @dev Handles uploading the certificate file to IPFS and storing the hash on the blockchain.
 */
async function uploadCert() {
    // Access input field values (assuming inputs have IDs: 'name', 'details', 'dob')
    const name = document.getElementById("name").value;
    const details = document.getElementById("details").value;
    const dob = document.getElementById("dob").value;
    const file = document.getElementById("file").files[0];

    // --- 1. Upload file to IPFS via the Node.js backend endpoint (/api/upload) ---
    const form = new FormData();
    form.append("file", file);

    const uploadRes = await fetch("/api/upload", { 
        method: "POST",
        body: form 
    });
    
    // Extract the IPFS hash from the response
    const { hash } = await uploadRes.json();
    
    // Generate a unique ID for the certificate
    const certId = generateId();

    // --- 2. Call the smart contract's addCertificate function ---
    await contract.methods.addCertificate(certId, name, details, dob, hash)
        .send({ from: account }); // Send the transaction from the connected account

    // --- 3. Update UI with result and QR code ---
    document.getElementById("result").innerText = "Uploaded Successfully! ID: " + certId;
    
    // Generate a QR code that links to the verification page with the certificate ID
    QRCode.toCanvas(document.getElementById("qr"),
        window.location.origin + "/verify.html?id=" + certId
    );
}

/**
 * @dev Retrieves certificate details from the blockchain and displays them, including a link to the IPFS file.
 */
async function verifyCert() {
    // Get the certificate ID from the input field
    const id = document.getElementById("certId").value;
    
    // Call the smart contract's getCertificate view function
    const res = await contract.methods.getCertificate(id).call();

    // Destructure the returned array (matching the contract's return order)
    const [certName, certDetails, certDob, certHash, certUploader] = res; // Changed variable names to avoid conflict

    // Display the certificate details
    document.getElementById("output").innerHTML = `
        <b>Name:</b> ${certName}<br>
        <b>Details:</b> ${certDetails}<br>
        <b>DOB:</b> ${certDob}<br><br>
        <a href="https://gateway.pinata.cloud/ipfs/${certHash}" target="_blank">View Certificate on IPFS</a>
    `;
    
    // Generate a QR code showing just the certificate ID (for potential verification systems)
    QRCode.toCanvas(document.getElementById("qr"), id);
}