require('dotenv').config();

const express = require('express');
const multer = require('multer');
const axios = require('axios');
const FormData = require('form-data');
const fs = require('fs');
const cors = require('cors');

const app = express();
app.use(cors());
app.use(express.static("public"));

const upload = multer({ dest: 'uploads/' });

app.post('/api/upload', upload.single('file'), async (req, res) => {
    try {
        const form = new FormData();
        // Append the file stream to the form data
        form.append('file', fs.createReadStream(req.file.path));

        const result = await axios.post(
            "https://api.pinata.cloud/pinning/pinFileToIPFS",
            form,
            {
                maxBodyLength: "Infinity", // Set to handle large files
                headers: {
                    ...form.getHeaders(),
                    Authorization: `Bearer ${process.env.PINATA_JWT}` // Use JWT from .env
                }
            }
        );

        // Clean up: delete the temporary file after successful upload
        fs.unlinkSync(req.file.path);
        
        // Respond with the IPFS hash
        res.json({ hash: result.data.IpfsHash });

    } catch (err) {
        // Handle errors and send a 500 response
        console.error("IPFS Pinning Error:", err.message);
        res.status(500).json({ error: err.message });
    }
});

app.listen(4000, () => console.log("Server running at http://localhost:4000"));