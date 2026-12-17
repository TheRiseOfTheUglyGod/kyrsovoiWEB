const jsonServer = require('json-server')
const seed = require('./db.json')

const server = jsonServer.create()
const source = process.env.NEWS_SOURCE

server.use(jsonServer.defaults({ readOnly: true }))

// На учебном стенде JSON Server читает свежую копию новостей из SQLite через PHP.
server.use(async (req, res, next) => {
  if (!/^\/news(?:\/[^/]+)?\/?$/.test(req.path)) return res.sendStatus(404)
  try {
    let data = seed
    if (source) {
      const response = await fetch(source, { signal: AbortSignal.timeout(5000) })
      if (!response.ok) throw new Error('PHP returned ' + response.status)
      const news = await response.json()
      if (!Array.isArray(news)) throw new Error('Expected a list of news')
      data = { news }
    }
    jsonServer.router(data)(req, res, next)
  } catch (error) {
    console.error(error.message)
    res.status(502).json({ error: 'Не удалось получить новости из базы.' })
  }
})

server.listen(3001, '0.0.0.0')
