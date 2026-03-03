require('dotenv').config();
const express = require('express');
const path = require('path');
const { init } = require('@launchdarkly/node-server-sdk');

const app = express();
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

const PORT = process.env.PORT || 3000;
let client;

const products = [
    { id: 1, name: "mechanical keyboard", price: 120 },
    { id: 2, name: "gaming mouse", price: 80 },
    { id: 3, name: "monitor stand", price: 40 },
    { id: 4, name: "noise canceling headphones", price: 250 },
    { id: 5, name: "desk mat", price: 25 }
];

function getComplexRecommendations(catalog) {
    return [...catalog].sort(() => 0.5 - Math.random()).slice(0, 3);
}

function getSimpleRecommendations(catalog) {
    return catalog.slice(0, 3);
}

async function startServer() {
    client = init(process.env.LAUNCHDARKLY_SDK_KEY);
    await client.waitForInitialization();

    app.get('/recommendations', async (req, res) => {
        const userId = req.query.userId;
        const userType = req.query.userType;
        const context = {
            kind: 'user',
            key: userId,
            type: userType 
        };
        const useComplexAlgo = await client.variation('recommendation-algorithm-type', context, false);
        const recommendations = useComplexAlgo ? getComplexRecommendations(products) : getSimpleRecommendations(products);
        res.json({
            contextUsed: context,
            flagValue: useComplexAlgo,
            algorithm: useComplexAlgo ? 'Complex (Shuffled)' : 'Simple (Static List)',
            data: recommendations
        });
    })

    app.post('/checkout', (req, res) => {
        const { userId } = req.body;
        const context = { kind: 'user', key: userId };
        client.track('checkout-completed', context);
        res.json({ message: "checkout tracked success" });
    });

    process.on('SIGINT', async () => {
        console.log("\nShutting down");
        await client.close();
        process.exit(0);
    });

    app.listen(PORT, () => {
        console.log(`Server running on http://localhost:${PORT}`);
    });
}

startServer();
