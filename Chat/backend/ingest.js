require('dotenv').config();
const vectorService = require('./services/vectorService');
const db = require('./database');
const { materials, quickQuestions } = require('./data/resources');

async function ingestData() {
  try {
    console.log('Initializing vector service...');
    await vectorService.init();

    console.log('Ingesting materials...');
    for (const material of materials) {
      const text = `${material.title}: ${material.description}`;
      await vectorService.ingestText(text, { type: 'material', id: material.id, source: material.type });
      console.log(`Ingested material: ${material.title}`);
    }

    console.log('Ingesting quick questions...');
    for (const question of quickQuestions) {
      await vectorService.ingestText(question.text, { type: 'question', id: question.id });
      console.log(`Ingested question: ${question.text}`);
    }

    // Also ingest from database if needed
    db.all("SELECT * FROM materials", [], async (err, rows) => {
      if (err) {
        console.error('Error fetching materials from DB:', err);
        return;
      }
      for (const row of rows) {
        const text = `${row.title}: ${row.description}`;
        await vectorService.ingestText(text, { type: 'db_material', id: row.id });
        console.log(`Ingested DB material: ${row.title}`);
      }
      db.close();
      console.log('Ingestion complete.');
    });

  } catch (error) {
    console.error('Ingestion error:', error);
  }
}

ingestData();