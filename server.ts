import express from 'express';
import { createServer as createViteServer } from 'vite';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';
import { GoogleGenAI } from '@google/genai';

import { readInasCatalog, saveInasCatalog, aiModifyCatalog, CATALOG_PATH } from './server-inas.ts';

dotenv.config();

const __dirname = path.dirname(fileURLToPath(import.meta.url));

async function startServer() {
  const app = express();
  app.use(express.json());

  // Serve static assets from public directory
  app.use('/assets', express.static(path.resolve(__dirname, 'public/assets')));

  // Initialize Gemini AI client server-side
  const ai = new GoogleGenAI({
    apiKey: process.env.GEMINI_API_KEY || '',
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });

  // Inas Catalog Endpoints
  app.get('/api/inas/data', (_req, res) => {
    try {
      const data = readInasCatalog();
      res.json({ success: true, data });
    } catch (err: any) {
      console.error('Error reading Inas catalog:', err);
      res.status(500).json({ success: false, error: err.message });
    }
  });

  app.post('/api/inas/update', (req, res) => {
    try {
      const updated = saveInasCatalog(req.body);
      res.json({ success: true, data: updated });
    } catch (err: any) {
      console.error('Error updating Inas catalog:', err);
      res.status(500).json({ success: false, error: err.message });
    }
  });

  app.post('/api/inas/ai-modify', async (req, res) => {
    try {
      const { instruction } = req.body;
      const updated = await aiModifyCatalog(instruction, ai);
      res.json({ success: true, data: updated });
    } catch (err: any) {
      console.error('Error AI modifying Inas catalog:', err);
      res.status(500).json({ success: false, error: err.message });
    }
  });

  // Clean route for catalog viewer and sharing
  app.get('/catalog.html', (_req, res) => {
    res.sendFile(CATALOG_PATH);
  });

  app.get('/api/inas/download', (_req, res) => {
    res.download(CATALOG_PATH, 'کاتالوگ_محصولات_ایناس.html');
  });

  // API endpoint to enhance or rewrite brochure content using Gemini AI
  app.post('/api/gemini/enhance', async (req, res) => {
    try {
      const { brochureData, promptInstruction } = req.body;
      
      const prompt = `
You are an expert digital marketing copywriter and professional brochure designer.
The user wants to improve, edit, and optimize their digital brochure.

Current Brochure Data (JSON):
${JSON.stringify(brochureData, null, 2)}

User Instruction / Modification Request:
${promptInstruction || "Improve the copywriting, make it professional, engaging, persuasive, and well-structured in Persian language."}

Please output the updated brochure data in exact JSON format matching this structure:
{
  "title": "string",
  "subtitle": "string",
  "category": "string",
  "theme": "modern" | "luxury" | "vibrant" | "editorial" | "corporate",
  "hero": {
    "heading": "string",
    "subheading": "string",
    "ctaText": "string",
    "badgeText": "string"
  },
  "sections": [
    {
      "id": "string",
      "type": "features" | "story" | "gallery" | "pricing" | "contact",
      "title": "string",
      "content": "string",
      "items": [
        {
          "title": "string",
          "description": "string",
          "tag": "string"
        }
      ]
    }
  ],
  "contact": {
    "phone": "string",
    "email": "string",
    "website": "string",
    "address": "string"
  }
}

Return ONLY valid JSON (no markdown wrappers like \`\`\`json, just the raw JSON object).
`;

      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: prompt,
        config: {
          systemInstruction: 'You are an expert digital marketer and copywriter. Always output clean valid JSON in Persian language.',
        },
      });

      const text = response.text || '{}';
      // Clean up markdown if any
      const cleanedText = text.replace(/```json/g, '').replace(/```/g, '').trim();
      const parsedJson = JSON.parse(cleanedText);

      res.json({ success: true, brochure: parsedJson });
    } catch (error: any) {
      console.error('Gemini enhance error:', error);
      res.status(500).json({ success: false, error: error.message || 'Failed to enhance brochure with AI' });
    }
  });

  // API endpoint to analyze / import content from a link or text
  app.post('/api/gemini/import-url', async (req, res) => {
    try {
      const { url } = req.body;
      
      const prompt = `
Analyze the digital brochure link or reference: "${url}".
Generate a complete, structured digital brochure in Persian language based on this link topic or domain (e.g., if it's a restaurant, real estate, SaaS, or clinic).

Output ONLY valid JSON matching this structure:
{
  "title": "string",
  "subtitle": "string",
  "category": "string",
  "theme": "modern",
  "hero": {
    "heading": "string",
    "subheading": "string",
    "ctaText": "string",
    "badgeText": "string"
  },
  "sections": [
    {
      "id": "sec-1",
      "type": "features",
      "title": "ویژگی‌های برجسته",
      "content": "توضیحات کوتاه...",
      "items": [
        {"title": "مورد ۱", "description": "توضیح...", "tag": "ویژه"}
      ]
    }
  ],
  "contact": {
    "phone": "۰۲۱-۸۸۸۸۸۸۸۸",
    "email": "info@example.com",
    "website": "${url}",
    "address": "تهران، خیابان ولیعصر"
  }
}
Return ONLY valid JSON without markdown blocks.
`;

      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: prompt,
      });

      const text = response.text || '{}';
      const cleanedText = text.replace(/```json/g, '').replace(/```/g, '').trim();
      const parsedJson = JSON.parse(cleanedText);

      res.json({ success: true, brochure: parsedJson });
    } catch (error: any) {
      console.error('Import URL error:', error);
      res.status(500).json({ success: false, error: error.message || 'Failed to import URL' });
    }
  });

  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.resolve(distPath, 'index.html'));
    });
  }

  const port = process.env.PORT || 3000;
  app.listen(port, () => {
    console.log(`Server running on http://localhost:${port}`);
  });
}

startServer();
