# Kitaplık

Express ve MongoDB ile hazırlanmış bir kütüphane kitap takip uygulaması. Tarayıcıdan kitap eklenebilir, listelenebilir, düzenlenebilir ve silinebilir. Kayıtlarda kitap adı, yazar ve ödünç durumu saklanır. Arama alanı kitap adına ve yazara göre filtreleme yapar.

## Kurulum

1. Node.js 22 veya üzerini kurun.
2. Yerel MongoDB sunucusunu çalıştırın. MongoDB Atlas kullanıyorsanız `.env.example` dosyasını `.env` adıyla kopyalayıp `MONGODB_URI` değerine bağlantı adresinizi yazın. Atlas veritabanı kullanıcısına erişim verin ve Atlas ağ erişiminde kendi IP adresinizi ekleyin.
3. Proje klasöründe terminali açıp şu komutları çalıştırın.

   ```sh
   npm ci
   npm start
   ```

4. Tarayıcıda [http://127.0.0.1:3000](http://127.0.0.1:3000) adresini açın.

Yerel MongoDB varsayılan adresi `mongodb://127.0.0.1:27017`, veritabanı `kutuphane` ve koleksiyon `books` olarak ayarlanmıştır. Gerçek bağlantı adresinizi içeren `.env` dosyası gizlidir ve Git tarafından yok sayılır. GitHub deposu kaynak kodu paylaşır. Uygulama yukarıdaki komutlarla yerelde çalışır.

## Deneme

1. Kitap adı olarak **İnce Memed**, yazar olarak **Yaşar Kemal** girip **Kitabı ekle** düğmesine basın.
2. Kayıtta **Düzenle** düğmesine basıp durumu **Ödünçte** yapın ve değişiklikleri kaydedin.
3. Sayfayı yenileyip güncel durumun listede kaldığını kontrol edin.
4. **Sil** düğmesine basıp onaylayın. Kitap listeden kaldırılır.

## API

| Yöntem | Adres | İşlem | MongoDB |
| --- | --- | --- | --- |
| GET | `/api/books` | Listele | `find` |
| POST | `/api/books` | Ekle | `insertOne` |
| PUT | `/api/books/:id` | Güncelle | `updateOne` |
| DELETE | `/api/books/:id` | Sil | `deleteOne` |

Ekleme ve güncelleme istekleri `title`, `author` ve `status` alanlarını içeren JSON alır. Geçerli durum değerleri `Rafta` ve `Ödünçte` şeklindedir. Geçersiz girdiler için HTTP 400, bulunamayan kayıt için HTTP 404 döner.

## Kaynaklar

- [Node.js Learn](https://nodejs.org/learn)
- [W3Schools Node.js MongoDB](https://www.w3schools.com/nodejs/nodejs_mongodb.asp)
- [Express](https://expressjs.com/)
- [MongoDB Node.js Driver](https://www.mongodb.com/docs/drivers/node/current/)
