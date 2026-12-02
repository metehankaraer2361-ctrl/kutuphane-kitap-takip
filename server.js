const express = require('express');
const { MongoClient, ObjectId } = require('mongodb');
const path = require('node:path');

const statuses = ['Rafta', 'Ödünçte'];

function readBook(body) {
  const title = typeof body?.title === 'string' ? body.title.trim() : '';
  const author = typeof body?.author === 'string' ? body.author.trim() : '';
  const status = body?.status;

  if (!title || title.length > 120 || !author || author.length > 100 || !statuses.includes(status)) {
    return null;
  }
  return { title, author, status };
}

function createApp(books) {
  const app = express();
  app.use(express.json({ limit: '16kb' }));
  app.use(express.static(path.join(__dirname, 'public')));
  const api = express.Router();

  api.param('id', (req, res, next, id) => {
    if (!ObjectId.isValid(id)) {
      return res.status(400).json({ error: 'Geçersiz kitap kimliği.' });
    }
    req.bookId = new ObjectId(id);
    next();
  });

  function validateBook(req, res, next) {
    req.book = readBook(req.body);
    if (!req.book) {
      return res.status(400).json({ error: 'Kitap adı, yazar ve geçerli bir durum girin.' });
    }
    next();
  }

  api.get('/', async (req, res) => {
    res.json(await books.find().sort({ createdAt: -1, _id: -1 }).toArray());
  });

  api.post('/', validateBook, async (req, res) => {
    const book = { ...req.book, createdAt: new Date() };
    const result = await books.insertOne(book);
    res.status(201).json({ ...book, _id: result.insertedId });
  });

  api.put('/:id', validateBook, async (req, res) => {
    const result = await books.updateOne({ _id: req.bookId }, { $set: req.book });
    if (!result.matchedCount) {
      return res.status(404).json({ error: 'Kitap bulunamadı.' });
    }
    res.json({ _id: req.bookId, ...req.book });
  });

  api.delete('/:id', async (req, res) => {
    const result = await books.deleteOne({ _id: req.bookId });
    if (!result.deletedCount) {
      return res.status(404).json({ error: 'Kitap bulunamadı.' });
    }
    res.sendStatus(204);
  });

  app.use('/api/books', api);
  app.use('/api', (req, res) => res.status(404).json({ error: 'API adresi bulunamadı.' }));
  app.use((error, req, res, next) => {
    if (res.headersSent) return next(error);
    if (error.type === 'entity.parse.failed') {
      return res.status(400).json({ error: 'Geçersiz JSON verisi.' });
    }
    if (error.type === 'entity.too.large') {
      return res.status(413).json({ error: 'Gönderilen veri çok büyük.' });
    }
    console.error('İstek işlenirken hata oluştu:', error.name);
    res.status(500).json({ error: 'İşlem tamamlanamadı. Lütfen tekrar deneyin.' });
  });

  return app;
}

async function start() {
  const client = new MongoClient(process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017', {
    serverSelectionTimeoutMS: 5000
  });
  const port = Number(process.env.PORT || 3000);

  try {
    await client.connect();
    const books = client.db(process.env.MONGODB_DB || 'kutuphane').collection('books');
    const server = createApp(books).listen(port, '127.0.0.1', () => {
      console.log('Kitaplık hazır: http://127.0.0.1:' + server.address().port);
    });

    server.on('error', async (error) => {
      console.error('Sunucu başlatılamadı:', error.code);
      await client.close();
      process.exitCode = 1;
    });

    function close() {
      server.close(() => void client.close());
    }

    process.once('SIGINT', close);
    process.once('SIGTERM', close);
  } catch (error) {
    console.error('Başlatma hatası. MongoDB bağlantısını ve .env ayarlarını kontrol edin.', error.name);
    await client.close();
    process.exitCode = 1;
  }
}

if (require.main === module) void start();
module.exports = { createApp };
