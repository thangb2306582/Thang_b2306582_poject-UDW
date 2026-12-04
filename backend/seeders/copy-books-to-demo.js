// Copies the real book catalog into the isolated local demo database.
// It copies only catalog fields and non-personal author/publisher/category labels.
require('dotenv').config();

const { MongoClient } = require('mongodb');

const DEMO_URI = 'mongodb://127.0.0.1:27017/library_demo_db';
const SOURCE_URI = process.env.MONGODB_URI;

const bulkUpsert = async (collection, key, documents, project) => {
  if (!documents.length) return 0;
  const operations = documents.map((source) => {
    const document = project(source);
    return {
      updateOne: {
        filter: { [key]: document[key] },
        update: { $set: document },
        upsert: true,
      },
    };
  });
  await collection.bulkWrite(operations, { ordered: false });
  return operations.length;
};

const main = async () => {
  if (!SOURCE_URI) throw new Error('MONGODB_URI is not configured in backend/.env.');

  const sourceClient = new MongoClient(SOURCE_URI);
  const demoClient = new MongoClient(DEMO_URI);
  try {
    await Promise.all([sourceClient.connect(), demoClient.connect()]);
    const sourceDb = sourceClient.db();
    const demoDb = demoClient.db('library_demo_db');
    if (sourceDb.databaseName === demoDb.databaseName && sourceClient.options.hosts[0] === demoClient.options.hosts[0]) {
      throw new Error('Source and demo database resolve to the same database; refusing to copy.');
    }

    const books = await sourceDb.collection('sach').find({}).toArray();
    if (!books.length) {
      console.log('No books found in the configured real database. Nothing was copied.');
      return;
    }

    const authorIds = [...new Set(books.map((book) => book.maTacGia).filter(Number.isFinite))];
    const categoryIds = [...new Set(books.map((book) => book.maTheLoai).filter(Number.isFinite))];
    const publisherIds = [...new Set(books.map((book) => book.maNXB).filter(Number.isFinite))];

    const [authors, categories, publishers] = await Promise.all([
      sourceDb.collection('tacgia').find({ maTacGia: { $in: authorIds } }).toArray(),
      sourceDb.collection('theloai').find({ maTheLoai: { $in: categoryIds } }).toArray(),
      sourceDb.collection('nhaxuatban').find({ maNXB: { $in: publisherIds } }).toArray(),
    ]);

    const [authorCount, categoryCount, publisherCount] = await Promise.all([
      bulkUpsert(demoDb.collection('tacgia'), 'maTacGia', authors, (item) => ({
        maTacGia: item.maTacGia,
        tenTacGia: item.tenTacGia || 'Tác giả chưa cập nhật',
        diaChi: '',
        soDienThoai: '',
      })),
      bulkUpsert(demoDb.collection('theloai'), 'maTheLoai', categories, (item) => ({
        maTheLoai: item.maTheLoai,
        tenTheLoai: item.tenTheLoai || 'Thể loại chưa cập nhật',
      })),
      bulkUpsert(demoDb.collection('nhaxuatban'), 'maNXB', publishers, (item) => ({
        maNXB: item.maNXB,
        tenNXB: item.tenNXB || 'Nhà xuất bản chưa cập nhật',
        diaChi: '',
      })),
    ]);

    const bookCount = await bulkUpsert(demoDb.collection('sach'), 'maSach', books, (item) => ({
      maSach: item.maSach,
      tenSach: item.tenSach,
      donGia: Number(item.donGia) || 0,
      soLuongHienCo: Math.max(0, Number(item.soLuongHienCo) || 0),
      namXuatBan: Number(item.namXuatBan) || new Date().getFullYear(),
      nguonGoc: item.nguonGoc || 'Chưa cập nhật',
      imagePath: item.imagePath || '',
      maNXB: item.maNXB,
      maTacGia: item.maTacGia,
      maTheLoai: item.maTheLoai,
    }));

    console.log(`Copied ${bookCount} books and their catalog references into library_demo_db.`);
    console.log(`References copied: ${authorCount} authors, ${categoryCount} categories, ${publisherCount} publishers.`);
    console.log('Author contact fields and publisher addresses were omitted. Real database records were only read.');
  } finally {
    await Promise.allSettled([sourceClient.close(), demoClient.close()]);
  }
};

main().catch((error) => {
  console.error('Book catalog copy failed:', error.message);
  process.exitCode = 1;
});
