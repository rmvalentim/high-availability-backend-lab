const express = require('express')
const app = express()
const pool = require('./db/db.js')
const { createClient } = require('redis')
const os = require('os')

const SERVER_PORT = process.env.SERVER_PORT || 3000
const SERVER_NAME = `app-server-${os.hostname()}`

app.use(express.json())

const redisClient = createClient({
    url: `redis://${process.env.REDIS_HOST}:${process.env.REDIS_PORT}`
})

app.get('/', (req, res) => {
    res.send({
        "server-name": SERVER_NAME
    })
})

app.get('/list', async (req, res) => {
    const cacheKey = 'logs_list'
    try {

        const cachedData = await redisClient.get(cacheKey)

        if(cachedData) {
            console.log('Retriving from cache')
            return res.json(JSON.parse(cachedData))
        }

        console.log('Retriving from database')
        const result = await pool.query('SELECT * FROM logs')

        await redisClient.set(
            cacheKey,
            JSON.stringify(result.rows),
            { EX: 60 }
        )

        res.json(result.rows)

    } catch (err) {
        res.status(500).json({ erro: err.message });
    }
})

app.post('/log', async (req, res) => {
    const info = req.body.info    

    try {
        const result = await pool.query('INSERT INTO LOGS (server_name, info) VALUES ($1, $2)', [SERVER_NAME, info])
        res.json(result.rows)

    } catch (err) {
        res.status(500).json({ erro: err.message });
    }
})

app.listen(SERVER_PORT, async () => {
    await redisClient.connect();
    console.log(`Server listen on port ${SERVER_PORT}`)
})