
const CONTRACT_ADDRESS = "0x230c95F94ec0B6C33f33a736d466FAe5B1B1dd6d";
const CONTRACT_ABI = [
   {
      "anonymous": false,
      "inputs": [
        {
          "indexed": false,
          "internalType": "string",
          "name": "id",
          "type": "string"
        },
        {
          "indexed": false,
          "internalType": "address",
          "name": "uploader",
          "type": "address"
        },
        {
          "indexed": false,
          "internalType": "string",
          "name": "title",
          "type": "string"
        },
        {
          "indexed": false,
          "internalType": "string",
          "name": "subject",
          "type": "string"
        }
      ],
      "name": "FileUploaded",
      "type": "event"
    },
    {
      "inputs": [
        {
          "internalType": "string",
          "name": "",
          "type": "string"
        }
      ],
      "name": "files",
      "outputs": [
        {
          "internalType": "string",
          "name": "title",
          "type": "string"
        },
        {
          "internalType": "string",
          "name": "description",
          "type": "string"
        },
        {
          "internalType": "string",
          "name": "subject",
          "type": "string"
        },
        {
          "internalType": "string",
          "name": "ipfsHash",
          "type": "string"
        },
        {
          "internalType": "uint256",
          "name": "uploadedAt",
          "type": "uint256"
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
          "internalType": "address",
          "name": "",
          "type": "address"
        },
        {
          "internalType": "uint256",
          "name": "",
          "type": "uint256"
        }
      ],
      "name": "filesByUser",
      "outputs": [
        {
          "internalType": "string",
          "name": "",
          "type": "string"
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
          "name": "id",
          "type": "string"
        },
        {
          "internalType": "string",
          "name": "title",
          "type": "string"
        },
        {
          "internalType": "string",
          "name": "description",
          "type": "string"
        },
        {
          "internalType": "string",
          "name": "subject",
          "type": "string"
        },
        {
          "internalType": "string",
          "name": "ipfsHash",
          "type": "string"
        }
      ],
      "name": "uploadFile",
      "outputs": [],
      "stateMutability": "nonpayable",
      "type": "function"
    },
    {
      "inputs": [
        {
          "internalType": "string",
          "name": "id",
          "type": "string"
        }
      ],
      "name": "getFile",
      "outputs": [
        {
          "internalType": "string",
          "name": "title",
          "type": "string"
        },
        {
          "internalType": "string",
          "name": "description",
          "type": "string"
        },
        {
          "internalType": "string",
          "name": "subject",
          "type": "string"
        },
        {
          "internalType": "string",
          "name": "ipfsHash",
          "type": "string"
        },
        {
          "internalType": "uint256",
          "name": "uploadedAt",
          "type": "uint256"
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
      "inputs": [],
      "name": "getMyFiles",
      "outputs": [
        {
          "internalType": "string[]",
          "name": "",
          "type": "string[]"
        }
      ],
      "stateMutability": "view",
      "type": "function",
      "constant": true
    }
]; // Ensure this is the correct ABI array

let web3;
let account;
let contract;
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

function generateId() {
  return "FILE-" + Date.now();
}

/**
 * @dev Generates a unique certificate ID using a timestamp.
 * @returns {string} The unique certificate ID.
 */
// function generateId() {
//     return "CERT-" + Date.now();
// }

/**
 * @dev Handles uploading the certificate file to IPFS and storing the hash on the blockchain.
 */
async function uploadFile() {
  const title = document.getElementById("title").value;
  const description = document.getElementById("description").value;
  const subject = document.getElementById("subject").value;
  const file = document.getElementById("file").files[0];

  if (!title || !description || !subject || !file) {
    alert("Fill all fields and choose a file");
    return;
  }

  const fileId = generateId();

  // 1) send file to backend -> IPFS
  const form = new FormData();
  form.append("file", file);

  const uploadRes = await fetch("/api/upload", {
    method: "POST",
    body: form,
  });

  const { hash } = await uploadRes.json(); // IPFS hash

  // 2) store metadata on-chain
  await contract.methods
    .uploadFile(fileId, title, description, subject, hash)
    .send({ from: account });

  document.getElementById("result").innerText =
    "Uploaded Successfully! ID: " + fileId;

  // Optional: QR code pointing to view page
  const url =
    window.location.origin + "/view.html?id=" + encodeURIComponent(fileId);
  QRCode.toCanvas(document.getElementById("qr"), url);
}



// async function viewFile() {
//   const id = document.getElementById("fileId").value.trim();
//   if (!id) {
//     alert("Enter file ID");
//     return;
//   }

//   try {
//     const res = await contract.methods.getFile(id).call();
//     const [title, description, subject, ipfsHash, uploadedAt, uploader] = res;

//     const output = document.getElementById("output");
//     const date = new Date(Number(uploadedAt) * 1000);

//     output.innerHTML =
//       "<b>Title:</b> " + title + "<br>" +
//       "<b>Description:</b> " + description + "<br>" +
//       "<b>Subject:</b> " + subject + "<br>" +
//       "<b>Uploader:</b> " + uploader + "<br>" +
//       "<b>Uploaded At:</b> " + date.toLocaleString() + "<br>" +
//       `<b>File:</b> <a href="https://gateway.pinata.cloud/ipfs/${ipfsHash}" target="_blank">Open on IPFS</a>`;

//     const url =
//       window.location.origin + "/view.html?id=" + encodeURIComponent(id);
//     QRCode.toCanvas(document.getElementById("qr"), url);
//   } catch (err) {
//     console.error(err);
//     document.getElementById("output").innerText =
//       "File not found or error reading from contract.";
//   }
// }


async function viewFile() {
  const id = document.getElementById("fileId").value.trim();
  if (!id) {
    alert("Enter file ID");
    return;
  }

  try {
    const res = await contract.methods.getFile(id).call();

    // web3 v1 gives both index keys and named keys; we use the named ones
    const { title, description, subject, ipfsHash, uploadedAt, uploader } = res;

    const output = document.getElementById("output");
    const date = new Date(Number(uploadedAt) * 1000);

    output.innerHTML =
      "<b>Title:</b> " + title + "<br>" +
      "<b>Description:</b> " + description + "<br>" +
      "<b>Subject:</b> " + subject + "<br>" +
      "<b>Uploader:</b> " + uploader + "<br>" +
      "<b>Uploaded At:</b> " + date.toLocaleString() + "<br>" +
      `<b>File:</b> <a href="https://gateway.pinata.cloud/ipfs/${ipfsHash}" target="_blank">Open on IPFS</a>`;

    const url =
      window.location.origin + "/view.html?id=" + encodeURIComponent(id);
    QRCode.toCanvas(document.getElementById("qr"), url);
  } catch (err) {
    console.error("getFile error:", err);
    document.getElementById("output").innerText =
      err && err.message ? err.message : "Unknown error";
  }
}
