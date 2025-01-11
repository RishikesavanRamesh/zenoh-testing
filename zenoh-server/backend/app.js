const express = require('express');
const bodyParser = require('body-parser');
const cors = require('cors');
const axios = require('axios');
const http = require('http');
const socketIo = require('socket.io');

const EventSource = require('eventsource').EventSource;

const app = express();
const server = http.createServer(app);

// Initialize Socket.IO
const io = socketIo(server, {
    cors: {
      origin: 'http://localhost:5173', // Allow your frontend to connect
      methods: ['GET', 'POST'],
      allowedHeaders: ['Content-Type'],
      credentials: true, // Enable credentials (cookies, authorization headers, etc.)
    }
  });
  
const PORT = 4500; // You can adjust the port as needed

const URL = process.env.ENDPOINT_URL || 'http://localhost:9999';
console.log(URL);
// Middleware
app.use(cors());
app.use(bodyParser.raw({ type: 'application/octet-stream' })); // Accept raw binary data

// Define the endpoint that matches the frontend
app.put('/:keyExpr', async (req, res) => {
    const { keyExpr } = req.params;
    const forwardUrl = `${URL}/${keyExpr}`; // Replace with your actual forwarding endpoint
    console.log(keyExpr, "this is the keyExpr", forwardUrl, "and this is the forwardUrl_RES");
    try {
        // Forward the payload to another endpoint and get the response
        const forwardResponse = await axios.put(forwardUrl, req.body, {
            headers: {
                'Content-Type': 'application/octet-stream',
            },
        });

        console.log(`Forwarded payload to: ${forwardUrl}`);
        console.log('Received response:', forwardResponse.data);

        // Send the response from the other endpoint back to the frontend
        res.status(200).json(forwardResponse.data);
    } catch (error) {
        console.error('Error forwarding payload:', error.message);
        res.status(500).send('Error forwarding payload');
    }
});

// Define the endpoint that matches the frontend services
app.post('/:keyExpr', async (req, res) => {
    const { keyExpr } = req.params;
    const forwardUrl = `${URL}/${keyExpr}`; // Replace with your actual forwarding endpoint
    console.log(keyExpr, "this is the keyExpr");
    try {
        // Forward the payload to another endpoint and get the response
        const forwardResponse = await axios.post(forwardUrl, req.body, {
            headers: {
                'Content-Type': 'application/octet-stream',
            },
        });

        console.log(`Forwarded payload to: ${forwardUrl}`);
        console.log('Received response:', forwardResponse.data);

        // Send the response from the other endpoint back to the frontend
        res.status(200).json(forwardResponse.data);
    } catch (error) {
        console.error('Error forwarding payload:', error.message);
        res.status(500).send('Error forwarding payload');
    }
});




// WebSocket handling (Socket.IO)
io.on('connection', (socket) => {
    console.log('A new client connected via WebSocket');

    // You can send a message when a new client connects if needed
    socket.emit('message', 'Welcome to the WebSocket connection!');

    // Listen for messages from the frontend (optional)
    socket.on('message', (message) => {
        console.log('Received from client:', message);
    });

    // Handle disconnection
    socket.on('disconnect', () => {
        console.log('A client disconnected');
    });
});

// Function to subscribe to EventSource (or any external event)
const subscribeToEventSource = (url) => {
    if (typeof EventSource !== 'undefined') {
        console.log('Subscribe to EventSource: ' + url);
        const source = new EventSource(url);

        // Listen for the event (e.g., 'PUT')
        source.addEventListener('PUT', (e) => {
            console.log('Received event data:', e.data);
            const sample = JSON.parse(e.data); // Assuming the data is JSON
            // Emit the event data to all connected clients over WebSocket
            io.emit('eventData', sample);
            console.log('send data on eventData event')
        }, false);

        source.addEventListener('error', (err) => {
            console.error('EventSource error:', err);
        });
    } else {
        console.error('EventSource is not supported in this environment');
    }
};

// Subscribe to an external EventSource URL
const externalEventUrl = 'http://localhost:9999/diagnostics';  // Replace with your actual EventSource URL
subscribeToEventSource(externalEventUrl);


// Start the server
server.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
});